# Code Review: parallel-worktrees - Phase 1: Worktree Lifecycle (Post-Fix Final Review)

## Summary

Phase 1 delivered five bash scripts implementing the complete git worktree lifecycle for parallel task execution. The scripts cover worktree creation with node_modules symlinking (`worktree-setup.sh`), branch merge-back with conflict detection (`worktree-merge.sh`), single and bulk worktree cleanup (`worktree-cleanup.sh`, `worktree-cleanup-all.sh`), and a JSON-based registry for tracking active worktrees (`worktree-registry.sh`). An initial review was conducted and five fixes were applied in commit `8275f2e`, addressing all medium findings (M1-M4) and the low-priority finding (L1). This is the post-fix verification review confirming those fixes landed correctly and assessing the final state of the code.

## Changes Overview

| File | Lines | Assessment |
|------|-------|------------|
| `.claude/scripts/worktree-setup.sh` | 60 | PASS |
| `.claude/scripts/worktree-merge.sh` | 27 | PASS |
| `.claude/scripts/worktree-cleanup.sh` | 43 | PASS |
| `.claude/scripts/worktree-cleanup-all.sh` | 51 | PASS |
| `.claude/scripts/worktree-registry.sh` | 114 | PASS |
| `.claude/specs/parallel-worktrees/progress/*` | 5 sessions | PASS |
| `.claude/specs/parallel-worktrees/reviews/phase-1-review.md` | 103 | PASS |

## Prior Review Findings - Fix Verification

All five findings from the initial Phase 1 review have been addressed.

**M1 (awk-based YAML parsing fragility)**: Fixed. The entire registry was rewritten from YAML with awk parsing to JSON with `jq`. The `add` subcommand now uses `jq` to construct the entry object and the `remove` subcommand uses `jq` with `map(select(.task_id != $id))`. This is a substantial improvement -- `jq` is purpose-built for JSON manipulation and eliminates the fragile multi-line block parsing that awk required.

**M2 (hardcoded paths)**: Fixed. All five scripts now derive `WORKTREES_PARENT` from the `main-worktree-path` argument as `"${MAIN_WORKTREE}-worktrees"`, and `worktree-setup.sh` derives `NODE_MODULES_SOURCE` as `"${MAIN_WORKTREE}/node_modules"`. The scripts are now portable across project locations.

**M3 (`cd` vs `git -C` inconsistency)**: Fixed. `worktree-merge.sh` now uses `git -C "$MAIN_WORKTREE"` for all git operations, matching the convention in every other script.

**M4 (duplicate registry entries)**: Fixed. The `add` subcommand now performs upsert semantics by filtering out any existing entry with the same `task_id` before appending: `map(select(.task_id != $id)) + [new_entry]`. Running `add` twice with the same task ID produces exactly one entry.

**L1 (cleanup does not deregister)**: Fixed. `worktree-cleanup.sh` now checks for the existence of `.registry.json` and calls `worktree-registry.sh remove` to deregister the task from the registry.

## Issues by Severity

### Critical

None identified.

### High

None identified.

### Medium

**M1: Spec references `.registry.yaml` but implementation uses `.registry.json`**

The spec (`spec.md` lines 220, 262), project plan (line 74), task description for pw-1-4 (line 6), task description for pw-1-3 (line 22), and task description for pw-3-4 (line 4) all reference `.registry.yaml`. The review fix in session-005 changed the registry format from YAML to JSON, renaming the file to `.registry.json`. This is a reasonable deviation -- JSON with `jq` is more robust than YAML with awk -- but it should be tracked as a deviation in `tasks/index.yaml` and the downstream task pw-3-4 ("Add stale worktree recovery to work-next session start") references `.registry.yaml` and will need to be aware of the format change.

**M2: `worktree-registry.sh` clear subcommand reads before writing**

On line 104, the `clear` subcommand runs `jq '.active = []' "$REGISTRY_FILE" > "${REGISTRY_FILE}.tmp" && mv "${REGISTRY_FILE}.tmp" "$REGISTRY_FILE"`. This reads the existing file, sets `active` to empty, and writes it back. If the file is somehow corrupted or contains invalid JSON, `jq` will fail and `clear` won't work. Since `clear` is a reset operation, it would be simpler and more resilient to just write `echo '{"active":[]}' | jq '.' > "$REGISTRY_FILE"`, the same approach used by `init`. This is a minor robustness concern, not a bug.

**M3: `rg` regex matching on worktree paths is not escaped**

In `worktree-setup.sh` line 23 and `worktree-cleanup.sh` line 16, the pattern `rg -q "worktree ${WORKTREE_PATH}$"` and in `worktree-cleanup-all.sh` line 14, the pattern `rg "^worktree (${WORKTREES_PARENT}/.*)" -o -r '$1'` use the expanded path variable directly in a regex. If the path contains regex-special characters (`.`, `+`, `(`, `)`), they would match unintended characters. The actual paths in this project (`/data/projects/wp-component-editor-worktrees/wt-...`) only contain dots in `.claude` but the worktrees parent path does not contain such characters. However, `rg -F` (fixed-string mode) would be more defensive. For `worktree-cleanup-all.sh` line 14, which uses capture groups, `rg -F` would not work, but the existing approach is adequate since the path won't contain regex metacharacters.

### Low

**L1: `worktree-cleanup.sh` self-referencing via `SCRIPT_DIR`**

On lines 39-40, the cleanup script resolves its own directory with `SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"` and then calls `"${SCRIPT_DIR}/worktree-registry.sh" remove "$MAIN_WORKTREE" "$TASK_ID"`. This works correctly, but the `cd` within a subshell is slightly at odds with the general convention of avoiding `cd`. Since this is inside `$()` it has no side effects, so it is fine in practice. An alternative would be `SCRIPT_DIR="$(dirname "$(readlink -f "$0")")"` which handles symlinks more robustly, but this is cosmetic.

**L2: `worktree-registry.sh` add subcommand accepts `has-browser` as raw value for `--argjson`**

On line 56, `--argjson has_browser "$HAS_BROWSER"` interprets the argument as raw JSON. This means the caller must pass `true` or `false` (JSON booleans), not `"true"` or `"false"` (strings). If an incorrect value is passed (e.g., `yes`, `1`, or a quoted string), `jq` will fail. The usage message says `<has-browser>` without specifying the expected format. This is not a bug given the controlled calling context (the dispatch layer in Phase 3 will pass correct values), but documenting the expected format would help manual usage.

**L3: No `jq` availability check**

The registry script depends on `jq` but does not check for its availability. If `jq` is not installed, the error messages would come from the shell as "command not found" rather than a friendly script-level message. Given that `jq` is available on this system and will be on any system running the Praxis framework, this is a minor defensive programming point.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes in phase |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | N/A | No build-affecting changes |
| Script permissions | PASS | All 5 scripts are chmod +x (rwxr-xr-x) |
| Shebang convention | PASS | All use `#!/usr/bin/env bash` |
| Strict mode | PASS | All use `set -euo pipefail` |
| Bash syntax check | PASS | `bash -n` passes for all 5 scripts |
| `rg` available | PASS | `/usr/bin/rg` present |
| `jq` available | PASS | `/usr/bin/jq` present |

## What's Good

The review fix commit (`8275f2e`) is a model of how to apply review feedback. Each of the five findings from the initial review was addressed cleanly, and the changes demonstrate good judgment about proportionality. The YAML-to-JSON migration for the registry was the most substantial change, and the choice of `jq` as the JSON manipulation tool is well-suited. The upsert pattern `map(select(.task_id != $id)) + [new_entry]` is an idiomatic `jq` approach that is both readable and atomically correct.

The lifecycle design across the five scripts is clean and well-separated. Each script has a single, focused responsibility, and the scripts compose well -- `worktree-cleanup.sh` now delegates to `worktree-registry.sh remove` rather than reimplementing deregistration, following the DRY principle across the script boundary.

The merge script's protocol-based output design (stdout carries `MERGE_OK` or `MERGE_CONFLICT`, exit code distinguishes expected vs unexpected outcomes) is a good contract for the dispatch layer that will consume it in Phase 3.

The path derivation from `main-worktree-path` is elegant: `"${MAIN_WORKTREE}-worktrees"` produces a sibling directory that is predictable, isolated from the main repo, and requires only one argument from the caller.

Progress sessions are thorough and document design rationale, not just implementation steps. Session-005 in particular provides a clear accounting of what each fix changed and why.

## Recommendations

1. (M1) Track the `.registry.yaml` to `.registry.json` format change as a deviation on task pw-1-4 in `tasks/index.yaml`. Update the task description for pw-3-4 to reference `.registry.json` instead of `.registry.yaml`, since that task will need to read the registry for stale worktree detection. The spec and project plan references are informational and do not need updating during implementation -- they reflect the original design intent and the deviation is documented.

2. (M2) Consider changing the `clear` subcommand to write directly rather than reading the current file, matching the `init` approach. This is a one-line change that improves resilience.

3. (L2) Add a comment in the `add` subcommand or usage message noting that `has-browser` expects a JSON boolean (`true` or `false`).

## Recommendation: APPROVE

The Phase 1 scripts are correct, well-structured, and all prior review findings have been addressed satisfactorily. The remaining findings (M1-M3, L1-L3) are minor robustness and documentation items that do not affect functionality. The spec's Phase 1 review trigger ("verify worktree lifecycle overhead is acceptable") is satisfied -- the scripts are lightweight bash operations with no meaningful overhead. The YAML-to-JSON deviation is a justified improvement over the original design and should be tracked as a deviation but does not warrant blocking.

Phase 2 (Dependency Graph Analysis) can proceed.
