FROM lscr.io/linuxserver/chromium:latest
LABEL org.opencontainers.image.title="LinkBox Cloud"
ENV TITLE="LinkBox Cloud" \
    PORT=80 CUSTOM_PORT=80 \
    PUID=1000 PGID=1000 TZ=Europe/Dublin \
    CUSTOM_USER=linkbox \
    HARDEN_DESKTOP=true HARDEN_OPENBOX=true \
    DISABLE_SUDO=true DISABLE_TERMINALS=true \
    SELKIES_ENABLE_SHARING=false \
    SELKIES_UI_SIDEBAR_SHOW_APPS=false \
    SELKIES_UI_SIDEBAR_SHOW_FILES=false \
    SELKIES_UI_SIDEBAR_SHOW_SHARING=false
COPY --chmod=755 cloud/entrypoint.sh /usr/local/bin/linkbox-start
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/linkbox-start"]
