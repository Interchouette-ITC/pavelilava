//! Thin Actix routes for multipart inquiry submissions and auth-gated attachment downloads.

use actix_multipart::Multipart;
use actix_web::http::header::{CONTENT_DISPOSITION, CONTENT_TYPE};
use actix_web::{HttpRequest, HttpResponse, web};
use futures_util::StreamExt;
use pavelilava_domain::{CreateInquiryInput, detect_allowed_mime, sanitize_filename};
use serenade_http_actix::to_actix;
use serenade_rate_limiter::{ConsumeOrExceedError, consume_or_exceed, too_many_requests};
use serenade_session::parse_cookie_value;
use uuid::Uuid;

use crate::http_routes::process_inquiry;
use crate::state::{ADMIN_COOKIE_NAME, AppState};

const MAX_FILES: usize = 5;
const MAX_FILE_BYTES: usize = 10 * 1024 * 1024;

fn extract_ip(req: &HttpRequest) -> String {
    if let Some(xff) = req
        .headers()
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        && let Some(first) = xff.split(',').next()
    {
        let t = first.trim();
        if !t.is_empty() {
            return t.to_owned();
        }
    }
    req.connection_info()
        .realip_remote_addr()
        .unwrap_or("local")
        .to_owned()
}

pub async fn inquiry_multipart(
    req: HttpRequest,
    mut payload: Multipart,
    state: web::Data<AppState>,
) -> HttpResponse {
    let ip_hash = state.sha256_hex(&extract_ip(&req));
    if let Ok(limiter) = state.inquiry_limiter.create(&ip_hash)
        && let Err(ConsumeOrExceedError::Exceeded(ex)) = consume_or_exceed(&limiter, 1)
    {
        return to_actix(&too_many_requests(&ex.rate_limit));
    }
    let mut input = CreateInquiryInput::default();
    let mut attachments: Vec<(String, String, Vec<u8>)> = Vec::new();
    while let Some(Ok(mut field)) = payload.next().await {
        let name = field
            .content_disposition()
            .and_then(|cd| cd.get_name())
            .unwrap_or("")
            .to_owned();
        let filename = field
            .content_disposition()
            .and_then(|cd| cd.get_filename())
            .map(sanitize_filename);
        let mut buf = Vec::new();
        while let Some(chunk) = field.next().await {
            let Ok(bytes) = chunk else {
                return HttpResponse::BadRequest().json(serde_json::json!({"error":"read_error"}));
            };
            if buf.len() + bytes.len() > MAX_FILE_BYTES {
                return HttpResponse::PayloadTooLarge().json(serde_json::json!({
                    "error": "file_too_large", "message": "Each attachment must be 10 MB or smaller."
                }));
            }
            buf.extend_from_slice(&bytes);
        }
        if name == "files" || filename.is_some() {
            if buf.is_empty() {
                continue;
            }
            if attachments.len() >= MAX_FILES {
                return HttpResponse::BadRequest().json(serde_json::json!({
                    "error": "too_many_files", "message": "Maximum 5 attachments allowed."
                }));
            }
            let Some(mime) = detect_allowed_mime(&buf) else {
                return HttpResponse::UnprocessableEntity().json(serde_json::json!({
                    "error": "invalid_file_type", "message": "Only JPEG, PNG, WebP, and PDF files are accepted."
                }));
            };
            attachments.push((
                filename.unwrap_or_else(|| "attachment".to_owned()),
                mime.to_owned(),
                buf,
            ));
        } else {
            let text = String::from_utf8_lossy(&buf).trim().to_owned();
            match name.as_str() {
                "request_type" => input.request_type = text,
                "client_type" => input.client_type = text,
                "artwork_slug" => input.artwork_slug = Some(text),
                "name" => input.name = text,
                "company" => input.company = Some(text),
                "email" => input.email = text,
                "phone" => input.phone = Some(text),
                "city" => input.city = text,
                "country" => input.country = text,
                "width_m" => input.width_m = text.parse::<f64>().ok(),
                "height_m" => input.height_m = text.parse::<f64>().ok(),
                "surface" => input.surface = Some(text),
                "timeline" => input.timeline = Some(text),
                "message" => input.message = text,
                "locale" => input.locale = text,
                "consent_gdpr" => input.consent_gdpr = matches!(text.as_str(), "true" | "1" | "on"),
                "website" => input.website = text,
                "form_started_ms" => input.form_started_ms = text.parse::<i64>().ok(),
                _ => {}
            }
        }
    }
    to_actix(&process_inquiry(&state, input, attachments, &ip_hash).await)
}

pub async fn download_inquiry_attachment(
    req: HttpRequest,
    path: web::Path<(Uuid, Uuid)>,
    state: web::Data<AppState>,
) -> HttpResponse {
    let Some(cookie_hdr) = req.headers().get("cookie").and_then(|v| v.to_str().ok()) else {
        return HttpResponse::Unauthorized().json(serde_json::json!({"error":"unauthorized"}));
    };
    let Some(token) = parse_cookie_value(cookie_hdr, ADMIN_COOKIE_NAME) else {
        return HttpResponse::Unauthorized().json(serde_json::json!({"error":"unauthorized"}));
    };
    let hash = state.sha256_hex(&token);
    if !matches!(
        pavelilava_persist::get_session(&state.pool, &hash).await,
        Ok(Some(_))
    ) {
        return HttpResponse::Unauthorized().json(serde_json::json!({"error":"unauthorized"}));
    }
    let (inq_id, att_id) = path.into_inner();
    let rec = pavelilava_persist::get_inquiry_attachment(&state.pool, inq_id, att_id)
        .await
        .ok()
        .flatten();
    let Some((key, orig_name, mime)) = rec else {
        return HttpResponse::NotFound().json(serde_json::json!({"error":"not_found"}));
    };
    let file_path = state
        .uploads_dir
        .join("inquiries")
        .join(sanitize_filename(&key));
    match std::fs::read(file_path) {
        Ok(bytes) => HttpResponse::Ok()
            .insert_header((CONTENT_TYPE, mime))
            .insert_header((
                CONTENT_DISPOSITION,
                format!("attachment; filename=\"{}\"", sanitize_filename(&orig_name)),
            ))
            .insert_header(("x-content-type-options", "nosniff"))
            .body(bytes),
        Err(_) => HttpResponse::NotFound().json(serde_json::json!({"error":"file_missing"})),
    }
}
