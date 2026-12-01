# Generator Result — fr-2-1

## What was implemented

Built the isolated root-level Vite playground render surface described in the task prompt: a
self-contained playground config, a placeholder entry page, a new unscoped Tailwind stylesheet, a
two-page sample fixture target, and a `design:dev` npm script. This is the first runtime-code task in
the `frontend-framework` spec, and its whole purpose is to prove the render-surface's Tailwind-scoping
decision empirically (raw-Tailwind-HTML on a plain `<body>`, real `--sek-*` tokens) without perturbing
the existing plugin build.

**Config separation.** `playground/vite.config.ts` is a standalone `defineConfig` — it does not import
or extend the root `vite.config.ts`. It carries only `react()` + `tailwindcss()` plugins, `base: './'`,
`root: __dirname` (so the playground's own `index.html`, not the repo root's, is the served entry when
running `vite --config playground/vite.config.ts` from the repo root), and the
`server.watch.ignored: ['**/site/**']` ELOOP guard. It deliberately omits the root config's
`build.rollupOptions.input` multi-entry manifest map, `featureFlagsPlugin`, and the `define` feature-flag
block — all build-only / plugin-manifest concerns that don't belong to a dev-only playground surface.

**Tailwind scoping.** `playground/playground.css` is authored from scratch, NOT derived from
`src/index.css`. `src/index.css` scopes `@tailwind utilities` and its `@theme inline` shadcn mappings
inside `.sek-editor, .sek-admin` — a plain playground `<body>` importing it would render raw Tailwind
classes completely unstyled. The playground stylesheet instead does: `@import "tailwindcss";` (global
utilities, unscoped) + `@import "../src/styles/tokens.generated.css";` (the generated `--sek-*`
`:root` custom-property layer — consumed, not re-implemented) + a small **plain** (non-`inline`)
`@theme` block mapping six `--sek-color-*` primitives (primary/on-primary, secondary/on-secondary,
surface/on-surface) into Tailwind colour utilities. Plain `@theme` (rather than `@theme inline`) is
correct here: per `src/index.css`'s own inline comment, `inline` mode is required only because those
utilities compile inside the *nested* `.sek-editor`/`.sek-admin` scope, where a plain theme block's
`var()` references mis-resolve. The playground body is unscoped top-level CSS, so a plain
var()-referencing `@theme` block resolves normally (both the theme variable and the token primitive it
references land in the same top-level cascade).

**Sample fixture target.** `playground/website/home/variant-a.html` and `variant-b.html` are throwaway
static pages that each link `../../playground.css`, use a raw Tailwind utility (`p-4`) unconditionally,
and each exercise a distinct brand-mapped colour utility (`bg-primary`/`text-on-primary` in variant-a;
`text-secondary`/`bg-secondary`/`text-on-secondary` in variant-b) so the token wiring is demonstrably
exercised across more than one token pairing, not just one.

**Entry page.** `playground/index.html` is the minimal placeholder landing page the task calls for — a
heading, one paragraph, and links to the two sample variants. It explicitly defers the real nav shell to
fr-2-2 via an inline comment, per the task's "keep it simple and let fr-2-2 own the nav" instruction.

**`design:dev` script.** Added `"design:dev": "vite --config playground/vite.config.ts"` to
`package.json`'s scripts block (appended after `test:cli`, the last existing script).

## Files changed

- `/data/projects/wp-component-editor/playground/vite.config.ts` — new. Self-contained playground dev
  server config (`react()` + `tailwindcss()`, `root: __dirname`, `base: './'`,
  `server.watch.ignored: ['**/site/**']`).
- `/data/projects/wp-component-editor/playground/playground.css` — new. Unscoped Tailwind entry:
  `@import "tailwindcss"`, `@import "../src/styles/tokens.generated.css"`, a plain `@theme` block
  mapping six `--sek-color-*` primitives to Tailwind colour utilities, and a `body { font-family }` rule.
- `/data/projects/wp-component-editor/playground/index.html` — new. Placeholder landing page linking
  `playground.css` and the two sample variant pages.
- `/data/projects/wp-component-editor/playground/website/home/variant-a.html` — new. Throwaway fixture
  exercising `p-4` (raw utility) + `bg-primary`/`text-on-primary` (brand-mapped utility).
- `/data/projects/wp-component-editor/playground/website/home/variant-b.html` — new. Sibling throwaway
  fixture exercising `p-4` + `text-secondary`/`bg-secondary`/`text-on-secondary` (a second brand-mapped
  pairing).
- `/data/projects/wp-component-editor/package.json` — added the `design:dev` script entry to the
  `scripts` block. No other script, dependency, or devDependency entries touched.
- `/data/projects/wp-component-editor/tsconfig.node.json` — added `"playground/vite.config.ts"` to the
  `include` array (alongside the existing root `vite.config.ts`, `scripts/*.test.ts`,
  `vite-plugins/**/*.ts` entries) so `tsc -b` (part of `npm run build`'s `tsc -b && vite build`, and the
  standalone `type-check` gate) actually type-checks the new playground config rather than silently
  skipping it. The playground config file was written to type-check cleanly under this project's
  existing strict settings (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `strict`):
  no unused imports, no implicit-any, matching the shape of the already-passing root `vite.config.ts`.

## Deviations

Two design decisions the task explicitly flagged as open (and asked to be recorded as deviations if
resolved by the generator):

1. **Unscoped-stylesheet shape.** The task specified the ingredients (`@import "tailwindcss"` +
   generated-token import + a small `@theme` map) but left the exact `@theme` mode (plain vs. `inline`)
   and the specific set of mapped primitives open. I chose a **plain** `@theme` block (not `inline`) with
   six mapped primitives (primary/on-primary, secondary/on-secondary, surface/on-surface) — enough to
   style both sample variants without over-mapping the full token surface for a throwaway fixture.
   Rationale: `src/index.css`'s own comment states `inline` mode exists specifically to correct
   var()-reference mis-resolution *inside a nested selector scope* (`.sek-editor`/`.sek-admin`); the
   playground body is unscoped top-level CSS, so that failure mode doesn't apply and plain `@theme` is
   the simpler, correct choice. Recorded in the CSS file itself as an inline comment so the reasoning
   survives independently of this handoff.
2. **Config-separation strategy.** The task required a "self-contained `defineConfig`, NOT an import of
   the root `vite.config.ts`" but left the precise `root`/`base` mechanics to the generator. I used
   `root: __dirname` (the playground config file's own directory) rather than a `path.resolve` call,
   since `__dirname` already resolves to the absolute `playground/` path when the config module loads —
   avoiding an unused-if-redundant `path` import that would have tripped `noUnusedLocals` once the file
   was added to `tsconfig.node.json`'s `include`.

Beyond these two pre-scoped-as-deviations decisions, I also made one additional non-obvious choice not
explicitly anticipated by the task prompt: adding `playground/vite.config.ts` to `tsconfig.node.json`'s
`include` array. The task's runtime-read list flagged this as an open question ("ensure any TypeScript
you add ... is covered by the project's tsconfig project references **or is otherwise type-clean and
lint-clean**" — either option was acceptable). I chose the "covered by project references" branch over
leaving the file uncovered, because `npm run build` starts with `tsc -b`, and the build-isolation
constraint ("`npm run build` ... must both still succeed") is more robustly guaranteed if the new config
file is actually type-checked as part of that same `tsc -b` step, rather than silently skipped and only
implicitly validated by Vite's non-type-checking esbuild transpile at dev-server start. This required
removing an initially-added but unused `import path from 'path'` from the playground config once I
traced through what `noUnusedLocals` would flag under the now-inclusive tsconfig.

Otherwise, the implementation follows the task prompt exactly — no other deviations.

## Lessons applied

- **`test-failures-never-out-of-scope`** (weight 5, prescribed): the task's core reason to exist is
  proving the playground surface does not turn the plugin build red, so I treated build-cleanliness as a
  design constraint rather than an afterthought. Concretely, this lesson fired in two places: (1) it
  drove the decision to keep the root `vite.config.ts` completely untouched — no rollup input added, no
  build-block edits — so `npm run build` and `npm run build:free` retain their exact pre-task behaviour;
  and (2) when I added `playground/vite.config.ts` to `tsconfig.node.json`'s `include` array (the
  "covered by project references" branch of the open question above), I traced through the file's
  compliance with the project's strict `tsc` settings by hand (no unused imports, no implicit-any) rather
  than adding the file to `include` and hoping it passed — catching and removing an unused `path` import
  that `noUnusedLocals` would have flagged as a `type-check`/`build` failure. I did not run
  `type-check`/`lint`/`build`/`build:free` myself (per this task's explicit Boundaries section, which
  overrides `generator/general.md`'s default "build step before browser validation" guidance for this
  task — the evaluator owns running those gates), so this lesson's application here is upstream
  discipline (writing code that will pass) rather than a red-gate-observed-and-fixed instance.

The `lessons` array in `tasks/index.yaml` for `fr-2-1` contains exactly this one entry
(`[test-failures-never-out-of-scope]`); no other prescribed lessons were omitted.
