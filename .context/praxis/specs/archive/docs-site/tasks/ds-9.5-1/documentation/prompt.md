# Documentation — ds-9.5-1: CLI packaging + invocation docs

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template —
this task is expected to carry a deviation (the CLI-invocation-model correction).

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-1`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **Deviation to record.** The generator corrects the CLI invocation model from a
  bare-`sek` global binary to a repo-root `npm run sek` script + inline
  `node cli/bin.js`, and removes the `build:cli`/`test:cli` + bundled-path dev-tooling
  block from the docs. Record this in the task's `deviations` array as
  `pre_approved: true`, `budget_counted: false` — it is a finding that corrects an
  upstream assumption (the earlier content phase's global-binary framing), which the
  task was explicitly created to fix, not a runtime scope expansion. Do NOT increment
  `meta.deviation_tracking.current_count` for it. If the generator reported no other
  deviations, this is the only entry. Run the Step-4 mechanical verification (`rg
  '^\s*deviations: \[\]' tasks/index.yaml` and confirm `ds-9.5-1` is not in the
  output) after populating the array.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL section (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This task adds no evidence that closes
  A1–A5 (they are scaffold/generator/skin/getting-started/version-gate assumptions).
  Record the explicit "no row closes this phase" disposition in your handoff — do not
  silently skip and do not overclaim.
- **Coordination notes.** If the generator/evaluator deferred any out-of-scope drift
  (e.g. a source-path leak noticed on a page outside the two CLI pages, owned by
  ds-9.5-8), emit it as a literal `COORDINATION-NOTE (open):` token per the template's
  Step 3b, then run the mandatory self-grep and record the count.
- **Commit type.** `docs` — the load-bearing deliverable is the MDX rewrite; the
  one-line `package.json` script addition is supporting. Format
  `[ds-9.5-1]: docs - <summary>`, Co-Authored-By left as the literal
  `{orchestrator will substitute}` placeholder.
- **Diagrams:** none (`diagrams: []`) — skip the diagram step.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml` per the template, write your process
reflection to `handoffs/process-reflection-documentation.md`, and return the
documentation-result handoff.
