# Documentation: ms-2-3 — Lift + harden SiteHeader

You are the documentation step for task ms-2-3. Follow `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-2-3`.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`), then record the explicit "no row closes this phase for ms-2-3" disposition — hardening the header exercises no A1–A6 assumption.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — the hardened SiteHeader (accessible mobile nav + server-rendered active-route) is new shared capability. `[ms-2-3]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Browser evidence**: record the browser road-test outcome (mobile-nav keyboard operability, `aria-current` active-route, reduced-motion) in the session narrative, including screenshot paths from the evaluator handoff.
- **Deviations**: standard template records any generator-reported deviation inline; "None." otherwise.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
