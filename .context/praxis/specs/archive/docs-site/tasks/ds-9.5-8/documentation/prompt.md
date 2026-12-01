# Documentation — ds-9.5-8: Source-path & build-internal scrub

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-8`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **Deviations.** Record the reframing that corrected internal-exposition (the docs
  leaked internal file layout / build-script names that this task reframed to behaviour)
  as `pre_approved: true`, `budget_counted: false` (finding-corrects-assumption).
  Include anything else the generator reported. Run the Step-4 mechanical verification
  (`rg '^\s*deviations: \[\]' tasks/index.yaml`; confirm `ds-9.5-8` absent).
- **Assumption Validation Log.** Read `spec.md`, confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This scrub closes no A-row; record the
  explicit "no row closes this phase" disposition.
- **Coordination notes.** If the generator noticed an internal-path leak on a page
  OUTSIDE its target set (CLI pages, getting-started, core-concepts), emit a literal
  `COORDINATION-NOTE (open):` token naming the owning task, per the template, and run the
  mandatory self-grep.
- **Commit type.** `docs`. Format `[ds-9.5-8]: docs - <summary>`, Co-Authored-By left as
  the literal `{orchestrator will substitute}` placeholder.
- **Diagrams:** none — skip the diagram step.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff.
