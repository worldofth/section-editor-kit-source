# Code Review: praxis-v2 - Phase 4: Review and Feedback Loop (Re-Review)

## Summary

Verification pass after Phase 4 review-fix (commit `c51cf33`). The original review raised 6 findings: 1 High (H1), 3 Medium (M1-M3), and 2 Low (L1-L2). The review-fix addressed 4 findings (H1, M1, M2, M3) and intentionally skipped 2 (L1 out-of-scope, L2 acceptable-as-is). Two lesson weight adjustments were also applied.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| H1: Missing `human-decision` step in sub-phase review pipeline | High | RESOLVED | Step added at lines 307-311 of `review-fix.md`, complete with `prompt`, `dynamic`, and `handoff` fields matching the pattern used in `review-pipeline.yaml` and `review/SKILL.md` |
| M1: `phase` field type conflict (integer vs fractional) | Medium | RESOLVED | `task-folder-schema.md` updated from `Type: integer. Required.` to `Type: number (integer or fractional). Required.` with explanatory text about standard vs sub-phase conventions |
| M2: Default `from:scout` in review-fix coding step | Medium | RESOLVED | Removed the `dynamic: handoffs: from:scout` block from the coding step default pipeline; added guidance note at line 186 explaining when to include scout handoffs |
| M3: Missing `human-decision.md` template | Medium | RESOLVED | New file created at `.claude/templates/review/human-decision.md` (27 lines) covering all three decisions (APPROVE, REQUEST_CHANGES, BLOCK) with criteria for each |
| L1: Out-of-scope `praxis-future-plans.md` edits | Low | SKIPPED | Intentionally skipped -- file is outside the `.claude/` system and the praxis-v2 spec scope. Acceptable. |
| L2: Redundant dependency declaration style | Low | SKIPPED | Intentionally skipped -- defensive dependency listing is valid and does not cause functional issues. Acceptable. |

### Lesson Weight Adjustments Verification

| Lesson | Previous Weight | New Weight | Status |
|--------|----------------|------------|--------|
| `review-fix-all-scope` | 4 | 5 | RESOLVED -- confirmed in `lessons/index.yaml` line 103 |
| `refactors-replace` | 2 | 3 | RESOLVED -- confirmed in `lessons/index.yaml` line 79 |

### New Issues from Remediation

**N1 (Low): Review skill's full-spec task creation still references `review-pipeline.yaml` as source for `human-decision.md` content, not the new template**

The review skill's SKILL.md line 92 instructs: "Write `review/human-decision.md` with instructions for the human decision step (matches the `human-decision` step definition from `templates/base/review-pipeline.yaml`)." Now that `templates/review/human-decision.md` exists as a proper template (created by M3 fix), this instruction should reference it directly, matching the pattern used on lines 90 and 94 where `review/prompt.md` and `review/review-fix.md` are sourced from their respective templates.

The current instruction is not wrong -- an agent following it would produce functional output. But it points to the pipeline definition (a YAML file with inline notes) rather than the dedicated template (a markdown file with structured decision criteria), creating an inconsistency in how the three review step files are sourced.

**Affected file**: `.claude/skills/review/SKILL.md` line 92

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/review/review-fix.md` | +10/-6 (H1 + M2) | PASS |
| `.claude/references/task-folder-schema.md` | +2/-2 (M1) | PASS |
| `.claude/templates/review/human-decision.md` | +27 new (M3) | PASS |
| `.claude/lessons/index.yaml` | +2/-2 (weight adjustments) | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +12/-2 (session registration) | PASS |
| `.claude/specs/praxis-v2/progress/session-026.md` | +48 new (progress record) | PASS |
| `.claude/specs/praxis-v2/reviews/phase-4-review.md` | +140 new (review report) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

None.

### Low

**N1**: Review skill line 92 references `review-pipeline.yaml` as the source for `human-decision.md` content rather than the new `templates/review/human-decision.md` template. See "New Issues from Remediation" above for full analysis.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated -- `usePreview.ts` unused eslint-disable directives) |
| Tests | PASS | 88 test files, 1441/1441 passing |
| Build | N/A | No application code changes -- phase is entirely markdown/YAML templates |

## What's Good

**All four substantive findings were addressed cleanly.** The H1 fix (adding `human-decision` step) matches the exact structure used in the review skill's full-spec pipeline and the base `review-pipeline.yaml`, ensuring consistency across all three definition points. The M1 fix is well-worded, explaining both the general rule (number type) and the convention (integers for standard phases, fractional for sub-phases). The M2 fix is appropriately minimal -- removing the default rather than adding conditional logic. The M3 fix creates a standalone template that is composable and can be referenced from multiple contexts.

**The sub-phase review pipeline is now complete and consistent.** With the `human-decision` step inserted between `review` and `review-fix` in the sub-phase pipeline definition (lines 307-311), the review-fix template's sub-phase procedure now matches both the base `review-pipeline.yaml` (3 steps: review, human-decision, review-fix) and the review skill's full-spec pipeline (SKILL.md lines 62-84). All three review pipeline instances are structurally identical.

**The `human-decision.md` template is well-structured.** The template clearly separates the three decisions, provides actionable criteria for each, and explicitly states that this is a human gate (not an agent step). The decision criteria section is particularly useful -- it gives concrete guidance on when to choose each option rather than leaving it to interpretation.

**Lesson weight adjustments are well-justified.** The `review-fix-all-scope` promotion to weight 5 is warranted: the lesson is now structurally embedded in the review-fix template (lines 35-36), making it a fundamental constraint rather than behavioral advice. The `refactors-replace` promotion to weight 3 reflects demonstrated application across 3+ tasks in this spec.

**Progress documentation is thorough.** Session 026 provides a clear accounting of what was fixed, what was skipped and why, which files changed, and which lessons were applied. The decisions section documents the rationale for skipping L1 and L2.

## Recommendations

1. **Address N1 (low priority)**: Update `.claude/skills/review/SKILL.md` line 92 to reference `templates/review/human-decision.md` as the source template, matching the pattern on lines 90 and 94. Change from "Write `review/human-decision.md` with instructions for the human decision step (matches the `human-decision` step definition from `templates/base/review-pipeline.yaml`)" to "Write `review/human-decision.md` using the content from `templates/review/human-decision.md`." This can be deferred to a future task -- it does not affect correctness.

## Lesson Recommendations

### Prescribed vs Applied Analysis

The review-fix session (session 026) prescribed `review-fix-all-scope` and `refactors-replace`. Both were genuinely applied:

- `review-fix-all-scope`: All four in-scope findings were addressed in a single pass. The two skipped findings (L1, L2) were explicitly justified -- L1 as out-of-scope and L2 as acceptable-as-is. This matches the lesson's intent: "all" means all severity levels, with the only valid exception being findings that target code paths that do not exist.

- `refactors-replace`: The pipeline section in `review-fix.md` was cleanly replaced with the corrected three-step version rather than patching around it. The `from:scout` removal was a clean deletion, not a conditional wrapper.

### Suggested Actions

No additional lesson changes recommended. The weight adjustments from the original review were applied in this review-fix cycle.

## Recommendation: APPROVE

All four substantive findings from the original Phase 4 review have been resolved. The fixes are clean, consistent with the broader template system, and introduce no regressions. The single new finding (N1) is a low-severity documentation inconsistency that does not affect agent behavior -- an agent following the current instruction would still produce correct output. N1 can be addressed opportunistically in a future task or deferred indefinitely.
