#!/usr/bin/env bash
set -e

php -r '
foreach (["app", "bootstrap", "config", "public", "routes"] as $dir) {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir));
    foreach ($it as $file) {
        if ($file->getExtension() !== "php" || str_ends_with($file->getFilename(), ".blade.php")) {
            continue;
        }
        $path = $file->getPathname();
        $raw = file_get_contents($path);
        $clean = preg_replace("/^(\xEF\xBB\xBF|\s)+(?=<\?php)/", "", $raw);
        if ($clean !== $raw) {
            echo "Removed leading BOM/whitespace in: $path\n";
            file_put_contents($path, $clean);
        }
    }
}
'

sed -i "s/PORT_PLACEHOLDER/${PORT:-10000}/g" /etc/nginx/sites-available/default

php artisan config:clear
php artisan migrate --force
php artisan config:cache
php artisan view:cache

php-fpm -D
nginx -g "daemon off;"
