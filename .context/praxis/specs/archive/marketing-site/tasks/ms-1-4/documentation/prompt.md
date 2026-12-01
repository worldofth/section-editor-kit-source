# Documentation: ms-1-4 — BaseLayout.astro + external-URL config module

You are the documentation step for task ms-1-4. Follow the standard documentation-step procedure in `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-4`.
- **Assumption Validation Log**: `spec.md` carries an AVL (A1–A6). This task builds the layout and the single-swap-point URL config; it does not directly exercise any of the current medium-confidence assumptions (fonts A2, token internalization A4, banned-word gate A3, etc.). Record the explicit "no row closes this phase" disposition per the template rather than skipping silently.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — `BaseLayout` and the URL config module are the site-wide integration points named in the Architecture Overview (a new shared capability), or `chore` if you judge it scaffolding; state your choice. `[ms-1-4]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Deviations**: standard template records any generator-reported deviation inline; "None." otherwise.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
