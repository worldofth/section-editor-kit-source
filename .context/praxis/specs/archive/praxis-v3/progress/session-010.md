# Session 010 — Phase 4 Review Fix

## Task
pv3-4-review: Phase 4 review — Scripts

## Type
review-fix

## Summary

Fixed three findings from the Phase 4 review:

1. **M1**: Guarded `rg -v` calls in `worktree-hosts.sh` with `|| true` to prevent `set -e` from killing the script when all lines match the filter pattern (producing no output, exit code 1).

2. **M2**: Wrapped all `rg` + `cut` pipeline assignments for `.env` reads across three scripts (`worktree-hosts.sh`, `worktree-wp-setup.sh`, `worktree-nginx.sh`) with `|| { echo "ERROR..."; exit 1; }` so missing keys produce descriptive errors instead of silent script death.

3. **L4**: Added `mkdir -p "${WORKTREES_CONF_DIR}"` in `worktree-nginx.sh` before writing the conf file.

Four findings deferred: M3 (informational), L1 (acceptable default), L2 (confirmed no issue), L3 (exact copy by design).

## Validation
- All three scripts pass `bash -n` syntax check
- type-check: pass
- lint: pass (warnings only)
- tests: 89/89 files, 1473/1473 tests pass
