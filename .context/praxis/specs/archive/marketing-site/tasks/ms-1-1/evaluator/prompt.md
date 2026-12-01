# Evaluator: ms-1-1 — Scaffold the standalone Astro project shell

You are the evaluator for task ms-1-1. You run the mechanical checks and a qualitative review of the scaffold, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array from `tasks/index.yaml` before running anything.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

This task's deliverable lives in the isolated `marketing-site/` sub-package, which has its own `package.json` and build toolchain. The repo-root `type-check` / `lint` / `test` / `build` tokens do NOT traverse into `marketing-site/`, so running them proves nothing about this deliverable. Mark all four root tokens `not-applicable` with the one-line reason "root suites do not cover the isolated marketing-site package", and run only the marketing-scoped tokens from the task's `validations` array.

The `validations` array is `[marketing-type-check, marketing-build]`. These tokens are added to `config/commands.json` by THIS task's generator, so read the live `config/commands.json` (do not assume the tokens pre-exist). Run each:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check` (this is `astro check`; it is the load-bearing type gate — neither vitest nor `astro build` type-checks the project)
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

If `node_modules` is absent, run `cd marketing-site && npm install` first (with `--legacy-peer-deps` if `npm install` exits `ERESOLVE`).

Run both checks; continue past a failure to capture all output. Capture failing output verbatim (redirect to a logfile and read `$?`; never summarize). Per `test-failures-never-out-of-scope` (weight 5): a red gate is `iterate` (or `fail` on iteration 3), never `pass` — including a failure classified as pre-existing/baseline. Green is green, red is red, no yellow. If either mechanical check fails, skip the qualitative review, report the failures, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing

Not applicable — `browser` is not in this task's `validations`. Set browser status `not-applicable`.

## Phase 3: Qualitative review

Review the diff against what a self-contained Astro-7 scaffold must be:

- **Astro version pin**: `marketing-site/package.json` pins astro on the `^7.3.2` line, NOT `6.4.8`. A `6.x` pin is a High finding (it drifts the Fonts-API surface ms-1-3 depends on).
- **Script parity**: `build`/`dev`/`preview`/`test`(=`vitest run`)/`type-check`(=`astro check`) all present and mirror docs-site.
- **Dependencies**: `@astrojs/sitemap` and `@tailwindcss/vite` present; `@astrojs/check` + `typescript` + `vitest` in devDependencies.
- **commands.json**: the three `marketing-*` tokens exist under `validation`, each shaped `cd marketing-site && npm run <script>`, mirroring the `docs-*` entries; no other `commands.json` change.
- **Self-containment**: no import or config reference reaches outside `marketing-site/` into the monorepo root. Grep the scaffold for `../../` traversals that escape the tree.
- **No design-gate cruft**: `determinism.css`, the static-subset fence, and playground drift-guard files are ABSENT from the scaffold.
- **Minimal, non-colliding config**: `astro.config.mjs` is valid and minimal; it does not stub the fonts block, sitemap integration, or Tailwind wiring in a way that will collide with ms-1-3/ms-1-4/ms-7-2.
- **Placeholder page**: `src/pages/index.astro` exists, is valid, and carries no U+2014 em dash (ms-1-5's gate will scan it).
- **tsconfig / vitest / .gitignore**: mirror docs-site (strict extends; node env; standard ignore set).

## Verdict

Write your result in the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`. Record the four root tokens as `not-applicable` with the isolated-sub-package reason, the two marketing tokens with their pass/fail and captured output, the browser status as `not-applicable`, and your qualitative findings. Verdict is `pass` only when both marketing checks are green and no High+ qualitative finding stands.

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format at `.context/praxis/templates/handoff/process-reflection.md`.
