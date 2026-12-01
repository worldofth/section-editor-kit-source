# Documentation — ds-11-2: Mass Migration examples in action (seeded captures + prose)

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-11-2`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator owns
the commit.

## Task-specific notes

- **Deviations.** Record the seeding approach chosen (which migratable-scenario path was used to
  produce a non-empty preview) and any finding-corrects-assumption (e.g. the e2e-fixture shape
  differed from the brief, or the states→shots mapping combined/split states) as deviations
  (`pre_approved: true`, `budget_counted: false`). Include the new shot set, the states→shots
  mapping, and anything else the generator reported. Run the template's mechanical deviation
  verification against `tasks/index.yaml`.
- **Completeness-audit total.** When recording the reconcile, the prose total MUST be derived
  from the reconcile-table sum (`total = Σ table rows`), not re-counted in narrative (per the
  ds-9.5-review T1 template fix).
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This capture task closes no A-row; record the
  explicit "no row closes this task" disposition.
- **Coordination notes.** Confirm fixture isolation was recorded (on-disk `git status` empty AND
  the DB teardown of seeded posts/rows). If any capture was deferred to a later pass, emit a
  literal `COORDINATION-NOTE (open):` token naming the top-up requirement and run the mandatory
  self-grep; otherwise record none open.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-11-2]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
