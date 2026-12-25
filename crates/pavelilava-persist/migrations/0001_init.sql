CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title_i18n JSONB NOT NULL,
    description_i18n JSONB NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS artworks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    reference_code TEXT NOT NULL UNIQUE,
    collection_id UUID REFERENCES collections(id) ON DELETE SET NULL,
    title_i18n JSONB NOT NULL,
    story_i18n JSONB NOT NULL,
    medium_i18n JSONB NOT NULL,
    city TEXT,
    year INTEGER,
    width_cm DOUBLE PRECISION,
    height_cm DOUBLE PRECISION,
    area_m2 DOUBLE PRECISION,
    surface TEXT,
    for_sale BOOLEAN NOT NULL DEFAULT FALSE,
    availability TEXT NOT NULL DEFAULT 'not_for_sale'
        CHECK (availability IN ('available', 'sold', 'on_request', 'not_for_sale')),
    price_label TEXT,
    featured_hero BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_artworks_collection ON artworks(collection_id);
CREATE INDEX IF NOT EXISTS idx_artworks_for_sale ON artworks(for_sale, availability) WHERE published = TRUE;

CREATE TABLE IF NOT EXISTS artwork_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artwork_id UUID NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'primary',
    storage_key TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    max_width INTEGER NOT NULL DEFAULT 1080,
    mime TEXT NOT NULL DEFAULT 'image/webp',
    alt_i18n JSONB NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_artwork_media_artwork ON artwork_media(artwork_id);

CREATE TABLE IF NOT EXISTS slides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artwork_id UUID REFERENCES artworks(id) ON DELETE SET NULL,
    image_key TEXT NOT NULL,
    image_max_width INTEGER NOT NULL DEFAULT 1080,
    headline_i18n JSONB NOT NULL,
    subtitle_i18n JSONB NOT NULL,
    caption_i18n JSONB NOT NULL,
    cta_route TEXT NOT NULL DEFAULT '/works',
    sort_order INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code TEXT NOT NULL UNIQUE,
    artwork_slug TEXT,
    request_type TEXT NOT NULL,
    client_type TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    company TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    width_m DOUBLE PRECISION,
    height_m DOUBLE PRECISION,
    surface TEXT,
    timeline TEXT,
    message TEXT NOT NULL,
    locale TEXT NOT NULL DEFAULT 'en',
    consent_gdpr BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'replied', 'quoted', 'archived')),
    email_sent_at TIMESTAMPTZ,
    email_error TEXT,
    ip_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC);

CREATE TABLE IF NOT EXISTS inquiry_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inquiry_id UUID NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
    storage_key TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime TEXT NOT NULL,
    byte_size BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    csrf_token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value_json JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
