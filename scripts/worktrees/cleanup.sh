#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id>"
    exit 1
fi

ID="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"
WORKTREE_PATH="${MAIN_WORKTREE}/.claude/parallel-worktrees/${ID}"
BRANCH_NAME="${ID}"

# Safety check: refuse on uncommitted changes
if git -C "${MAIN_WORKTREE}" worktree list --porcelain | rg -q "worktree ${WORKTREE_PATH}$" 2>/dev/null; then
    DIRTY="$(git -C "${WORKTREE_PATH}" status --porcelain 2>/dev/null || true)"
    if [ -n "$DIRTY" ]; then
        echo "[cleanup] ERROR: worktree has uncommitted changes — refusing to clean up. Resolve manually then re-run."
        exit 1
    fi
fi

# Filesystem-state-as-truth detection: was this a docker worktree?
PREMIUM_CONF="${MAIN_WORKTREE}/docker/premium-site/nginx/worktrees/${ID}.conf"
FREE_CONF="${MAIN_WORKTREE}/docker/free-site/nginx/worktrees/${ID}.conf"
IS_DOCKER_WORKTREE=false

if [ -f "$PREMIUM_CONF" ] || [ -f "$FREE_CONF" ]; then
    IS_DOCKER_WORKTREE=true
fi

# Docker teardown (best-effort, each step independent)
if [ "$IS_DOCKER_WORKTREE" = "true" ]; then
    echo "[cleanup] Docker worktree detected — running docker teardown..."

    # Step 1: Remove nginx configs (try both sites)
    bash "${SCRIPT_DIR}/nginx.sh" premium remove "${ID}" 2>/dev/null || true
    bash "${SCRIPT_DIR}/nginx.sh" free remove "${ID}" 2>/dev/null || true

    # Step 2: Reload nginx for any site whose config was removed
    bash "${SCRIPT_DIR}/nginx.sh" premium reload 2>/dev/null || true
    bash "${SCRIPT_DIR}/nginx.sh" free reload 2>/dev/null || true

    # Step 3: Drop database from both MySQL containers (best-effort; "not found" is success)
    bash "${SCRIPT_DIR}/db.sh" premium drop "wordpress_${ID}" 2>/dev/null || true
    bash "${SCRIPT_DIR}/db.sh" free drop "wordpress_${ID}" 2>/dev/null || true

    echo "[cleanup] Docker teardown complete"
else
    echo "[cleanup] Lightweight worktree (no nginx config found) — skipping docker teardown"
fi

# Step 4: Remove the git worktree (no --force; pre-check above ensures clean state)
if git -C "${MAIN_WORKTREE}" worktree list --porcelain | rg -q "worktree ${WORKTREE_PATH}$" 2>/dev/null; then
    echo "[cleanup] Removing worktree at ${WORKTREE_PATH}"
    git -C "${MAIN_WORKTREE}" worktree remove "${WORKTREE_PATH}" || true
else
    echo "[cleanup] Worktree ${WORKTREE_PATH} does not exist, skipping"
fi

# Step 5: Delete the branch
if git -C "${MAIN_WORKTREE}" rev-parse --verify "${BRANCH_NAME}" >/dev/null 2>&1; then
    git -C "${MAIN_WORKTREE}" branch -d "${BRANCH_NAME}" 2>/dev/null || \
        git -C "${MAIN_WORKTREE}" branch -D "${BRANCH_NAME}" || true
    echo "[cleanup] Branch ${BRANCH_NAME} deleted"
else
    echo "[cleanup] Branch ${BRANCH_NAME} does not exist, skipping"
fi

echo "[cleanup] Done"
