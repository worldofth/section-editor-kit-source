# Code Review: praxis-v2 - Phase 2 Re-Review

## Summary

This re-review verifies the remediation commit `b330e2c` against the five findings from the Phase 2 review (M1, M2, L1, L2, L3). Two findings were intentionally declined (M3, L4) with documented rationale. The review-fix session (session-015) modified four skill files across a single commit.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: Parallel dispatch depth ambiguity | Medium | RESOLVED | Rewritten as wave-based dispatch. Each subagent is a first-level Task call executing a single pipeline step. Orchestrator handles all control flow between waves. No two-level nesting. |
| M2: Failure count not incremented on subagent crash | Medium | RESOLVED | Error recovery scenario 2 now explicitly increments `failure_count` and excludes crashed tasks from subsequent waves. Narration template includes failure count. |
| M3: `git add -A` in sequential mode | Medium | DECLINED | Intentionally kept. Rationale: `git add -A` prevents agents from silently dropping files. Reasonable design choice documented in session-015. |
| L1: Missing `lessons_applied` in manage-progress template | Low | RESOLVED | Field added to session entry template. `review-fix` type also added to the type enum. |
| L2: Inconsistent em-dash normalization | Low | RESOLVED | Em-dashes normalized to double-dashes in manage-progress, review-progress, and pause skills. |
| L3: Hardcoded path in review-progress | Low | RESOLVED | `.claude/specs/[feature-name]/spec.md` replaced with `<spec-path>/spec.md`. |
| L4: Documentation template not in task context | Low | DECLINED | Intentionally kept. Rationale: agents read referenced files at execution time; embedding would create maintenance burden. |

### New Issues from Remediation

**N1 (Low): manage-tasks/SKILL.md uses em-dashes while other Phase 2 skills now use double-dashes**

The L2 remediation normalized em-dashes to double-dashes in three carried-over skills (manage-progress, review-progress, pause), but `manage-tasks/SKILL.md` -- which was written fresh in Phase 2 -- uses em-dashes throughout (17 instances). This creates a new inconsistency within the Phase 2 skill set: three carried-over skills use `--` while the one newly-written skill uses em-dashes. Not functionally significant, but the normalization pass was incomplete.

This is cosmetic and does not warrant blocking. It can be addressed opportunistically during Phase 3 or later.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +31/-20 (parallel dispatch rewrite, crash recovery update) | PASS |
| `.claude/skills/manage-progress/SKILL.md` | +4/-3 (template update, em-dash normalization) | PASS |
| `.claude/skills/review-progress/SKILL.md` | +3/-3 (path fix, em-dash normalization) | PASS |
| `.claude/skills/pause/SKILL.md` | +1/-1 (em-dash normalization) | PASS |
| `.claude/specs/praxis-v2/progress/session-015.md` | +43 new (review-fix session) | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +10/-2 (session 15 registration) | PASS |
| `.claude/specs/praxis-v2/reviews/phase-2-review.md` | +151 new (review report) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

None.

### Low

N1 (described above): manage-tasks em-dash inconsistency with newly-normalized skills.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated -- `usePreview.ts` unused eslint-disable directives) |
| Tests | PASS | 1441/1441 passing |
| Build | N/A | Not run -- no application code was modified |

## Quality of Remediation

The M1 fix is the most substantive change and it is well done. The wave-based dispatch model is a clean resolution to the depth constraint problem. Rather than trying to make parallel subagents act as mini-orchestrators, the architecture keeps the orchestrator in control and treats parallel subagents identically to sequential ones -- each executes exactly one pipeline step. The key sentence "This keeps all subagents as first-level Task calls from the orchestrator -- there is no two-level nesting" directly addresses the ambiguity. The control flow responsibilities (out-of-order signals, retries, guardrails) are explicitly located at the orchestrator level between waves, which is the right place for them.

The M2 fix correctly addresses the crash scenario by adding both `failure_count` increment and wave exclusion. The updated narration template includes the failure count, which gives the human operator immediate visibility into how close a task is to the three-failures guardrail.

The declined findings (M3, L4) have reasonable justifications documented in session-015.

## What's Good

The review-fix was surgically targeted. Each finding maps to a specific diff hunk, and no unrelated changes were bundled in. The progress session (session-015) thoroughly documents what was done, what was declined, and why. The declined findings have substantive rationale rather than dismissive responses.

The wave-based parallel dispatch model is genuinely better than what it replaced. The original formulation left room for interpretation about nesting depth; the new formulation is unambiguous and aligns cleanly with the `conversational-vs-autonomous` lesson.

## Recommendation: APPROVE

All medium-severity findings are resolved or declined with documented rationale. The one new low-severity finding (N1: manage-tasks em-dash inconsistency) is cosmetic and does not affect functionality or correctness. The parallel dispatch architecture is now clear and well-defined. Phase 2 is ready to close.
