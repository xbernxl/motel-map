#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER="xbernxxl@192.168.80.44"

echo "==> Empaquetando y subiendo Motel Map a ${SERVER}:~/motel-map ..."

tar -C "${PROJECT_DIR}" -czf - \
  docker-compose.yml \
  nginx.conf \
  .env \
  www \
  init-db \
  backend/Dockerfile \
  backend/package.json \
  backend/package-lock.json \
  backend/server.js \
  backend/db.js \
  backend/security.js \
  | ssh "${SERVER}" "mkdir -p ~/motel-map/www && find ~/motel-map/www -mindepth 1 -delete && tar -xzf - -C ~/motel-map"

echo ""
echo "==> ¡Archivos subidos con éxito!"
echo "Ahora en la terminal del servidor (xbernxxl@xbernxxl) ejecuta:"
echo "  cd ~/motel-map && docker compose up -d --build --remove-orphans"
