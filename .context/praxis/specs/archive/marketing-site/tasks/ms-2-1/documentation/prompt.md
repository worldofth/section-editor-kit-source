# Documentation: ms-2-1 — Lift the 5 elements + wire the icon sprite

You are the documentation step for task ms-2-1. Follow the standard documentation-step procedure in `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-2-1`.
- **Assumption Validation Log**: `spec.md` carries an AVL (A1–A6). This task lifts elements + stands up the icon sprite; it does not directly exercise any current medium-confidence assumption (fonts A2, token internalization A4, banned-word gate A3, pre-built Sage A1, cookieless PostHog A5, kit-non-functional A6). Confirm the AVL section is present (`rg -n 'Assumption Validation Log' spec.md`), then record the explicit "no row closes this phase for ms-2-1" disposition per the template rather than skipping silently.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — the element library + the self-contained icon-sprite subsystem are new shared capability. `[ms-2-1]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Deviations**: the standard template records any generator-reported deviation inline. If the generator took the lighter committed-artifact-only sprite path (instead of the self-contained regen), record that in the session narrative. "None." otherwise.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
