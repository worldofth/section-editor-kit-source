# Session 17 - 2026-08-09

## Task: qfb-6-review - Phase 6 review

**Status**: passed  
**Complexity**: 1hr

## Summary

Phase 6 review recommended APPROVE across all focus areas: the frontend-proposes/brand-authors boundary holds intact, behavioural evidence reconciles at all three validation layers, and portability is clean. The human elected REQUEST_CHANGES scoped to a single Low finding (L1: `spec.md` § Data Models omitted the new brand-proposal artefact class), and approved two template-catalogue recommendations. The review-fix step applied the L1 spec.md addition, wired both template edits (skill-implementation.md and prompt-markdown-only.md), updated composition-diagram.md with the change log entries, and validated all gates green. Phase 6 is now complete; both qfb-6-1 and qfb-6-review are passed.

## Review findings by severity

**Critical**: 0  
**High**: 0  
**Medium**: 0  
**Low**: 1

- **L1** (`spec.md` § Data Models) — the spec's Data Models section did not record the new brand-proposal artefact class introduced in qfb-6-1. The artefact is a six-field shape (pressure, contract value, session evidence, proposed direction, provenance, standing authority note) stored at `.context/frontend/subjects/{subject}/brand-proposals/{proposal-id}.md`. **Status**: Fixed via review-fix.

## Appendices verified

**Appendix A (Behavioural-Evidence Reconciliation)**: PASS across all three layers. The review's quoted excerpts from `design-contract.md` line 289 and SKILL line 170 were byte-identical to live sources; the soft/deferred gate assertion (no gate sentence, 4 unchanged) held; reconcile-don't-delete was verified via full `git diff` (the stale claim was removed, never-writes-brand boundary correctly widened to `tokens.json`/`voice.yaml`/`rules.json` + never-hand-edits-`design-contract.md`).

**Appendix B (Frontend→Brand Authority-Boundary Reconfirmation)**: Reconfirmed intact. The frontend-proposes/brand-authors assertion holds at three SKILL sites + template. Design-contract remains generated-only and regenerates via `npm run generate:design-contract`. Proposal home is subject-scoped (`.context/frontend/subjects/{subject}/brand-proposals/{proposal-id}.md`), not target-scoped. All portability greps returned zero hits.

## Human decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES scoped to L1 only. Human elected to fix the spec.md omission now rather than defer to `qfb-review-full`.

**Decision 2 — Lessons**: Approve. Section 2 recommended no new lessons, no weight adjustments, no summary rewrites. Nothing to apply.

**Decision 3 — Template Catalogue**: Approve. Recommendations 1 & 2 to be applied:
- **Recommendation 1**: Add named sub-pattern "Main-thread conversational-SKILL edit (no-dispatch)" to `templates/generator/skill-implementation.md` § Content-Authoring Adaptation and mirror it in `templates/evaluator/prompt-markdown-only.md` § Phase Behavioural-S.
- **Recommendation 2**: Add top-of-file framing sentence to `templates/documentation/deviation.md`.
- **Recommendation 3**: N/A as separate template edit; its substance is the L1 spec.md fix.

## Remediation applied

**Code fix (L1)**:  
Added a 3-sentence paragraph to `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` § Data Models registering the brand-proposal artefact class. The paragraph names the six-field shape, documents its subject-scoped on-disk home, and reaffirms the brand-authors/frontend-proposes boundary and design-contract regenerates-from-brand invariant. Matched the section's existing prose style (backticked paths/keys, prose paragraphs).

**Template Recommendation 1 (generator)**:  
Updated `.context/praxis/templates/generator/skill-implementation.md` § Content-Authoring Adaptation to add a named sub-pattern "Main-thread conversational-SKILL edit (no-dispatch)" capturing empty `context[]`, annotated runtime-read list, main-thread validation-evidence.md with no `Agent`/`Task` call, and task-specific load-bearing checks (Authority-Boundary / First-Level-Dispatch / equivalent) substituting for dispatch-reconciliation when no subagent is spawned. Codified at five-instance recurrence (qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1) and points at its evaluator counterpart.

**Template Recommendation 1 (evaluator counterpart)**:  
Updated `.context/praxis/templates/evaluator/prompt-markdown-only.md` § Phase Behavioural-S to mirror the generator sub-pattern, clarifying that the task-specific load-bearing check substitutes for Phase Behavioural-D's dispatch-reconciliation checks (D2/D3) when the recorded subject is a main-thread response rather than a first-level dispatch.

**Template Recommendation 2 (documentation)**:  
Added top-of-file framing sentence to `.context/praxis/templates/documentation/deviation.md`: "If the generator reports no deviations, this step records 'no deviation' and proceeds; when a task's primary discharge is a review trigger rather than an AVL row, state the per-row AVL disposition explicitly rather than leaving rows silently unchanged."

**Composition diagram sync**:  
Updated `.context/praxis/templates/composition-diagram.md` with three changelog-style enumeration entries (under the `What it contains:` blocks) for the three changed templates:
- `generator/skill-implementation.md`: added note on the no-dispatch sub-pattern
- `evaluator/prompt-markdown-only.md`: added note on Phase Behavioural-S no-dispatch sub-pattern
- `documentation/deviation.md`: added note on new top-of-file framing sentence

No new template files added/renamed/removed, so no registration-surface (Generator Templates / Template Reference) changes required.

## Deferrals

None. L1 was fixed per human decision rather than deferred to `qfb-review-full`. The inherited-open AVL rows (A1–A3, A5, and A6's full close) remain `Pending` at spec close as expected (infrastructure exercised by downstream real design sessions, not in-spec fan-out).

## Follow-on tasks

None. All findings resolved; all approved template edits applied.

## Lessons applied

None. Decision 2 approved the review's Section 2 outcome (no new lessons). No lesson additions were prescribed or applied.

## Validation

All gates re-run from `config/commands.json` after remediation and green baseline (unchanged):
- Type-check (`npm run type-check`): PASS (exit 0)
- Lint (`npm run lint`): PASS (exit 0)
- Tests (`npm run test -- --run`): PASS — 2109/2109 across 134 files (exit 0)
- Build: N/A (markdown-only edits; no source/config/bundle surface)

## Coordination notes

No open coordination notes to disposition. The single `COORDINATION-NOTE (open)` grep hit from qfb-4-review is descriptive prose ("no open ... markers to disposition"), not a live marker.

## Phase boundary

Phase 6 is now complete. Both qfb-6-1 (implementation) and qfb-6-review (review) are status=passed. The next eligible task is `qfb-review-full` (phase-999 full-spec review), as all six phase reviews (qfb-1-review through qfb-6-review) are now passed and are the dependencies for the full-spec review.
