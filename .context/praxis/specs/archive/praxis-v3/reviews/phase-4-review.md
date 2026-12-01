# Phase 4 Review: Scripts

**Reviewer**: Phase review agent
**Date**: 2026-04-02
**Phase**: 4 — Scripts
**Task**: pv3-4-1 (Build updated scripts)
**Commit**: `71e2799` ([pv3-4-1] Build updated scripts — parameter-based worktree paths)
**Previous review**: None (first review)

## Summary

Phase 4 adapted 5 worktree provisioning scripts from `.claude/scripts/` to `.claude-v3/scripts/`, replacing the old sibling-directory `${MAIN_WORKTREE}-worktrees/wt-${TASK_ID}` path convention with parameter-based worktree paths. The core change: scripts accept worktree paths as parameters and derive container paths via `WORKTREE_REL` (relative path from project root), making them compatible with Claude's built-in `isolation: "worktree"` mode.

## Validation Results

| Check | Result |
|-------|--------|
| Type-check | PASS |
| Lint | PASS (2 pre-existing warnings, unrelated) |
| Tests | PASS (89 files, 1473 tests) |
| Build | PASS |
| Shell syntax (`bash -n`) | PASS (all 5 scripts) |

## Findings

### Medium

**M1: `rg -v` exits non-zero when no lines match (worktree-hosts.sh)**

In `worktree-hosts.sh`, the `remove_from_hosts` function (lines 43-56) and the `remove-all` case (lines 105-114) use `rg -v "$pattern" "$HOSTS_FILE" > "$tmpfile"`. If every line in `/etc/hosts` matches the pattern (unlikely but possible in edge cases, e.g., a hosts file containing only worktree entries), `rg -v` produces no output and exits with status 1 (no matches to the inverted pattern). Under `set -e`, this would cause the entire script to fail rather than producing an empty file.

The original v2 script had the same issue with `grep -v`, but since this is a greenfield v3 copy, it is worth fixing. A simple mitigation: `rg -v "$pattern" "$HOSTS_FILE" > "$tmpfile" || true`.

Note: the practical risk is low because `/etc/hosts` always has localhost entries that won't match the worktree pattern.

**M2: `rg` used for simple line extraction from `.env` files (worktree-wp-setup.sh, worktree-hosts.sh, worktree-nginx.sh)**

Using `rg '^APP_URL=' "$DOCKER_ENV" | cut -d= -f2` works, but `rg` returns exit code 1 when no match is found. Under `set -euo pipefail`, if the `.env` file exists but the key is missing, the script exits with a cryptic error (rg exit 1) before reaching the explicit error message. A more robust pattern would be:

```bash
APP_URL=$(rg '^APP_URL=' "$DOCKER_ENV" | cut -d= -f2) || {
    echo "[worktree-wp-setup] ERROR: APP_URL not found in ${DOCKER_ENV}"
    exit 1
}
```

This applies to all three scripts that read from `.env` files. The same concern applies to `DB_USER` and `DB_PASSWORD` extraction in `worktree-wp-setup.sh`.

**M3: Symlink targets use container paths, not host paths (worktree-wp-setup.sh)**

Lines 60-63 create symlinks like `ln -s "${CONTAINER_MAIN_SITE}/vendor" "${WORKTREE_PATH}/site/vendor"` where `CONTAINER_MAIN_SITE="/var/www/html"`. These symlinks are created on the host filesystem but point to container-internal paths (`/var/www/html/vendor`). This is intentional (documented in comments on lines 42-45) because WP-CLI runs inside the container. However, these symlinks are broken from the host perspective, which means any host-side tool (IDE, file browser, host-side PHP) cannot follow them.

This is inherited from v2 (same pattern) and is a known architectural choice. Noting it for documentation completeness -- not a bug.

### Low

**L1: `worktree-db.sh` uses hardcoded default MySQL password (line 15)**

`MYSQL_PASS="${MYSQL_ROOT_PASSWORD:-mysql8}"` has a hardcoded fallback password `mysql8`. This is inherited from v2 and acceptable for a local dev environment, but the pattern conflicts with the project rule "never hardcode credentials." The env var override makes it usable in different contexts, so this is low severity.

**L2: `worktree-merge.sh` outputs `MERGE_OK` instead of documented `MERGE_OK` (no issue) but conflict message says `REBASE_CONFLICT`**

The MEMORY.md documents that "The merge script outputs `REBASE_CONFLICT` (not `MERGE_CONFLICT`) on failure." The v3 script correctly outputs `REBASE_CONFLICT` on line 35. No issue here -- just confirming alignment with documentation.

**L3: `worktree-db.sh` is an exact copy with no changes**

The coding agent correctly identified that no changes were needed for `worktree-db.sh` since it handles MySQL operations, not filesystem paths. This is the right call. An exact byte-for-byte copy was verified by comparing both files.

**L4: `worktree-wp-setup.sh` missing `mkdir -p` for worktrees conf directory**

In `worktree-nginx.sh`, the `add` subcommand writes to `${WORKTREES_CONF_DIR}/wt-${WT_INDEX}.conf` but never ensures the directory exists. If `docker/nginx/worktrees/` doesn't exist, the script will fail. This is inherited from v2 and depends on the directory being pre-created by docker-compose or the setup process. Low risk but worth noting.

## Security Analysis

| Check | Status |
|-------|--------|
| No `sudo sh -c` (shell injection) | PASS -- uses `echo | sudo tee -a` pattern |
| No hardcoded domains | PASS -- all read from `docker/.env` |
| No hardcoded credentials | PASS (except L1 MySQL default, acceptable) |
| No hardcoded branch names | PASS -- uses `git rev-parse --abbrev-ref HEAD` |
| Random salts via `/dev/urandom` | PASS -- `head -c 48 /dev/urandom \| base64` |
| DB name validation | PASS -- `validate_db_name` checks `^[a-zA-Z0-9_]+$` |
| `set -euo pipefail` everywhere | PASS -- all 5 scripts |
| `rg` instead of `grep` | PASS -- no `grep` usage found in v3 scripts |
| Proper quoting | PASS -- all variable expansions are double-quoted |

## Pattern Consistency

| Pattern | Status |
|---------|--------|
| Config from `.env` files, not hardcoded | PASS |
| `rg` instead of `grep` | PASS |
| `echo \| sudo tee` instead of `sudo sh -c` | PASS |
| Random salts via `/dev/urandom` | PASS |
| Dynamic branch detection | PASS |
| Old path convention fully removed | PASS -- no `${MAIN_WORKTREE}-worktrees` patterns |

## Lesson Alignment: `refactors-replace`

| Dimension | Assessment |
|-----------|-----------|
| **Prescribed** | When migrating from approach A to B, remove A entirely. No dual-path, no fallback logic. |
| **Self-reported** | "The old `${MAIN_WORKTREE}-worktrees/wt-${TASK_ID}` path convention was completely removed. No fallback logic, no dual-path support." |
| **Code evidence** | Confirmed via ripgrep: zero matches for old path patterns (`wt-${TASK_ID}`, `-worktrees/wt-`) in `.claude-v3/scripts/`. All 5 scripts use the new `WORKTREE_REL` / parameter-based approach exclusively. |
| **Verdict** | Lesson fully applied. Clean replacement with no vestigial old-path code. |

## Template Evolution Analysis

**Manifest**: `created_from.base: templates/base/standard-pipeline.yaml`, using `templates/coding/refactor.md` template and `templates/validation/lightweight.md`.

- The refactor template was appropriate -- the task was adapting existing scripts, not writing from scratch.
- The lightweight validation template was correct -- shell scripts don't need type-check/lint/test/build against the JS codebase (though they were run anyway and passed).
- No template customizations were needed.

## Context Efficiency Analysis

| Step | Tokens Used |
|------|-------------|
| Coding (generator) | 33,000 |
| Validation (evaluator) | 15,600 |
| Documentation | 18,000 |
| **Total** | **66,600** |

For a 1hr complexity task producing 5 adapted shell scripts (450 lines total), this is efficient context usage. The coding step at 33K tokens is reasonable for reading 5 source scripts + 5 target scripts + project context.

## Recommendation

**APPROVE**

The phase is clean. All 5 scripts correctly adapt from task-ID-based paths to parameter-based paths. Security patterns are followed. The `refactors-replace` lesson is fully applied. The only findings are medium-severity edge cases (M1, M2) around `rg` exit codes under `set -e`, which are low practical risk and can be addressed opportunistically. M3 and L1-L4 are informational/inherited from v2.

### Findings Summary

| Severity | Count | IDs |
|----------|-------|-----|
| Critical | 0 | -- |
| High | 0 | -- |
| Medium | 3 | M1, M2, M3 |
| Low | 4 | L1, L2, L3, L4 |
