.PHONY: dev-up dev-down build-web build-admin test-api images

dev-up:
	docker compose -f docker/compose.yml up -d --build

dev-down:
	docker compose -f docker/compose.yml down

build-web:
	cd web/angular && npm run build

build-admin:
	cd admin/angular && npm run build -- --base-href "/$${ADMIN_BASE_PATH:-admin-dev}/"

test-api:
	cargo fmt --check && cargo test --workspace

images:
	python3 scripts/optimize-images.py --src assets --out web/angular/public/media/works
