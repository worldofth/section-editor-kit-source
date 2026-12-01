# Documentation — ds-10-6: Rename the CLI entrypoint bin.js → sek-cli.js

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/standard.md` as your governing template (this is a
well-specified mechanical rename with low design latitude — the standard variant, not
deviation).

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-6`.

You do not modify source, run tests, or run git state-changing commands. The orchestrator
owns the commit.

## Task-specific notes

- **Deviations.** Expected none. If the generator's independent sweep surfaced a `bin.js`
  reference beyond the recon floor and renamed it in scope, record that as a deviation
  (`pre_approved: true`, `budget_counted: false`); otherwise record `deviations: []` and run
  the standard template's mechanical deviation verification against `tasks/index.yaml`.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This rename closes no A-row; record the
  explicit "no row closes this task" disposition.
- **Diagrams:** none — skip the diagram step.
- **Commit type.** `refactor`. Format `[ds-10-6]: refactor - <summary>`, Co-Authored-By left
  as the literal `{orchestrator will substitute}` placeholder. Note in the session that the
  rename touches both `cli/` (git mv + vite entry + package.json script + README + strings.js
  comments) and `docs-site/` (the two CLI pages), and that the built artifact name `sek.js`
  and package-lock third-party hits were deliberately untouched.

Write the progress session to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update `progress/index.yaml` and
`tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff.
