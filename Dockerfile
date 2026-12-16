FROM caddy:2-alpine AS gateway
FROM lscr.io/linuxserver/chromium:latest
LABEL org.opencontainers.image.title="LinkBox Cloud"
ENV TITLE="LinkBox Cloud" \
    PORT=80 CUSTOM_PORT=3000 CUSTOM_HTTPS_PORT=3001 \
    PUID=1000 PGID=1000 TZ=Europe/Dublin \
    CUSTOM_USER=linkbox HARDEN_DESKTOP=true HARDEN_OPENBOX=true \
    DISABLE_SUDO=true DISABLE_TERMINALS=true START_DOCKER=false \
    SELKIES_ADDR=127.0.0.1 SELKIES_ENABLE_SHARING=false \
    SELKIES_UI_SIDEBAR_SHOW_APPS=false \
    SELKIES_UI_SIDEBAR_SHOW_FILES=false \
    SELKIES_UI_SIDEBAR_SHOW_SHARING=false
COPY --from=gateway /usr/bin/caddy /usr/local/bin/caddy
COPY cloud/Caddyfile /etc/linkbox/Caddyfile
COPY --chmod=755 cloud/gateway.sh /custom-services.d/linkbox-gateway
COPY --chmod=755 cloud/entrypoint.sh /usr/local/bin/linkbox-start
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/linkbox-start"]
