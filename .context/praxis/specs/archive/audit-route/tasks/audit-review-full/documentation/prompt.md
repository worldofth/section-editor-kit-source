# Documentation Prompt — audit-review-full

You are the documentation step for `audit-review-full`. Follow the canonical flow at `.context/praxis/templates/documentation/review.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/review.md` (the review-pipeline variant — its inputs are review, human-decision, and review-fix handoffs rather than a generator/evaluator pair).

---

## Spec-Closure-Specific Discipline

### Dual-Write Verification (LOAD-BEARING)

Per the dual-write discipline e2e-7.6-review codified and e2e-review-full reinforced, the review file must live in BOTH:

1. `.context/praxis/specs/audit-route/reviews/full-spec-review.md`
2. `.context/praxis/specs/audit-route/tasks/audit-review-full/handoffs/review-result-1.md`

Verify both paths exist and contain the same review content (or near-identical — the handoff path may include a one-line header). If only one exists, the review step did not honour the dual-write discipline; document the gap and write the missing copy yourself if it is the canonical reviews/ directory copy that is missing (per e2e-7.6-review's review-fix precedent of retroactive copy when the gap surfaces at documentation time).

### Status / Index Updates — Closure path

After verifying the review and review-fix outcomes, walk these closure-specific updates:

1. Update `.context/praxis/specs/audit-route/tasks/index.yaml`:
   - **APPROVE path**: audit-review-full status from `pending` to `passed`; current_phase stays at `999`; next_task advances from `audit-review-full` to `audit-final`. Append any deviations from the review or review-fix steps with budget_counted flags as appropriate.
   - **REQUEST_CHANGES path with successful review-fix**: same as APPROVE path. The review-fix step's clean completion is what makes the task passed.
   - **BLOCK path**: audit-review-full status from `pending` to `failed` (or `blocked` if the orchestrator distinguishes). current_phase advancement is conditional on the BLOCK resolution path documented in the human-decision handoff. next_task may stay at `audit-review-full` (re-run after BLOCK is resolved) or advance to `null` (spec cannot close until human invokes create-spec for a successor or otherwise resolves the BLOCK). Document the BLOCK outcome explicitly in the progress session.

2. If the review-fix step authored new lessons (Decision 2 "Approve and author NOW") or applied template changes (Decision 3 "Approve and apply"):
   - Increment the lessons index `total_lessons` per any review-fix new-lesson authoring (review-fix should have done this, but verify)
   - Note the template changes in the documentation handoff Files Changed section
   - If template changes triggered composition-diagram.md sync, verify the sync landed (per the parent template's mandate)

3. If the review-fix step authored `reviews/follow-up.md`:
   - Verify the file exists at `.context/praxis/specs/audit-route/follow-up.md` with the proposed stub content
   - Document its existence in the documentation handoff Files Changed section so audit-final's generator can reference it for the closure summary

4. If D8's subagent produced a new audit folder under `.context/praxis/audit/{today}-{n}/`:
   - Verify the folder exists and contains the canonical structure (manifest.yaml, baseline/, gates/, areas/, syntheses/, overview.md)
   - Document the folder path in the documentation handoff Files Changed section so audit-final's generator can reference it as evidence the route runs at closure
   - The folder is part of the review's evidence — its presence at audit-final time confirms D8 ran

### Step 3a — Assumption Validation Log Audit (full-spec scope)

Per `templates/documentation/review.md` Step 3a discipline applied at full-spec scope. The full-spec review's Dimension 2 produced a final-status closure proposal for A9 (and possibly other rows). Walk each row as an explicit checklist:

For each of A1–A10:
1. Read the row in `spec.md` § Assumption Validation Log
2. Compare its current state against the human-approved closure from the human-decision handoff (Decision 1 / D2 verdicts)
3. Verify that review-fix applied the closure correctly (Current Status / Validated When / Validation Method / Outcome columns updated; Initial Status preserved)
4. If a row was approved for closure but review-fix did not apply it, that is a Critical post-fix gap — document in the documentation handoff and flag for re-review

Special handling per row:

- **A1, A2, A3, A5, A6, A7, A8, A10** — already Confirmed pre-Phase-7; no closure expected unless review surfaced a re-evaluation
- **A4** — already Refined with Outcome appended at Phase 6 review-fix; no closure expected
- **A9** — closure depends on human-decision verdict per D2:
  - Verdict (a) Carried-forward-to-post-v1 → Outcome column appended with "Carried forward: validation requires multi-run experience the v1 ship doesn't have. Re-evaluate at /review-spec after 1–2 real audits."
  - Verdict (b) Refined-with-deferred-validation → Current Status becomes "Refined"; Outcome documents the synthetic-shape-Confirmed / semantic-quality-unverified split
  - Verdict (c) Confirmed → Current Status becomes "Confirmed"; Outcome cites the 2026-05-12-2 overview's lesson-candidates section as evidence

Document the final A1–A10 closure state in the documentation handoff as a brief table with one row per assumption.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. Review and review-fix steps rarely produce deviations, but if they did:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `audit-review-full` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

D8's subagent dispatch is itself an unusual workflow shape — if the subagent's run produced unexpected behaviour the reviewer chose to capture as a deviation (e.g., wall-clock substantially over budget, gate-file rationale missing, mid-pipeline anomaly), surface it here.

### Step 4 — Diagram Evaluation

The task's `diagrams:` array is `[]`. No diagram updates are expected from a review task. If the review-fix step modified any `.context/praxis/diagrams/*` file (unlikely — none in scope for this spec's closure), document the modification.

### Commit Message

Per the canonical review-documentation flow:

```
[audit-review-full]: chore - Full-spec review {APPROVED | REQUEST_CHANGES applied | BLOCKED}

{One-paragraph summary of the review outcome: the D8 subagent reality-test result
(clean run / anomaly / failure), the A9 closure verdict (a / b / c), what review-fix
applied (A9 row update, follow-up.md authoring, lesson / template catalogue updates),
and the resulting state of the spec at closure. If APPROVED or REQUEST_CHANGES path
completed cleanly, note next_task: audit-final. If BLOCKED, note the resolution path.
Mention the new audit folder under .context/praxis/audit/{today}-{n}/ produced by
D8's subagent as evidence the route runs at closure.}

current_phase: 999 (unchanged)
next_task: audit-review-full → audit-final  (or unchanged if BLOCKED)

Co-Authored-By: Claude {model-name} <noreply@anthropic.com>
```

If the human-decision recommendation was BLOCK, replace the next_task line with the BLOCK resolution path documented in the human-decision handoff (e.g., `next_task: audit-review-full (re-run after successor spec is authored)` or `next_task: null (spec cannot close until BLOCK is resolved)`).

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading across review + human-decision + review-fix; A1–A10 row verification; dual-write verification; D8 subagent audit folder verification; potentially-large file edits to spec.md). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
