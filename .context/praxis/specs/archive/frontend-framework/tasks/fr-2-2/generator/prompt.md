# Generator — fr-2-2: Navigation device

You are a generator implementing the playground's navigation device: a generated nav shell that a
human roams (target → page → variant) and that `agent-browser` navigates deterministically to any
variant, plus the determinism config (fixed viewport, disabled animations, seeded content) that makes
screenshot capture stable. This is the second and final task of Phase 2 (Playground infrastructure);
it extends the render surface fr-2-1 built.

This prompt adapts `.context/praxis/templates/generator/general.md` — read that template for the
general working discipline (surgical edits, batching, the `grep`-aliased-to-`rp` search rules, the
build-step-before-browser rule, the predecessor-handoff runtime-read discipline, and the
process-reflection requirement). This prompt carries the task-specific instructions.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Predecessor Output — read fr-2-1's ACTUAL output at runtime (do not assume)

fr-2-1 (Playground render surface) executes immediately before this task in the same phase. Its output
is the ground truth you build on, and it may have resolved shape decisions the plan did not fix (the
exact playground config, the served entry `index.html`, the stylesheet import path, the sample
`website/` target and its variant file layout). Before writing anything:

1. Read `.context/praxis/specs/frontend-framework/tasks/fr-2-1/handoffs/generator-result-*.md` (the
   latest iteration) — the authoritative record of what fr-2-1 actually built, which files, and any
   deviations from plan. Per `handoff-runtime-read` (weight 5, prescribed), the handoff is
   authoritative over any assumption in this prompt.
2. Read the live `playground/` tree fr-2-1 created — at minimum `playground/vite.config.ts`,
   `playground/index.html`, `playground/playground.css`, and the `playground/website/` sample target
   and its variant files. Re-locate structural details (the served port, the stylesheet link, the
   variant routes) from the live files, not from this prompt's description.

Do not re-create or fork fr-2-1's config or stylesheet. Reuse the serve fr-2-1 established; your job is
the nav shell and determinism config layered on top.

## What you build

- A **nav-shell generator** and the **generated `playground/index.html` nav shell** it produces (fr-2-1
  left `index.html` as a placeholder for you to replace). The nav shell lists the available targets,
  their pages, and each page's variants as an addressable tree — `target → page → variant` — with links
  that resolve to the individual variant HTML files fr-2-1's serve exposes. It is ONE artefact with two
  consumers (spec assumption A3): a human roams it by clicking, and `agent-browser` navigates it
  deterministically to any variant by a stable, predictable URL/route per variant. Keep the per-variant
  addressing stable and derivable (e.g. `#/website/home/variant-a` or a plain nested path) so an agent
  can construct the target route without scraping the page.
- A **determinism config** for capture stability per research §3: a fixed viewport (a viewport meta /
  documented capture viewport), and an animation-disable stylesheet or `@media (prefers-reduced-motion)`
  rule that neutralises transitions/animations so screenshots are reproducible. Seeded/static content
  only — no time-varying or random content in the served variants.

Decide whether the nav shell is generated at dev-server start, on demand via a small script, or emitted
as a static file — pick the simplest approach that keeps the index in sync with the `website/` target's
actual variant files, and record the choice in your handoff. Do not over-build: this is Phase 2 infra
proving the nav pattern, not a production UI.

## Constraints carried from Phase 2

- **Build isolation**: `npm run build` (premium) AND `npm run build:free` must both still succeed and
  the root `vite.config.ts` build config must stay untouched. `tsc -b --noEmit` and `eslint .` stay
  green — any nav-generator TypeScript you add must be type-clean and lint-clean.
- **Tailwind scoping**: the nav shell and variants render on a plain `<body>`; use the unscoped
  `playground/playground.css` fr-2-1 authored. Do NOT import `src/index.css`.
- **ELOOP guard**: do not remove `server.watch.ignored: ['**/site/**']` from the playground config.
- **SEK-rename paths**: plugin dist dirs are `section-editor-kit{,-pro}` — not the plan's older
  `wp-component-editor` paths — if any reasoning references them.

## Runtime-read list

- fr-2-1's generator-result handoff and the live `playground/` tree (see Predecessor Output above).
- `.context/praxis/research/frontend-framework-research.md` — §3 (agent-browser determinism +
  nav-as-render-registry: the fixed-viewport / disabled-animations / seeded-content hygiene).

## Boundaries

You do not run tests, type-check, lint, or build — the evaluator does. You do not write progress
entries or update task status — the documentation step does. You do not run `git add`/`git commit` —
the orchestrator owns commits. You do not spawn sub-agents. Stay design-only: no SEK React editor
render, no app-harness revival, no Blade / SEK YAML / interactivity implementation.

## Lessons to apply

- `handoff-runtime-read` (weight 5, prescribed): read fr-2-1's generator-result handoff and its live
  output before building on it; do not trust this prompt's description of fr-2-1's shape over the
  actual files. Cite in the handoff how it fired.

Enumerate every prescribed lesson (the task's `lessons` array in `tasks/index.yaml`) by id in the
handoff's "Lessons applied" section with a concrete pointer.

## Output format

After completing implementation, write a process reflection to
`handoffs/process-reflection-generator.md` (tool-call friction only), then return your result in the
generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was
implemented and why, files changed, deviations (record the nav-generation approach and the determinism
mechanism you chose as design resolutions), and lessons applied.
