# Production image for Coolify (Build Pack: Dockerfile, port 8080).
# nginx + PHP-FPM; migrations and caches run on container start.

FROM serversideup/php:8.4-fpm-nginx AS base
WORKDIR /var/www/html

# ---- PHP dependencies ----
FROM base AS vendor
USER root
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --no-autoloader --prefer-dist
COPY . .
RUN composer dump-autoload --optimize --no-dev

# ---- Frontend build ----
# Needs PHP as well as Node: Wayfinder runs artisan to generate the routes.
FROM node:24-bookworm-slim AS node
FROM vendor AS assets
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
RUN npm ci && npm run build

# ---- Final image ----
FROM base
ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    INERTIA_SSR_ENABLED=false \
    AUTORUN_ENABLED=true \
    PHP_OPCACHE_ENABLE=1 \
    HEALTHCHECK_PATH=/up
COPY --chown=www-data:www-data --from=vendor /var/www/html /var/www/html
COPY --chown=www-data:www-data --from=assets /var/www/html/public/build /var/www/html/public/build
USER www-data
EXPOSE 8080
