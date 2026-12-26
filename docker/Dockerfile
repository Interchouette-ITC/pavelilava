# Stage 1: build public Angular site
FROM node:24-bookworm-slim AS web-builder
WORKDIR /src/web/angular
COPY web/angular/package.json web/angular/package-lock.json* ./
RUN npm ci --no-fund --no-audit || npm install --no-fund --no-audit
COPY web/angular/ ./
RUN npm run build

# Stage 2: build admin Angular app (base-href configured via ADMIN_BASE_PATH)
FROM node:24-bookworm-slim AS admin-builder
ARG ADMIN_BASE_PATH
RUN test -n "$ADMIN_BASE_PATH" && printf '%s' "$ADMIN_BASE_PATH" | grep -Eq '^[a-z0-9][a-z0-9_-]*$' \
    || { echo "ERROR: ADMIN_BASE_PATH build arg must be set to a safe path segment (lowercase alnum, - or _)" >&2; exit 1; }
WORKDIR /src/admin/angular
COPY admin/angular/package.json admin/angular/package-lock.json* ./
RUN npm ci --no-fund --no-audit || npm install --no-fund --no-audit
COPY admin/angular/ ./
RUN npm run build -- --base-href "/${ADMIN_BASE_PATH}/"

# Stage 3: build Rust backend (workspace + Serenade crates)
FROM rust:1-bookworm AS api-builder
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config libssl-dev ca-certificates git && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY Cargo.toml Cargo.lock ./
COPY crates/ ./crates/
COPY translations/ ./translations/
RUN cargo build --release --workspace

# Stage 4: slim runtime with nginx + binaries
FROM debian:bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends nginx ca-certificates libpq5 libssl3 curl && rm -rf /var/lib/apt/lists/*     && mkdir -p /app/uploads/inquiries /app/mail-outbox /srv/web /srv/admin /var/log/nginx

COPY --from=api-builder /src/target/release/pavelilava-api /usr/local/bin/
COPY --from=api-builder /src/target/release/pavelilava-migrate /usr/local/bin/
COPY --from=api-builder /src/target/release/pavelilava-seed /usr/local/bin/
COPY translations/ /app/translations/
COPY --from=web-builder /src/web/angular/dist/pavelilava-web/browser/ /srv/web/
COPY --from=admin-builder /src/admin/angular/dist/pavelilava-admin/browser/ /srv/admin/
ARG ADMIN_BASE_PATH
RUN test -n "$ADMIN_BASE_PATH" && printf '%s' "$ADMIN_BASE_PATH" | grep -Eq '^[a-z0-9][a-z0-9_-]*$' \
    || { echo "ERROR: ADMIN_BASE_PATH build arg must be set to a safe path segment (lowercase alnum, - or _)" >&2; exit 1; }
COPY docker/nginx.conf /etc/nginx/nginx.conf.template
RUN sed "s|__ADMIN_BASE_PATH__|${ADMIN_BASE_PATH}|g" /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf \
    && rm /etc/nginx/nginx.conf.template
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENV PAVELILAVA_BIND=127.0.0.1:8081     TRANSLATIONS_DIR=/app/translations     UPLOADS_DIR=/app/uploads     MAIL_FILE_DIR=/app/mail-outbox     RUST_LOG=info

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3   CMD curl -fsS http://127.0.0.1:8080/healthz >/dev/null || exit 1

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
