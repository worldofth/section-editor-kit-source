# Documentation — ds-9.5-2: Getting-started scope hygiene

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/standard.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-2`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **No deviation expected.** This is a well-specified removal + path-rewrite. If the
  generator reported "no deviation", leave the task's `deviations` array `[]` and do
  NOT touch `meta.deviation_tracking`. Only record a deviation if the generator
  genuinely reported one.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL section (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This getting-started scope-trim closes
  no A-row (A4 was already Confirmed by ds-5-1's live walkthrough; this task removes
  dev-harness framing, adds no new validation evidence). Record the explicit "no row
  closes this phase" disposition — do not skip silently.
- **Coordination notes.** If the generator/evaluator deferred any out-of-scope drift
  (e.g. a `site/web/app/themes` or Docker/make leak on a page outside the two
  getting-started pages, owned by ds-9.5-8), emit it as a literal
  `COORDINATION-NOTE (open):` token per the template's coordination-note step and run
  the mandatory self-grep.
- **Commit type.** `docs`. Format `[ds-9.5-2]: docs - <summary>`, Co-Authored-By left
  as the literal `{orchestrator will substitute}` placeholder.
- **Diagrams:** none — skip the diagram step.

Write the progress session to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff.
