# Documentation: ms-2-2 — Lift the shared simple sections + site-wide vertical rhythm

You are the documentation step for task ms-2-2. Follow `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-2-2`.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`), then record the explicit "no row closes this phase for ms-2-2" disposition — lifting simple sections + relocating the rhythm block exercises no A1–A6 assumption.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — eight shared section components + the site-wide vertical-rhythm layer are new shared capability. `[ms-2-2]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Coordination note**: this task deliberately relocates the vertical-rhythm `is:global` block out of the (not-yet-lifted) SiteHeader into `global.css`, so ms-2-3 must lift SiteHeader WITHOUT re-adding it. That is an intra-phase design decision this task fully lands (not a deferred out-of-scope drift), so it does NOT need a `COORDINATION-NOTE (open)` — record it as a plain note in the session narrative so ms-2-3's author sees the ownership boundary. Only emit a coordination-note token if the generator genuinely deferred an out-of-scope cross-file drift.
- **Deviations**: standard template records any generator-reported deviation inline; "None." otherwise.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
