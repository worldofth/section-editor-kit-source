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

if [ ! -d "$WORKTREE_PATH" ]; then
    echo "[merge] ERROR: worktree not found at ${WORKTREE_PATH}"
    exit 1
fi

# Detect the current branch in the main worktree (may not be "main")
TARGET_BRANCH="$(git -C "$MAIN_WORKTREE" rev-parse --abbrev-ref HEAD)"

echo "[merge] Rebasing ${BRANCH_NAME} onto ${TARGET_BRANCH} and fast-forwarding"

if ! git -C "$MAIN_WORKTREE" rev-parse --verify "$BRANCH_NAME" >/dev/null 2>&1; then
    echo "[merge] ERROR: Branch ${BRANCH_NAME} does not exist"
    exit 1
fi

# Rebase the task branch onto the current branch tip (run from worktree so HEAD is the task branch)
if git -C "$WORKTREE_PATH" rebase "$TARGET_BRANCH"; then
    # Fast-forward main to include the rebased commits
    git -C "$MAIN_WORKTREE" merge --ff-only "$BRANCH_NAME"
    echo "MERGE_OK"
else
    echo "REBASE_CONFLICT"
    git -C "$WORKTREE_PATH" diff --name-only --diff-filter=U || true
    echo "[merge] Aborting rebase to restore clean state"
    git -C "$WORKTREE_PATH" rebase --abort
fi
