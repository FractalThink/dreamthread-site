# Static files on nginx, as user 101, with nothing writable but /tmp. The base is pinned by digest (tag of 2026-12-12).
FROM docker.io/library/nginx:1.30.9-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
LABEL org.opencontainers.image.source="https://github.com/FractalThink/dreamthread-site"
COPY site/ /srv/site/
COPY --chmod=0444 nginx.conf /etc/nginx/nginx.conf
USER 101:101
EXPOSE 8080
STOPSIGNAL SIGQUIT
# nginx itself, not the base image's start scripts
ENTRYPOINT ["nginx", "-e", "stderr", "-g", "daemon off;"]
CMD []
