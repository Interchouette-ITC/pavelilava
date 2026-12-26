//! Admin image uploads: replace an artwork image, or add a hero slide from an
//! uploaded image or an existing artwork image. Derivatives follow the same
//! naming scheme as the static pipeline: <key>-480.webp, <key>-1080.webp,
//! <key>-full.webp and <key>.jpg.

use std::io::Cursor;

use actix_multipart::Multipart;
use actix_web::{HttpRequest, HttpResponse, web};
use futures_util::StreamExt;
use image::ImageReader;
use pavelilava_domain::{I18nText, detect_allowed_mime};
use serde_json::json;
use serenade_session::parse_cookie_value;
use uuid::Uuid;

use crate::admin_manage::{remove_uploaded_files, slugify};
use crate::state::{ADMIN_COOKIE_NAME, AppState, CSRF_HEADER_NAME};

const MAX_IMAGE_BYTES: usize = 25 * 1024 * 1024;

fn err(status: actix_web::http::StatusCode, code: &str, message: &str) -> HttpResponse {
    HttpResponse::build(status).json(json!({ "error": code, "message": message }))
}

async fn check_admin(req: &HttpRequest, state: &AppState) -> Result<(), HttpResponse> {
    use actix_web::http::StatusCode;
    let token = req
        .headers()
        .get("cookie")
        .and_then(|v| v.to_str().ok())
        .and_then(|c| parse_cookie_value(c, ADMIN_COOKIE_NAME));
    let Some(token) = token else {
        return Err(err(
            StatusCode::UNAUTHORIZED,
            "unauthorized",
            "Authentication required.",
        ));
    };
    let hash = state.sha256_hex(&token);
    let session = pavelilava_persist::get_session(&state.pool, &hash)
        .await
        .map_err(|_| {
            err(
                StatusCode::INTERNAL_SERVER_ERROR,
                "db_error",
                "Session lookup failed.",
            )
        })?;
    let Some((_, _, _, csrf)) = session else {
        return Err(err(
            StatusCode::UNAUTHORIZED,
            "unauthorized",
            "Session expired or invalid.",
        ));
    };
    let supplied = req
        .headers()
        .get(CSRF_HEADER_NAME)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if supplied.is_empty() || supplied != csrf {
        return Err(err(
            StatusCode::FORBIDDEN,
            "invalid_csrf",
            "Invalid CSRF token.",
        ));
    }
    Ok(())
}

#[derive(Default)]
struct Form {
    fields: std::collections::HashMap<String, String>,
    file: Option<Vec<u8>>,
}

async fn read_form(payload: &mut Multipart) -> Result<Form, HttpResponse> {
    use actix_web::http::StatusCode;
    let mut form = Form::default();
    while let Some(Ok(mut field)) = payload.next().await {
        let name = field
            .content_disposition()
            .and_then(|cd| cd.get_name())
            .unwrap_or("")
            .to_owned();
        let is_file = field
            .content_disposition()
            .and_then(|cd| cd.get_filename())
            .is_some();
        let mut buf = Vec::new();
        while let Some(chunk) = field.next().await {
            let Ok(bytes) = chunk else {
                return Err(err(
                    StatusCode::BAD_REQUEST,
                    "read_error",
                    "Could not read upload.",
                ));
            };
            if buf.len() + bytes.len() > MAX_IMAGE_BYTES {
                return Err(err(
                    StatusCode::PAYLOAD_TOO_LARGE,
                    "file_too_large",
                    "Image must be 25 MB or smaller.",
                ));
            }
            buf.extend_from_slice(&bytes);
        }
        if is_file || name == "file" {
            if !buf.is_empty() {
                form.file = Some(buf);
            }
        } else {
            form.fields
                .insert(name, String::from_utf8_lossy(&buf).trim().to_owned());
        }
    }
    Ok(form)
}

struct Stored {
    key: String,
    width: i32,
    height: i32,
    max_width: i32,
}

fn store_image(state: &AppState, bytes: &[u8], stem_hint: &str) -> Result<Stored, HttpResponse> {
    use actix_web::http::StatusCode;
    if !matches!(
        detect_allowed_mime(bytes),
        Some("image/jpeg" | "image/png" | "image/webp")
    ) {
        return Err(err(
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_file_type",
            "Only JPEG, PNG, and WebP images are accepted.",
        ));
    }
    let mut reader = ImageReader::new(Cursor::new(bytes))
        .with_guessed_format()
        .map_err(|_| {
            err(
                StatusCode::UNPROCESSABLE_ENTITY,
                "invalid_image",
                "Could not read image.",
            )
        })?;
    let mut limits = image::Limits::default();
    limits.max_image_width = Some(12000);
    limits.max_image_height = Some(12000);
    reader.limits(limits);
    let mut img = reader.decode().map_err(|_| {
        err(
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_image",
            "Could not decode image.",
        )
    })?;
    if let Ok(exif_reader) = ImageReader::new(Cursor::new(bytes)).with_guessed_format()
        && let Ok(mut decoder) = exif_reader.into_decoder()
        && let Ok(orientation) = image::ImageDecoder::orientation(&mut decoder)
    {
        img.apply_orientation(orientation);
    }
    let img = img.to_rgb8();
    let (bw, bh) = img.dimensions();
    let hint = slugify(stem_hint);
    let stem = format!(
        "{}{}{}",
        if hint.is_empty() {
            "upload"
        } else {
            hint.as_str()
        },
        if hint.is_empty() { "" } else { "-" },
        &Uuid::new_v4().simple().to_string()[..10]
    );
    let dir = state.uploads_dir.join("works");
    std::fs::create_dir_all(&dir).map_err(|_| {
        err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "io_error",
            "Upload storage unavailable.",
        )
    })?;
    let save_webp = |target: u32, suffix: &str| -> Result<(), HttpResponse> {
        let tw = target.min(bw).max(1);
        let resized = if tw == bw {
            img.clone()
        } else {
            image::imageops::resize(
                &img,
                tw,
                ((bh as f64) * (tw as f64) / (bw as f64)).round().max(1.0) as u32,
                image::imageops::FilterType::Lanczos3,
            )
        };
        resized
            .save_with_format(
                dir.join(format!("{stem}{suffix}")),
                image::ImageFormat::WebP,
            )
            .map_err(|_| {
                err(
                    StatusCode::INTERNAL_SERVER_ERROR,
                    "io_error",
                    "Could not write image.",
                )
            })
    };
    save_webp(480, "-480.webp")?;
    
    if bw > 480 {
        save_webp(1080, "-1080.webp")?;
    }
    let max_width = if bw > 1080 {
        save_webp(1920, "-full.webp")?;
        1920.min(bw)
    } else if bw > 480 {
        1080
    } else {
        480
    };
    let jw = bw.min(1200);
    let jpg = if jw == bw {
        img.clone()
    } else {
        image::imageops::resize(
            &img,
            jw,
            ((bh as f64) * (jw as f64) / (bw as f64)).round().max(1.0) as u32,
            image::imageops::FilterType::Lanczos3,
        )
    };
    jpg.save_with_format(dir.join(format!("{stem}.jpg")), image::ImageFormat::Jpeg)
        .map_err(|_| {
            err(
                StatusCode::INTERNAL_SERVER_ERROR,
                "io_error",
                "Could not write image.",
            )
        })?;
    Ok(Stored {
        key: format!("/api/uploads/works/{stem}"),
        width: bw as i32,
        height: bh as i32,
        max_width: max_width as i32,
    })
}

fn i18n_from(form: &Form, prefix: &str) -> I18nText {
    let get = |l: &str| {
        form.fields
            .get(&format!("{prefix}_{l}"))
            .cloned()
            .unwrap_or_default()
    };
    I18nText::new(&get("en"), &get("fr"), &get("nl"), &get("ru"))
}

/// POST /admin/artworks/{id}/image (multipart, field "file")
pub async fn replace_artwork_image(
    req: HttpRequest,
    path: web::Path<Uuid>,
    mut payload: Multipart,
    state: web::Data<AppState>,
) -> HttpResponse {
    use actix_web::http::StatusCode;
    if let Err(r) = check_admin(&req, &state).await {
        return r;
    }
    let id = path.into_inner();
    let form = match read_form(&mut payload).await {
        Ok(f) => f,
        Err(r) => return r,
    };
    let Some(bytes) = form.file else {
        return err(
            StatusCode::BAD_REQUEST,
            "missing_file",
            "Choose an image file.",
        );
    };
    let slug: Option<String> = sqlx::query_scalar("SELECT slug FROM artworks WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
    let Some(slug) = slug else {
        return err(StatusCode::NOT_FOUND, "not_found", "Artwork not found.");
    };
    let stored = match store_image(&state, &bytes, &slug) {
        Ok(s) => s,
        Err(r) => return r,
    };
    let old: Option<String> = sqlx::query_scalar(
        "SELECT storage_key FROM artwork_media WHERE artwork_id = $1 AND role = 'primary' ORDER BY sort_order LIMIT 1",
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let title: serde_json::Value =
        sqlx::query_scalar("SELECT title_i18n FROM artworks WHERE id = $1")
            .bind(id)
            .fetch_one(&state.pool)
            .await
            .unwrap_or(json!({}));
    let res = if old.is_some() {
        sqlx::query(
            "UPDATE artwork_media SET storage_key = $2, width = $3, height = $4, max_width = $5, mime = 'image/webp'
             WHERE artwork_id = $1 AND role = 'primary'",
        )
        .bind(id)
        .bind(&stored.key)
        .bind(stored.width)
        .bind(stored.height)
        .bind(stored.max_width)
        .execute(&state.pool)
        .await
        .map(|_| ())
    } else {
        sqlx::query(
            "INSERT INTO artwork_media (artwork_id, role, storage_key, width, height, max_width, mime, alt_i18n, sort_order)
             VALUES ($1, 'primary', $2, $3, $4, $5, 'image/webp', $6, 0)",
        )
        .bind(id)
        .bind(&stored.key)
        .bind(stored.width)
        .bind(stored.height)
        .bind(stored.max_width)
        .bind(title)
        .execute(&state.pool)
        .await
        .map(|_| ())
    };
    if let Err(e) = res {
        remove_uploaded_files(&state, &stored.key);
        return err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "db_error",
            &e.to_string(),
        );
    }
    if let Some(old_key) = old
        && old_key != stored.key
    {
        let used: i64 = sqlx::query_scalar(
            "SELECT (SELECT COUNT(*) FROM slides WHERE image_key = $1)
                  + (SELECT COUNT(*) FROM artwork_media WHERE storage_key = $1)",
        )
        .bind(&old_key)
        .fetch_one(&state.pool)
        .await
        .unwrap_or(1);
        if used == 0 {
            remove_uploaded_files(&state, &old_key);
        }
    }
    HttpResponse::Ok().json(json!({ "ok": true, "storage_key": stored.key }))
}

/// POST /admin/slides (multipart): optional "file", or "artwork_id" to reuse an artwork image.
pub async fn create_slide(
    req: HttpRequest,
    mut payload: Multipart,
    state: web::Data<AppState>,
) -> HttpResponse {
    use actix_web::http::StatusCode;
    if let Err(r) = check_admin(&req, &state).await {
        return r;
    }
    let form = match read_form(&mut payload).await {
        Ok(f) => f,
        Err(r) => return r,
    };
    let headline = i18n_from(&form, "headline");
    if headline.en.trim().is_empty() {
        return err(
            StatusCode::UNPROCESSABLE_ENTITY,
            "missing_headline",
            "English headline is required.",
        );
    }
    let subtitle = i18n_from(&form, "subtitle");
    let caption = i18n_from(&form, "caption");
    let cta = form
        .fields
        .get("cta_route")
        .map(|s| s.trim().to_owned())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "/works".to_owned());
    if !cta.starts_with('/') || cta.starts_with("//") || cta.contains(':') {
        return err(
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_link",
            "Link must be a site path starting with /.",
        );
    }
    let mut artwork_id: Option<Uuid> = None;
    let (key, max_width, uploaded) = if let Some(bytes) = &form.file {
        match store_image(&state, bytes, "hero") {
            Ok(s) => (s.key, s.max_width, true),
            Err(r) => return r,
        }
    } else if let Some(aid) = form
        .fields
        .get("artwork_id")
        .and_then(|s| Uuid::parse_str(s).ok())
    {
        let media: Option<(String, i32)> = sqlx::query_as(
            "SELECT storage_key, max_width FROM artwork_media WHERE artwork_id = $1 AND role = 'primary' ORDER BY sort_order LIMIT 1",
        )
        .bind(aid)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
        let Some((k, mw)) = media else {
            return err(
                StatusCode::UNPROCESSABLE_ENTITY,
                "no_image",
                "That artwork has no image.",
            );
        };
        artwork_id = Some(aid);
        (k, mw, false)
    } else {
        return err(
            StatusCode::BAD_REQUEST,
            "missing_file",
            "Upload an image or pick an artwork.",
        );
    };
    let sort: i32 = sqlx::query_scalar("SELECT COALESCE(MAX(sort_order), 0) + 1 FROM slides")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(1);
    let res: Result<Uuid, sqlx::Error> = sqlx::query_scalar(
        "INSERT INTO slides (artwork_id, image_key, image_max_width, headline_i18n, subtitle_i18n, caption_i18n, cta_route, sort_order, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE) RETURNING id",
    )
    .bind(artwork_id)
    .bind(&key)
    .bind(max_width)
    .bind(serde_json::to_value(&headline).unwrap_or(json!({})))
    .bind(serde_json::to_value(&subtitle).unwrap_or(json!({})))
    .bind(serde_json::to_value(&caption).unwrap_or(json!({})))
    .bind(&cta)
    .bind(sort)
    .fetch_one(&state.pool)
    .await;
    match res {
        Ok(id) => HttpResponse::Created().json(json!({ "ok": true, "id": id })),
        Err(e) => {
            if uploaded {
                remove_uploaded_files(&state, &key);
            }
            err(
                StatusCode::INTERNAL_SERVER_ERROR,
                "db_error",
                &e.to_string(),
            )
        }
    }
}
