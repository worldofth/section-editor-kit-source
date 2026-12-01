# Documentation Prompt — e2e-review-full

You are the documentation step for `e2e-review-full`. Follow the canonical flow at `.context/praxis/templates/documentation/review.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/review.md` (the review-pipeline variant — its inputs are review, human-decision, and review-fix handoffs rather than a generator/evaluator pair).

---

## Spec-Closure-Specific Discipline

### Dual-Write Verification (LOAD-BEARING)

Per the dual-write discipline e2e-7.6-review codified, the review file must live in BOTH:

1. `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md`
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-review-full/handoffs/review-result-1.md`

Verify both paths exist and contain the same review content (or near-identical — the handoff path may include a one-line header). If only one exists, the review step did not honour the dual-write discipline; document the gap and write the missing copy yourself if it is the canonical reviews/ directory copy that is missing (per e2e-7.6-review's review-fix precedent of retroactive copy when the gap surfaces at documentation time).

### Status / Index Updates — Closure path

After verifying the review and review-fix outcomes, walk these closure-specific updates:

1. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - **APPROVE path**: e2e-review-full status from `pending` to `passed`; current_phase stays at `999`; next_task advances from `e2e-review-full` to `e2e-final`. Append any deviations from the review or review-fix steps with budget_counted flags as appropriate.
   - **REQUEST_CHANGES path with successful review-fix**: same as APPROVE path. The review-fix step's clean completion is what makes the task passed.
   - **BLOCK path**: e2e-review-full status from `pending` to `failed` (or `blocked` if the orchestrator distinguishes). current_phase advancement is conditional on the BLOCK resolution path documented in the human-decision handoff. next_task may stay at `e2e-review-full` (re-run after BLOCK is resolved) or advance to `null` (spec cannot close until human invokes create-spec for a successor or otherwise resolves the BLOCK). Document the BLOCK outcome explicitly in the progress session.

2. If the review-fix step authored new lessons (Decision 2 "Approve and author NOW") or applied template changes (Decision 3 "Approve and apply"):
   - Increment the lessons index `total_lessons` per any review-fix new-lesson authoring (review-fix should have done this, but verify)
   - Note the template changes in the documentation handoff Files Changed section
   - If template changes triggered composition-diagram.md sync, verify the sync landed (per the parent template's mandate)

3. If the review-fix step authored `reviews/follow-up.md`:
   - Verify the file exists at `.context/praxis/specs/automated-e2e-tests/follow-up.md` with the proposed stub content
   - Document its existence in the documentation handoff Files Changed section so e2e-final's generator can reference it for the closure summary

### Step 3a — Assumption Validation Log Audit (full-spec scope)

Per `templates/documentation/review.md` Step 3a discipline applied at full-spec scope. The full-spec review's Dimension 3 produced final-status closure proposals for A1–A10. Walk each row as an explicit checklist:

For each of A1–A10:
1. Read the row in `spec.md` (lines ~62–72; A1 supplement at ~line 87)
2. Compare its current state against the human-approved closure from the human-decision handoff (Decision 1 / D3 verdicts)
3. Verify that review-fix applied the closure correctly (Current Status / Validated When / Validation Method / Outcome columns updated; Initial Status preserved)
4. If a row was approved for closure but review-fix did not apply it, that is a Critical post-fix gap — document in the documentation handoff and flag for re-review

Special handling per row:

- **A1, A3, A4, A5, A6, A7, A9** — already Confirmed pre-Phase-9; no closure expected unless review surfaced a re-evaluation
- **A2, A8** — likely closed as Refined-with-deferred-validation per D3's proposed disposition
- **A10** — closure depends on D2's verdict:
  - Verdict (a) Retire → A10 closed as Invalidated-pa-8.5-2-retired with C5 finding confirmed
  - Verdict (b) Redesign → A10 stays at "Invalidated — Phase 9 architectural review required" carrying forward to the successor spec; documentation step records BLOCK outcome
  - Verdict (c) Accept → A10 closed as Invalidated-with-partial-match-qualifier (Layer-2 production-bug catches as substitute regression-net function)

Document the final A1–A10 closure state in the documentation handoff as a brief table.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. Review and review-fix steps rarely produce deviations, but if they did:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `e2e-review-full` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

### Step 4 — Diagram Evaluation

The task's `diagrams:` array is `[]`. No diagram updates are expected from a review task. If the review-fix step modified `.context/praxis/diagrams/architecture/overall-architecture.md` or `.context/praxis/diagrams/architecture/validation-flow.md` (e.g., to apply a closure-time diagram update — the spec's project-plan.md noted both as candidates for Phase 8 diagram updates), document the modification.

### Commit Message

Per the canonical review-documentation flow:

```
[e2e-review-full]: chore - Full-spec review {APPROVED | REQUEST_CHANGES applied | BLOCKED}

{One-paragraph summary of the review outcome: the binding D2 architectural verdict
(retire / redesign / accept-Invalidated), what review-fix applied (A1–A10 closures,
follow-up.md authoring, lesson / template catalogue updates), and the resulting
state of the spec at closure. If APPROVED or REQUEST_CHANGES path completed cleanly,
note next_task: e2e-final. If BLOCKED, note the resolution path.}

current_phase: 999 (unchanged)
next_task: e2e-review-full → e2e-final  (or unchanged if BLOCKED)

Co-Authored-By: Claude {model-name} <noreply@anthropic.com>
```

If the human-decision recommendation was BLOCK, replace the next_task line with the BLOCK resolution path documented in the human-decision handoff (e.g., `next_task: e2e-review-full (re-run after successor spec is authored)` or `next_task: null (spec cannot close until BLOCK is resolved)`).

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading across review + human-decision + review-fix; A1–A10 row verification; dual-write verification; potentially-large file edits to spec.md). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
