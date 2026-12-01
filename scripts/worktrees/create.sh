#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id>"
    exit 1
fi

ID="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "[create] Creating lightweight worktree '${ID}'..."
bash "${SCRIPT_DIR}/setup.sh" "${ID}"
echo "[create] Done. Worktree ready at .claude/parallel-worktrees/${ID}/"
