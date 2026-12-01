#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id>"
    exit 1
fi

ID="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"
BRANCH_NAME="${ID}"
WORKTREES_PARENT="${MAIN_WORKTREE}/.claude/parallel-worktrees"
WORKTREE_PATH="${WORKTREES_PARENT}/${ID}"
NODE_MODULES_SOURCE="${MAIN_WORKTREE}/node_modules"

# Create parent directory if it doesn't exist
if [ ! -d "$WORKTREES_PARENT" ]; then
    echo "[setup] Creating worktrees parent directory: ${WORKTREES_PARENT}"
    mkdir -p "$WORKTREES_PARENT"
fi

# Error on collision instead of destroy-and-recreate
if [ -e "$WORKTREE_PATH" ]; then
    echo "[setup] ERROR: worktree already exists at ${WORKTREE_PATH}"
    exit 1
fi

if git -C "$MAIN_WORKTREE" rev-parse --verify "$BRANCH_NAME" >/dev/null 2>&1; then
    echo "[setup] ERROR: branch '${BRANCH_NAME}' already exists — delete it first or choose a different id"
    exit 1
fi

# Create the worktree with a new branch
echo "[setup] Creating worktree at ${WORKTREE_PATH} on branch ${BRANCH_NAME}"
git -C "$MAIN_WORKTREE" worktree add "$WORKTREE_PATH" -b "$BRANCH_NAME"

# Symlink node_modules
if [ ! -d "$NODE_MODULES_SOURCE" ]; then
    echo "[setup] ERROR: node_modules not found at ${NODE_MODULES_SOURCE}"
    exit 1
fi

echo "[setup] Symlinking node_modules"
ln -s "$NODE_MODULES_SOURCE" "${WORKTREE_PATH}/node_modules"

# Verify the worktree is functional
echo "[setup] Verifying worktree..."

if ! git -C "$WORKTREE_PATH" status >/dev/null 2>&1; then
    echo "[setup] ERROR: git status failed in worktree"
    exit 1
fi

if [ ! -d "${WORKTREE_PATH}/node_modules" ]; then
    echo "[setup] ERROR: node_modules symlink does not resolve"
    exit 1
fi

echo "[setup] Worktree ready"
echo "$WORKTREE_PATH"
