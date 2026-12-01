# Documentation — ds-9.5-5: Screenshot wiring (editor track + getting-started + core-concepts)

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-5`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **Deviations.** Record any `consumedBy` reconciliation the generator performed (a
  stale/renamed route corrected to a real page) as `pre_approved: true`,
  `budget_counted: false` (finding-corrects-assumption). If the generator reported none,
  leave `deviations: []` and do not touch `meta.deviation_tracking`. Run the Step-4
  mechanical verification (`rg '^\s*deviations: \[\]' tasks/index.yaml`; confirm
  `ds-9.5-5` absent only if a deviation was recorded).
- **Assumption Validation Log.** Read `spec.md`, confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This wiring task closes no A-row; record
  the explicit "no row closes this phase" disposition.
- **Coordination notes.** If the generator deferred any out-of-scope drift (e.g. a shot
  whose only consumedBy is a dev/reference page, owned by ds-9.5-6), emit a literal
  `COORDINATION-NOTE (open):` token per the template and run the mandatory self-grep.
- **Commit type.** `docs`. Format `[ds-9.5-5]: docs - <summary>`, Co-Authored-By left as
  the literal `{orchestrator will substitute}` placeholder.
- **Diagrams:** none — skip the diagram step.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff.
