#!/usr/bin/env bash
# EduClave deploy - DigitalOcean droplet 168.144.24.44, /opt/educlave
# school-management-software.codingclave.agency -> proxy-caddy -> educlave-app-1:80
# Touches ONLY the 'educlave' compose project and only its 'app' service.
# Never stop or remove this stack or its network here: the 'educlave' network is
# shared with proxy-caddy (/opt/proxy), and every site on the proxy depends on it.
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$APP_DIR"

PROJECT=educlave   # must stay 'educlave': Caddyfile proxies to container educlave-app-1
BRANCH=main
COMPOSE=(docker compose -p "$PROJECT" -f docker-compose.prod.yml)

echo "==> Checking for local edits to tracked files"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Tracked files were modified on the server; commit/push them from dev first:" >&2
  git status --short --untracked-files=no >&2
  exit 1
fi

PREV="$(git rev-parse --short HEAD)"

# Backup first. EduClave has no database and no volumes (all app data lives in
# visitors' browser localStorage), so the only server-side state to preserve is
# the running image. Tag it before pulling or building so rollback is instant.
echo "==> Backup: no database for this project; tagging current image as educlave-app:previous"
if docker image inspect educlave-app:latest >/dev/null 2>&1; then
  docker tag educlave-app:latest educlave-app:previous
fi

echo "==> Pulling latest $BRANCH (currently $PREV)"
git pull --ff-only origin "$BRANCH"

for f in Dockerfile docker-compose.prod.yml; do
  [ -f "$f" ] || { echo "Missing $f after pull - aborting" >&2; exit 1; }
done

echo "==> Building image (old container keeps serving during build)"
"${COMPOSE[@]}" build app

echo "==> Recreating app container"
"${COMPOSE[@]}" up -d --no-deps --no-build app

# proxy-caddy joins 'educlave' via /opt/proxy compose; re-attach defensively (no-op if already attached)
if docker ps --format '{{.Names}}' | grep -qx proxy-caddy; then
  docker network connect educlave proxy-caddy 2>/dev/null || true
fi

echo "==> Health check"
ok=0
for i in $(seq 1 30); do
  if "${COMPOSE[@]}" exec -T app node -e "fetch('http://127.0.0.1:80/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then
    ok=1; break
  fi
  sleep 2
done
if [ "$ok" -ne 1 ]; then
  echo "Health check FAILED. Roll back with:" >&2
  echo "  docker tag educlave-app:previous educlave-app:latest && ${COMPOSE[*]} up -d --no-deps --no-build app && git reset --hard $PREV" >&2
  exit 1
fi

echo "==> Done: $PREV -> $(git rev-parse --short HEAD)"
git log -1 --oneline
# Optional manual cleanup of old layers (educlave only, never 'docker system prune'):
#   docker image ls educlave-app ; docker image rm <old-id>
