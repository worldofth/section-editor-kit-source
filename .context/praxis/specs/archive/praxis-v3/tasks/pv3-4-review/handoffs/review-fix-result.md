# Phase 4 Review Fix Result

## Findings Addressed

| Finding | Severity | Description | Status |
|---------|----------|-------------|--------|
| M1 | Medium | `rg -v` exits non-zero when no lines match under `set -e` | Fixed |
| M2 | Medium | `rg` for .env reads exits 1 when key missing, killing script before error message | Fixed |
| L4 | Low | `worktree-nginx.sh` missing `mkdir -p` for worktrees conf directory | Fixed |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| M3 | Medium | Informational — no code change needed |
| L1 | Low | Acceptable default behavior |
| L2 | Low | Confirmed no issue |
| L3 | Low | Exact copy by design |

## Changes Made

### M1: `rg -v` guarded with `|| true` (worktree-hosts.sh)

Wrapped `rg -v` calls in `{ rg -v ... || true; }` in both `remove_from_hosts()` function and the `remove-all` case. When all lines match the pattern, `rg -v` produces empty output and exits 1 — the `|| true` prevents `set -e` from killing the script.

### M2: `.env` reads wrapped with error handlers (3 scripts)

Added `|| { echo "...ERROR..."; exit 1; }` to all `rg` + `cut` pipeline assignments:
- `worktree-hosts.sh`: APP_URL (DOMAIN_SUFFIX)
- `worktree-wp-setup.sh`: DB_USER, DB_PASSWORD, APP_URL
- `worktree-nginx.sh`: APP_URL

If the key is missing from the .env file, the script now prints a descriptive error and exits cleanly instead of dying silently from `set -e`.

### L4: `mkdir -p` added (worktree-nginx.sh)

Added `mkdir -p "${WORKTREES_CONF_DIR}"` before writing the conf file in the `add` subcommand.

## Validation Results

| Check | Result |
|-------|--------|
| `bash -n worktree-hosts.sh` | Pass |
| `bash -n worktree-wp-setup.sh` | Pass |
| `bash -n worktree-nginx.sh` | Pass |
| `npm run type-check` | Pass |
| `npm run lint` | Pass (warnings only) |
| `npm run test` | 89/89 files, 1473/1473 tests pass |

## Commit Message

```
[pv3-4-review] Phase 4 review — fix rg exit codes and missing mkdir
```

## Context Stats

- Files modified: 3
- Findings fixed: 3 (M1, M2, L4)
- Findings deferred: 4 (M3, L1, L2, L3)
