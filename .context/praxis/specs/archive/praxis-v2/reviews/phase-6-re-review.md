# Code Review: praxis-v2 - Phase 6: Context Monitoring and Diagnostics (Re-Review)

## Summary

This is a re-review verifying the remediation from session-033 (`[review-fix] Phase 6 review remediation`). The review-fix commit `97f64fa` addressed three of four findings from the original Phase 6 review. The changes touched 19 files: the handoff-index-schema reference document and all 18 agent templates. The approach was sound -- centralizing the measurement guidance into the authoritative schema document rather than a separate shared fragment, and updating the type definition from "integer" to "number".

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: `window_percentage` type mismatch (integer vs float) | Medium | RESOLVED | Schema updated to "number", decimal example `6.2` added. Matches the existing `documentation-result.md` example. |
| M2: Session-032 stale "Next action" | Medium | UNRESOLVED (intentional) | Original review noted this is cosmetic with no functional impact. The review-fix session explicitly justified skipping it -- progress sessions are point-in-time records. Acceptable. |
| L1: Boilerplate estimation instruction repeated 18 times | Low | RESOLVED | All 18 inline instructions replaced with a short reference to `references/handoff-index-schema.md`. A new "Measurement Guidance" subsection was added to the schema document containing the canonical estimation instruction. |
| L2: Phrasing inconsistency in full-suite.md | Low | RESOLVED | Resolved as a natural consequence of L1. All templates now use the identical reference sentence. |

### New Issues from Remediation

**N1 (Low): Redundant phrasing in three templates after mechanical replacement**

The review-fix replaced the verbose estimation instruction with: `Report your approximate context window usage at task completion. See references/handoff-index-schema.md for measurement guidance.`

In most templates, this replacement is clean. However, in three templates the replacement created redundant phrasing because the old text was embedded within a longer sentence that already introduced the context window concept:

- **`handoff/browser-result.md`** (line 47): "Reports approximate context window usage using the `context_stats` format. Report your approximate context window usage at task completion." -- The first clause already says "reports approximate context window usage", then the replacement sentence repeats the same idea.

- **`handoff/validation-result.md`** (line 43): Same pattern as `browser-result.md`.

- **`validation/lightweight.md`** (line 85): "Report your context window usage at the end of every result using the `context_stats` format. Report your approximate context window usage at task completion." -- Two consecutive sentences both starting with "Report your...context window usage".

These are cosmetic readability issues. The instructions are still functionally correct -- an agent following them will produce the right output. But the doubled phrasing reads as if the text was mechanically find-replaced without adjusting the surrounding context. A human editor would merge each pair into a single sentence.

Recommendation: In `browser-result.md` and `validation-result.md`, change to: "Reports approximate context window usage using the `context_stats` format. See `references/handoff-index-schema.md` for measurement guidance." In `lightweight.md`, change to: "Report your context window usage at the end of every result using the `context_stats` format. See `references/handoff-index-schema.md` for measurement guidance."

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/references/handoff-index-schema.md` | +6/-1 (type fix + measurement guidance) | PASS |
| `.claude/templates/coding/general.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/coding/react-component.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/coding/refactor.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/coding/skill-implementation.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/documentation/deviation.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/documentation/standard.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/handoff/browser-result.md` | +1/-1 (reference replacement) | WARN |
| `.claude/templates/handoff/coding-result.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/handoff/documentation-result.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/handoff/scout-result.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/handoff/validation-result.md` | +1/-1 (reference replacement) | WARN |
| `.claude/templates/review/full-spec-review.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/review/phase-review.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/review/review-fix.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/scout/default.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/validation/browser.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/validation/full-suite.md` | +1/-1 (reference replacement) | PASS |
| `.claude/templates/validation/lightweight.md` | +1/-1 (reference replacement) | WARN |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

None.

### Low

**N1: Redundant phrasing in three templates** (see "New Issues from Remediation" above)

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No executable code changed |
| Lint | N/A | No executable code changed |
| Tests | N/A | No executable code changed |
| Build | N/A | No executable code changed |
| Template consistency | PASS | All 18 templates now reference the centralized guidance |
| Schema alignment | PASS | `window_percentage` type is "number", matches all examples |

## What's Good

The centralization approach is well-chosen. Rather than creating a separate `measurement-guidance.md` fragment (which would have been premature abstraction), the guidance was added as a subsection of the existing `handoff-index-schema.md` -- the document that already defines the `context_stats` format. This keeps the schema and its usage guidance co-located. The replacement sentence is appropriately concise: it reminds the agent what to do ("report your approximate context window usage") and points to the reference for details, without duplicating the reference's content.

The decision to skip M2 is well-reasoned and consistent with project conventions around progress sessions as immutable point-in-time records.

The M1 fix is exactly right. Changing the schema to "number" rather than changing all the templates to round their values is the correct direction -- fractional percentages carry more information and agents will naturally produce them.

## Recommendations

The N1 redundancy in three templates is minor enough to address during Phase 8 consolidation or as a quick cleanup. It does not warrant a dedicated review-fix cycle.

## Lesson Recommendations

### Prescribed vs Applied Analysis

No lessons were prescribed for the review-fix session, and none were self-reported as applied. This is appropriate for a mechanical find-replace remediation task.

### Suggested Actions

No weight changes, new lessons, or deprecations warranted.

The N1 finding does suggest a minor process observation: when a review-fix involves replacing a substring across many files, the agent should check the surrounding context of each replacement site rather than applying the same replacement mechanically. This is too situational to codify as a lesson -- it is basic diligence rather than a recurring pattern.

## Recommendation: APPROVE

All substantive findings from the original review have been addressed. The schema type mismatch (M1) is fixed, the boilerplate duplication (L1) is eliminated, and the phrasing inconsistency (L2) is resolved. The one new issue (N1, redundant phrasing in three templates) is cosmetic and low-severity -- it does not affect agent behavior or data flow. Phase 6 is clean.
