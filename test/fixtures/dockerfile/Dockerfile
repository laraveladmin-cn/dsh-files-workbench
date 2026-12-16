# Sanitized Dockerfile fixture (DOC-22).
ARG PHP_VERSION=8.3.36
FROM php:${PHP_VERSION}-cli-alpine3.24 AS base

ENV TZ=UTC \
    APP_HOME=/opt/www

WORKDIR $APP_HOME

RUN set -eux \
    && apk add --no-cache --virtual .build-deps $PHPIZE_DEPS linux-headers \
    && docker-php-ext-install pdo_odbc

COPY composer.json composer.lock ./
RUN composer install --no-dev --prefer-dist

EXPOSE 9501
HEALTHCHECK --interval=30s CMD curl -fsS http://127.0.0.1:9501/health || exit 1

RUN <<'EOF2'
set -eu
echo "hello ${APP_HOME}"
EOF2

CMD ["php", "bin/hyperf.php", "start"]
