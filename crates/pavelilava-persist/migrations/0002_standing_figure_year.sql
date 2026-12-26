-- Data fix: the standing figure on a pale ground is dated 2017.
UPDATE artworks
SET year = 2017, updated_at = now()
WHERE slug = 'standing-figure-pale-ground';
