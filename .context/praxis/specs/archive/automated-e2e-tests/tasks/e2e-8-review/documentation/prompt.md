# Documentation Prompt — e2e-8-review

You are the documentation step for `e2e-8-review`. Follow the canonical flow at `.context/praxis/templates/documentation/review.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/review.md` (the review-pipeline variant — its inputs are review, human-decision, and review-fix handoffs rather than a generator/evaluator pair).

---

## Phase 8-Specific Discipline

### Dual-Write Verification (LOAD-BEARING)

Per the dual-write discipline e2e-7.6-review codified, the review file must live in BOTH:

1. `.context/praxis/specs/automated-e2e-tests/reviews/phase-8-review.md`
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-8-review/handoffs/review-result-1.md`

Verify both paths exist and contain the same review content (or near-identical — the handoff path may include a one-line header). If only one exists, the review step did not honour the dual-write discipline; document the gap and write the missing copy yourself if it is the canonical reviews/ directory copy that is missing (per e2e-7.6-review's review-fix precedent of retroactive copy when the gap surfaces at documentation time).

### Status / Index Updates

After verifying the review and review-fix outcomes:

1. Update `tasks/index.yaml`:
   - e2e-8-review status from `pending` to `passed` (assuming human-decision recommendation was APPROVE or REQUEST_CHANGES with successful review-fix)
   - `current_phase: 8` advances to `current_phase: 999`
   - `next_task: e2e-8-review` advances to `next_task: e2e-review-full`
   - Append any deviations from the review or review-fix steps (with budget_counted flags as appropriate)

2. If the human-decision recommendation was BLOCK:
   - e2e-8-review status from `pending` to `failed` (or `blocked` if the orchestrator distinguishes)
   - `current_phase` and `next_task` advancement is conditional on the BLOCK resolution path documented in the human-decision handoff
   - Document the BLOCK outcome explicitly in the progress session

3. If the review-fix step authored new lessons (Decision 2 "Approve and author NOW") or applied template changes (Decision 3 "Approve and apply"):
   - Increment the lessons index `total_lessons` per any review-fix new-lesson authoring
   - Note the template changes in the documentation handoff Files Changed section

### Step 3a — Assumption Validation Log Audit

Phase 8 review's purpose included verifying that e2e-8-1's audit was applied to spec.md's Assumption Validation Log. If the review or review-fix step surfaced and remediated any A2/A8/A10 row gaps:

- Re-read `.context/praxis/specs/automated-e2e-tests/spec.md` lines 61–88 to confirm post-fix state
- Document the final A2 / A8 / A10 status in the documentation handoff
- If A10 was carried forward to Phase 9 (the most likely outcome given the C5 finding), the documentation handoff should explicitly name this carry-forward so the Phase 9 reviewer can find it

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. Review and review-fix steps rarely produce deviations, but if they did:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `e2e-8-review` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

### Step 4 — Diagram Evaluation

The task's `diagrams:` array is `[]`. No diagram updates are expected from a review task. If the review-fix step modified `.context/praxis/diagrams/architecture/overall-architecture.md` (e.g., to apply a recommendation the review surfaced), document the modification.

### Commit Message

Per the canonical review-documentation flow:

```
[e2e-8-review]: chore - Phase 8 review {APPROVED | REQUEST_CHANGES applied | BLOCKED}

{One-paragraph summary of the review outcome: what the review found, what
the human decided, what review-fix applied (if anything), and the resulting
state of the lessons corpus and Assumption Validation Log.}

current_phase: 8 → 999
next_task: e2e-8-review → e2e-review-full

Co-Authored-By: Claude {model-name} <noreply@anthropic.com>
```

If the human-decision recommendation was BLOCK, replace the current_phase / next_task lines with the BLOCK resolution path documented in the human-decision handoff.

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading, dual-write verification, index.yaml edit-vs-write decisions). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
