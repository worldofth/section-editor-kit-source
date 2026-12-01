# Code Review: parallel-worktrees - Phase 6: Browser Testing Per Site

## Summary

Phase 6 integrates browser testing into the parallel worktree execution pipeline. Three tasks were completed: pw-6-1 added browser site provisioning as a new Step 3 in the parallel flow, pw-6-2 added post-merge browser testing as Step 11, and pw-6-3 extended both cleanup scripts (`worktree-cleanup.sh` and `worktree-cleanup-all.sh`) to handle Docker site teardown. The changes span one documentation file (SKILL.md) and two shell scripts, totaling +276/-26 lines. No application source code was modified; this phase is entirely infrastructure documentation and shell scripting.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +112/-18 | PASS |
| `.claude/scripts/worktree-cleanup.sh` | +25/-1 | PASS |
| `.claude/scripts/worktree-cleanup-all.sh` | +34/-0 | PASS with notes |
| `.claude/specs/parallel-worktrees/progress/index.yaml` | +28/-2 | PASS |
| `.claude/specs/parallel-worktrees/progress/session-021.md` | +36 new | PASS |
| `.claude/specs/parallel-worktrees/progress/session-022.md` | +33 new | PASS |
| `.claude/specs/parallel-worktrees/progress/session-023.md` | +28 new | PASS |
| `.claude/specs/parallel-worktrees/tasks/index.yaml` | +3/-3 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

1. **REGISTRY_FILE variable declared twice in worktree-cleanup.sh** (line 17 and line 60). The same variable `REGISTRY_FILE="${WORKTREES_PARENT}/.registry.json"` is assigned at the top of the script (where it was added in this phase for the Docker cleanup block) and again later before the registry deregistration block (where it existed before this phase). The duplication is harmless since both assignments produce the same value, but it is redundant code that may confuse future readers into thinking the path could differ between uses. The `SCRIPT_DIR` variable had a similar issue and was correctly hoisted in this phase; `REGISTRY_FILE` should receive the same treatment (remove the second assignment on line 60).

2. **worktree-cleanup-all.sh uses hardcoded MySQL credentials** (line 30 and 35). The bulk cleanup script hardcodes `-uroot -pmysql8` for MySQL access, while `worktree-db.sh` uses environment variables `MYSQL_USER` and `MYSQL_ROOT_PASSWORD` with sensible defaults. The cleanup-all script should follow the same pattern for consistency. If the credentials ever change (or if the environment overrides them), the bulk cleanup would fail while the per-task path via `worktree-db.sh` would succeed.

3. **worktree-cleanup-all.sh hardcodes nginx config path** (line 17). The path `${MAIN_WORKTREE}/docker/nginx/worktrees` is constructed from the main worktree argument, which is correct. However, `worktree-nginx.sh` derives its paths from `$SCRIPT_DIR/../..` (its own location within the repo). If the scripts directory is ever relocated or the script is invoked from a different context, these two path resolution strategies could diverge. This is a minor consistency concern, not a functional bug in the current setup.

### Low

1. **Session 023 next-action mentions pw-6-2 as remaining**, but pw-6-2 was already completed in session 022. The sessions were likely created in parallel (both timestamped 2026-03-07T15:20:00Z) and the progress notes reflect each agent's view at the time of writing. This is cosmetic and has no functional impact, but the next-action text in session-023 is misleading when read in sequence.

2. **Step 11 (Browser Testing) retry flow works in main worktree but doesn't commit fixes**. The documentation describes re-spawning the coding-agent to fix browser test failures in the main worktree, re-running validation, rebuilding, and re-testing. However, it does not mention committing the fix before the next browser test attempt or before proceeding to Step 12 (Update progress index). The fix would exist as uncommitted changes in the main worktree. This is probably intentional (the fix gets captured in the next commit cycle), but it would be clearer if the step explicitly stated that browser test fixes accumulate as uncommitted changes and are committed as part of the normal git flow on the next work-next invocation, or if a commit step were added.

3. **Minor step reference in sequential fallback text**. The sequential fallback paragraph references "Step 14" for aggregate results. This is correct after the renumbering, but the text also says "Each task gets its own Step 8 result display." This refers to sequential mode's Step 8 (Display structured result), not parallel Step 8 (Parallel Documentation Round). The context makes this clear, but adding "(sequential mode Step 8)" would match the disambiguation pattern used in Step 14's description on line 565.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean output |
| Lint | PASS | Clean output |
| Tests | PASS | 1193/1193 passing across 81 test files |
| Build | PASS | Built in 2.15s |

## What's Good

The ordering of operations in both cleanup scripts demonstrates careful thinking about resource lifecycle dependencies. Docker resources are torn down while the registry is still readable, before git worktree removal and registry deregistration destroy the index-to-task mapping. This is exactly the right approach and the session notes explicitly document the reasoning.

The per-task cleanup script (`worktree-cleanup.sh`) correctly delegates to the existing Phase 4 scripts rather than inlining Docker commands, maintaining the single-responsibility separation. Meanwhile, the bulk cleanup script (`worktree-cleanup-all.sh`) takes a deliberate sweeping approach using glob patterns and database discovery queries, which is the right strategy for a "clean everything" operation that must work even when the registry is corrupted or incomplete.

The SKILL.md step numbering and cross-reference updates are thorough. All error recovery scenarios (2, 3, 5) were updated to reference the correct renumbered steps, and the sequential fallback text was updated to reference Step 14. The two-step insertion process (Step 3 added by pw-6-1, Step 11 added by pw-6-2) was handled cleanly without numbering collisions.

The browser testing design decision to test against the main site rather than worktree sites is architecturally sound. Post-merge browser testing validates the integrated codebase, which is the whole point of the merge-then-test pipeline design.

The nginx reload consolidation pattern (one reload after all provisioning operations, one reload after all cleanup operations) avoids unnecessary container restarts and is consistently applied in both the provisioning step (Step 3) and the cleanup step (Step 13).

## Recommendations

1. Remove the duplicate `REGISTRY_FILE` assignment on line 60 of `worktree-cleanup.sh`. The variable is already defined on line 17 and never reassigned between uses.

2. Replace hardcoded MySQL credentials in `worktree-cleanup-all.sh` with the same `MYSQL_USER`/`MYSQL_ROOT_PASSWORD` environment variable pattern used by `worktree-db.sh`. This is a two-line change (add the variable defaults at the top, use them in the `docker exec` commands).

3. Consider adding an explicit note in Step 11 about what happens to browser test fix commits (whether they accumulate as uncommitted changes or get committed inline). This would help an agent executing this flow understand the expected state of the working tree.

## Recommendation: APPROVE

The changes are clean, well-structured, and internally consistent. The two shell script modifications follow established patterns from Phase 4 and handle edge cases appropriately with `|| true` guards. The SKILL.md additions provide clear, unambiguous instructions for the parallel execution orchestrator. The medium-severity issues (duplicate variable, hardcoded credentials) are minor consistency concerns that can be addressed in a follow-up without blocking progress. None of the issues affect correctness or introduce security risks in the current deployment context.
