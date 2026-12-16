# LinkBox Cloud

## Node.js (ShardCloud)
Use main.js as entry point, Node recommended, 2048 MB RAM, HTTP port 80 (or platform PORT). Import LinkBox.env and set PASSWORD privately (20+ characters). Set SELKIES_ALLOWED_ORIGINS to your actual HTTPS origin. npm install downloads Chromium headless shell; npm start launches the web server. The first navigation launches Chromium with sandbox enabled. If Linux shared libraries or sandbox capabilities are absent, this edition cannot run in that environment; use the Docker option. /health checks HTTP availability only.

The basic interface provides screenshots, click, scroll, keyboard input and navigation; not live video/audio or persistent logins. HTTPS public IPv4 sites only. The local browser proxy rejects private/reserved IPs and non-HTTPS connections. Use network isolation and authenticated private access or an MFA gateway; basic auth alone is not sufficient for public exposure. No secrets in Git. Do not disable Chromium sandbox.

## Docker
The existing Dockerfile still works independently of the Node entry point. See SHARDCLOUD.md.

Tests: npm test. Actual Chromium startup and ShardCloud deploy still require validation.

## ShardCloud root runtime (2.1.2)
The Node process binds the HTTP port first, then drops root privileges before accepting browser actions. Linux default UID/GID is 65534 (optional LINKBOX_UID/LINKBOX_GID overrides). A private writable HOME and temporary directory are created. Chromium sandbox stays enabled. If the provider blocks setuid/setgid or user namespaces, check RUNTIME_PRIVILEGES or CHROMIUM_SANDBOX in the log; use a compatible isolated runtime instead of disabling protections. Never run Chromium as root against arbitrary websites.
