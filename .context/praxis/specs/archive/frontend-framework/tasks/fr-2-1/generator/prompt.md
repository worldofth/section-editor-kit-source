# Generator — fr-2-1: Playground render surface

You are a generator implementing the isolated root-level Vite playground that serves raw-Tailwind-HTML
design variants with the real SEK `--sek-*` tokens. This is the first runtime-code task in the
frontend-framework spec (Phase 2, Playground infrastructure); every downstream route depends on this
render surface, so it is built and reality-tested first.

This prompt adapts `.context/praxis/templates/generator/general.md` — read that template for the
general working discipline (surgical edits, batching, ESLint-directive verification, the
`grep`-aliased-to-`rp` search rules, the build-step-before-browser rule, and the process-reflection
requirement). This prompt carries the task-specific instructions that override or specialise it.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you build

Create a `playground/` tree at the repo root and add one npm script. Concretely:

- A dedicated playground Vite config — `playground/vite.config.ts` (a self-contained `defineConfig`,
  NOT an import of the root `vite.config.ts`). It is a plain dev server: `react()` and
  `tailwindcss()` plugins, `base: './'`, and it MUST keep `server.watch.ignored: ['**/site/**']` to
  avoid the ELOOP crash from the self-referencing `site/web/wp/wp` symlink. It sets `root` to the
  `playground/` directory so the playground's own `index.html` is the served entry. Do NOT carry over
  the root config's plugin-manifest build (`build.rollupOptions.input` multi-entry map), the
  `featureFlagsPlugin` (that is the plugin's build-only concern), or the `define` feature-flag block.
- A playground entry `playground/index.html` (for this task a minimal placeholder landing page is
  fine — fr-2-2 replaces it with the generated nav shell; keep it simple and let fr-2-2 own the nav).
- A **new, unscoped** playground stylesheet `playground/playground.css` (see the load-bearing
  constraint below).
- A sample `playground/website/` target holding two dummy variant HTML pages (e.g.
  `playground/website/home/variant-a.html` and `variant-b.html`) that each link the playground
  stylesheet, render a couple of raw Tailwind utility classes, and use at least one brand-mapped
  utility (a `--sek-*`-backed colour) so the token wiring is demonstrably exercised. These are
  throwaway fixtures whose only job is to prove the surface renders styled output.
- A `design:dev` script in `package.json` (the scripts block is lines 6-23 at authoring time; verify
  the current shape by reading the live file) that launches the playground dev server via the
  playground config — e.g. `"design:dev": "vite --config playground/vite.config.ts"`.

## Load-bearing constraint: Tailwind scoping (the phase's core reality-test)

The playground body is a plain `<body>`, NOT a `.sek-editor` / `.sek-admin` element. This is why the
stylesheet must be new and unscoped:

- `src/index.css` scopes `@tailwind utilities` and the shadcn `@theme inline` mappings to
  `.sek-editor, .sek-admin` (read `src/index.css` — the scope block is around lines 6-8 and the
  `@theme inline` block starts around line 18). A plain playground body that imports `src/index.css`
  renders **unstyled** for raw Tailwind classes. **Do NOT import `src/index.css` into the playground.**
- Instead, `playground/playground.css` is authored from scratch as an unscoped stylesheet:
  `@import "tailwindcss";` (global utilities on a plain body) + an import of the generated token
  layer `src/styles/tokens.generated.css` (the `--sek-*` custom properties are declared at `:root`,
  around line 2 — verify by reading the file) + a small `@theme` block that maps the `--sek-*`
  primitives you use into Tailwind colour utilities so brand-coloured classes resolve on the body.
  Use the relative import path from `playground/playground.css` to the source file.
- The token **source of truth** is `src/styles/tokens.generated.css` (generated from brand
  `tokens.json` by `scripts/generate-tokens.mjs`). Consume the generated CSS — do NOT re-implement or
  re-declare token resolution.

The two acceptance signals the evaluator will assert (design them into your dummy variants so they
are demonstrable): a `--sek-color-*` custom property resolves to a real value on `<body>`, and a raw
Tailwind utility (e.g. `p-4`) applies. If either fails, the scoping decision is wrong.

## Load-bearing constraint: build isolation (do not perturb the plugin build)

The playground must be a fully separate config/entry so the plugin's manifest build is unaffected.
After your changes, `npm run build` (premium profile) AND `npm run build:free` must both still
succeed and be byte-unchanged in intent — the playground adds a dev-only surface, not a build target.
Do not add the playground as a rollup input to the plugin build, and do not edit the root
`vite.config.ts` build config. `tsc -b --noEmit` (the `type-check` gate) and `eslint .` (the `lint`
gate) must stay green — ensure any TypeScript you add (the playground config, any nav/entry TS) is
covered by the project's tsconfig project references or is otherwise type-clean and lint-clean.

## SEK-rename path note (avoid the plan's stale paths)

The brand rename to SEK landed after this spec's plan was written. The plugin dist directories are now
`site/web/app/plugins/section-editor-kit/dist` (free) and
`site/web/app/plugins/section-editor-kit-pro/dist` (premium) — see `resolveOutDir()` in the root
`vite.config.ts`. If any reasoning about the plugin build references dist paths, use the
`section-editor-kit{,-pro}` names, NOT the plan's older `wp-component-editor` paths.

## Runtime-read list (read these live at the start — do not trust quoted line numbers)

The `context` array is intentionally empty; read these canonical files live (they are versioned and
may have drifted since authoring — line numbers here are advisory, locate by structural marker):

- `vite.config.ts` — the root plugin build config. Read the plugin form (`react()` / `tailwindcss()`
  near lines 25-29), the `server.watch.ignored: ['**/site/**']` block (near line 71) you must keep,
  and what to strip (the `build` block near 79-131, the `define` block near 30-66,
  `featureFlagsPlugin`). Contrast, not copy.
- `package.json` — the scripts block (near lines 6-23) where `design:dev` is added; `vite`,
  `tailwindcss`, `@vitejs/plugin-react`, `@tailwindcss/vite` are already in devDependencies (no new
  deps needed).
- `src/index.css` — the scoping to AVOID reusing (`.sek-editor, .sek-admin { @tailwind utilities }`
  and the `@theme inline` block). Read it to understand exactly why the playground needs its own
  stylesheet.
- `src/styles/tokens.generated.css` — the `:root` `--sek-*` token declarations the playground imports.
- `site/web/app/themes/sage/vite.config.js` — contrast reference: a working `dev: vite` theme pipeline.
- `.context/praxis/research/frontend-framework-research.md` — §2 (render-surface reality) and §3
  (determinism hygiene / visual gate) for the render-surface rationale.

## Boundaries

You do not run tests, type-check, lint, or build — the evaluator does. You do not write progress
entries or update task status — the documentation step does. You do not run `git add`/`git commit` —
the orchestrator owns commits. You do not spawn sub-agents.

Stay inside the design-only boundary: the playground is a static Tailwind-HTML render surface. Do not
render the SEK React editor, do not reintroduce the removed app harness (`DevCmsProvider` et al.), and
do not author Blade, SEK YAML, or interactivity implementation.

## Lessons to apply

- `test-failures-never-out-of-scope` (weight 5, prescribed): a red `type-check`, `lint`, `build`, or
  `build:free` gate is NOT a pass-eligible state, even if you judge it pre-existing. If you touch any
  file that turns a gate red, fix it within this task or surface it as a blocker — never roll forward a
  baseline-red gate. The playground's whole reason to be built first is to prove it does not break the
  plugin build; a red build defeats the task.

Enumerate every prescribed lesson (the task's `lessons` array in `tasks/index.yaml`) by id in the
handoff's "Lessons applied" section, with a concrete pointer to how it fired.

## Output format

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only — not what you
built).

Return your result following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented and why, files
changed, deviations (this task is expected to surface design decisions — record the exact
unscoped-stylesheet shape you chose and the config-separation strategy as deviations if they resolve
open questions the plan left the generator), and lessons applied.
