# Documentation: ms-3-2 — Assemble Starter kit, How it works, Compare

You are the documentation step for task ms-3-2. Follow `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-3-2`.
- **Deviations**: standard template records any generator-reported deviation inline; "None." otherwise. If the generator did report deviations (e.g. a page-owned screenshot conversion), record them in the `deviations` array and increment `meta.deviation_tracking.current_count` accordingly.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`). Assembling these three pages exercises no A1–A6 row directly; record the explicit "no row closes for ms-3-2" disposition, noting any incidental A3 (voice-gate over-trigger) evidence as running context.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — three new user-facing routes. `[ms-3-2]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: second Phase-3 task. Do NOT advance `current_phase` past 3. After updating status, recompute `next_task` per the priority order: with ms-3-1 and ms-3-2 both `passed`, ms-3-3 (deps ms-3-1 + ms-3-2) becomes eligible and should be `next_task`.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
