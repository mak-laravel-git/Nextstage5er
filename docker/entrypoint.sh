#!/bin/sh
# Prepares the app on every container start, then hands over to supervisor.
set -e
cd /var/www/html

mkdir -p storage/app/public storage/app/private storage/logs bootstrap/cache \
    storage/framework/cache/data storage/framework/sessions storage/framework/views
chown -R www-data:www-data storage bootstrap/cache

# Without APP_KEY in the environment, create one once and keep it on the volume.
if [ -z "$APP_KEY" ]; then
    key_file=storage/app/private/app.key
    if [ ! -s "$key_file" ]; then
        php -r 'echo "base64:".base64_encode(random_bytes(32));' > "$key_file"
        chown www-data:www-data "$key_file"
        chmod 600 "$key_file"
        echo "Generated a new application key."
    fi
    APP_KEY=$(cat "$key_file")
    export APP_KEY
fi

artisan() {
    runuser -u www-data -- php artisan "$@"
}

artisan config:clear

tries=30
until artisan migrate --force; do
    tries=$((tries - 1))
    if [ "$tries" -le 0 ]; then
        echo "Database not reachable. Check DB_HOST, DB_USERNAME and DB_PASSWORD." >&2
        exit 1
    fi
    echo "Waiting for the database..."
    sleep 2
done

[ -L public/storage ] || artisan storage:link
artisan optimize

exec "$@"
