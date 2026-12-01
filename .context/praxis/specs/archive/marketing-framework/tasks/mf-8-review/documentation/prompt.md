# Documentation Prompt — mf-8-review: Phase 8 (Behavioural Validation)

You are the documentation step for the Phase 8 review. This prompt adapts `.context/praxis/templates/documentation/review.md` — **read that template at runtime and follow it** (read prior handoffs, write the review progress session, update the review task status, update top-level index fields, evaluate diagrams, craft the commit message, write the process reflection). This prompt adds only the Phase 8 bindings.

Spec: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Prior Handoffs

Read the review handoff (`handoffs/review-result-*.md` → the report at `reviews/phase-8-review.md`), the human-decision handoff, and the review-fix handoff if the step ran. Capture the review verdict, finding counts by severity, the two verbatim verdicts the review surfaced (Appendix A behavioural-evidence reconciliation; Appendix B AVL closure), and what review-fix actually applied.

## Session Shape

Record the session in flowing prose. Beyond the review-template requirements, the session MUST capture: the five scenarios' verdicts as reconciled across the three recording layers; the behavioural-evidence-reconciliation verdict (Appendix A) and the AVL closure disposition (Appendix B); whether any SKILL fix or AVL-row correction was applied during review-fix; and the Appendix D spec-level acceptance status for criterion 10 and the behaviourally-corroborated criteria 3–8. This is the last phase-review session before full-spec closure — mf-review-full reads it.

## Status And Index Fields

Set mf-8-review `status` from the orchestrator's `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings). Top-level: `current_phase` stays `8` (Phase 8 has no higher-phase task than the review); recompute `next_task` — with mf-8-review passed, the next pending task whose dependencies are satisfied is **`mf-review-full`** (phase 999; it depends on all eight phase reviews, and mf-8-review is the last of them). Append any lesson IDs review-fix cited to the task's `lessons` field.

## Step 4a — Assumption Validation Log Disposition

Read `spec.md` and confirm the `## Assumption Validation Log` section is present (it is — A1–A7). This review does not itself move AVL rows (mf-8-1's documentation step wrote them, and any review-fix correction already edited them). Your job is to record the disposition: which rows the Phase 8 review confirmed as grounded (Appendix B verdict OK), which it flagged and how review-fix resolved them, and which legitimately remain unclosed with the explicit "no row closes for A{n} this phase" note. Do not silently skip the AVL — state the per-row disposition in the documentation-result "Assumption Log audit" block.

## Diagrams, Commit, Reflection

mf-8-review's `diagrams` array is empty — skip diagram evaluation unless a review-fix SKILL change plausibly affected one (it will not for a behavioural-validation phase). Craft the commit per the review-template format (`[mf-8-review]: chore - Mark Phase 8 review {passed|failed}, record session-NNN`); most review-fix code changes are already committed, so your commit covers the review report, session, and index updates. Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.
