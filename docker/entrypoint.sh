#!/bin/sh
# Prepares the app on every container start, then hands over to supervisor.
set -eu

cd /var/www

artisan() {
    runuser -u www-data -- php artisan "$@" --no-interaction
}

mkdir -p \
    bootstrap/cache \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/testing \
    storage/framework/views \
    storage/logs \
    storage/app/private \
    storage/app/public

chown -R www-data:www-data storage bootstrap/cache
chmod -R u=rwX,g=rwX,o=rX storage bootstrap/cache

# Without APP_KEY in the environment, create one once and keep it on the volume.
if [ -z "${APP_KEY:-}" ]; then
    key_file=storage/app/private/app.key
    if [ ! -s "$key_file" ]; then
        php -r 'echo "base64:".base64_encode(random_bytes(32));' > "$key_file"
        chown www-data:www-data "$key_file"
        echo "Generated a new application key."
    fi
    chmod 600 "$key_file"
    APP_KEY=$(cat "$key_file")
    export APP_KEY
fi

artisan config:clear

# Wait for the database, but stop at once when it rejects the login.
tries=30
until output=$(artisan migrate --force 2>&1); do
    case "$output" in
        *"[1045]"*)
            echo "ERROR: MySQL rejected the login. Check DB_USERNAME and DB_PASSWORD." >&2
            exit 1
            ;;
        *"[1044]"* | *"[1049]"*)
            echo "ERROR: The database does not exist or is not allowed for this user. Check DB_DATABASE." >&2
            exit 1
            ;;
    esac
    tries=$((tries - 1))
    if [ "$tries" -le 0 ]; then
        echo "$output" >&2
        echo "ERROR: Migrations failed. Check DB_HOST, DB_PORT and the message above." >&2
        exit 1
    fi
    echo "Waiting for the database..."
    sleep 2
done
echo "$output"

artisan storage:link >/dev/null 2>&1 || true
artisan config:cache
artisan route:cache
artisan view:cache

exec "$@"
