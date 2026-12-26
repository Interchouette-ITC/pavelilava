//! Serenade AsyncHttpKernel routes for public catalog, inquiries, and admin back-office.

use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Arc;

use chrono::{Duration, Utc};
use pavelilava_domain::{
    ArtworkAvailability, CreateInquiryInput, INQUIRY_STATUSES, validate_inquiry,
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use serenade_http::{
    AsyncHttpKernel, AsyncRequestIdMiddleware, HttpCacheHeaders, Method, Request, Response, Route,
    RouteCollection, UrlMatcher, box_future, etag, maybe_not_modified,
};
use serenade_rate_limiter::{ConsumeOrExceedError, consume_or_exceed, too_many_requests};
use serenade_security::{CsrfTokenManager, PasswordHasher};
use serenade_session::{generate_session_id, parse_cookie_value};
use uuid::Uuid;

use crate::mailer::{build_inquiry_email, send_sync};
use crate::state::{ADMIN_COOKIE_NAME, AppState, CSRF_HEADER_NAME, query_param};

pub(crate) fn json_response(status: u16, body: &impl Serialize) -> Response {
    match serde_json::to_string(body) {
        Ok(s) => Response::new(status)
            .with_body(s.into_bytes())
            .with_header("content-type", "application/json; charset=utf-8"),
        Err(_) => Response::new(500)
            .with_body(br#"{"error":"serialization_failed"}"#.to_vec())
            .with_header("content-type", "application/json; charset=utf-8"),
    }
}

pub(crate) fn json_err(status: u16, code: &str, message: &str) -> Response {
    json_response(status, &json!({ "error": code, "message": message }))
}

fn client_ip(req: &Request) -> String {
    if let Some(xff) = req.headers().get("x-forwarded-for")
        && let Some(first) = xff.split(',').next()
    {
        let trimmed = first.trim();
        if !trimmed.is_empty() {
            return trimmed.to_owned();
        }
    }
    req.headers().get("x-real-ip").unwrap_or("local").to_owned()
}

fn extract_session_token(req: &Request) -> Option<String> {
    let header = req.headers().get("cookie")?;
    parse_cookie_value(header, ADMIN_COOKIE_NAME)
}

pub(crate) async fn require_admin(
    req: &Request,
    state: &AppState,
    check_csrf: bool,
) -> Result<(Uuid, String, String, String), Response> {
    let Some(token) = extract_session_token(req) else {
        return Err(json_err(401, "unauthorized", "Authentication required."));
    };
    let hash = state.sha256_hex(&token);
    let session = pavelilava_persist::get_session(&state.pool, &hash)
        .await
        .map_err(|e| json_err(500, "db_error", &e.to_string()))?;
    let Some((uid, email, role, csrf)) = session else {
        return Err(json_err(401, "unauthorized", "Session expired or invalid."));
    };
    if check_csrf {
        let supplied = req.headers().get(CSRF_HEADER_NAME).unwrap_or("");
        if supplied.is_empty() || supplied != csrf {
            return Err(json_err(403, "invalid_csrf", "Invalid CSRF token."));
        }
    }
    Ok((uid, email, role, csrf))
}

fn build_cookie_header(token: &str, max_age_secs: i64, secure: bool) -> String {
    let sec = if secure { "; Secure" } else { "" };
    format!(
        "{ADMIN_COOKIE_NAME}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age_secs}{sec}"
    )
}

/// Builds the complete Serenade AsyncHttpKernel for the API.
pub fn build_kernel(state: AppState) -> AsyncHttpKernel {
    let mut routes = RouteCollection::new();
    let _ = routes.add(Route::new("healthz", "/healthz", vec![Method::Get]));
    let _ = routes.add(Route::new("collections", "/collections", vec![Method::Get]));
    let _ = routes.add(Route::new("artworks", "/artworks", vec![Method::Get]));
    let _ = routes.add(Route::new(
        "artwork_detail",
        "/artworks/{slug}",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new("slides", "/slides", vec![Method::Get]));
    let _ = routes.add(Route::new(
        "settings_public",
        "/settings/public",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new("inquiry_json", "/inquiries", vec![Method::Post]));
    let _ = routes.add(Route::new(
        "admin_login",
        "/admin/login",
        vec![Method::Post],
    ));
    let _ = routes.add(Route::new(
        "admin_logout",
        "/admin/logout",
        vec![Method::Post],
    ));
    let _ = routes.add(Route::new("admin_me", "/admin/me", vec![Method::Get]));
    let _ = routes.add(Route::new(
        "admin_artworks",
        "/admin/artworks",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new(
        "admin_artwork_patch",
        "/admin/artworks/{id}",
        vec![Method::Patch],
    ));
    let _ = routes.add(Route::new(
        "admin_artwork_delete",
        "/admin/artworks/{id}",
        vec![Method::Delete],
    ));
    let _ = routes.add(Route::new(
        "admin_slides",
        "/admin/slides",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new(
        "admin_slide_patch",
        "/admin/slides/{id}",
        vec![Method::Patch],
    ));
    let _ = routes.add(Route::new(
        "admin_inquiries",
        "/admin/inquiries",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new(
        "admin_inquiry_patch",
        "/admin/inquiries/{id}",
        vec![Method::Patch],
    ));
    let _ = routes.add(Route::new(
        "admin_inquiry_retry",
        "/admin/inquiries/{id}/retry-email",
        vec![Method::Post],
    ));
    let _ = routes.add(Route::new(
        "admin_settings",
        "/admin/settings",
        vec![Method::Get],
    ));
    let _ = routes.add(Route::new(
        "admin_artwork_create",
        "/admin/artworks",
        vec![Method::Post],
    ));
    let _ = routes.add(Route::new(
        "admin_artwork_details",
        "/admin/artworks/{id}/details",
        vec![Method::Put],
    ));
    let _ = routes.add(Route::new(
        "admin_slide_delete",
        "/admin/slides/{id}",
        vec![Method::Delete],
    ));
    let _ = routes.add(Route::new(
        "admin_inquiry_delete",
        "/admin/inquiries/{id}",
        vec![Method::Delete],
    ));
    let _ = routes.add(Route::new(
        "admin_setting_put",
        "/admin/settings/{key}",
        vec![Method::Put],
    ));
    let matcher = Arc::new(UrlMatcher::new(routes));

    let mut kernel = AsyncHttpKernel::from_async_fn(move |req: &mut Request| {
        let state = state.clone();
        let matcher = Arc::clone(&matcher);
        box_future(async move {
            let matched = match matcher.apply(req) {
                Ok(m) => m,
                Err(_) => return Ok(json_err(404, "not_found", "Endpoint not found.")),
            };
            Ok(dispatch_route(req, matched.route_name(), matched.parameters(), state).await)
        })
    });
    kernel.push_middleware(AsyncRequestIdMiddleware);
    kernel
}

async fn dispatch_route(
    req: &Request,
    route_name: &str,
    params: &HashMap<String, String>,
    state: AppState,
) -> Response {
    let raw_query = req.query().unwrap_or("").to_owned();

    match route_name {
        "healthz" => {
            let db_ok = sqlx::query_scalar::<_, i32>("SELECT 1")
                .fetch_one(&state.pool)
                .await
                .is_ok();
            let status = if db_ok { 200 } else { 503 };
            json_response(
                status,
                &json!({
                    "status": if db_ok { "ok" } else { "degraded" },
                    "db": db_ok,
                    "mailDeliveryEnabled": state.mail_config.is_delivery_enabled(),
                    "mailTransport": match state.mail_config.backend {
                        crate::mailer::MailBackend::Null => "null",
                        crate::mailer::MailBackend::File(_) => "file",
                        crate::mailer::MailBackend::Smtp { .. } => "smtp",
                    }
                }),
            )
        }
        "collections" => match pavelilava_persist::list_collections(&state.pool, true).await {
            Ok(list) => with_etag(req, &state, json_response(200, &list)),
            Err(e) => json_err(500, "db_error", &e.to_string()),
        },
        "artworks" => {
            let col = query_param(&raw_query, "collection").filter(|s| !s.is_empty());
            let for_sale =
                query_param(&raw_query, "for_sale").is_some_and(|v| v == "true" || v == "1");
            let avail = query_param(&raw_query, "availability").filter(|s| !s.is_empty());
            match pavelilava_persist::list_artworks(
                &state.pool,
                col.as_deref(),
                for_sale,
                avail.as_deref(),
                true,
            )
            .await
            {
                Ok(list) => with_etag(req, &state, json_response(200, &list)),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            }
        }
        "artwork_detail" => {
            let slug = params.get("slug").map_or("", String::as_str);
            match pavelilava_persist::get_artwork_by_slug(&state.pool, slug, true).await {
                Ok(Some(a)) => with_etag(req, &state, json_response(200, &a)),
                Ok(None) => json_err(404, "not_found", "Artwork not found."),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            }
        }
        "slides" => match pavelilava_persist::list_slides(&state.pool, true).await {
            Ok(list) => with_etag(req, &state, json_response(200, &list)),
            Err(e) => json_err(500, "db_error", &e.to_string()),
        },
        "settings_public" => match pavelilava_persist::load_site_settings(&state.pool).await {
            Ok(map) => {
                let mut filtered = HashMap::new();
                for k in ["publisher", "artist_cities", "wall"] {
                    if let Some(v) = map.get(k) {
                        let mut v = v.clone();
                        // The publisher VAT number is never exposed publicly.
                        if k == "publisher"
                            && let Some(obj) = v.as_object_mut()
                        {
                            obj.remove("vatId");
                        }
                        filtered.insert(k.to_owned(), v);
                    }
                }
                filtered.insert(
                    "mailConfigured".to_owned(),
                    json!(state.mail_config.is_delivery_enabled()),
                );
                json_response(200, &filtered)
            }
            Err(e) => json_err(500, "db_error", &e.to_string()),
        },
        "inquiry_json" => handle_json_inquiry(req, &state).await,
        "admin_login" => handle_admin_login(req, &state).await,
        "admin_logout" => handle_admin_logout(req, &state).await,
        "admin_me" => match require_admin(req, &state, false).await {
            Ok((_, email, role, csrf)) => json_response(
                200,
                &json!({ "email": email, "role": role, "csrfToken": csrf }),
            ),
            Err(resp) => resp,
        },
        "admin_artworks" => match require_admin(req, &state, false).await {
            Ok(_) => match pavelilava_persist::list_artworks(&state.pool, None, false, None, false)
                .await
            {
                Ok(list) => json_response(200, &list),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            },
            Err(resp) => resp,
        },
        "admin_artwork_patch" => handle_admin_artwork_patch(req, params, &state).await,
        "admin_artwork_delete" => handle_admin_artwork_delete(req, params, &state).await,
        "admin_slides" => match require_admin(req, &state, false).await {
            Ok(_) => match pavelilava_persist::list_slides(&state.pool, false).await {
                Ok(list) => json_response(200, &list),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            },
            Err(resp) => resp,
        },
        "admin_slide_patch" => handle_admin_slide_patch(req, params, &state).await,
        "admin_inquiries" => match require_admin(req, &state, false).await {
            Ok(_) => match pavelilava_persist::list_inquiries(&state.pool).await {
                Ok(list) => json_response(200, &list),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            },
            Err(resp) => resp,
        },
        "admin_inquiry_patch" => handle_admin_inquiry_patch(req, params, &state).await,
        "admin_inquiry_retry" => handle_admin_inquiry_retry(req, params, &state).await,
        "admin_settings" => match require_admin(req, &state, false).await {
            Ok(_) => match pavelilava_persist::load_site_settings(&state.pool).await {
                Ok(map) => json_response(200, &map),
                Err(e) => json_err(500, "db_error", &e.to_string()),
            },
            Err(resp) => resp,
        },
        "admin_setting_put" => handle_admin_setting_put(req, params, &state).await,
        "admin_artwork_create" => crate::admin_manage::create_artwork(req, &state).await,
        "admin_artwork_details" => {
            crate::admin_manage::update_artwork_details(req, params, &state).await
        }
        "admin_slide_delete" => crate::admin_manage::delete_slide(req, params, &state).await,
        "admin_inquiry_delete" => crate::admin_manage::delete_inquiry(req, params, &state).await,
        _ => json_err(404, "not_found", "Endpoint not found."),
    }
}

fn with_etag(req: &Request, state: &AppState, response: Response) -> Response {
    let body_str = String::from_utf8_lossy(response.body());
    let tag = etag(&state.sha256_hex(&body_str)[..16]);
    let cached = HttpCacheHeaders::public_max_age(60)
        .with_etag(tag)
        .apply(response);
    maybe_not_modified(req, cached)
}

async fn handle_json_inquiry(req: &Request, state: &AppState) -> Response {
    let ip_key = state.sha256_hex(&client_ip(req));
    if let Ok(limiter) = state.inquiry_limiter.create(&ip_key)
        && let Err(ConsumeOrExceedError::Exceeded(ex)) = consume_or_exceed(&limiter, 1)
    {
        return too_many_requests(&ex.rate_limit);
    }
    let Ok(input) = serde_json::from_slice::<CreateInquiryInput>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid JSON payload.");
    };
    process_inquiry(state, input, Vec::new(), &ip_key).await
}

pub async fn process_inquiry(
    state: &AppState,
    mut input: CreateInquiryInput,
    attachments: Vec<(String, String, Vec<u8>)>,
    ip_hash: &str,
) -> Response {
    if !input.website.trim().is_empty() {
        return json_response(201, &json!({ "ok": true, "referenceCode": "PI-RECEIVED" }));
    }
    if let Some(started) = input.form_started_ms {
        let now_ms = Utc::now().timestamp_millis();
        if now_ms >= started && (now_ms - started) < 800 {
            return json_err(400, "too_fast", "Please take a moment before submitting.");
        }
    }
    input.country = input.country.trim().to_ascii_uppercase();
    let violations = validate_inquiry(&input);
    if !violations.is_empty() {
        let errs: Vec<Value> = violations
            .as_slice()
            .iter()
            .map(|v| json!({ "field": v.property_path, "message": v.message, "code": v.code }))
            .collect();
        return json_response(
            422,
            &json!({ "error": "validation_failed", "violations": errs }),
        );
    }
    let ref_code = format!(
        "INQ-{}-{}",
        Utc::now().format("%Y%m%d"),
        Uuid::new_v4().simple().to_string()[..6].to_ascii_uppercase()
    );
    let loc = pavelilava_domain::Locale::from_code(&input.locale);
    let inquiry_id = match pavelilava_persist::insert_inquiry(
        &state.pool,
        &ref_code,
        input.artwork_slug.as_deref().filter(|s| !s.is_empty()),
        &input.request_type,
        &input.client_type,
        input.name.trim(),
        input.company.as_deref().filter(|s| !s.trim().is_empty()),
        input.email.trim(),
        input.phone.as_deref().filter(|s| !s.trim().is_empty()),
        input.city.trim(),
        &input.country,
        input.width_m,
        input.height_m,
        input.surface.as_deref().filter(|s| !s.trim().is_empty()),
        input.timeline.as_deref().filter(|s| !s.trim().is_empty()),
        input.message.trim(),
        loc.as_str(),
        input.consent_gdpr,
        Some(ip_hash),
    )
    .await
    {
        Ok(id) => id,
        Err(e) => return json_err(500, "db_error", &e.to_string()),
    };

    let inq_dir = state.uploads_dir.join("inquiries");
    if !attachments.is_empty() {
        let _ = std::fs::create_dir_all(&inq_dir);
    }
    for (orig_name, mime, bytes) in &attachments {
        let key = format!(
            "{}-{}",
            Uuid::new_v4().simple(),
            pavelilava_domain::sanitize_filename(orig_name)
        );
        let path = inq_dir.join(&key);
        if std::fs::write(&path, bytes).is_ok() {
            let _ = pavelilava_persist::insert_inquiry_attachment(
                &state.pool,
                inquiry_id,
                &key,
                orig_name,
                mime,
                bytes.len() as i64,
            )
            .await;
        }
    }

    let mut email_status = "stored_mail_disabled";
    if state.mail_config.is_delivery_enabled() {
        match build_inquiry_email(
            &state.mail_config,
            &state.catalogues,
            &ref_code,
            &input,
            &attachments,
        ) {
            Ok(email) => {
                let backend = state.mail_config.backend.clone();
                match tokio::task::spawn_blocking(move || send_sync(&backend, &email)).await {
                    Ok(Ok(())) => {
                        let _ = pavelilava_persist::update_inquiry_email_status(
                            &state.pool,
                            inquiry_id,
                            Some(Utc::now()),
                            None,
                        )
                        .await;
                        email_status = "sent";
                    }
                    Ok(Err(err)) => {
                        tracing::warn!("inquiry mail dispatch failed: {err}");
                        let _ = pavelilava_persist::update_inquiry_email_status(
                            &state.pool,
                            inquiry_id,
                            None,
                            Some(&err),
                        )
                        .await;
                        email_status = "failed_stored";
                    }
                    Err(e) => {
                        let msg = e.to_string();
                        let _ = pavelilava_persist::update_inquiry_email_status(
                            &state.pool,
                            inquiry_id,
                            None,
                            Some(&msg),
                        )
                        .await;
                        email_status = "failed_stored";
                    }
                }
            }
            Err(err) => {
                let _ = pavelilava_persist::update_inquiry_email_status(
                    &state.pool,
                    inquiry_id,
                    None,
                    Some(&err),
                )
                .await;
                email_status = "failed_stored";
            }
        }
    }

    json_response(
        201,
        &json!({ "ok": true, "id": inquiry_id, "referenceCode": ref_code, "emailStatus": email_status }),
    )
}

#[derive(Deserialize)]
struct LoginBody {
    email: String,
    password: String,
}

async fn handle_admin_login(req: &Request, state: &AppState) -> Response {
    let ip_key = state.sha256_hex(&client_ip(req));
    if let Ok(limiter) = state.login_limiter.create(&ip_key)
        && let Err(ConsumeOrExceedError::Exceeded(ex)) = consume_or_exceed(&limiter, 1)
    {
        return too_many_requests(&ex.rate_limit);
    }
    let Ok(body) = serde_json::from_slice::<LoginBody>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid credentials payload.");
    };
    let found = pavelilava_persist::find_admin_by_email(&state.pool, body.email.trim())
        .await
        .ok()
        .flatten();
    let Some((uid, email, hash, role)) = found else {
        return json_err(401, "invalid_credentials", "Invalid email or password.");
    };
    if !state
        .password_hasher
        .verify(&hash, &body.password)
        .unwrap_or(false)
    {
        return json_err(401, "invalid_credentials", "Invalid email or password.");
    }
    let raw_token = generate_session_id().unwrap_or_else(|_| Uuid::new_v4().simple().to_string());
    let token_hash = state.sha256_hex(&raw_token);
    let csrf = state
        .csrf_manager
        .get_token("admin_api")
        .map(|t| t.value().to_owned())
        .unwrap_or_else(|_| Uuid::new_v4().simple().to_string());
    let expires = Utc::now() + Duration::days(7);
    if let Err(e) =
        pavelilava_persist::create_session(&state.pool, &token_hash, uid, &csrf, expires).await
    {
        return json_err(500, "db_error", &e.to_string());
    }
    json_response(
        200,
        &json!({ "email": email, "role": role, "csrfToken": csrf }),
    )
    .with_header(
        "set-cookie",
        build_cookie_header(&raw_token, 7 * 86_400, state.cookie_secure),
    )
}

async fn handle_admin_logout(req: &Request, state: &AppState) -> Response {
    if let Some(token) = extract_session_token(req) {
        let _ = pavelilava_persist::delete_session(&state.pool, &state.sha256_hex(&token)).await;
    }
    json_response(200, &json!({ "ok": true })).with_header(
        "set-cookie",
        build_cookie_header("", 0, state.cookie_secure),
    )
}

#[derive(Deserialize)]
struct ArtworkPatch {
    for_sale: Option<bool>,
    availability: Option<String>,
    published: Option<bool>,
    featured_hero: Option<bool>,
    price_label: Option<String>,
    width_cm: Option<f64>,
    height_cm: Option<f64>,
}

async fn handle_admin_artwork_patch(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(id) = Uuid::parse_str(params.get("id").map_or("", String::as_str)) else {
        return json_err(400, "invalid_id", "Invalid artwork UUID.");
    };
    let Ok(patch) = serde_json::from_slice::<ArtworkPatch>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid artwork update payload.");
    };
    if let Some(ref av) = patch.availability
        && !matches!(
            av.as_str(),
            "available" | "sold" | "on_request" | "not_for_sale"
        )
    {
        return json_err(422, "invalid_availability", "Invalid availability value.");
    }
    let res = sqlx::query(
        "UPDATE artworks SET
            for_sale = COALESCE($2, for_sale),
            availability = COALESCE($3, availability),
            published = COALESCE($4, published),
            featured_hero = COALESCE($5, featured_hero),
            price_label = COALESCE($6, price_label),
            width_cm = COALESCE($7, width_cm),
            height_cm = COALESCE($8, height_cm),
            updated_at = now()
         WHERE id = $1",
    )
    .bind(id)
    .bind(patch.for_sale)
    .bind(
        patch
            .availability
            .map(|s| ArtworkAvailability::from_db(&s).as_str().to_owned()),
    )
    .bind(patch.published)
    .bind(patch.featured_hero)
    .bind(patch.price_label)
    .bind(patch.width_cm)
    .bind(patch.height_cm)
    .execute(&state.pool)
    .await;
    match res {
        Ok(r) if r.rows_affected() > 0 => json_response(200, &json!({ "ok": true, "id": id })),
        Ok(_) => json_err(404, "not_found", "Artwork not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

async fn handle_admin_artwork_delete(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(id) = Uuid::parse_str(params.get("id").map_or("", String::as_str)) else {
        return json_err(400, "invalid_id", "Invalid artwork UUID.");
    };
    match sqlx::query("DELETE FROM artworks WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
    {
        Ok(r) if r.rows_affected() > 0 => json_response(200, &json!({ "ok": true })),
        Ok(_) => json_err(404, "not_found", "Artwork not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

#[derive(Deserialize)]
struct SlidePatch {
    active: Option<bool>,
    sort_order: Option<i32>,
}

async fn handle_admin_slide_patch(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(id) = Uuid::parse_str(params.get("id").map_or("", String::as_str)) else {
        return json_err(400, "invalid_id", "Invalid slide UUID.");
    };
    let Ok(patch) = serde_json::from_slice::<SlidePatch>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid slide update payload.");
    };
    match sqlx::query("UPDATE slides SET active = COALESCE($2, active), sort_order = COALESCE($3, sort_order) WHERE id = $1")
        .bind(id).bind(patch.active).bind(patch.sort_order).execute(&state.pool).await
    {
        Ok(r) if r.rows_affected() > 0 => json_response(200, &json!({ "ok": true })),
        Ok(_) => json_err(404, "not_found", "Slide not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

#[derive(Deserialize)]
struct InquiryPatch {
    status: String,
}

async fn handle_admin_inquiry_patch(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(id) = Uuid::parse_str(params.get("id").map_or("", String::as_str)) else {
        return json_err(400, "invalid_id", "Invalid inquiry UUID.");
    };
    let Ok(patch) = serde_json::from_slice::<InquiryPatch>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid payload.");
    };
    if !INQUIRY_STATUSES.contains(&patch.status.as_str()) {
        return json_err(422, "invalid_status", "Invalid inquiry status.");
    }
    match sqlx::query("UPDATE inquiries SET status = $2 WHERE id = $1")
        .bind(id)
        .bind(&patch.status)
        .execute(&state.pool)
        .await
    {
        Ok(r) if r.rows_affected() > 0 => json_response(200, &json!({ "ok": true })),
        Ok(_) => json_err(404, "not_found", "Inquiry not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

async fn handle_admin_inquiry_retry(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(id) = Uuid::parse_str(params.get("id").map_or("", String::as_str)) else {
        return json_err(400, "invalid_id", "Invalid inquiry UUID.");
    };
    let list = match pavelilava_persist::list_inquiries(&state.pool).await {
        Ok(l) => l,
        Err(e) => return json_err(500, "db_error", &e.to_string()),
    };
    let Some(inq) = list.into_iter().find(|i| i.id == id) else {
        return json_err(404, "not_found", "Inquiry not found.");
    };
    if !state.mail_config.is_delivery_enabled() {
        return json_err(400, "mail_disabled", "Mail transport is not configured.");
    }
    let input = CreateInquiryInput {
        request_type: inq.request_type,
        client_type: inq.client_type,
        artwork_slug: inq.artwork_slug,
        name: inq.name,
        company: inq.company,
        email: inq.email,
        phone: inq.phone,
        city: inq.city,
        country: inq.country,
        width_m: inq.width_m,
        height_m: inq.height_m,
        surface: inq.surface,
        timeline: inq.timeline,
        message: inq.message,
        locale: inq.locale,
        consent_gdpr: inq.consent_gdpr,
        ..Default::default()
    };
    let mut loaded_atts = Vec::new();
    for att in &inq.attachments {
        if let Ok(Some((key, orig, mime))) =
            pavelilava_persist::get_inquiry_attachment(&state.pool, id, att.id).await
        {
            let path = PathBuf::from(&state.uploads_dir)
                .join("inquiries")
                .join(key);
            if let Ok(bytes) = std::fs::read(path) {
                loaded_atts.push((orig, mime, bytes));
            }
        }
    }
    let email = match build_inquiry_email(
        &state.mail_config,
        &state.catalogues,
        &inq.reference_code,
        &input,
        &loaded_atts,
    ) {
        Ok(e) => e,
        Err(err) => return json_err(500, "email_build_failed", &err),
    };
    let backend = state.mail_config.backend.clone();
    match tokio::task::spawn_blocking(move || send_sync(&backend, &email)).await {
        Ok(Ok(())) => {
            let _ = pavelilava_persist::update_inquiry_email_status(
                &state.pool,
                id,
                Some(Utc::now()),
                None,
            )
            .await;
            json_response(200, &json!({ "ok": true, "emailStatus": "sent" }))
        }
        Ok(Err(err)) => {
            let _ =
                pavelilava_persist::update_inquiry_email_status(&state.pool, id, None, Some(&err))
                    .await;
            json_err(502, "email_send_failed", &err)
        }
        Err(e) => json_err(500, "task_failed", &e.to_string()),
    }
}

async fn handle_admin_setting_put(
    req: &Request,
    params: &HashMap<String, String>,
    state: &AppState,
) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let key = params.get("key").map_or("", String::as_str).trim();
    if !matches!(key, "publisher" | "artist_cities" | "wall") {
        return json_err(400, "invalid_key", "Setting key not editable.");
    }
    let Ok(val) = serde_json::from_slice::<Value>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid JSON body.");
    };
    match pavelilava_persist::upsert_site_setting(&state.pool, key, &val).await {
        Ok(()) => json_response(200, &json!({ "ok": true, "key": key })),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}
