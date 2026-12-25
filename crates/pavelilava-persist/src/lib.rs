//! Database pool, migrations, repositories, and seeding helpers.

pub mod seed;

use std::collections::HashMap;
use std::env;

use chrono::{DateTime, Utc};
use pavelilava_domain::{
    ArtworkAvailability, ArtworkDto, ArtworkMediaDto, CollectionDto, I18nText,
    InquiryAttachmentDto, InquiryDto, SlideDto,
};
use serde_json::Value;
use sqlx::postgres::PgPoolOptions;
use sqlx::{PgPool, Row};
use uuid::Uuid;

/// Creates a connection pool from DATABASE_URL.
pub async fn pool_from_env() -> Result<PgPool, sqlx::Error> {
    let url = env::var("DATABASE_URL")
        .map_err(|_| sqlx::Error::Configuration("DATABASE_URL is not set".into()))?;
    PgPoolOptions::new().max_connections(10).connect(&url).await
}

/// Applies embedded SQLx migrations.
pub async fn run_migrations(pool: &PgPool) -> Result<(), sqlx::migrate::MigrateError> {
    sqlx::migrate!("./migrations").run(pool).await
}

fn parse_i18n(val: Value) -> I18nText {
    serde_json::from_value(val).unwrap_or_default()
}

/// Lists collections (optionally public-only).
pub async fn list_collections(
    pool: &PgPool,
    public_only: bool,
) -> Result<Vec<CollectionDto>, sqlx::Error> {
    let rows = if public_only {
        sqlx::query(
            "SELECT c.id, c.slug, c.title_i18n, c.description_i18n, c.sort_order, c.is_visible,
                    COUNT(a.id) FILTER (WHERE a.published = TRUE) AS artwork_count
             FROM collections c
             LEFT JOIN artworks a ON a.collection_id = c.id
             WHERE c.is_visible = TRUE
             GROUP BY c.id
             ORDER BY c.sort_order ASC, c.slug ASC",
        )
        .fetch_all(pool)
        .await?
    } else {
        sqlx::query(
            "SELECT c.id, c.slug, c.title_i18n, c.description_i18n, c.sort_order, c.is_visible,
                    COUNT(a.id) AS artwork_count
             FROM collections c
             LEFT JOIN artworks a ON a.collection_id = c.id
             GROUP BY c.id
             ORDER BY c.sort_order ASC, c.slug ASC",
        )
        .fetch_all(pool)
        .await?
    };

    Ok(rows
        .into_iter()
        .map(|r| CollectionDto {
            id: r.get("id"),
            slug: r.get("slug"),
            title_i18n: parse_i18n(r.get("title_i18n")),
            description_i18n: parse_i18n(r.get("description_i18n")),
            sort_order: r.get("sort_order"),
            is_visible: r.get("is_visible"),
            artwork_count: r.get("artwork_count"),
        })
        .collect())
}

async fn load_media_map(
    pool: &PgPool,
    ids: &[Uuid],
) -> Result<HashMap<Uuid, Vec<ArtworkMediaDto>>, sqlx::Error> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows = sqlx::query(
        "SELECT id, artwork_id, role, storage_key, width, height, max_width, mime, alt_i18n, sort_order
         FROM artwork_media
         WHERE artwork_id = ANY($1)
         ORDER BY sort_order ASC, id ASC",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;

    let mut map: HashMap<Uuid, Vec<ArtworkMediaDto>> = HashMap::new();
    for r in rows {
        let artwork_id: Uuid = r.get("artwork_id");
        map.entry(artwork_id).or_default().push(ArtworkMediaDto {
            id: r.get("id"),
            role: r.get("role"),
            storage_key: r.get("storage_key"),
            width: r.get("width"),
            height: r.get("height"),
            max_width: r.get("max_width"),
            mime: r.get("mime"),
            alt_i18n: parse_i18n(r.get("alt_i18n")),
            sort_order: r.get("sort_order"),
        });
    }
    Ok(map)
}

fn row_to_artwork(r: &sqlx::postgres::PgRow, media: Vec<ArtworkMediaDto>) -> ArtworkDto {
    let avail_raw: String = r.get("availability");
    ArtworkDto {
        id: r.get("id"),
        slug: r.get("slug"),
        reference_code: r.get("reference_code"),
        collection_id: r.get("collection_id"),
        collection_slug: r.get("collection_slug"),
        title_i18n: parse_i18n(r.get("title_i18n")),
        story_i18n: parse_i18n(r.get("story_i18n")),
        medium_i18n: parse_i18n(r.get("medium_i18n")),
        city: r.get("city"),
        year: r.get("year"),
        width_cm: r.get("width_cm"),
        height_cm: r.get("height_cm"),
        area_m2: r.get("area_m2"),
        surface: r.get("surface"),
        for_sale: r.get("for_sale"),
        availability: ArtworkAvailability::from_db(&avail_raw),
        price_label: r.get("price_label"),
        featured_hero: r.get("featured_hero"),
        sort_order: r.get("sort_order"),
        published: r.get("published"),
        media,
        created_at: r.get("created_at"),
        updated_at: r.get("updated_at"),
    }
}

/// Lists artworks with optional filtering.
pub async fn list_artworks(
    pool: &PgPool,
    collection_slug: Option<&str>,
    for_sale_only: bool,
    availability: Option<&str>,
    public_only: bool,
) -> Result<Vec<ArtworkDto>, sqlx::Error> {
    let rows = sqlx::query(
        "SELECT a.id, a.slug, a.reference_code, a.collection_id, c.slug AS collection_slug,
                a.title_i18n, a.story_i18n, a.medium_i18n, a.city, a.year,
                a.width_cm, a.height_cm, a.area_m2, a.surface,
                a.for_sale, a.availability, a.price_label,
                a.featured_hero, a.sort_order, a.published, a.created_at, a.updated_at
         FROM artworks a
         LEFT JOIN collections c ON c.id = a.collection_id
         WHERE ($1::bool = FALSE OR a.published = TRUE)
           AND ($2::text IS NULL OR c.slug = $2)
           AND ($3::bool = FALSE OR a.for_sale = TRUE)
           AND ($4::text IS NULL OR a.availability = $4)
         ORDER BY a.sort_order ASC, a.created_at DESC",
    )
    .bind(public_only)
    .bind(collection_slug)
    .bind(for_sale_only)
    .bind(availability)
    .fetch_all(pool)
    .await?;

    let ids: Vec<Uuid> = rows.iter().map(|r| r.get("id")).collect();
    let mut media_map = load_media_map(pool, &ids).await?;
    Ok(rows
        .iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            row_to_artwork(r, media_map.remove(&id).unwrap_or_default())
        })
        .collect())
}

/// Loads a single artwork by slug.
pub async fn get_artwork_by_slug(
    pool: &PgPool,
    slug: &str,
    public_only: bool,
) -> Result<Option<ArtworkDto>, sqlx::Error> {
    let row = sqlx::query(
        "SELECT a.id, a.slug, a.reference_code, a.collection_id, c.slug AS collection_slug,
                a.title_i18n, a.story_i18n, a.medium_i18n, a.city, a.year,
                a.width_cm, a.height_cm, a.area_m2, a.surface,
                a.for_sale, a.availability, a.price_label,
                a.featured_hero, a.sort_order, a.published, a.created_at, a.updated_at
         FROM artworks a
         LEFT JOIN collections c ON c.id = a.collection_id
         WHERE a.slug = $1 AND ($2::bool = FALSE OR a.published = TRUE)",
    )
    .bind(slug)
    .bind(public_only)
    .fetch_optional(pool)
    .await?;

    let Some(r) = row else { return Ok(None) };
    let id: Uuid = r.get("id");
    let mut media_map = load_media_map(pool, &[id]).await?;
    Ok(Some(row_to_artwork(
        &r,
        media_map.remove(&id).unwrap_or_default(),
    )))
}

/// Lists hero slideshow entries.
pub async fn list_slides(pool: &PgPool, active_only: bool) -> Result<Vec<SlideDto>, sqlx::Error> {
    let rows = sqlx::query(
        "SELECT s.id, s.artwork_id, a.slug AS artwork_slug, s.image_key, s.image_max_width,
                s.headline_i18n, s.subtitle_i18n, s.caption_i18n, s.cta_route, s.sort_order, s.active
         FROM slides s
         LEFT JOIN artworks a ON a.id = s.artwork_id
         WHERE ($1::bool = FALSE OR s.active = TRUE)
         ORDER BY s.sort_order ASC, s.id ASC",
    )
    .bind(active_only)
    .fetch_all(pool)
    .await?;

    Ok(rows
        .into_iter()
        .map(|r| SlideDto {
            id: r.get("id"),
            artwork_id: r.get("artwork_id"),
            artwork_slug: r.get("artwork_slug"),
            image_key: r.get("image_key"),
            image_max_width: r.get("image_max_width"),
            headline_i18n: parse_i18n(r.get("headline_i18n")),
            subtitle_i18n: parse_i18n(r.get("subtitle_i18n")),
            caption_i18n: parse_i18n(r.get("caption_i18n")),
            cta_route: r.get("cta_route"),
            sort_order: r.get("sort_order"),
            active: r.get("active"),
        })
        .collect())
}

/// Loads all public site settings as a JSON map.
pub async fn load_site_settings(pool: &PgPool) -> Result<HashMap<String, Value>, sqlx::Error> {
    let rows = sqlx::query("SELECT key, value_json FROM site_settings ORDER BY key ASC")
        .fetch_all(pool)
        .await?;
    Ok(rows
        .into_iter()
        .map(|r| (r.get("key"), r.get("value_json")))
        .collect())
}

/// Upserts a site setting.
pub async fn upsert_site_setting(
    pool: &PgPool,
    key: &str,
    value: &Value,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO site_settings (key, value_json, updated_at)
         VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = now()",
    )
    .bind(key)
    .bind(value)
    .execute(pool)
    .await?;
    Ok(())
}

/// Inserts a new inquiry row.
#[allow(clippy::too_many_arguments)]
pub async fn insert_inquiry(
    pool: &PgPool,
    reference_code: &str,
    artwork_slug: Option<&str>,
    request_type: &str,
    client_type: &str,
    name: &str,
    company: Option<&str>,
    email: &str,
    phone: Option<&str>,
    city: &str,
    country: &str,
    width_m: Option<f64>,
    height_m: Option<f64>,
    surface: Option<&str>,
    timeline: Option<&str>,
    message: &str,
    locale: &str,
    consent_gdpr: bool,
    ip_hash: Option<&str>,
) -> Result<Uuid, sqlx::Error> {
    let row = sqlx::query(
        "INSERT INTO inquiries (
            reference_code, artwork_slug, request_type, client_type, name, company, email, phone,
            city, country, width_m, height_m, surface, timeline, message, locale, consent_gdpr, ip_hash
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         RETURNING id",
    )
    .bind(reference_code)
    .bind(artwork_slug)
    .bind(request_type)
    .bind(client_type)
    .bind(name)
    .bind(company)
    .bind(email)
    .bind(phone)
    .bind(city)
    .bind(country)
    .bind(width_m)
    .bind(height_m)
    .bind(surface)
    .bind(timeline)
    .bind(message)
    .bind(locale)
    .bind(consent_gdpr)
    .bind(ip_hash)
    .fetch_one(pool)
    .await?;
    Ok(row.get("id"))
}

/// Inserts attachment metadata for an inquiry.
pub async fn insert_inquiry_attachment(
    pool: &PgPool,
    inquiry_id: Uuid,
    storage_key: &str,
    original_name: &str,
    mime: &str,
    byte_size: i64,
) -> Result<Uuid, sqlx::Error> {
    let row = sqlx::query(
        "INSERT INTO inquiry_attachments (inquiry_id, storage_key, original_name, mime, byte_size)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id",
    )
    .bind(inquiry_id)
    .bind(storage_key)
    .bind(original_name)
    .bind(mime)
    .bind(byte_size)
    .fetch_one(pool)
    .await?;
    Ok(row.get("id"))
}

/// Records email dispatch result on an inquiry.
pub async fn update_inquiry_email_status(
    pool: &PgPool,
    inquiry_id: Uuid,
    sent_at: Option<DateTime<Utc>>,
    error: Option<&str>,
) -> Result<(), sqlx::Error> {
    sqlx::query("UPDATE inquiries SET email_sent_at = $2, email_error = $3 WHERE id = $1")
        .bind(inquiry_id)
        .bind(sent_at)
        .bind(error)
        .execute(pool)
        .await?;
    Ok(())
}

/// Lists inquiries for admin review.
pub async fn list_inquiries(pool: &PgPool) -> Result<Vec<InquiryDto>, sqlx::Error> {
    let rows = sqlx::query(
        "SELECT id, reference_code, artwork_slug, request_type, client_type, name, company, email,
                phone, city, country, width_m, height_m, surface, timeline, message, locale,
                consent_gdpr, status, email_sent_at, email_error, created_at
         FROM inquiries
         ORDER BY created_at DESC
         LIMIT 200",
    )
    .fetch_all(pool)
    .await?;
    let ids: Vec<Uuid> = rows.iter().map(|r| r.get("id")).collect();
    let att_rows = if ids.is_empty() {
        Vec::new()
    } else {
        sqlx::query(
            "SELECT id, inquiry_id, original_name, mime, byte_size
             FROM inquiry_attachments
             WHERE inquiry_id = ANY($1)
             ORDER BY created_at ASC",
        )
        .bind(&ids)
        .fetch_all(pool)
        .await?
    };
    let mut att_map: HashMap<Uuid, Vec<InquiryAttachmentDto>> = HashMap::new();
    for a in att_rows {
        let inq_id: Uuid = a.get("inquiry_id");
        att_map
            .entry(inq_id)
            .or_default()
            .push(InquiryAttachmentDto {
                id: a.get("id"),
                original_name: a.get("original_name"),
                mime: a.get("mime"),
                byte_size: a.get("byte_size"),
            });
    }
    Ok(rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            InquiryDto {
                id,
                reference_code: r.get("reference_code"),
                artwork_slug: r.get("artwork_slug"),
                request_type: r.get("request_type"),
                client_type: r.get("client_type"),
                name: r.get("name"),
                company: r.get("company"),
                email: r.get("email"),
                phone: r.get("phone"),
                city: r.get("city"),
                country: r.get("country"),
                width_m: r.get("width_m"),
                height_m: r.get("height_m"),
                surface: r.get("surface"),
                timeline: r.get("timeline"),
                message: r.get("message"),
                locale: r.get("locale"),
                consent_gdpr: r.get("consent_gdpr"),
                status: r.get("status"),
                email_sent_at: r.get("email_sent_at"),
                email_error: r.get("email_error"),
                attachments: att_map.remove(&id).unwrap_or_default(),
                created_at: r.get("created_at"),
            }
        })
        .collect())
}

/// Fetches a single inquiry attachment record for admin download.
pub async fn get_inquiry_attachment(
    pool: &PgPool,
    inquiry_id: Uuid,
    att_id: Uuid,
) -> Result<Option<(String, String, String)>, sqlx::Error> {
    let row = sqlx::query(
        "SELECT storage_key, original_name, mime
         FROM inquiry_attachments
         WHERE inquiry_id = $1 AND id = $2",
    )
    .bind(inquiry_id)
    .bind(att_id)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|r| (r.get("storage_key"), r.get("original_name"), r.get("mime"))))
}

/// Fetches an admin user by email.
pub async fn find_admin_by_email(
    pool: &PgPool,
    email: &str,
) -> Result<Option<(Uuid, String, String, String)>, sqlx::Error> {
    let row = sqlx::query(
        "SELECT id, email, password_hash, role FROM admin_users WHERE lower(email) = lower($1)",
    )
    .bind(email)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|r| {
        (
            r.get("id"),
            r.get("email"),
            r.get("password_hash"),
            r.get("role"),
        )
    }))
}

/// Stores a new admin session row.
pub async fn create_session(
    pool: &PgPool,
    token_hash: &str,
    admin_id: Uuid,
    csrf_token: &str,
    expires_at: DateTime<Utc>,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO sessions (token_hash, admin_id, csrf_token, expires_at)
         VALUES ($1, $2, $3, $4)",
    )
    .bind(token_hash)
    .bind(admin_id)
    .bind(csrf_token)
    .bind(expires_at)
    .execute(pool)
    .await?;
    Ok(())
}

/// Validates an active admin session by hashed cookie token.
pub async fn get_session(
    pool: &PgPool,
    token_hash: &str,
) -> Result<Option<(Uuid, String, String, String)>, sqlx::Error> {
    let row = sqlx::query(
        "SELECT u.id, u.email, u.role, s.csrf_token
         FROM sessions s
         JOIN admin_users u ON u.id = s.admin_id
         WHERE s.token_hash = $1 AND s.expires_at > now()",
    )
    .bind(token_hash)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|r| {
        (
            r.get("id"),
            r.get("email"),
            r.get("role"),
            r.get("csrf_token"),
        )
    }))
}

/// Removes an admin session.
pub async fn delete_session(pool: &PgPool, token_hash: &str) -> Result<(), sqlx::Error> {
    sqlx::query("DELETE FROM sessions WHERE token_hash = $1")
        .bind(token_hash)
        .execute(pool)
        .await?;
    Ok(())
}
