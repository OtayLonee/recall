#!/usr/bin/env bash
set -e

sed -i "s/PORT_PLACEHOLDER/${PORT:-10000}/g" /etc/nginx/sites-available/default

php artisan config:clear
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

php-fpm -D
nginx -g "daemon off;"
