---
spec: praxis-v3
phase: 7
title: Phase 7 Review — Cutover
reviewer: review-agent
date: 2026-04-02
type: initial
verdict: APPROVE
---

# Phase 7 Review: Cutover

## Summary

Phase 7 executed the swap of `.claude/` from v2 infrastructure to v3 across two tasks: a pre-cutover verification pass (pv3-7-1) and the cutover ceremony itself (pv3-7-2). A third task (pv3-7-3) was superseded because the execution approach rendered it unnecessary.

The cutover succeeded. The v3 infrastructure is live in `.claude/`, accumulated spec data is fully preserved, deprecated v2 artifacts are removed, and all validation checks pass. The deviation from the planned `mv`-based approach to an `rsync`-based merge was the correct call — the planned approach would have caused data loss by overwriting the live `.claude/specs/` directory (which held all execution history) with the pristine `.claude-v3/specs/` copy. The agent recognized the failure, recovered, and documented the corrected approach clearly.

Two minor observations are noted below but neither warrants blocking.

---

## Changes Overview

### Commits Reviewed

| Commit | Task | Description |
|--------|------|-------------|
| `b09400b` | pv3-7-1 | Pre-cutover verification — fixed self-references in 10 infra files, created settings.local.json |
| `a065cad` | pv3-7-2 | Execute v2-to-v3 cutover — rsync merge, remove deprecated files, update .gitignore |
| `1a0c2fb` | pv3-7-2 | Record progress, mark pv3-7-3 superseded |

### Scope of Changes

**pv3-7-1** (pre-cutover verification):
- Fixed `.claude-v3` self-references to `.claude` in 10 infrastructure files (skills, references, templates, diagrams)
- Created `.claude-v3/settings.local.json` without `additionalDirectories`
- Did NOT write a `coding-result.md` to `.claude/specs/` — it was written to `.claude-v3/specs/` (more on this below)

**pv3-7-2** (cutover ceremony — deviated from plan):
- **Plan**: `mv .claude .claude-old && mv .claude-v3 .claude`
- **Executed**: `rsync` v3 non-spec files over v2, then removed deprecated v2 files
- Removed deprecated v2 files: `worktree-cleanup-all.sh`, `worktree-cleanup.sh`, `worktree-registry.sh`, `worktree-setup.sh` (4 lifecycle scripts), `skills/review/SKILL.md`, and 3 v2 validation templates
- Added new v3 files: evaluator template, generator/evaluator/process-reflection handoff formats
- Updated 5 praxis diagrams, all references, all skills, all active templates
- Added `.claude/worktrees/` to `.gitignore`
- Removed `.claude-v3/` staging directory

**pv3-7-3** (superseded):
- Marked superseded because the corrected rsync approach never created `.claude-old/`, so the task's cleanup steps were moot

---

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1 — pv3-7-1 coding-result.md not accessible post-cutover**

The coding agent for pv3-7-1 wrote its handoff artifact (`coding-result.md`) to `.claude-v3/specs/praxis-v3/tasks/pv3-7-1/handoffs/` rather than `.claude/specs/praxis-v3/tasks/pv3-7-1/handoffs/`. The rsync during pv3-7-2 explicitly skipped the `specs/` directory to preserve accumulated data — so the coding-result is now only in git history (commit `b09400b`), not on the filesystem.

The `handoffs/index.yaml` for pv3-7-1 records `coding-result.md` as `status: complete` but the file does not exist on disk. A future agent reading the handoff index and attempting to load the file will encounter a missing-file error.

The validation-result.md noted "No coding-result.md handoff was found" and passed anyway (correct for a lightweight verification task). The impact is contained since pv3-7-1 is complete, but the index is inaccurate.

**Severity rationale**: Medium rather than Low because the discrepancy between index and filesystem creates a false signal for any downstream tooling that introspects handoff completeness. It is not actionable at this phase but should be noted for the full-spec review.

### Low

**L1 — pv3-7-2 handoff index is empty (entries: [])**

The cutover ceremony (pv3-7-2) was executed directly in the main conversation rather than through the standard pipeline dispatch (no separate coding/validation/documentation agent steps). As a result, `tasks/pv3-7-2/handoffs/index.yaml` has `entries: []` and no handoff artifacts were written for any pipeline step.

This is not a data loss — session-018 in `progress/index.yaml` provides full narrative coverage of what happened, decisions made, and why. The progress entry is richer than a normal pipeline handoff would be. However, the task folder's handoff index is technically incomplete per the schema.

**Severity rationale**: Low. The progress session compensates for the absence of handoff files. The task is complete and marked passed. This pattern (direct execution without pipeline dispatch for lightweight ceremony tasks) may be worth capturing as a template recommendation.

**L2 — validation-result.md for pv3-7-1 includes window_percentage**

The validation result file at `tasks/pv3-7-1/handoffs/validation-result.md` reports `window_percentage: ~1.2%` — which the v3 spec explicitly prohibits (report `tokens_used` only). This occurred because the task folder's frozen `validation/prompt.md` was generated from the v2 `lightweight.md` template (before cutover), and the v2 template included `window_percentage` in its output format.

The current live template (post-cutover) does not include `window_percentage` in the output format for evaluator/validation steps. This is a frozen-snapshot artifact in the task folder, not a regression in the live infrastructure. Future tasks created post-cutover will not have this issue.

**Severity rationale**: Low. Contained to a frozen task folder artifact. Live infrastructure is correct.

---

## Validation Results

| Check | Result | Notes |
|-------|--------|-------|
| type-check | PASS | `npm run type-check` clean |
| lint | PASS (2 warnings) | Pre-existing unused eslint-disable directives in `src/hooks/usePreview.ts:200,213` — no errors |
| test | PASS | 1473 tests, 89 files, all passing |
| build | Not run | No runtime code changes in Phase 7 |

The 2 lint warnings are pre-existing from before Phase 7 and are unrelated to the cutover changes.

---

## What's Good

**Deviation judgment was correct and well-reasoned.** The initial `mv` approach was the specified procedure, but the agent recognized it would cause data loss (overwriting `.claude/specs/` with the pristine `.claude-v3/specs/`), stopped, and chose `rsync` as the correct alternative. The session-018 progress entry explains the failure mode and the corrected approach clearly. This is exactly the right behavior for a cutover ceremony.

**Spec data fully preserved.** All accumulated execution history — handoffs, progress sessions, review reports, task statuses across all phases — survived the cutover intact. The rsync approach with `specs/` exclusion was the key decision that made this possible.

**Deprecated artifacts cleanly removed.** v2-only files are gone: 4 lifecycle worktree scripts (`worktree-cleanup-all.sh`, `worktree-cleanup.sh`, `worktree-registry.sh`, `worktree-setup.sh`), the `skills/review/` directory, and 3 v2 handoff templates (`coding-result.md`, `validation-result.md`, `browser-result.md`). No v2 dead weight remains in active infrastructure.

**Self-reference fixes in pv3-7-1 were thorough.** Ten files had `.claude-v3` references that would have broken after cutover; all were fixed. The remaining `.claude-v3` references in spec task folders and archived data are appropriate (historical record).

**No stale v2 step names in live infrastructure.** `rg "step: coding"` and `rg "step: validation"` return zero results across all active infrastructure (templates, references, skills). Results only appear in historical spec task folders.

**`.gitignore` update is correct.** `.claude/worktrees/` added cleanly.

**settings.local.json is correct.** No `additionalDirectories` key — appropriate for post-cutover where `.claude/` is the primary directory.

**v3 handoff format upgrades landed.** Five handoff templates in `templates/handoff/` now: `generator-result.md`, `evaluator-result.md`, `documentation-result.md`, `process-reflection.md`, `scout-result.md`. The old v2 set (`coding-result.md`, `validation-result.md`, `browser-result.md`) is removed.

**pv3-7-3 supersession is correctly handled.** The task index marks it `superseded`, the work-next skill's dependency resolution treats `superseded` as satisfied, and pv3-7-review (which listed pv3-7-3 as a dependency) will proceed correctly.

---

## Recommendations

None that require changes before proceeding to Phase 8. The two medium/low observations are informational.

For the full-spec review (pv3-review-full), it may be worth verifying that no downstream tooling reads `tasks/pv3-7-1/handoffs/index.yaml` expecting to find `coding-result.md` on disk.

---

## Lesson Alignment Verification

Phase 7 tasks had empty `lessons` fields in the task index. No prescribed lesson application was required. The agent naturally applied **refactors-replace** (removing v2 artifacts rather than preserving them alongside v3), which is consistent with the lesson even without explicit prescription.

---

## Context Efficiency Analysis

| Task | Step | Tokens Used |
|------|------|-------------|
| pv3-7-1 | coding | 48,896 |
| pv3-7-1 | validation | ~12,000 |
| pv3-7-1 | documentation | ~18,000 |
| pv3-7-2 | (in-conversation) | not recorded |

The pv3-7-1 coding step at ~49k tokens is high for a 30min complexity task that ran 5 verification checks and fixed references in 10 files. This likely reflects broad context loading (reading many files to understand the infrastructure state). Not a concern but worth noting for future lightweight verification tasks.

pv3-7-2 has no recorded context stats because it was executed directly in the main conversation.

---

## Template Evolution Recommendations

**T1 — Ceremony tasks should have a "direct execution" pipeline variant**

The cutover ceremony (pv3-7-2) was a 15-minute, 4-step bash operation that ran directly in conversation. The standard-pipeline template (coding → validation → documentation) is overengineered for this pattern. A `ceremony` pipeline variant (just: execute steps, write one progress entry) would be appropriate for tasks like:
- Directory rename/restructure operations
- Configuration toggles
- "Run these exact commands in order" tasks

**Evidence**: pv3-7-2 has `entries: []` in its handoff index because no pipeline steps were formally dispatched; the progress session is the only artifact.

**T2 — Pre-cutover verification tasks should write coding-result.md to `.claude/specs/` not `.claude-v3/specs/`**

The pv3-7-1 coding agent wrote its handoff to the staging directory, which then got removed during cutover. For tasks that run against a staging directory but whose own handoffs should survive, the task prompt should explicitly state the handoff write location.

**Evidence**: M1 finding above.

---

## Recommendation

**APPROVE**

Phase 7 achieved its goal: v3 infrastructure is live, accumulated data is preserved, deprecated artifacts are removed, and all checks pass. The deviation from the planned `mv` approach was the correct decision and was handled without prompting. The two observations (M1, L1) are informational and do not require remediation before Phase 8.

---

```yaml
context_stats:
  tokens_used: 85000
```
