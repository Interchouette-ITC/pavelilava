//! Admin management endpoints: create and fully edit artworks, delete hero slides,
//! and delete inquiries together with their stored attachment files.

use std::collections::HashMap;

use pavelilava_domain::I18nText;
use serde::Deserialize;
use serde_json::json;
use serenade_http::{Request, Response};
use uuid::Uuid;

use crate::http_routes::{json_err, json_response, require_admin};
use crate::state::AppState;

#[derive(Deserialize, Default)]
pub(crate) struct ArtworkInput {
    pub slug: Option<String>,
    pub reference_code: Option<String>,
    pub collection_slug: Option<String>,
    pub title_i18n: Option<I18nText>,
    pub story_i18n: Option<I18nText>,
    pub medium_i18n: Option<I18nText>,
    /// Year: absent = unchanged, null = clear, number = set.
    #[serde(default, deserialize_with = "double_option")]
    pub year: Option<Option<i32>>,
    pub surface: Option<String>,
    pub for_sale: Option<bool>,
    pub availability: Option<String>,
    pub price_label: Option<String>,
    pub published: Option<bool>,
}

fn double_option<'de, D>(de: D) -> Result<Option<Option<i32>>, D::Error>
where
    D: serde::Deserializer<'de>,
{
    Option::<i32>::deserialize(de).map(Some)
}

pub(crate) fn slugify(raw: &str) -> String {
    let mut out = String::new();
    let mut dash = false;
    for c in raw.trim().to_lowercase().chars() {
        let c = match c {
            'à' | 'á' | 'â' | 'ä' => 'a',
            'é' | 'è' | 'ê' | 'ë' => 'e',
            'î' | 'ï' => 'i',
            'ô' | 'ö' => 'o',
            'ù' | 'û' | 'ü' => 'u',
            'ç' => 'c',
            other => other,
        };
        if c.is_ascii_alphanumeric() {
            out.push(c);
            dash = false;
        } else if !dash && !out.is_empty() {
            out.push('-');
            dash = true;
        }
    }
    out.trim_matches('-').chars().take(80).collect()
}

fn valid_availability(av: &str) -> bool {
    matches!(av, "available" | "sold" | "on_request" | "not_for_sale")
}

async fn collection_id(state: &AppState, slug: &str) -> Result<Option<Option<Uuid>>, Response> {
    if slug.trim().is_empty() {
        return Ok(Some(None));
    }
    let id: Option<Uuid> = sqlx::query_scalar("SELECT id FROM collections WHERE slug = $1")
        .bind(slug.trim())
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| json_err(500, "db_error", &e.to_string()))?;
    Ok(id.map(Some))
}

fn i18n_json(t: &I18nText) -> Result<serde_json::Value, Response> {
    serde_json::to_value(t).map_err(|e| json_err(500, "encode_error", &e.to_string()))
}

/// POST /admin/artworks — create a new artwork (optionally listed in the showroom).
pub(crate) async fn create_artwork(req: &Request, state: &AppState) -> Response {
    if let Err(resp) = require_admin(req, state, true).await {
        return resp;
    }
    let Ok(input) = serde_json::from_slice::<ArtworkInput>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid artwork payload.");
    };
    let title = input
        .title_i18n
        .clone()
        .unwrap_or(I18nText::new("", "", "", ""));
    if title.en.trim().is_empty() {
        return json_err(422, "missing_title", "English title is required.");
    }
    let slug = slugify(
        input
            .slug
            .as_deref()
            .filter(|s| !s.trim().is_empty())
            .unwrap_or(&title.en),
    );
    if slug.is_empty() {
        return json_err(
            422,
            "invalid_slug",
            "Could not derive a slug from the title.",
        );
    }
    let reference = input
        .reference_code
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
        .unwrap_or_else(|| {
            format!(
                "PI-NEW-{}",
                Uuid::new_v4().simple().to_string()[..6].to_ascii_uppercase()
            )
        });
    let availability = input.availability.clone().unwrap_or_else(|| {
        if input.for_sale.unwrap_or(false) {
            "on_request".to_owned()
        } else {
            "not_for_sale".to_owned()
        }
    });
    if !valid_availability(&availability) {
        return json_err(422, "invalid_availability", "Invalid availability value.");
    }
    let col = match collection_id(state, input.collection_slug.as_deref().unwrap_or("")).await {
        Ok(Some(c)) => c,
        Ok(None) => return json_err(422, "unknown_collection", "Unknown collection."),
        Err(r) => return r,
    };
    let exists: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM artworks WHERE slug = $1 OR reference_code = $2")
            .bind(&slug)
            .bind(&reference)
            .fetch_one(&state.pool)
            .await
            .unwrap_or(0);
    if exists > 0 {
        return json_err(
            409,
            "duplicate",
            "An artwork with this slug or reference already exists.",
        );
    }
    let story = input
        .story_i18n
        .clone()
        .unwrap_or(I18nText::new("", "", "", ""));
    let medium = input
        .medium_i18n
        .clone()
        .unwrap_or(I18nText::new("", "", "", ""));
    let sort: i32 = sqlx::query_scalar("SELECT COALESCE(MAX(sort_order), 0) + 1 FROM artworks")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(100);
    let res: Result<Uuid, sqlx::Error> = sqlx::query_scalar(
        "INSERT INTO artworks (slug, reference_code, collection_id, title_i18n, story_i18n, medium_i18n,
            year, surface, for_sale, availability, price_label, sort_order, published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id",
    )
    .bind(&slug)
    .bind(&reference)
    .bind(col)
    .bind(i18n_json(&title).unwrap_or(json!({})))
    .bind(i18n_json(&story).unwrap_or(json!({})))
    .bind(i18n_json(&medium).unwrap_or(json!({})))
    .bind(input.year.flatten())
    .bind(input.surface.as_deref())
    .bind(input.for_sale.unwrap_or(false))
    .bind(&availability)
    .bind(input.price_label.as_deref().map(str::trim).filter(|s| !s.is_empty()))
    .bind(sort)
    .bind(input.published.unwrap_or(true))
    .fetch_one(&state.pool)
    .await;
    match res {
        Ok(id) => json_response(201, &json!({ "ok": true, "id": id, "slug": slug })),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

/// PUT /admin/artworks/{id}/details — edit titles, captions, medium, year, collection, etc.
pub(crate) async fn update_artwork_details(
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
    let Ok(input) = serde_json::from_slice::<ArtworkInput>(req.body()) else {
        return json_err(400, "invalid_json", "Invalid artwork payload.");
    };
    if let Some(t) = &input.title_i18n
        && t.en.trim().is_empty()
    {
        return json_err(422, "missing_title", "English title is required.");
    }
    if let Some(av) = &input.availability
        && !valid_availability(av)
    {
        return json_err(422, "invalid_availability", "Invalid availability value.");
    }
    let (set_collection, col) = match &input.collection_slug {
        Some(slug) => match collection_id(state, slug).await {
            Ok(Some(c)) => (true, c),
            Ok(None) => return json_err(422, "unknown_collection", "Unknown collection."),
            Err(r) => return r,
        },
        None => (false, None),
    };
    let reference = input
        .reference_code
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned);
    if let Some(r) = &reference {
        let clash: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM artworks WHERE reference_code = $1 AND id <> $2",
        )
        .bind(r)
        .bind(id)
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
        if clash > 0 {
            return json_err(
                409,
                "duplicate",
                "Another artwork already uses this reference.",
            );
        }
    }
    let title = input.title_i18n.as_ref().and_then(|t| i18n_json(t).ok());
    let story = input.story_i18n.as_ref().and_then(|t| i18n_json(t).ok());
    let medium = input.medium_i18n.as_ref().and_then(|t| i18n_json(t).ok());
    let res = sqlx::query(
        "UPDATE artworks SET
            reference_code = COALESCE($2, reference_code),
            collection_id = CASE WHEN $3 THEN $4 ELSE collection_id END,
            title_i18n = COALESCE($5, title_i18n),
            story_i18n = COALESCE($6, story_i18n),
            medium_i18n = COALESCE($7, medium_i18n),
            year = CASE WHEN $8 THEN $9 ELSE year END,
            surface = COALESCE($10, surface),
            for_sale = COALESCE($11, for_sale),
            availability = COALESCE($12, availability),
            price_label = CASE WHEN $13 THEN NULLIF($14, '') ELSE price_label END,
            published = COALESCE($15, published),
            updated_at = now()
         WHERE id = $1",
    )
    .bind(id)
    .bind(reference)
    .bind(set_collection)
    .bind(col)
    .bind(title)
    .bind(story)
    .bind(medium)
    .bind(input.year.is_some())
    .bind(input.year.flatten())
    .bind(input.surface.as_deref())
    .bind(input.for_sale)
    .bind(input.availability.as_deref())
    .bind(input.price_label.is_some())
    .bind(input.price_label.as_deref().map(str::trim).unwrap_or(""))
    .bind(input.published)
    .execute(&state.pool)
    .await;
    match res {
        Ok(r) if r.rows_affected() > 0 => json_response(200, &json!({ "ok": true, "id": id })),
        Ok(_) => json_err(404, "not_found", "Artwork not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

/// Removes generated files for an uploaded image key (/api/uploads/works/<stem>).
pub(crate) fn remove_uploaded_files(state: &AppState, key: &str) {
    let Some(stem) = key.strip_prefix("/api/uploads/works/") else {
        return;
    };
    if stem.is_empty() || !stem.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
        return;
    }
    let dir = state.uploads_dir.join("works");
    for suffix in ["-480.webp", "-1080.webp", "-full.webp", ".jpg"] {
        let _ = std::fs::remove_file(dir.join(format!("{stem}{suffix}")));
    }
}

/// DELETE /admin/slides/{id}
pub(crate) async fn delete_slide(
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
    let key: Result<Option<String>, sqlx::Error> =
        sqlx::query_scalar("DELETE FROM slides WHERE id = $1 RETURNING image_key")
            .bind(id)
            .fetch_optional(&state.pool)
            .await;
    match key {
        Ok(Some(k)) => {
            let still_used: i64 = sqlx::query_scalar(
                "SELECT (SELECT COUNT(*) FROM slides WHERE image_key = $1)
                      + (SELECT COUNT(*) FROM artwork_media WHERE storage_key = $1)",
            )
            .bind(&k)
            .fetch_one(&state.pool)
            .await
            .unwrap_or(1);
            if still_used == 0 {
                remove_uploaded_files(state, &k);
            }
            json_response(200, &json!({ "ok": true }))
        }
        Ok(None) => json_err(404, "not_found", "Slide not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}

/// DELETE /admin/inquiries/{id} — deletes the inquiry, its attachment rows and files.
pub(crate) async fn delete_inquiry(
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
    let keys: Vec<String> = match sqlx::query_scalar(
        "SELECT storage_key FROM inquiry_attachments WHERE inquiry_id = $1",
    )
    .bind(id)
    .fetch_all(&state.pool)
    .await
    {
        Ok(k) => k,
        Err(e) => return json_err(500, "db_error", &e.to_string()),
    };
    match sqlx::query("DELETE FROM inquiries WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
    {
        Ok(r) if r.rows_affected() > 0 => {
            let dir = state.uploads_dir.join("inquiries");
            for k in keys {
                let name = pavelilava_domain::sanitize_filename(&k);
                let _ = std::fs::remove_file(dir.join(name));
            }
            json_response(200, &json!({ "ok": true }))
        }
        Ok(_) => json_err(404, "not_found", "Inquiry not found."),
        Err(e) => json_err(500, "db_error", &e.to_string()),
    }
}
