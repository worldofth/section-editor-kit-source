# Human Decision — wpi-5-review

You are the orchestrator running the human-decision step for Phase 5's review. This script runs in the main conversation thread (NOT a subagent) because it requires live dialogue with the human.

Working directory: `/data/projects/wp-component-editor/`.

## Prep

Before opening dialogue:

1. Read the review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md`.
2. Read the review's five appendices (A: reactive 403 middleware architecture audit, B: QueryClient configuration audit, C: useContentSearch deletion-completeness, D: LinkField scope-expansion discipline, E: stale-nonce browser-test evidence assessment). The appendix verdicts inform Decision 1's discussion.
3. Confirm the report has the three-section spine (Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations). If any section is missing or absorbed into another, flag as a structural failure of the review and request the review subagent re-run BEFORE proceeding to decisions.

## Open dialogue

Present the review's findings to the human in a structured way:

```
The Phase 5 review report is complete. Three sections + five appendices.

Summary:
- Section 1 Code Findings: <N> findings ({Critical}, {High}, {Medium}, {Low})
- Section 2 Lesson Recommendations: <new lessons / sharpening / no new lessons>
- Section 3 Template Catalogue Recommendations: <list>
- Appendix A (reactive 403 middleware): {verdict}
- Appendix B (QueryClient config): {verdict}
- Appendix C (useContentSearch deletion): {verdict — must be CLEAN for APPROVE eligibility}
- Appendix D (LinkField scope-expansion discipline): {verdict}
- Appendix E (stale-nonce browser-test evidence): {verdict}
- Final Recommendation: <APPROVE / REQUEST_CHANGES / BLOCK>

I'll walk through three decision gates with you, one per section.
```

Then walk through the three decision gates IN ORDER. Do not collapse them into a single yes/no.

## Decision 1 — Code Findings

Present Section 1's findings grouped by severity. For each finding:

- Read the finding aloud (or paraphrase if extensive).
- Cite the suggested fix.
- Ask: "Accept, reject, or defer this finding?"

Capture the human's response per finding. Aggregate Decision 1's outcome:

- **All findings accepted** → REQUEST_CHANGES with the accepted set as the review-fix scope.
- **All findings rejected** → APPROVE (or BLOCK if a Critical was rejected — flag the rejection back to the human).
- **Mixed** → REQUEST_CHANGES with the accepted subset; rejected findings are recorded as such in the handoff.

Appendix C (useContentSearch deletion-completeness) is a hard gate: if Appendix C verdict is "INCOMPLETE" or "WEAK", Decision 1 MUST include a corresponding High/Critical finding for review-fix to resolve. The refactor-replaces lesson is the anchor; an APPROVE that leaves the deletion incomplete violates the spec's Phase 5 architectural commitment.

Appendix E (stale-nonce evidence) is similarly load-bearing. A weak Appendix E verdict typically warrants either a review-fix re-execution scenario or a follow-on task; surface to the human whether the review-fix step should re-execute the stale-nonce simulation under closer observation.

## Decision 2 — Lesson Recommendations

Present Section 2's lesson recommendations.

If "no new lessons recommended":

- Read the rationale.
- Ask: "Confirm 'no new lessons' or surface a lesson you'd like me to draft?"

If new lessons are recommended (likely candidates for Phase 5 include `wp-apifetch-parse-false-rejects` weight increase from two-task application, `mock-referential-stability` weight increase, and a new lesson around "cross-task migration with scaffolding cleanup at contract shift" if Phase 5 demonstrates a pattern beyond `predecessor-scaffolding-cleanup-at-contract-shift`):

- Present each by id and one-paragraph summary.
- Ask per recommendation: "Approve to draft, reject, or rework?"

Capture the human's response per lesson. The review-fix step (if it runs) drafts the approved lessons.

## Decision 3 — Template Catalogue Recommendations

Present Section 3's template catalogue recommendations.

If "no catalogue changes recommended":

- Read the rationale.
- Ask: "Confirm 'no catalogue changes' or surface a change you'd like me to draft?"

If changes are recommended (likely candidates: a new `templates/generator/react-component-with-tanstack-query.md` if the wpi-5-2/5-3 pattern is sufficiently distinct from `react-component.md`; an update to `templates/evaluator/prompt.md` if the deletion-completeness Phase-1.5 sweep is a useful generalisation):

- Present each by template file and proposed change.
- Ask per recommendation: "Approve to apply, reject, or rework?"

Capture the human's response per recommendation. The review-fix step (if it runs) applies the approved catalogue changes.

## Synthesise the final decision

Based on Decisions 1, 2, 3, write the human-decision handoff:

- **APPROVE**: all three decisions were "no action needed" or rejected all findings/recommendations. Appendix C must be CLEAN (deletion complete).
- **REQUEST_CHANGES**: at least one finding/lesson/template change was approved.
- **BLOCK**: a Critical finding was approved with severity that warrants marking the task `failed` rather than proceeding to review-fix. Examples: the reactive 403 middleware demonstrates a replay loop in evidence (DoS risk); useContentSearch lingers as a shim file.

## Output

Write the handoff to `handoffs/human-decision-result.md` containing:

1. **Decision per gate**: Decision 1 outcome (accepted/rejected/deferred findings), Decision 2 outcome (approved/rejected lessons), Decision 3 outcome (approved/rejected catalogue changes).
2. **Final verdict**: APPROVE / REQUEST_CHANGES / BLOCK.
3. **Review-fix scope**: if REQUEST_CHANGES, the explicit list of approved findings + lessons + catalogue changes for the review-fix subagent to address. Per the orchestrator-passes-human-decision-handoff pattern, this handoff is passed to the review-fix subagent in addition to the review report.
4. **Task status intent**: APPROVE → `passed`; REQUEST_CHANGES with successful review-fix → `passed`; REQUEST_CHANGES with unresolved findings → `failed`; BLOCK → `failed`. The documentation step consumes this.

The Closure-Phase Sidebar is OMITTED — this is a phase review, NOT a closure/full-spec review.
