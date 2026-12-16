#!/bin/bash
set -eu
port="${PORT:-80}"
[[ "$port" =~ ^[0-9]{1,5}$ ]] || { echo "LinkBox: invalid PORT" >&2; exit 1; }
(( 10#$port >= 1 && 10#$port <= 65535 && 10#$port != 3000 && 10#$port != 3001 )) || { echo "LinkBox: invalid or conflicting PORT" >&2; exit 1; }
export PORT="$((10#$port))"
diagnostic() {
  echo "LinkBox: $1" >&2
  # Chromium is NOT started with missing security settings.
  cat > /tmp/linkbox-diagnostic.Caddyfile <<EOF
{
  auto_https off
  admin off
}
http://:$PORT {
  bind 0.0.0.0
  respond "LinkBox: $1" 503
}
EOF
  exec /usr/local/bin/caddy run --config /tmp/linkbox-diagnostic.Caddyfile --adapter caddyfile
}
password="${PASSWORD:-}"
[[ ${#password} -ge 20 && "$password" != CHANGE_ME* ]] || diagnostic "Configure PASSWORD (20+ random characters) in runtime environment."
unset password
origin="${SELKIES_ALLOWED_ORIGINS:-}"
if [[ -z "$origin" && "${SUBDOMAIN:-}" =~ ^[a-zA-Z0-9]+$ ]]; then
  origin="https://${SUBDOMAIN}.shardweb.app"
fi
[[ "$origin" =~ ^https://[a-zA-Z0-9][a-zA-Z0-9.-]*(:[0-9]+)?$ && "$origin" != *YOUR-SUBDOMAIN* && "$origin" != *SEU-SUBDOMINIO* ]] || diagnostic "Set SELKIES_ALLOWED_ORIGINS to your actual HTTPS domain without a trailing slash."
export SELKIES_ALLOWED_ORIGINS="$origin"
export CUSTOM_PORT=3000 CUSTOM_HTTPS_PORT=3001 SELKIES_ADDR=127.0.0.1
export SELKIES_ENABLE_BASIC_AUTH=true
echo "LinkBox: starting Chromium on port 3000; gateway port $PORT"
exec /init
