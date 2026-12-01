# Documentation — ds-11-1: Dedupe the redundant frontend-render image on handles-and-blade

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-11-1`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator owns
the commit.

## Task-specific notes

- **Deviations.** Record any finding that corrected a task-creation assumption (e.g. the
  reconcile surfaced a page embedding `frontend-render-premium-cta.png` other than
  render-pipeline, or render-pipeline no longer embedding it) as `pre_approved: true`,
  `budget_counted: false` (finding-corrects-assumption). Include anything else the generator
  reported. If the edit landed exactly as briefed with no assumption correction, record "no
  deviations" explicitly. Run the template's mechanical deviation verification against
  `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This dedupe/reconcile edit closes no A-row;
  record the explicit "no row closes this task" disposition.
- **Coordination notes.** This task touches only handles-and-blade.mdx and the manifest and
  opens no cross-task follow-up. If the generator did flag one, emit a literal
  `COORDINATION-NOTE (open):` token naming the owning task and run the mandatory self-grep;
  otherwise record none open.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-11-1]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
