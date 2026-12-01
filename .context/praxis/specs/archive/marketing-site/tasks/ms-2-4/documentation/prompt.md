# Documentation: ms-2-4 — Shared accessible dialog lightbox

You are the documentation step for task ms-2-4. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session (deviation session format if the generator reported a deviation; otherwise record "no deviation" and proceed), update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any deviation at both task and meta levels, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

This task uses the **deviation** documentation variant because it is a from-scratch component build with genuine design latitude (the internal dialog approach, the trigger-attribute scheme, the backdrop-dismiss mechanism). If the generator diverged from the brief, record it as a proper deviation entry (`pre_approved`/`budget_counted` per the template's field semantics) and update `meta.deviation_tracking` accordingly; run the mechanical task-level-array-population check the template prescribes. If the generator reported no deviation, record "no deviation" explicitly.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-2-4`.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`), then record the explicit "no row closes this phase for ms-2-4" disposition — building the lightbox exercises no A1–A6 assumption.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — the shared accessible `<dialog>` lightbox is new shared capability. `[ms-2-4]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Trigger contract**: record the lightbox's trigger contract (the `data-*` attribute names + expected markup) in the session narrative — ms-2-5 consumes it, and the session is the durable record.
- **Browser evidence**: record the road-test outcome (open, focus-trap, Escape, backdrop-close, close-control, focus-restore, reduced-motion) + screenshot paths from the evaluator handoff.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
