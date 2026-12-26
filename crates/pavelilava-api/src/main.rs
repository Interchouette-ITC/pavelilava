//! Pavel Ilava artist site API server (Serenade AsyncHttpKernel over Actix-web).

mod admin_manage;
mod admin_uploads;
mod http_routes;
mod mailer;
mod seo;
mod state;
mod uploads;

use std::env;
use std::path::PathBuf;

use actix_files::Files;
use actix_web::{App, HttpRequest, HttpResponse, HttpServer, guard, web};
use serenade_http::AsyncHttpKernel;
use serenade_http_actix::{conversion_error, from_actix, to_actix};
use tracing::info;
use tracing_subscriber::{EnvFilter, fmt};

use crate::http_routes::build_kernel;
use crate::mailer::MailConfig;
use crate::state::AppState;
use crate::uploads::{download_inquiry_attachment, inquiry_multipart};

fn init_tracing() {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,actix_server=warn"));
    fmt()
        .with_env_filter(filter)
        .with_target(false)
        .with_ansi(true)
        .with_writer(std::io::stdout)
        .init();
}

async fn kernel_bridge(
    req: HttpRequest,
    body: web::Bytes,
    kernel: web::Data<AsyncHttpKernel>,
) -> HttpResponse {
    match from_actix(&req, body) {
        Ok(sreq) => to_actix(&kernel.handle(sreq).await),
        Err(e) => conversion_error(&e),
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    init_tracing();
    let bind = env::var("PAVELILAVA_BIND").unwrap_or_else(|_| "127.0.0.1:8081".to_owned());
    let uploads_dir =
        PathBuf::from(env::var("UPLOADS_DIR").unwrap_or_else(|_| "/app/uploads".to_owned()));
    let translations_dir = PathBuf::from(
        env::var("TRANSLATIONS_DIR").unwrap_or_else(|_| "/app/translations".to_owned()),
    );
    let cookie_secure =
        env::var("COOKIE_SECURE").is_ok_and(|v| v == "1" || v.eq_ignore_ascii_case("true"));
    let csrf_secret =
        env::var("CSRF_SECRET").unwrap_or_else(|_| uuid::Uuid::new_v4().simple().to_string());

    let works_dir = uploads_dir.join("works");
    std::fs::create_dir_all(&works_dir)?;
    std::fs::create_dir_all(uploads_dir.join("inquiries"))?;

    let pool = pavelilava_persist::pool_from_env()
        .await
        .map_err(|e| std::io::Error::other(format!("database connection failed: {e}")))?;
    let mail_config = MailConfig::from_env();
    info!(
        "pavelilava-api listening on http://{bind} (mail_delivery={})",
        mail_config.is_delivery_enabled()
    );

    let state = AppState::new(
        pool,
        uploads_dir,
        &translations_dir,
        mail_config,
        &csrf_secret,
        cookie_secure,
    )
    .map_err(std::io::Error::other)?;
    let kernel_data = web::Data::new(build_kernel(state.clone()));
    let state_data = web::Data::new(state);

    HttpServer::new(move || {
        App::new()
            .app_data(kernel_data.clone())
            .app_data(state_data.clone())
            .service(Files::new("/uploads/works", works_dir.clone()).prefer_utf8(true))
            .route(
                "/inquiries",
                web::post()
                    .guard(guard::fn_guard(|ctx| {
                        ctx.head()
                            .headers()
                            .get("content-type")
                            .and_then(|v| v.to_str().ok())
                            .is_some_and(|ct| {
                                ct.to_ascii_lowercase().starts_with("multipart/form-data")
                            })
                    }))
                    .to(inquiry_multipart),
            )
            .route(
                "/admin/inquiries/{inquiry_id}/attachments/{att_id}",
                web::get().to(download_inquiry_attachment),
            )
            .route(
                "/admin/artworks/{id}/image",
                web::post().to(crate::admin_uploads::replace_artwork_image),
            )
            .route(
                "/admin/slides",
                web::post().to(crate::admin_uploads::create_slide),
            )
            .route("/sitemap.xml", web::get().to(crate::seo::sitemap))
            .default_service(web::to(kernel_bridge))
    })
    .bind(&bind)?
    .run()
    .await
}
