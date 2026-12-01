# Code Review: praxis-v2 - Phase 6: Context Monitoring and Diagnostics

## Summary

Phase 6 standardized context window statistics across all 18 agent templates, added orchestrator-level monitoring to work-next, and integrated context efficiency analysis into both review templates. The phase closes the feedback loop described in the spec's Phase 6 definition: "Build context window stat collection into handoff format, add orchestrator-level monitoring after task/parallel-batch completion, integrate stats into learning feedback loop, establish heuristics (75% threshold for compaction/new session)."

All three tasks were purely additive template and markdown work with no executable code changes. The changes are consistent, thorough, and well-structured.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/coding/general.md` | +6/-1 | PASS |
| `.claude/templates/coding/react-component.md` | +6/-1 | PASS |
| `.claude/templates/coding/refactor.md` | +6/-1 | PASS |
| `.claude/templates/coding/skill-implementation.md` | +6/-1 | PASS |
| `.claude/templates/documentation/deviation.md` | +8/-1 | PASS |
| `.claude/templates/documentation/standard.md` | +8/-1 | PASS |
| `.claude/templates/handoff/browser-result.md` | +3/-3 | PASS |
| `.claude/templates/handoff/coding-result.md` | +9/-1 | PASS |
| `.claude/templates/handoff/documentation-result.md` | +6/-4 | PASS |
| `.claude/templates/handoff/scout-result.md` | +5/-3 | PASS |
| `.claude/templates/handoff/validation-result.md` | +3/-3 | PASS |
| `.claude/templates/review/full-spec-review.md` | +118/-1 | PASS |
| `.claude/templates/review/phase-review.md` | +88/-1 | PASS |
| `.claude/templates/review/review-fix.md` | +9/-1 | PASS |
| `.claude/templates/scout/default.md` | +8/-3 | PASS |
| `.claude/templates/validation/browser.md` | +12/-2 | PASS |
| `.claude/templates/validation/full-suite.md` | +3/-3 | PASS |
| `.claude/templates/validation/lightweight.md` | +4/-2 | PASS |
| `.claude/skills/work-next/SKILL.md` | +58/-0 | PASS |
| `.claude/specs/praxis-v2/progress/session-030.md` | +35 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-031.md` | +49 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-032.md` | +29 (new) | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +31/-2 | PASS |
| `.claude/specs/praxis-v2/tasks/index.yaml` | +3/-3 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `context_stats.window_percentage` type mismatch between schema and templates**

The handoff index schema (`references/handoff-index-schema.md`) defines `window_percentage` as "an integer representing the percentage" and the orchestrator monitoring section reads it numerically (`>= 75`). However, the templates instruct agents to report `window_percentage: <approximate percentage>` or `window_percentage: [approximate percentage of context window used]`. These placeholders do not specify the expected type (integer vs float) or range (0-100 vs 0.0-1.0). One template -- `documentation-result.md` -- includes an example with `window_percentage: 6.2`, which is a float, contradicting the schema's "integer" definition.

This is unlikely to cause problems in practice because the orchestrator is an LLM that will interpret the values correctly regardless of exact type. But the inconsistency between the authoritative schema (integer) and the example in the template (float) could confuse a future tool that parses handoff indexes programmatically.

Recommendation: Either update the schema to say "number" instead of "integer", or change the `documentation-result.md` example from `6.2` to `6`.

**M2: Session-032 "Next action" references wrong task order**

Session-032's "Next action" section states: "Task pv2-6-2 (orchestrator-level context monitoring in work-next) is the remaining Phase 6 task. Once it completes, all Phase 6 tasks will be done." But pv2-6-2 was actually completed in session-031, which ran in parallel with session-032. The progress index shows both sessions 31 and 32 with timestamp `2026-03-19T08:00:00Z`, indicating they were a parallel batch. The "Next action" in session-032 is therefore stale -- at the time it was written, the agent wasn't aware that pv2-6-2 was completing simultaneously.

This is a cosmetic documentation inaccuracy with no functional impact. The parallel batch completed successfully and all three tasks are marked passed.

### Low

**L1: Boilerplate estimation instruction repeated verbatim 18 times**

Every template now contains the same fallback instruction: "If exact counts are available (e.g., from a `/context` command or system-provided token counts), use those. Otherwise, estimate based on the volume of content you have read and produced." This is repeated nearly identically across all 18 templates. The `premature-abstraction` lesson was correctly applied to avoid extracting a shared fragment, and the decision is documented in both session-030 and session-032. The repetition is acceptable given the standalone nature of templates, but it creates a maintenance surface if the estimation guidance ever needs to change. Worth noting but not worth acting on now.

**L2: Minor phrasing inconsistency across templates**

Most templates use "...the volume of content you have read and produced" but `full-suite.md` uses "...the volume of tool calls and output you processed." The substance is the same, but agents sensitive to precise wording might interpret these differently. This existed pre-phase-6 (the full-suite template already had different wording) and the phase preserved the existing phrasing rather than normalizing it, which is a reasonable choice.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No executable code changed |
| Lint | N/A | No executable code changed |
| Tests | N/A | No executable code changed |
| Build | N/A | No executable code changed |
| Template coverage | PASS | All 18 agent templates updated; browser-testing placeholders and non-agent format templates correctly excluded |
| Schema alignment | WARN | Float vs integer discrepancy in documentation-result.md example (see M1) |
| Data flow consistency | PASS | Templates produce `context_stats` in the format the handoff-index-schema expects; orchestrator reads the same fields; review templates analyze the same fields |

## What's Good

The data flow through Phase 6 is clean and complete. Templates produce `context_stats` with `tokens_used` and `window_percentage`. The orchestrator in work-next reads `context_stats.window_percentage` from the handoff index. The review templates analyze `context_stats` from handoff artifacts. Each layer references the same field names in the same structure. This is exactly the closed feedback loop the spec's Phase 6 description called for.

The orchestrator monitoring section in work-next is well-designed. All four behaviors (per-step threshold, trend tracking, parallel batch summary, self-assessment) are explicitly advisory and never blocking. The concrete narration templates with formatting examples make the expected output verifiable by inspection. The 75% threshold from the spec is correctly implemented. Trend tracking resets between sessions, avoiding cross-session state complexity that would add fragility without clear benefit.

The review template additions are the most substantial work in the phase (+88 lines to phase-review, +118 lines to full-spec-review) and they are thorough. The context efficiency analysis sections include per-step averages, outlier detection with cross-referencing against task metadata, scout effectiveness evaluation, and a bridge that feeds context findings into template evolution recommendations. The full-spec template extends the phase template with cross-phase dimensions (per-phase breakdowns, cross-phase trends, template-grouped scout accuracy, phase-over-phase improvement tracking) that genuinely require the full-spec vantage point. The placement of the context efficiency section immediately before template evolution is a good structural choice that supports natural reading flow.

Template coverage is comprehensive. The session-030 progress entry lists all 18 templates with their categories. The only exclusion is `review/human-decision.md`, which is a human gate with no agent context window -- a correct exclusion that was explicitly noted and justified.

## Recommendations

The only substantive item is M1 (integer vs float in the schema). I would suggest resolving this by updating the handoff-index-schema.md to say "number" instead of "integer" for `window_percentage`, since the existing `documentation-result.md` example uses a float and agents will naturally produce fractional percentages. This is a one-line change to the schema rather than updating the template example, because fractional percentages are more informative than rounded integers.

M2 is cosmetic and not worth fixing -- progress session entries are historical records and the stale "Next action" doesn't affect anything downstream.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-6-1**: No lessons were prescribed (`lessons: []` in the task index) and no `lessons_applied` were recorded in the progress index. The session narrative mentions no lessons. Consistent across all three sources.

**pv2-6-2**: No lessons were prescribed in the task index (`lessons: []`), but the coding agent self-reported applying `premature-abstraction` in the session narrative and the progress index recorded `lessons_applied: [premature-abstraction]`. The code confirms this -- monitoring behaviors were inlined as orchestrator prose rather than extracted into separate files. The agent also noted `refactors-replace` and `out-of-scope-validation` as "not directly applicable" and "not triggered" respectively, which are honest self-assessments rather than false claims of application.

The `premature-abstraction` lesson was not prescribed for this task but was genuinely applied. This is a positive signal: the agent recognized the pattern independently rather than needing it prescribed. However, it raises a minor process question about whether lessons should be prescribed proactively for tasks that involve creating new content (where the temptation to over-abstract is predictable), or whether organic application like this is sufficient.

**pv2-6-3**: No lessons were prescribed in the task index (`lessons: []`), but the progress index recorded `lessons_applied: [premature-abstraction]`. The session narrative confirms this: "The analysis instructions were inlined directly into each template rather than creating a shared fragment, consistent with the `premature-abstraction` lesson." The code confirms this: both review templates received independent context efficiency sections rather than a shared fragment. Same pattern as pv2-6-2.

### Suggested Actions

No weight changes or new lessons are warranted from this phase. The work was straightforward template standardization with good lesson alignment despite no formal prescriptions. The `premature-abstraction` lesson (weight 2) was organically applied in two tasks -- this suggests its current weight is appropriate; it surfaces naturally when relevant without needing heavy prescription.

## Recommendation: APPROVE

Phase 6 delivers exactly what the spec described for context monitoring and diagnostics. The `context_stats` format is consistently applied across all agent templates, the orchestrator monitoring provides diagnostic value without blocking execution, and the review template integration closes the feedback loop cleanly. The one substantive finding (M1, integer vs float type mismatch) is minor and can be addressed in Phase 8's consolidation work or as a low-priority fix. No blocking issues.
