# Review Fix: Phase 6 (Frontend-to-brand feedback loop)

Scope was fixed by the human-decision handoff (`handoffs/human-decision-result-1.md`) and honoured exactly — no re-scoping. Decision 1 (REQUEST_CHANGES scoped to L1) + Decision 3 (approved template Recommendations 1 & 2) applied inline. Decision 2 (Lessons: Approve, nothing to apply) contributed no edits. Recommendation 3 was N/A as a separate edit — its substance is the L1 spec.md fix.

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: spec.md § Data Models does not register the new brand-proposal artefact class | Low | Fixed | Added a 3-sentence paragraph to `spec.md § Data Models` registering the brand-proposal artefact: its six-field shape (pressure, contract value, session evidence, proposed direction, provenance, standing authority note) and its subject-scoped on-disk home `.context/frontend/subjects/{subject}/brand-proposals/{proposal-id}.md`. Reaffirms brand-authors/frontend-proposes and the design-contract regenerates-from-brand invariant. Matched the section's existing prose style (backticked paths/keys, prose paragraphs). |

## Deferred Findings
None. The single review finding (L1) was fixed per the human decision rather than deferred to `qfb-review-full`.

## Lesson Changes Applied
- None. Decision 2 approved the review's Section 2 outcome (no new lessons, no weight adjustments, no summary rewrites). No `lessons/index.yaml` edits.

## Template Catalogue Changes Applied
- **Recommendation 1 (generator):** `templates/generator/skill-implementation.md` § Content-Authoring Adaptation — added a named sub-pattern "Main-thread conversational-SKILL edit (no-dispatch)" as a fourth customisation attaching to the three existing content-authoring customisations. Captures: empty `context[]` + annotated runtime-read list; a main-thread `validation-evidence.md` recording with no `Agent`/`Task` call; a task-specific load-bearing check (Authority-Boundary / First-Level-Dispatch / equivalent) that substitutes for the dispatch-reconciliation check when the task spawns no subagent; the `conversational-skill-validation-discipline` (weight 4) binding. Codified at five-instance recurrence (qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1); points at its evaluator counterpart.
- **Recommendation 1 (evaluator counterpart):** `templates/evaluator/prompt-markdown-only.md` § Phase Behavioural-S — added the mirror named sub-pattern opening the phase, tying it to the generator sub-pattern, and clarifying that the task-specific load-bearing check substitutes for Phase Behavioural-D's dispatch-reconciliation checks (D2/D3) when the recorded subject is a main-thread response rather than a first-level dispatch.
- **Recommendation 2 (documentation):** `templates/documentation/deviation.md` — added the top-of-file framing sentence verbatim per review report Section 3 Rec 2 ("If the generator reports no deviations, this step records 'no deviation' and proceeds; when a task's primary discharge is a review trigger rather than an AVL row, state the per-row AVL disposition explicitly rather than leaving rows silently unchanged.").
- **Composition diagram sync:** `templates/composition-diagram.md` updated in the same pass — its `What it contains:` blocks for all three changed templates carry a changelog-style enumeration of sub-patterns, so three changelog entries were appended (qfb-6-review): the `generator/skill-implementation.md` entry now notes the no-dispatch sub-pattern; the `evaluator/prompt-markdown-only.md` entry now notes the Phase Behavioural-S no-dispatch sub-pattern; the `documentation/deviation.md` entry now notes the new top-of-file framing sentence. No new template files were added/renamed/removed, so no registration-surface (Generator Templates / Template Reference) changes were required — only the descriptive `What it contains:` prose was synced.

## Files Changed
- `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — L1 fix (Data Models paragraph).
- `.context/praxis/templates/generator/skill-implementation.md` — Rec 1 generator sub-pattern.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — Rec 1 evaluator counterpart.
- `.context/praxis/templates/documentation/deviation.md` — Rec 2 framing sentence.
- `.context/praxis/templates/composition-diagram.md` — composition-diagram sync (three changelog entries).

## Validation
Markdown-only edits; gates re-run from `config/commands.json` and green baseline (unchanged):
- Type-check (`npm run type-check`): PASS (exit 0)
- Lint (`npm run lint`): PASS (exit 0)
- Tests (`npm run test -- --run`): PASS — 2109/2109 across 134 files (exit 0)
- Build: N/A (no source/config/bundle surface touched)

No `git add`/`commit` run — the orchestrator commits. Recording a `type: review-fix` progress note is the documentation step's job.

## Recommendation
Re-review. The single review finding is fixed and the two approved template-catalogue recommendations are applied with composition-diagram synced; all gates green.
