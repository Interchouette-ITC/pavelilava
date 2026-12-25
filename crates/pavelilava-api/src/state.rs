//! Shared application state wiring Serenade services and PostgreSQL.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;

use serenade_rate_limiter::{
    InMemoryRateLimiterStorage, Policy, RateLimiterFactory, RateLimiterStorage,
};
use serenade_security::{Argon2idPasswordHasher, HmacCsrfTokenManager};
use serenade_translation::{
    Locale, LocaleNegotiator, MessageCatalogue, TomlCatalogueLoader, load_directory,
};
use sha2::{Digest, Sha256};
use sqlx::PgPool;

use crate::mailer::MailConfig;

pub const ADMIN_COOKIE_NAME: &str = "pi_admin_session";
pub const CSRF_HEADER_NAME: &str = "x-csrf-token";

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub uploads_dir: PathBuf,
    pub mail_config: MailConfig,
    pub catalogues: Arc<HashMap<String, MessageCatalogue>>,
    pub negotiator: Arc<LocaleNegotiator>,
    pub inquiry_limiter: Arc<RateLimiterFactory>,
    pub login_limiter: Arc<RateLimiterFactory>,
    pub password_hasher: Argon2idPasswordHasher,
    pub csrf_manager: Arc<HmacCsrfTokenManager>,
    pub cookie_secure: bool,
    pub ip_salt: String,
}

impl AppState {
    pub fn new(
        pool: PgPool,
        uploads_dir: PathBuf,
        translations_dir: &Path,
        mail_config: MailConfig,
        csrf_secret: &str,
        cookie_secure: bool,
    ) -> Result<Self, String> {
        let loaders: [&dyn serenade_translation::CatalogueLoader; 1] = [&TomlCatalogueLoader];
        let loaded = if translations_dir.is_dir() {
            load_directory(translations_dir, &loaders).map_err(|e| e.to_string())?
        } else {
            HashMap::new()
        };
        let mut catalogues = HashMap::new();
        for (loc, cat) in loaded {
            catalogues.insert(loc.as_str().to_owned(), cat);
        }

        let en = Locale::new("en").map_err(|e| e.to_string())?;
        let fr = Locale::new("fr").map_err(|e| e.to_string())?;
        let nl = Locale::new("nl").map_err(|e| e.to_string())?;
        let ru = Locale::new("ru").map_err(|e| e.to_string())?;
        let negotiator = LocaleNegotiator::new(en.clone()).with_allowed(vec![en, fr, nl, ru]);

        let storage: Arc<dyn RateLimiterStorage> = Arc::new(InMemoryRateLimiterStorage::new());
        let inquiry_limiter = RateLimiterFactory::new(
            "inquiry",
            Policy::fixed_window(10, Duration::from_secs(3600)).map_err(|e| e.to_string())?,
            Arc::clone(&storage),
        )
        .map_err(|e| e.to_string())?;
        let login_limiter = RateLimiterFactory::new(
            "admin_login",
            Policy::fixed_window(12, Duration::from_secs(900)).map_err(|e| e.to_string())?,
            storage,
        )
        .map_err(|e| e.to_string())?;

        Ok(Self {
            pool,
            uploads_dir,
            mail_config,
            catalogues: Arc::new(catalogues),
            negotiator: Arc::new(negotiator),
            inquiry_limiter: Arc::new(inquiry_limiter),
            login_limiter: Arc::new(login_limiter),
            password_hasher: Argon2idPasswordHasher::new(),
            csrf_manager: Arc::new(HmacCsrfTokenManager::new(csrf_secret.as_bytes())),
            cookie_secure,
            ip_salt: csrf_secret.to_owned(),
        })
    }

    #[must_use]
    pub fn sha256_hex(&self, input: &str) -> String {
        let mut hasher = Sha256::new();
        hasher.update(self.ip_salt.as_bytes());
        hasher.update(b":");
        hasher.update(input.as_bytes());
        let out = hasher.finalize();
        let mut s = String::with_capacity(out.len() * 2);
        for b in out {
            use std::fmt::Write;
            let _ = write!(&mut s, "{b:02x}");
        }
        s
    }
}

#[must_use]
pub fn query_param(raw_query: &str, key: &str) -> Option<String> {
    for pair in raw_query.split('&') {
        if let Some((k, v)) = pair.split_once('=')
            && k == key
        {
            return Some(percent_decode(v));
        }
    }
    None
}

fn percent_decode(s: &str) -> String {
    let mut out = Vec::with_capacity(s.len());
    let bytes = s.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        match bytes[i] {
            b'+' => out.push(b' '),
            b'%' if i + 2 < bytes.len() => {
                if let (Some(h), Some(l)) = (hex_val(bytes[i + 1]), hex_val(bytes[i + 2])) {
                    out.push((h << 4) | l);
                    i += 2;
                } else {
                    out.push(bytes[i]);
                }
            }
            b => out.push(b),
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

const fn hex_val(b: u8) -> Option<u8> {
    match b {
        b'0'..=b'9' => Some(b - b'0'),
        b'a'..=b'f' => Some(b - b'a' + 10),
        b'A'..=b'F' => Some(b - b'A' + 10),
        _ => None,
    }
}
