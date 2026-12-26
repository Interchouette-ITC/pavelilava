//! Dynamic sitemap.xml for search engines, built from the published catalogue.

use std::env;
use std::fmt::Write as _;

use actix_web::{HttpResponse, web};

use crate::state::AppState;

const LOCALES: [&str; 4] = ["en", "fr", "nl", "ru"];
const STATIC_PAGES: [&str; 8] = [
    "",
    "works",
    "showroom",
    "commissions",
    "process",
    "about",
    "contact",
    "legal",
];

fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

fn public_base() -> String {
    env::var("PUBLIC_URL")
        .ok()
        .map(|v| v.trim().trim_end_matches('/').to_owned())
        .filter(|v| v.starts_with("http://") || v.starts_with("https://"))
        .unwrap_or_else(|| "https://pavelilava.devs.surf".to_owned())
}

/// One page that exists in every language: emits one <url> per language with hreflang alternates.
fn push_localized(out: &mut String, base: &str, rest: &str, lastmod: Option<&str>) {
    let suffix = if rest.is_empty() {
        String::new()
    } else {
        format!("/{rest}")
    };
    for loc in LOCALES {
        let _ = writeln!(out, "  <url>");
        let _ = writeln!(out, "    <loc>{base}/{loc}{suffix}</loc>");
        for alt in LOCALES {
            let _ = writeln!(
                out,
                "    <xhtml:link rel=\"alternate\" hreflang=\"{alt}\" href=\"{base}/{alt}{suffix}\"/>"
            );
        }
        let _ = writeln!(
            out,
            "    <xhtml:link rel=\"alternate\" hreflang=\"x-default\" href=\"{base}/en{suffix}\"/>"
        );
        if let Some(lm) = lastmod {
            let _ = writeln!(out, "    <lastmod>{lm}</lastmod>");
        }
        let _ = writeln!(out, "  </url>");
    }
}

pub async fn sitemap(state: web::Data<AppState>) -> HttpResponse {
    let base = xml_escape(&public_base());
    let mut out = String::with_capacity(64 * 1024);
    out.push_str("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
    out.push_str(
        "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:xhtml=\"http://www.w3.org/1999/xhtml\">\n",
    );
    for page in STATIC_PAGES {
        push_localized(&mut out, &base, page, None);
    }
    match pavelilava_persist::list_artworks(&state.pool, None, false, None, true).await {
        Ok(list) => {
            for art in list {
                let slug: String = art
                    .slug
                    .chars()
                    .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
                    .collect();
                if slug.is_empty() {
                    continue;
                }
                let lastmod = art.updated_at.format("%Y-%m-%d").to_string();
                push_localized(&mut out, &base, &format!("works/{slug}"), Some(&lastmod));
            }
        }
        Err(e) => {
            tracing::warn!("sitemap: could not list artworks: {e}");
        }
    }
    let _ = writeln!(out, "  <url>\n    <loc>{base}/wall/</loc>\n  </url>");
    out.push_str("</urlset>\n");
    HttpResponse::Ok()
        .content_type("application/xml; charset=utf-8")
        .insert_header(("Cache-Control", "public, max-age=3600"))
        .body(out)
}
