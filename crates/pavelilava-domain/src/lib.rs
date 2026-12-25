//! Shared domain types, i18n text containers, and inquiry validation rules.

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serenade_validator::{Constraint, ConstraintViolationList, Length, NotBlank, Violation};
use uuid::Uuid;

/// Supported interface and content locales.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum Locale {
    #[default]
    En,
    Fr,
    Nl,
    Ru,
}

impl Locale {
    /// Parses a locale code, falling back to En.
    #[must_use]
    pub fn from_code(raw: &str) -> Self {
        match raw.trim().to_ascii_lowercase().as_str() {
            "fr" | "fr-fr" | "fr-be" => Self::Fr,
            "nl" | "nl-nl" | "nl-be" => Self::Nl,
            "ru" | "ru-ru" => Self::Ru,
            _ => Self::En,
        }
    }

    /// Canonical two-letter code.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::En => "en",
            Self::Fr => "fr",
            Self::Nl => "nl",
            Self::Ru => "ru",
        }
    }
}

/// Four-language text object stored as JSONB in PostgreSQL.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct I18nText {
    pub en: String,
    #[serde(default)]
    pub fr: String,
    #[serde(default)]
    pub nl: String,
    #[serde(default)]
    pub ru: String,
}

impl I18nText {
    /// Builds a localized text container with all four languages.
    #[must_use]
    pub fn new(en: &str, fr: &str, nl: &str, ru: &str) -> Self {
        Self {
            en: en.to_owned(),
            fr: fr.to_owned(),
            nl: nl.to_owned(),
            ru: ru.to_owned(),
        }
    }

    /// Returns the requested language, falling back to English if blank.
    #[must_use]
    pub fn get(&self, locale: Locale) -> &str {
        let candidate = match locale {
            Locale::En => &self.en,
            Locale::Fr => &self.fr,
            Locale::Nl => &self.nl,
            Locale::Ru => &self.ru,
        };
        if candidate.trim().is_empty() {
            &self.en
        } else {
            candidate
        }
    }
}

/// Commercial availability state for showroom pieces.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum ArtworkAvailability {
    Available,
    Sold,
    #[default]
    OnRequest,
    NotForSale,
}

impl ArtworkAvailability {
    /// Parses a string status safely.
    #[must_use]
    pub fn from_db(raw: &str) -> Self {
        match raw {
            "available" => Self::Available,
            "sold" => Self::Sold,
            "on_request" => Self::OnRequest,
            _ => Self::NotForSale,
        }
    }

    /// Database representation.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Available => "available",
            Self::Sold => "sold",
            Self::OnRequest => "on_request",
            Self::NotForSale => "not_for_sale",
        }
    }
}

/// Collection record exposed to the public API and admin.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CollectionDto {
    pub id: Uuid,
    pub slug: String,
    pub title_i18n: I18nText,
    pub description_i18n: I18nText,
    pub sort_order: i32,
    pub is_visible: bool,
    pub artwork_count: i64,
}

/// Media asset linked to an artwork.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArtworkMediaDto {
    pub id: Uuid,
    pub role: String,
    pub storage_key: String,
    pub width: i32,
    pub height: i32,
    pub max_width: i32,
    pub mime: String,
    pub alt_i18n: I18nText,
    pub sort_order: i32,
}

/// Artwork record exposed to public portfolio, showroom, and admin.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArtworkDto {
    pub id: Uuid,
    pub slug: String,
    pub reference_code: String,
    pub collection_id: Option<Uuid>,
    pub collection_slug: Option<String>,
    pub title_i18n: I18nText,
    pub story_i18n: I18nText,
    pub medium_i18n: I18nText,
    pub city: Option<String>,
    pub year: Option<i32>,
    pub width_cm: Option<f64>,
    pub height_cm: Option<f64>,
    pub area_m2: Option<f64>,
    pub surface: Option<String>,
    pub for_sale: bool,
    pub availability: ArtworkAvailability,
    pub price_label: Option<String>,
    pub featured_hero: bool,
    pub sort_order: i32,
    pub published: bool,
    pub media: Vec<ArtworkMediaDto>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Hero slideshow entry.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SlideDto {
    pub id: Uuid,
    pub artwork_id: Option<Uuid>,
    pub artwork_slug: Option<String>,
    pub image_key: String,
    pub image_max_width: i32,
    pub headline_i18n: I18nText,
    pub subtitle_i18n: I18nText,
    pub caption_i18n: I18nText,
    pub cta_route: String,
    pub sort_order: i32,
    pub active: bool,
}

/// Inquiry attachment metadata (download requires admin session).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InquiryAttachmentDto {
    pub id: Uuid,
    pub original_name: String,
    pub mime: String,
    pub byte_size: i64,
}

/// Commission or showroom inquiry record (admin view).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InquiryDto {
    pub id: Uuid,
    pub reference_code: String,
    pub artwork_slug: Option<String>,
    pub request_type: String,
    pub client_type: String,
    pub name: String,
    pub company: Option<String>,
    pub email: String,
    pub phone: Option<String>,
    pub city: String,
    pub country: String,
    pub width_m: Option<f64>,
    pub height_m: Option<f64>,
    pub surface: Option<String>,
    pub timeline: Option<String>,
    pub message: String,
    pub locale: String,
    pub consent_gdpr: bool,
    pub status: String,
    pub email_sent_at: Option<DateTime<Utc>>,
    pub email_error: Option<String>,
    pub attachments: Vec<InquiryAttachmentDto>,
    pub created_at: DateTime<Utc>,
}

/// Incoming payload for a commission or showroom piece inquiry.
#[derive(Debug, Clone, Default, Deserialize)]
pub struct CreateInquiryInput {
    #[serde(default)]
    pub request_type: String,
    #[serde(default)]
    pub client_type: String,
    #[serde(default)]
    pub artwork_slug: Option<String>,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub company: Option<String>,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub phone: Option<String>,
    #[serde(default)]
    pub city: String,
    #[serde(default)]
    pub country: String,
    #[serde(default)]
    pub width_m: Option<f64>,
    #[serde(default)]
    pub height_m: Option<f64>,
    #[serde(default)]
    pub surface: Option<String>,
    #[serde(default)]
    pub timeline: Option<String>,
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub locale: String,
    #[serde(default)]
    pub consent_gdpr: bool,
    #[serde(default)]
    pub website: String,
    #[serde(default)]
    pub form_started_ms: Option<i64>,
}

pub const REQUEST_TYPES: &[&str] = &[
    "trowel_wall",
    "painted_mural",
    "corporate_series",
    "artwork_purchase",
    "original_commission",
    "press_other",
];
pub const CLIENT_TYPES: &[&str] = &[
    "company",
    "architecture_studio",
    "hospitality",
    "public_institution",
    "private",
];
pub const INTAKE_COUNTRIES: &[&str] = &["NL", "FR", "OTHER"];
pub const INQUIRY_STATUSES: &[&str] = &["new", "replied", "quoted", "archived"];

/// Custom Serenade constraint validating a basic email address.
#[derive(Debug, Default, Clone, Copy)]
pub struct EmailFormat;

impl Constraint for EmailFormat {
    fn code(&self) -> &'static str {
        "EmailFormat"
    }
    fn validate(&self, value: &str, property_path: &str, violations: &mut ConstraintViolationList) {
        let t = value.trim();
        let valid = t.len() <= 254
            && !t.contains(char::is_whitespace)
            && t.split_once('@').is_some_and(|(local, domain)| {
                !local.is_empty()
                    && !domain.is_empty()
                    && !domain.contains('@')
                    && domain.contains('.')
                    && !domain.starts_with('.')
                    && !domain.ends_with('.')
            });
        if !valid {
            violations.add(Violation::new(
                property_path,
                "Please enter a valid email address.",
                self.code(),
            ));
        }
    }
}

/// Validates an incoming inquiry payload using serenade-validator constraints.
#[must_use]
pub fn validate_inquiry(input: &CreateInquiryInput) -> ConstraintViolationList {
    let mut violations = ConstraintViolationList::new();
    let not_blank = NotBlank;
    let short_len = Length::new(2, 120);
    let msg_len = Length::new(10, 4000);
    let email_fmt = EmailFormat;
    not_blank.validate(&input.name, "name", &mut violations);
    if !input.name.trim().is_empty() {
        short_len.validate(&input.name, "name", &mut violations);
    }
    not_blank.validate(&input.email, "email", &mut violations);
    if !input.email.trim().is_empty() {
        email_fmt.validate(&input.email, "email", &mut violations);
    }
    not_blank.validate(&input.city, "city", &mut violations);
    if !input.city.trim().is_empty() {
        short_len.validate(&input.city, "city", &mut violations);
    }
    not_blank.validate(&input.message, "message", &mut violations);
    if !input.message.trim().is_empty() {
        msg_len.validate(&input.message, "message", &mut violations);
    }
    if !REQUEST_TYPES.contains(&input.request_type.as_str()) {
        violations.add(Violation::new(
            "request_type",
            "Invalid request type.",
            "Choice",
        ));
    }
    if !input.client_type.is_empty() && !CLIENT_TYPES.contains(&input.client_type.as_str()) {
        violations.add(Violation::new(
            "client_type",
            "Invalid client type.",
            "Choice",
        ));
    }
    let country = input.country.trim().to_ascii_uppercase();
    if !INTAKE_COUNTRIES.contains(&country.as_str()) {
        violations.add(Violation::new(
            "country",
            "Please select NL, FR, or OTHER.",
            "Choice",
        ));
    }
    if !input.consent_gdpr {
        violations.add(Violation::new(
            "consent_gdpr",
            "GDPR/AVG consent is required.",
            "ConsentRequired",
        ));
    }
    if let Some(w) = input.width_m
        && (!(0.0..=500.0).contains(&w) || w.is_nan())
    {
        violations.add(Violation::new("width_m", "Invalid width.", "Range"));
    }
    if let Some(h) = input.height_m
        && (!(0.0..=100.0).contains(&h) || h.is_nan())
    {
        violations.add(Violation::new("height_m", "Invalid height.", "Range"));
    }
    violations
}

/// Validates uploaded attachment bytes against allowed MIME magic numbers.
#[must_use]
pub fn detect_allowed_mime(bytes: &[u8]) -> Option<&'static str> {
    if bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
        Some("image/jpeg")
    } else if bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
        Some("image/png")
    } else if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        Some("image/webp")
    } else if bytes.starts_with(b"%PDF-") {
        Some("application/pdf")
    } else {
        None
    }
}

/// Sanitizes an original filename to a safe basename.
#[must_use]
pub fn sanitize_filename(raw: &str) -> String {
    let base = raw.rsplit(['/', '\\']).next().unwrap_or("attachment");
    let cleaned: String = base
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))
        .take(80)
        .collect();
    if cleaned.is_empty() || cleaned.starts_with('.') {
        "attachment".to_owned()
    } else {
        cleaned
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn i18n_falls_back_to_english() {
        let txt = I18nText::new("Hello", "", "Hallo", "Привет");
        assert_eq!(txt.get(Locale::Fr), "Hello");
        assert_eq!(txt.get(Locale::Nl), "Hallo");
        assert_eq!(txt.get(Locale::Ru), "Привет");
    }
    #[test]
    fn inquiry_validation_accepts_valid_nl_request() {
        let input = CreateInquiryInput {
            request_type: "trowel_wall".to_owned(),
            client_type: "company".to_owned(),
            name: "Anna Vermeer".to_owned(),
            email: "anna@example.com".to_owned(),
            city: "Amsterdam".to_owned(),
            country: "NL".to_owned(),
            message: "We would like a textured plaster wall for our meeting room.".to_owned(),
            consent_gdpr: true,
            ..Default::default()
        };
        assert!(validate_inquiry(&input).is_empty());
    }
    #[test]
    fn inquiry_validation_rejects_bad_country_and_email() {
        let input = CreateInquiryInput {
            request_type: "painted_mural".to_owned(),
            name: "X".to_owned(),
            email: "not-an-email".to_owned(),
            city: "Berlin".to_owned(),
            country: "DE".to_owned(),
            message: "short".to_owned(),
            consent_gdpr: false,
            ..Default::default()
        };
        assert!(validate_inquiry(&input).len() >= 4);
    }
}
