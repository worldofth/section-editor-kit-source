# Documentation — ds-10-7: Remove the app-internal REST reference page + reconcile links

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-7`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Record the security-hardening-deferral verification (what
  `plans/rest-security-hardening.md` already carries; any one-line pointer added) and the
  link-reconcile judgement (relink vs remove for each dangling cross-link) as deviations
  (`pre_approved: true`, `budget_counted: false`) where they corrected a task-creation
  assumption. Include anything else the generator reported. Run the template's mechanical
  deviation verification against `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This removal closes no A-row; record the
  explicit "no row closes this task" disposition. Note: the spec's Reference section
  originally listed REST endpoints — if a spec-level acceptance line names the REST reference
  page, flag it as a coordination note for the full-spec review (the page is now deliberately
  removed with hardening deferred), do not edit the spec here beyond the AVL confirmation.
- **Coordination notes.** Emit a literal `COORDINATION-NOTE (open):` token if the REST
  hardening deferral needs to be visible to the full-spec review / a future spec, and run the
  mandatory self-grep.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-10-7]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
