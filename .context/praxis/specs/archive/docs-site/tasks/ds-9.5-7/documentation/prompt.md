# Documentation — ds-9.5-7: Home landing page

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-7`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **Deviation.** Record the spec-scope tension: the spec's v1 "Out of scope" list names
  "a dedicated docs landing/marketing page", and this phase-9.5 task deliberately
  supersedes that with a lightweight docs-home orientation page. Record as
  `pre_approved: true`, `budget_counted: false` (a sanctioned scope decision made when
  phase 9.5 was inserted, not a runtime expansion). Include whatever else the generator
  reported. Run the Step-4 mechanical verification (`rg '^\s*deviations: \[\]'
  tasks/index.yaml`; confirm `ds-9.5-7` absent).
- **Assumption Validation Log.** Read `spec.md`, confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This landing page closes no A-row;
  record the explicit "no row closes this phase" disposition.
- **Coordination notes.** If the generator deferred out-of-scope drift, emit literal
  `COORDINATION-NOTE (open):` tokens per the template and run the mandatory self-grep.
- **Commit type.** `docs`. Format `[ds-9.5-7]: docs - <summary>`, Co-Authored-By left as
  the literal `{orchestrator will substitute}` placeholder.
- **Diagrams:** none — skip the diagram step.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff.
