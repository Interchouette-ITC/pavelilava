//! Inquiry notification email builder and Serenade transport wrapper.

use std::collections::HashMap;
use std::env;
use std::path::PathBuf;

use pavelilava_domain::{CreateInquiryInput, Locale};
use serenade_mailer::{Attachment, Email, FileTransport, NullTransport, SmtpTransport, Transport};
use serenade_translation::MessageCatalogue;

#[derive(Clone, Debug)]
pub enum MailBackend {
    Null,
    File(PathBuf),
    Smtp {
        host: String,
        port: u16,
        username: String,
        password: String,
        unencrypted: bool,
    },
}

#[derive(Clone, Debug)]
pub struct MailConfig {
    pub backend: MailBackend,
    pub from: String,
    pub to: String,
}

impl MailConfig {
    #[must_use]
    pub fn from_env() -> Self {
        let mode = env::var("MAIL_TRANSPORT")
            .unwrap_or_else(|_| "null".to_owned())
            .trim()
            .to_ascii_lowercase();
        let from = env::var("MAIL_FROM").unwrap_or_else(|_| "noreply@localhost".to_owned());
        let to = env::var("CONTACT_TO_EMAIL").unwrap_or_default();

        let backend = match mode.as_str() {
            "smtp" => {
                let host = env::var("SMTP_HOST").unwrap_or_default();
                let port = env::var("SMTP_PORT")
                    .ok()
                    .and_then(|s| s.parse::<u16>().ok())
                    .unwrap_or(587);
                let username = env::var("SMTP_USERNAME").unwrap_or_default();
                let password = env::var("SMTP_PASSWORD").unwrap_or_default();
                let unencrypted = env::var("SMTP_UNENCRYPTED")
                    .is_ok_and(|v| v == "1" || v.eq_ignore_ascii_case("true"));
                if host.is_empty() || to.is_empty() {
                    tracing::warn!(
                        "MAIL_TRANSPORT=smtp requested but SMTP_HOST or CONTACT_TO_EMAIL is empty; falling back to null"
                    );
                    MailBackend::Null
                } else {
                    MailBackend::Smtp {
                        host,
                        port,
                        username,
                        password,
                        unencrypted,
                    }
                }
            }
            "file" => MailBackend::File(PathBuf::from(
                env::var("MAIL_FILE_DIR").unwrap_or_else(|_| "/app/uploads/mail".to_owned()),
            )),
            _ => MailBackend::Null,
        };
        Self { backend, from, to }
    }

    #[must_use]
    pub fn is_delivery_enabled(&self) -> bool {
        !matches!(self.backend, MailBackend::Null) && !self.to.is_empty()
    }
}

pub fn build_inquiry_email(
    cfg: &MailConfig,
    catalogues: &HashMap<String, MessageCatalogue>,
    reference_code: &str,
    input: &CreateInquiryInput,
    attachments: &[(String, String, Vec<u8>)],
) -> Result<Email, String> {
    let locale = Locale::from_code(&input.locale);
    let cat = catalogues
        .get(locale.as_str())
        .or_else(|| catalogues.get("en"));
    let tpl = |key: &str, fallback: &str| -> String {
        cat.and_then(|c| c.get(key, "mail"))
            .map_or_else(|| fallback.to_owned(), ToOwned::to_owned)
    };

    let subject = tpl(
        "inquiry_subject",
        "New inquiry [{ref}] — {name} ({city}, {country})",
    )
    .replace("{ref}", reference_code)
    .replace("{name}", &input.name)
    .replace("{city}", &input.city)
    .replace("{country}", &input.country);
    let heading = tpl("inquiry_heading", "New commission or artwork inquiry");
    let footer = tpl(
        "inquiry_footer",
        "Submitted via pavelilava.devs.surf — handled by Interchouette.",
    );

    let dims = match (input.width_m, input.height_m) {
        (Some(w), Some(h)) => format!("{w:.1} m x {h:.1} m (~{:.1} m2)", w * h),
        _ => "—".to_owned(),
    };
    let text = format!(
        "{heading}\n\nReference: {reference_code}\nLocale: {}\nRequest type: {}\nClient type: {}\nArtwork ref: {}\n\nName: {}\nCompany: {}\nEmail: {}\nPhone: {}\nLocation: {}, {}\nDimensions: {}\nSurface: {}\nTimeline: {}\n\nMessage:\n{}\n\n---\n{footer}\n",
        locale.as_str(),
        input.request_type,
        if input.client_type.is_empty() {
            "—"
        } else {
            &input.client_type
        },
        input.artwork_slug.as_deref().unwrap_or("—"),
        input.name,
        input.company.as_deref().unwrap_or("—"),
        input.email,
        input.phone.as_deref().unwrap_or("—"),
        input.city,
        input.country,
        dims,
        input.surface.as_deref().unwrap_or("—"),
        input.timeline.as_deref().unwrap_or("—"),
        input.message,
    );

    let to_target = if cfg.to.is_empty() {
        cfg.from.as_str()
    } else {
        cfg.to.as_str()
    };
    let mut email = Email::new()
        .from(cfg.from.as_str())
        .map_err(|e| e.to_string())?
        .to(to_target)
        .map_err(|e| e.to_string())?
        .reply_to(input.email.trim())
        .map_err(|e| e.to_string())?
        .subject(subject)
        .text(text);

    for (name, mime, bytes) in attachments {
        email = email.attach(Attachment::from_bytes(
            name.clone(),
            mime.clone(),
            bytes.clone(),
        ));
    }
    Ok(email)
}

pub fn send_sync(backend: &MailBackend, email: &Email) -> Result<(), String> {
    match backend {
        MailBackend::Null => NullTransport::new().send(email).map_err(|e| e.to_string()),
        MailBackend::File(dir) => FileTransport::new(dir)
            .send(email)
            .map_err(|e| e.to_string()),
        MailBackend::Smtp {
            host,
            port,
            username,
            password,
            unencrypted,
        } => {
            let mut builder = if *unencrypted {
                SmtpTransport::unencrypted(host.clone()).port(*port)
            } else {
                SmtpTransport::relay(host.clone()).port(*port)
            };
            if !username.is_empty() {
                builder = builder.credentials(username.clone(), password.clone());
            }
            builder
                .build()
                .map_err(|e| e.to_string())?
                .send(email)
                .map_err(|e| e.to_string())
        }
    }
}
