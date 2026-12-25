#!/bin/sh
set -eu

echo "[entrypoint] Running database migrations..."
/usr/local/bin/pavelilava-migrate

if [ "${RUN_SEED:-1}" = "1" ]; then
  echo "[entrypoint] Seeding initial catalogue..."
  /usr/local/bin/pavelilava-seed
fi

echo "[entrypoint] Starting API server on ${PAVELILAVA_BIND:-127.0.0.1:8081}..."
/usr/local/bin/pavelilava-api &
API_PID=$!

cleanup() {
  echo "[entrypoint] Stopping services..."
  kill "$API_PID" 2>/dev/null || true
  nginx -s quit 2>/dev/null || true
}
trap cleanup INT TERM

echo "[entrypoint] Starting nginx on :8080..."
exec nginx -g "daemon off;"
