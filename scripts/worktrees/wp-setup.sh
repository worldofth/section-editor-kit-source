#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id> [--from premium|free]"
    exit 1
fi

ID="$1"
FROM="premium"
shift

while [ $# -gt 0 ]; do
    case "$1" in
        --from)
            FROM="$2"
            shift 2
            ;;
        *)
            echo "[wp-setup] Unknown argument: $1"
            exit 1
            ;;
    esac
done

if [ "$FROM" != "premium" ] && [ "$FROM" != "free" ]; then
    echo "[wp-setup] ERROR: --from must be 'premium' or 'free', got '${FROM}'"
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"
WORKTREE_PATH="${MAIN_WORKTREE}/.claude/parallel-worktrees/${ID}"

if [ ! -d "$WORKTREE_PATH" ]; then
    echo "[wp-setup] ERROR: worktree not found at ${WORKTREE_PATH} — run setup.sh first"
    exit 1
fi

# Per-site configuration
SITE_DIR="${MAIN_WORKTREE}/docker/${FROM}-site"
SITE_ENV="${SITE_DIR}/.env"

if [ ! -f "$SITE_ENV" ]; then
    echo "[wp-setup] ERROR: site env not found at ${SITE_ENV}"
    exit 1
fi

APP_URL=$(rg '^APP_URL=' "$SITE_ENV" | cut -d= -f2 | tr -d "'") || {
    echo "[wp-setup] ERROR: APP_URL not found in ${SITE_ENV}"
    exit 1
}
SOURCE_DB=$(rg '^DB_NAME=' "$SITE_ENV" | cut -d= -f2 | tr -d "'") || {
    echo "[wp-setup] ERROR: DB_NAME not found in ${SITE_ENV}"
    exit 1
}

MYSQL_CONTAINER="sek_${FROM}_mysql"
PHP_CLI_CONTAINER="sek_${FROM}_php_cli"

# Read DB credentials from site/.env (Bedrock); fall back to root/mysql8 if missing
BEDROCK_ENV="${MAIN_WORKTREE}/site/.env"
DB_USER="root"
DB_PASSWORD="mysql8"

if [ -f "$BEDROCK_ENV" ]; then
    MAYBE_USER=$(rg "^DB_USER=" "$BEDROCK_ENV" | cut -d= -f2 | tr -d "'" || true)
    MAYBE_PASS=$(rg "^DB_PASSWORD=" "$BEDROCK_ENV" | cut -d= -f2 | tr -d "'" || true)
    if [ -n "$MAYBE_USER" ]; then
        DB_USER="$MAYBE_USER"
    else
        echo "[wp-setup] WARNING: DB_USER not found in ${BEDROCK_ENV}, falling back to 'root'"
    fi
    if [ -n "$MAYBE_PASS" ]; then
        DB_PASSWORD="$MAYBE_PASS"
    else
        echo "[wp-setup] WARNING: DB_PASSWORD not found in ${BEDROCK_ENV}, falling back to 'mysql8'"
    fi
else
    echo "[wp-setup] WARNING: ${BEDROCK_ENV} not found, falling back to root/mysql8"
fi

TARGET_DB="wordpress_${ID}"

# Derive the worktree's path relative to the main worktree root
WORKTREE_REL="${WORKTREE_PATH#"${MAIN_WORKTREE}/"}"

# Container path mapping:
# NOTE: The current docker-compose mounts only expose ../../site at /var/www/html
# and ../../../wp-component-editor-worktrees at /var/www/worktrees — the project
# root is NOT mounted at /var/www/html. The container paths below follow the
# spec's stated convention (project root = /var/www/html) and must be updated
# alongside docker-compose volume mount changes to make worktree routing functional.
CONTAINER_MAIN_SITE="/var/www/html"
CONTAINER_WORKTREE="${CONTAINER_MAIN_SITE}/${WORKTREE_REL}"

# Step 1: Symlink untracked site dependencies into worktree
if [ ! -d "${MAIN_WORKTREE}/site/vendor" ]; then
    echo "[wp-setup] ERROR: ${MAIN_WORKTREE}/site/vendor does not exist. Run 'composer install' in the main worktree first."
    exit 1
fi
if [ ! -d "${MAIN_WORKTREE}/site/web/wp" ]; then
    echo "[wp-setup] ERROR: ${MAIN_WORKTREE}/site/web/wp does not exist. Run 'composer install' in the main worktree first."
    exit 1
fi

echo "[wp-setup] Symlinking site/vendor..."
ln -s "${CONTAINER_MAIN_SITE}/vendor" "${WORKTREE_PATH}/site/vendor"

echo "[wp-setup] Symlinking site/web/wp..."
ln -s "${CONTAINER_MAIN_SITE}/web/wp" "${WORKTREE_PATH}/site/web/wp"

# Plugin vendor dir (composer dependencies for PHPUnit, etc.)
PLUGIN_DIR="site/web/app/plugins/section-editor-kit"
if [ -d "${MAIN_WORKTREE}/${PLUGIN_DIR}/vendor" ]; then
    echo "[wp-setup] Symlinking plugin vendor..."
    ln -s "${CONTAINER_MAIN_SITE}/web/app/plugins/section-editor-kit/vendor" "${WORKTREE_PATH}/${PLUGIN_DIR}/vendor"
fi

# Sage theme vendor dir (Acorn framework, etc.)
THEME_DIR="site/web/app/themes/sage"
if [ -d "${MAIN_WORKTREE}/${THEME_DIR}/vendor" ]; then
    echo "[wp-setup] Symlinking theme vendor..."
    ln -s "${CONTAINER_MAIN_SITE}/web/app/themes/sage/vendor" "${WORKTREE_PATH}/${THEME_DIR}/vendor"
fi

# Step 2: Generate worktree's site/.env
echo "[wp-setup] Generating site/.env..."

# Generate random salts for each key
generate_salt() {
    head -c 48 /dev/urandom | base64 | tr -d '\n' | head -c 64
}

cat > "${WORKTREE_PATH}/site/.env" <<ENV
DB_NAME='${TARGET_DB}'
DB_USER='${DB_USER}'
DB_PASSWORD='${DB_PASSWORD}'
DB_HOST='mysql'
WP_ENV='development'
WP_HOME='http://wt-${ID}.${APP_URL}'
WP_SITEURL="\${WP_HOME}/wp"
AUTH_KEY='$(generate_salt)'
SECURE_AUTH_KEY='$(generate_salt)'
LOGGED_IN_KEY='$(generate_salt)'
NONCE_KEY='$(generate_salt)'
AUTH_SALT='$(generate_salt)'
SECURE_AUTH_SALT='$(generate_salt)'
LOGGED_IN_SALT='$(generate_salt)'
NONCE_SALT='$(generate_salt)'
ENV

echo "[wp-setup] site/.env created"

# Step 3: Clone source database
echo "[wp-setup] Cloning database ${SOURCE_DB} -> ${TARGET_DB}..."
bash "${SCRIPT_DIR}/db.sh" "${FROM}" clone "${SOURCE_DB}" "${TARGET_DB}"

# Step 4: Search-replace URLs in cloned database
# Source URL uses https:// (the live site); worktree URL uses http:// (Traefik web entrypoint)
echo "[wp-setup] Running search-replace on database..."
docker exec "${PHP_CLI_CONTAINER}" wp \
    --path="${CONTAINER_WORKTREE}/site/web/wp" \
    search-replace \
    "https://${APP_URL}" \
    "http://wt-${ID}.${APP_URL}" \
    --allow-root

# Step 5: Build the plugin in the worktree
echo "[wp-setup] Building plugin (npm run build:${FROM})..."
(cd "$WORKTREE_PATH" && npm run "build:${FROM}")

echo "[wp-setup] WordPress site provisioning complete for worktree '${ID}'"
