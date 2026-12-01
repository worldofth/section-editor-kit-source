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
            echo "[create-docker] Unknown argument: $1"
            exit 1
            ;;
    esac
done

if [ "$FROM" != "premium" ] && [ "$FROM" != "free" ]; then
    echo "[create-docker] ERROR: --from must be 'premium' or 'free', got '${FROM}'"
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"
SITE_ENV="${MAIN_WORKTREE}/docker/${FROM}-site/.env"

APP_URL=""
if [ -f "$SITE_ENV" ]; then
    APP_URL=$(rg '^APP_URL=' "$SITE_ENV" | cut -d= -f2 | tr -d "'" || true)
fi

echo "[create-docker] Creating docker-routable worktree '${ID}' from ${FROM}..."
bash "${SCRIPT_DIR}/setup.sh" "${ID}"
bash "${SCRIPT_DIR}/wp-setup.sh" "${ID}" --from "${FROM}"
bash "${SCRIPT_DIR}/nginx.sh" "${FROM}" add "${ID}"
bash "${SCRIPT_DIR}/nginx.sh" "${FROM}" reload
if [ -n "$APP_URL" ]; then
    echo "[create-docker] Done. Worktree ready at wt-${ID}.${APP_URL}"
else
    echo "[create-docker] Done. Worktree '${ID}' provisioned (APP_URL unavailable from ${SITE_ENV})"
fi
