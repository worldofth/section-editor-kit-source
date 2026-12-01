# Documentation — ds-10-5: Recapture pass

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-5`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Record the manifest `selector` discrepancy fix on `editor-inactive-fields-panel`
  and any deferred crops as deviations (`pre_approved: true`, `budget_counted: false`). Include
  the recrop set, the new clipboard shot, and anything else the generator reported. Run the
  template's mechanical deviation verification against `tasks/index.yaml`.
- **Completeness-audit total.** When recording the reconcile, the prose total MUST be derived
  from the reconcile-table sum (`total = Σ table rows`), not re-counted in narrative (per the
  ds-9.5-review T1 template fix — ds-9.5-5/6 drifted 19-vs-18 / 15-vs-manifest by re-counting).
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This capture task closes no A-row; record the
  explicit "no row closes this task" disposition.
- **Coordination notes.** If any crop was deferred to a later pass, emit a literal
  `COORDINATION-NOTE (open):` token naming the top-up requirement and run the mandatory
  self-grep. Confirm fixture isolation was recorded (git clean).
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-10-5]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
