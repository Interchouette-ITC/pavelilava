# Pavel Ilava — Artist Monograph & Commission Site

Portfolio, showroom, and commission intake site for artist **Pavel Ilava**, published by **Interchouette** (Netherlands).

## Architecture

- **Public frontend** (`web/angular/`): Angular 22 standalone application with self-hosted Cyrillic + Latin fonts (`Cormorant Garamond`, `Inter`), 4 locales (`EN`, `FR`, `NL`, `RU`), responsive WebP/JPEG artwork gallery, darkroom lightbox, showroom availability filter, and commission/piece enquiry form.
- **Studio back-office** (`admin/angular/`): Angular 22 management console mounted on an obscured route (see `docker/nginx.conf`) for managing artwork availability/showroom flags, hero slides, and client inquiries.
- **Backend API** (`crates/`): Rust workspace built on the **Serenade** framework (`serenade-http`, `serenade-http-actix`, `serenade-mailer`, `serenade-rate-limiter`, `serenade-security`, `serenade-session`, `serenade-translation`, `serenade-validator`) with PostgreSQL persistence via SQLx.
- **Media pipeline** (`scripts/optimize-images.py`): Generates EXIF-stripped responsive WebP + JPEG fallbacks and a manifest JSON from source images.

## Local Development

```bash
cp .env.example .env
# Edit .env with local passwords and optional ADMIN_EMAIL / ADMIN_PASSWORD
docker compose -f docker/compose.yml up -d --build
```

The site runs at `http://127.0.0.1:8090/` with PostgreSQL internal to the Compose network. Mail defaults to `file` mode under the `mailout` volume so inquiries are always stored in PostgreSQL and inspectable without SMTP credentials.

## Environment Variables

See `.env.example` for database, session, admin seed, and Serenade Mailer (`null` | `file` | `smtp`) settings.

## License

OSL-3.0
