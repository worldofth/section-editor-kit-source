# Evaluator: ms-1-2 — Internalize design tokens + build the Tailwind v4 global layer

You are the evaluator for task ms-1-2. You run the mechanical check and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array from `tasks/index.yaml` before running anything.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

The deliverable is in the isolated `marketing-site/` sub-package. Mark the repo-root `type-check` / `lint` / `test` / `build` tokens `not-applicable` ("root suites do not cover the isolated marketing-site package") and run only the marketing-scoped token in the task's `validations` array.

`validations` is `[marketing-build]`. Read the live `config/commands.json`, then run:

- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(Run `cd marketing-site && npm install` first if `node_modules` is absent, with `--legacy-peer-deps` on `ERESOLVE`.)

Capture output verbatim; read `$?` off the command. Per `test-failures-never-out-of-scope` (weight 5): a failed build is `iterate` (or `fail` on iteration 3), never `pass`, regardless of cause. If the build fails, skip the qualitative review, report the failure, and return `iterate`/`fail`.

## Phase 2: Browser testing

Not applicable — `browser` is not in `validations`. Set browser status `not-applicable`.

## Phase 3: Qualitative review

Review the diff for the two things that make this the self-containment step:

- **Token copy fidelity**: `marketing-site/src/styles/tokens.generated.css` is a byte-faithful copy of the canonical `src/styles/tokens.generated.css`. Diff them — `cd /data/projects/wp-component-editor/ && diff src/styles/tokens.generated.css marketing-site/src/styles/tokens.generated.css` should report no differences. The generated artefact must be copied, not hand-edited (`schema-generation-invariant`); any local edit to the copy is a Medium+ finding.
- **Local import, no cross-tree reach**: `marketing-site/src/styles/global.css` imports the LOCAL tokens file. Grep it (and any other new CSS/config) for a path that escapes `marketing-site/` (e.g. `../../../src/styles`, or any `../` chain reaching the monorepo root). A cross-tree token import is a High finding — it is the exact self-containment blocker this task removes.
- **`@theme` map present**: `global.css` layers `@import "tailwindcss"`, the local token import, and a `@theme` block exposing `--sek-*` as utilities, mirroring `playground/playground.css`.
- **determinism.css absent**: `determinism.css` is not copied and not `@import`ed anywhere in the marketing-site tree. Its presence is a High finding (it is an explicit acceptance-criterion exclusion).
- **No editor/admin scoping**: no `.sek-editor` / `.sek-admin` scoping wrappers carried over from the playground CSS.
- **Layer actually compiles**: confirm the generator wired `global.css` somewhere the build processes it (not an orphaned file), so "utilities compile" was genuinely exercised rather than vacuously passing.

## Verdict

Write your result in the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`: root tokens `not-applicable`, `marketing-build` pass/fail with output, browser `not-applicable`, qualitative findings. `pass` only when the build is green and no High+ finding stands.

After evaluating, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
