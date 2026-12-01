# Documentation — ds-10-3: Global sections content depth (+ seeded captures)

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-3`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Record the net-new global.yaml enablement documentation and any
  finding-corrects-assumption (the enablement mechanism verified against the premium plugin
  source / ds-9.5-4 handoff) as `pre_approved: true`, `budget_counted: false`. Include the
  capture-seeding + revert and anything else the generator reported. Run the template's
  mechanical deviation verification against `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This content task closes no A-row; record the
  explicit "no row closes this task" disposition.
- **Coordination notes.** The two new captures may be crop/quality candidates for ds-10-5's
  recapture pass, or their manifest records may interact with ds-10-5's reconcile — if the
  generator flagged either, emit a literal `COORDINATION-NOTE (open):` token naming ds-10-5
  and run the mandatory self-grep. Confirm fixture isolation was recorded (git clean).
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `docs`. Format `[ds-10-3]: docs - <summary>`, Co-Authored-By left as the
  literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
