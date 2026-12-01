# Human Decision — wpi-4-review

You are the orchestrator running the human-decision step for Phase 4's review. This script runs in the main conversation thread (NOT a subagent) because it requires live dialogue with the human.

Working directory: `/data/projects/wp-component-editor/`.

## Prep

Before opening dialogue:

1. Read the review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md`.
2. Read the review's three appendices (A: defensive-posture re-verification, B: sync-callback discipline audit, C: apiFetch rejection-shape audit). The appendix verdicts inform Decision 1's discussion.
3. Confirm the report has the three-section spine (Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations). If any section is missing or absorbed into another, flag as a structural failure of the review and request the review subagent re-run BEFORE proceeding to decisions.

## Open dialogue

Present the review's findings to the human in a structured way:

```
The Phase 4 review report is complete. Three sections + three appendices.

Summary:
- Section 1 Code Findings: <N> findings ({Critical}, {High}, {Medium}, {Low})
- Section 2 Lesson Recommendations: <new lessons / sharpening / no new lessons>
- Section 3 Template Catalogue Recommendations: <list>
- Appendix A (defensive-posture re-verification): {outcome}
- Appendix B (sync-callback discipline): {verdict}
- Appendix C (apiFetch rejection-shape): {verdict}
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

The three appendix verdicts inform but do not introduce new decision gates. If Appendix B (sync-callback discipline) returned a CRITICAL violation, Decision 1 must include the corresponding finding; an "APPROVE" outcome that rejects that finding is recorded but unusual.

## Decision 2 — Lesson Recommendations

Present Section 2's lesson recommendations.

If "no new lessons recommended":

- Read the rationale.
- Ask: "Confirm 'no new lessons' or surface a lesson you'd like me to draft?"

If new lessons are recommended:

- Present each by id and one-paragraph summary.
- Ask per recommendation: "Approve to draft, reject, or rework?"

Capture the human's response per lesson. The review-fix step (if it runs) drafts the approved lessons.

## Decision 3 — Template Catalogue Recommendations

Present Section 3's template catalogue recommendations.

If "no catalogue changes recommended":

- Read the rationale.
- Ask: "Confirm 'no catalogue changes' or surface a change you'd like me to draft?"

If changes are recommended:

- Present each by template file and proposed change.
- Ask per recommendation: "Approve to apply, reject, or rework?"

Capture the human's response per recommendation. The review-fix step (if it runs) applies the approved catalogue changes.

## Synthesise the final decision

Based on Decisions 1, 2, 3, write the human-decision handoff:

- **APPROVE**: all three decisions were "no action needed" or rejected all findings/recommendations.
- **REQUEST_CHANGES**: at least one finding/lesson/template change was approved.
- **BLOCK**: a Critical finding was approved with severity that warrants marking the task `failed` rather than proceeding to review-fix.

## Output

Write the handoff to `handoffs/human-decision-result.md` containing:

1. **Decision per gate**: Decision 1 outcome (accepted/rejected/deferred findings), Decision 2 outcome (approved/rejected lessons), Decision 3 outcome (approved/rejected catalogue changes).
2. **Final verdict**: APPROVE / REQUEST_CHANGES / BLOCK.
3. **Review-fix scope**: if REQUEST_CHANGES, the explicit list of approved findings + lessons + catalogue changes for the review-fix subagent to address. Per the orchestrator-passes-human-decision-handoff pattern, this handoff is passed to the review-fix subagent in addition to the review report.
4. **Task status intent**: APPROVE → `passed`; REQUEST_CHANGES with successful review-fix → `passed`; REQUEST_CHANGES with unresolved findings → `failed`; BLOCK → `failed`. The documentation step consumes this.

The Closure-Phase Sidebar is OMITTED — this is a phase review, NOT a closure/full-spec review.
