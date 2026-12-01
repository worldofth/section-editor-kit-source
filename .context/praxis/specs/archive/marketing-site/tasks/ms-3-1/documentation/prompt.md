# Documentation: ms-3-1 — Assemble Home at /

You are the documentation step for task ms-3-1. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any generator deviations in the task's index entry `deviations` array (and increment the phase deviation counter in `tasks/index.yaml` `meta.deviation_tracking` if new deviations landed), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-3-1`.
- **Deviation variant**: this task used `deviation.md` because the split-pane screenshot re-copy (the image ms-2-review L1 deleted) and the page-owned hero lift give the generator real adaptation latitude. Record each generator-reported deviation faithfully in the `deviations` array with `pre_approved`/`budget_counted` flags per the generator handoff; "None." only if the generator genuinely reported none.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`). Assembling the Home page exercises no A1–A6 assumption directly (A3 — the banned-word gate over-trigger risk — accrues evidence as real page copy lands, but the row's closure is the Phase-4 editorial pass, not here). Record the explicit "no row closes for ms-3-1" disposition, noting any incidental A3 evidence (e.g. allowlist entries the generator had to add) as running context rather than a closure.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — the assembled Home route is new user-facing capability. `[ms-3-1]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: first Phase-3 task. Do NOT advance `current_phase` past 3 — that is the ms-3-review task's job. After updating status, recompute `next_task` per the priority order (retry candidates first, then next pending whose dependencies are all `passed`): ms-3-2 (deps ms-2-2/2-3/2-4/2-5, all passed) becomes eligible; ms-3-3 stays blocked on ms-3-1 + ms-3-2.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
