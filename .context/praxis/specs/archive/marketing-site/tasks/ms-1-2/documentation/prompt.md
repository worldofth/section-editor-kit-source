# Documentation: ms-1-2 — Internalize design tokens + build the Tailwind v4 global layer

You are the documentation step for task ms-1-2. Follow the standard documentation-step procedure in `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-2`.
- **Assumption Validation Log**: `spec.md` carries an AVL (A1–A6). This task is the first to exercise token internalization, which is assumption A4 ("copy-by-copy token internalization is right vs a sync step"). If the token copy + local import landed cleanly, record grounded partial evidence on A4 per the template's partial-evidence disposition (update `Validated When` / `Validation Method` / `Outcome`, leaving `Current Status` at `Pending` unless the evidence genuinely certifies the full assumption) — do not overclaim on one task's evidence, and do not silently skip the row. Run the mandatory post-audit `git diff -- spec.md` check if you narrate any row update. Other rows: record the "no change this phase" disposition.
- **Lessons applied**: this task prescribes `schema-generation-invariant`. Record it in the `### Lessons Applied` section with concrete evidence (the generated `tokens.generated.css` was copied verbatim from the canonical source, not hand-edited).
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `chore` — internalizing a generated token artefact and building the CSS layer is build/tooling infrastructure, not a user-visible capability. `[ms-1-2]: chore - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
