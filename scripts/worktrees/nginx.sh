#!/usr/bin/env bash
set -euo pipefail

# Usage: nginx.sh <site> <subcommand> [args...]
#   site        'premium' or 'free' — selects the per-site nginx container and config dir
#   subcommands:
#     add    <id>   Write nginx server block for worktree <id> and register server_name
#     remove <id>   Remove nginx server block for worktree <id>
#     reload        Reload nginx to pick up config changes
#
# DEVIATION NOTE: Neither docker/premium-site/nginx/default.conf nor the free
# equivalent contains an `include /etc/nginx/conf.d/worktrees/*.conf;` directive.
# The worktrees/ directory IS bind-mounted read-only into the container, but nginx
# will not pick up the per-worktree configs until the include directive is added to
# each site's default.conf. This is a Phase 2 dependency to address alongside the
# docker-compose volume-mount deviation noted in wp-setup.sh.
#
# CONTAINER PATH DEVIATION: The docker-compose files mount only `../../site` at
# /var/www/html, not the full project root. Worktree files at
# .claude/parallel-worktrees/<id>/ are therefore NOT accessible at
# /var/www/html/.claude/parallel-worktrees/<id>/. The container root paths written
# to nginx configs use /var/www/html/.claude/parallel-worktrees/<id>/site/web per the
# spec's stated convention; docker-compose volume mounts must be updated for these
# paths to resolve inside the container.

if [ $# -lt 2 ]; then
    echo "usage: $0 <site> <subcommand> [args...]"
    echo "  site: premium | free"
    echo "  subcommands:"
    echo "    add    <id>   Write nginx config for worktree"
    echo "    remove <id>   Remove nginx config for worktree"
    echo "    reload        Reload nginx"
    exit 1
fi

SITE="$1"
SUBCOMMAND="$2"
shift 2

if [ "$SITE" != "premium" ] && [ "$SITE" != "free" ]; then
    echo "[nginx] ERROR: site must be 'premium' or 'free', got '${SITE}'"
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"
DOCKER_SITE_DIR="${MAIN_WORKTREE}/docker/${SITE}-site"
SITE_ENV="${DOCKER_SITE_DIR}/.env"
WORKTREES_CONF_DIR="${DOCKER_SITE_DIR}/nginx/worktrees"
NGINX_CONTAINER="sek_${SITE}_nginx"

APP_URL=$(rg '^APP_URL=' "$SITE_ENV" | cut -d= -f2 | tr -d "'") || {
    echo "[nginx] ERROR: APP_URL not found in ${SITE_ENV}"
    exit 1
}

case "$SUBCOMMAND" in
    add)
        if [ $# -lt 1 ]; then
            echo "usage: $0 <site> add <id>"
            exit 1
        fi

        ID="$1"
        WORKTREE_PATH="${MAIN_WORKTREE}/.claude/parallel-worktrees/${ID}"

        if [ ! -d "$WORKTREE_PATH" ]; then
            echo "[nginx] ERROR: worktree not found at ${WORKTREE_PATH} — run setup.sh first"
            exit 1
        fi

        mkdir -p "${WORKTREES_CONF_DIR}"
        CONF_FILE="${WORKTREES_CONF_DIR}/${ID}.conf"

        # Container path: spec convention is project root = /var/www/html.
        # See CONTAINER PATH DEVIATION note above.
        CONTAINER_ROOT="/var/www/html/.claude/parallel-worktrees/${ID}/site/web"

        cat > "$CONF_FILE" <<NGINX
server {
    listen 80;
    server_name wt-${ID}.${APP_URL};

    root ${CONTAINER_ROOT};
    index index.php index.html;

    location / {
        try_files \$uri \$uri/ /index.php?\$args;
    }

    location ~ \.php\$ {
        try_files \$uri =404;
        fastcgi_split_path_info ^(.+\.php)(/.+)\$;
        fastcgi_pass php-fpm:9000;
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        fastcgi_param PATH_INFO \$fastcgi_path_info;
        fastcgi_buffering off;
    }
}
NGINX

        echo "[nginx] Created ${CONF_FILE}"
        ;;

    remove)
        if [ $# -lt 1 ]; then
            echo "usage: $0 <site> remove <id>"
            exit 1
        fi

        ID="$1"
        CONF_FILE="${WORKTREES_CONF_DIR}/${ID}.conf"

        if [ -f "$CONF_FILE" ]; then
            rm "$CONF_FILE"
            echo "[nginx] Removed ${CONF_FILE}"
        else
            echo "[nginx] Config not found: ${CONF_FILE} (already removed or never created)"
        fi
        ;;

    reload)
        echo "[nginx] Reloading nginx on ${NGINX_CONTAINER}..."
        docker exec "${NGINX_CONTAINER}" nginx -s reload
        echo "[nginx] Nginx reloaded"
        ;;

    *)
        echo "[nginx] Unknown subcommand: ${SUBCOMMAND}"
        echo "usage: $0 <site> <subcommand> [args...]"
        echo "  subcommands: add <id>, remove <id>, reload"
        exit 1
        ;;
esac
