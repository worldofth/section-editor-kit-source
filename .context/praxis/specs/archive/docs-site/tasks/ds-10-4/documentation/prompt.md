# Documentation — ds-10-4: Image lightbox/zoom for the docs

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-4`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Record the lightbox mechanism decision (Starlight component override vs
  rehype wrapper) and the verified-against-installed-source finding as a design-decision /
  finding-corrects-assumption deviation (`pre_approved: true`, `budget_counted: false`). If
  the generator added a local dependency to `docs-site/package.json`, note it. Include
  anything else the generator reported. Run the template's mechanical deviation verification
  against `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This UX task closes no A-row; record the
  explicit "no row closes this task" disposition.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `feat` (a new reader-facing capability). Format `[ds-10-4]: feat - <summary>`,
  Co-Authored-By left as the literal `{orchestrator will substitute}` placeholder.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
