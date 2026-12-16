#!/bin/bash
set -eu
fail() { printf '%s\n' "LinkBox: $1" >&2; exit 1; }
password="${PASSWORD:-}"
[[ ${#password} -ge 20 ]] || fail "Set PASSWORD to a unique random password of at least 20 characters."
[[ "$password" != "CHANGE_ME"* ]] || fail "Replace the password placeholder."
unset password
origin="${SELKIES_ALLOWED_ORIGINS:-}"
[[ "$origin" =~ ^https://[a-zA-Z0-9][a-zA-Z0-9.-]*(:[0-9]+)?$ ]] || fail "Set SELKIES_ALLOWED_ORIGINS to your actual HTTPS origin, without a trailing slash."
[[ "$origin" != *YOUR-SUBDOMAIN* ]] || fail "Replace the origin placeholder."
port="${PORT:-80}"
[[ "$port" =~ ^[0-9]{1,5}$ ]] || fail "Invalid PORT."
(( 10#$port >= 1 && 10#$port <= 65535 && 10#$port != 3001 )) || fail "Invalid PORT."
export CUSTOM_PORT="$port"
exec /init "$@"
