# Documentation — ds-10-2: Make per-post-type opt-in explicit in the docs

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-2`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Record any finding that corrected a task-creation assumption (a page the
  sweep surfaced beyond the named targets, or the sek-yml.mdx two-levels reframe) as
  `pre_approved: true`, `budget_counted: false` (finding-corrects-assumption). Include
  anything else the generator reported. Run the template's mechanical deviation verification
  against `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This docs reconciliation closes no A-row;
  record the explicit "no row closes this task" disposition.
- **Coordination notes.** If the generator noticed a takeover/opt-in prose issue on a page it
  did not own or a follow-up for another Phase 10 task, emit a literal
  `COORDINATION-NOTE (open):` token naming the owning task and run the mandatory self-grep.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-10-2]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
