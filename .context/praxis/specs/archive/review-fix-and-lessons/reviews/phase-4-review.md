# Code Review: review-fix-and-lessons - Phase 4: Review-Agent Lesson Analysis

## Summary

Phase 4 adds lesson analysis capability to the review-agent. A single task (rfl-4-1) made two surgical additions to `.claude/agents/review-agent.md`: a "Lesson alignment" analysis dimension in the existing "Analyze changes" checklist, and a "Lesson Recommendations" section in the review report template. Together these give the review-agent the ability to cross-reference three data sources (prescribed lessons from task definitions, self-reported application from progress sessions, and actual code from git diff) to produce lesson lifecycle recommendations in review reports. This is the last analysis-side piece before Phase 5 builds the review-fix skill that acts on these recommendations.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/agents/review-agent.md` | +17 | PASS |
| `.claude/specs/review-fix-and-lessons/progress/index.yaml` | +12/-2 | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-011.md` | +27 (new file) | PASS |
| `.claude/specs/review-fix-and-lessons/tasks/index.yaml` | +4/-2 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: The "Lesson Recommendations" report template has a duplicate "### Recommendations" heading.**

The review report template already contains a top-level `## Recommendations` section at line 96-97 of the review-agent file. The new `## Lesson Recommendations` section added at lines 99-113 contains a subsection titled `### Recommendations` at line 107. When a review-agent generates a report following this template, the report will contain two sections named "Recommendations" at different levels: the top-level `## Recommendations` for general actionable suggestions and a nested `### Recommendations` under `## Lesson Recommendations` for lesson-specific suggestions. This creates ambiguity — when someone refers to "the Recommendations section" of a review report, it's unclear which one they mean.

The Phase 3 review report itself (written before Phase 4 changes) demonstrates this isn't purely theoretical: the "Recommendations" section is referenced elsewhere in reports and by the review-fix skill's finding parser, which will need to distinguish between general recommendations and lesson recommendations.

A more descriptive heading like `### Suggested Changes` or `### Lesson Actions` would eliminate the ambiguity while preserving the intent.

**M2: The lesson alignment instruction is a single long sentence that could challenge instruction-following.**

The new "Lesson alignment" bullet at line 54 is a single run-on instruction spanning 7 lines (approximately 400 characters) that packs multiple distinct tasks together: iterating over tasks with lessons, cross-referencing three data sources, flagging two types of discrepancies (claimed-but-contradicted and violated-but-not-prescribed), and noting effective prescriptions. This is the longest single instruction in the "Analyze changes" checklist by a significant margin — the other items are terse one-liners like "Security vulnerabilities (OWASP top 10, authentication, authorization)" or "Test coverage gaps."

Dense compound instructions can reduce compliance — the review-agent might focus on the first clause (cross-reference three data sources) and skip the latter clauses (flag discrepancies, note effective prescriptions). Breaking this into two or three bullets, or structuring it as a brief bullet with a sub-list, would improve the likelihood of complete execution.

This is medium rather than high because the instruction content is correct and comprehensive. The risk is execution fidelity, not correctness.

### Low

**L1: Session 011 lacks a "Lessons Applied" section.**

Session 011 includes "What was done," "Decisions Made," "Validations," and "Next action" sections but omits the "Lessons Applied" section that was added to the session template in Phase 1 (rfl-1-2). The task rfl-4-1 has an empty `lessons: []` field, so there were no prescribed lessons, and the documentation agent's current instruction says "If no lessons were prescribed for the task, omit this section." However, Session 007 in Phase 3 included the section with "No lessons were prescribed for this task" text, establishing a more explicit convention. This is the same minor inconsistency noted as L1 in the Phase 3 review — the two approaches ("omit when empty" vs "include with 'none' text") continue to coexist across sessions.

**L2: The `lessons` field on rfl-4-1 in `tasks/index.yaml` is empty despite being a task where the `conversational-vs-autonomous` lesson or `refactors-replace` lesson could have been prescribed.**

The project plan (Phase 4 section) does not suggest lessons for Phase 4, but the plan's general notes mention `refactors-replace` for scope reductions in Phase 5. The rfl-4-1 task adds analysis capabilities to an existing agent file, which is a simple additive change where no lesson prescription was truly needed, so this is purely observational.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No application code changed |
| Lint | N/A | No application code changed |
| Tests | N/A | No application code changed |
| Build | N/A | No application code changed |
| YAML syntax | PASS | All YAML files parse correctly |
| Template structure | PASS | The new "Lesson Recommendations" section is correctly placed between "Recommendations" and "Recommendation: APPROVE" in the report template |
| Cross-file consistency (analysis dimensions) | PASS | The lesson alignment bullet integrates with the seven existing analysis dimensions in a consistent pattern |
| Cross-file consistency (report template) | PASS | The "Lesson Recommendations" section follows the same heading hierarchy as existing sections |
| Spec compliance | PASS | The implementation matches the task specification and project plan exactly |
| Session quality | PASS | Session 011 accurately describes what was done, the decisions made, and next steps |

## What's Good

The implementation is admirably minimal. Only 17 lines were added to the review-agent, and all of them are substantive instruction content rather than boilerplate. The new analysis dimension integrates naturally into the existing checklist at the right position (after the code-oriented checks and before report generation), and the report template section is placed logically between general recommendations and the final disposition.

The three-way cross-referencing approach (prescribed, self-reported, actual code) is well thought out. It creates a triangle of verification where each data source can validate or contradict the others, which is more robust than relying on any single source. The instruction to "flag discrepancies where a lesson was claimed as applied but the code contradicts it" and "note where lessons were effective" captures both negative and positive signals, which will give the review-fix skill balanced input.

The five recommendation types (weight adjustments, summary rewrites, deprecation, merges, new lesson proposals) are comprehensive without being prescriptive about format. The example in the weight adjustment item ("Increase refactors-replace from 2 to 3, applied successfully in 3 tasks this phase") sets a clear quality bar for specificity.

The session documentation is thorough and well-written, explaining both the placement rationale (lesson analysis during normal analysis pass, not as a separate step) and the report section placement (before final disposition so lesson insights inform the recommendation).

The commit message is clear and complete, summarizing all three dimensions of the change (analysis checklist, report template, recommendation types).

## Recommendations

M1 should be addressed before Phase 5. The review-fix skill (rfl-5-1) will need to parse review reports and act on recommendations. If the report has two sections with similar names, the parsing instructions in the review-fix skill will need to be more careful about disambiguation. Renaming the `### Recommendations` subsection under `## Lesson Recommendations` to something like `### Suggested Changes` would eliminate the ambiguity cheaply.

M2 is lower priority but worth considering before the review-agent is exercised on a real spec with prescribed lessons. The current instruction works for Phase 4 where no tasks had prescribed lessons (so the instruction was never actually executed), but when a future phase has tasks with prescribed lessons, the instruction density matters. This could be deferred to Phase 5's rfl-5-2 (which already modifies the review-agent) if a fix task feels premature.

L1 and L2 are observational and require no action.

## Lesson Recommendations

### Prescribed vs Applied Analysis

Task rfl-4-1 has an empty `lessons` field. No lessons were prescribed, so there is nothing to cross-reference against self-reporting or code changes. The lesson pipeline (prescribe, apply, report, verify) has not yet been exercised end-to-end, since the `review-fix-and-lessons` spec was created before the prescription pipeline was complete. This is expected and noted in the spec's assumption validation log as pending.

### Suggested Changes

No weight adjustments, deprecation suggestions, or merge suggestions arise from this single-task phase. The phase was a straightforward additive change to a single file, well within established patterns.

One observation for future reference: when the lesson analysis feature is first exercised on a real spec with prescribed lessons, it will be the validation moment for assumption A4 ("Review-agent lesson recommendations are well-calibrated"). The first few recommendation sets should be reviewed closely to see if the five recommendation types produce useful, actionable suggestions or if they generate noise.

## Recommendation: APPROVE

Phase 4 delivers exactly what was specified: the review-agent now has lesson analysis instructions in its analysis checklist and a structured section in its report template for presenting lesson lifecycle recommendations. The implementation is minimal, well-placed, and well-documented.

The two medium-severity findings (duplicate heading name and instruction density) are real but neither blocks the phase or introduces incorrect behavior. M1 is a naming clarity issue that will matter most in Phase 5 when the review-fix skill parses reports, making it natural to address alongside or just before Phase 5 work. M2 is a compliance risk that can be validated when the feature is first exercised.
