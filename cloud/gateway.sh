#!/usr/bin/with-contenv bash
set -eu
echo "LinkBox: gateway listening on 0.0.0.0:${PORT:-80}, Chromium upstream 127.0.0.1:3000"
exec /usr/local/bin/caddy run --config /etc/linkbox/Caddyfile --adapter caddyfile
