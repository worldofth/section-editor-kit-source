# Documentation: ms-1-1 — Scaffold the standalone Astro project shell

You are the documentation step for task ms-1-1. Follow the standard documentation-step procedure defined in `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the task status and top-level index fields (`current_phase`, `next_task`), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run any git command — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-1`.
- **Assumption Validation Log**: `spec.md` carries an AVL (rows A1–A6). This scaffold task produces no evidence that closes any row — it does not exercise the Fonts API (A2) or token internalization (A4). Record the explicit "no row closes this phase" disposition per the template (which rows were reviewed, that none change status, and why) rather than skipping silently. Do not overclaim.
- **Diagrams**: none associated (`diagrams: []`) — skip the diagram step.
- **Commit type**: prefer `chore` — the deliverable is project scaffolding and build/command-config tooling, not a user-visible production capability. Follow the `[ms-1-1]: chore - …` format and leave the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.
- **Deviations**: if the generator handoff reports a deviation (e.g. a `--legacy-peer-deps` peer resolution, or an astro patch-version choice on the `^7.3.2` line), the standard template records it inline; if the generator reports "None.", record no deviation.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
