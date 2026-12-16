# LinkBox Cloud — Gateway revision

## Deploy
- Use a custom Docker image, built from the root Dockerfile (not Node.js or Electron).
- HTTP internal port: 80, or the PORT provided by ShardCloud. Public access must be HTTPS with WebSocket forwarding.
- The gateway listens on all IPv4 interfaces; Chromium uses internal port 3000. No direct HTTPS upstream or self-signed certificate required.
- Do not override ENTRYPOINT or set a custom startup command.
- Set runtime PASSWORD (unique random password, at least 20 characters) and SELKIES_ALLOWED_ORIGINS (actual HTTPS origin, no trailing slash) using LinkBox.env. If origin is omitted, a valid SUBDOMAIN variable can supply it. Do not commit credentials.
- Restrict access with a private network or robust authentication gateway (e.g. MFA) on every route including WebSockets. The built-in basic authentication alone is not suitable for public internet exposure. Do not publish directly without this protection.
- Suggested memory: 2048 MB or more, shared memory 1 GB if supported; persistent volume /config if available. Do not use privileged mode, host mounts or Docker socket. Restrict access to private networks/internal services.

## Diagnosing gateway errors
- /health returns 200 once the gateway runs; it checks only gateway availability, not browser readiness.
- Missing password/origin: a diagnostic page returns 503 without starting Chromium.
- A 503 indicating Chromium is not ready means the proxy is running but cannot reach its upstream. Read the Selkies and s6 startup logs.
- 502 from the hosting provider: check Docker image rebuild, restart, PORT, memory, and whether the gateway has started.
- HTTP 401 before login is expected from the protected upstream.
- If the UI loads but the stream does not connect, check HTTPS, WebSocket forwarding and exact allowed origin.

The previous desktop edition is preserved on the backup-desktop branch; main contains only the Docker cloud edition. No deployment or live Docker execution has been validated yet.

References: https://docs.linuxserver.io/images/docker-chromium/ ; https://docs.linuxserver.io/selkies/user-guide/reverse-proxy/ ; https://docs.linuxserver.io/general/container-customization/

Import LinkBox.env in the hosting dashboard, and enter PASSWORD and SELKIES_ALLOWED_ORIGINS there. Never commit your configured credentials to this public repository.
