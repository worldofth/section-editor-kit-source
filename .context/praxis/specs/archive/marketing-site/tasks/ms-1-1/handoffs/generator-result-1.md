# Generator Result — ms-1-1 (iteration 1)

## What was implemented

Scaffolded a new, standalone Astro 7 project shell at `marketing-site/`, mirroring the
proven shape of the sibling `docs-site/` project exactly (package manifest, TypeScript
config, Vitest config, gitignore, minimal Astro config, and a placeholder page), and
registered the three marketing-scoped validation command tokens in
`.context/praxis/config/commands.json`.

Before writing anything, I read the live docs-site files (`package.json`,
`astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`) and §6/§7 of
`.context/praxis/research/marketing-site-research.md` to confirm the settled stack
decisions rather than re-deriving them.

Per the framework-fact discipline, I did not trust memory for any version-critical
identifier. I ran `npm view astro version --json` (→ `7.3.5`, confirming the currently
published patch on the `^7.3.2` line) and `npm view astro peerDependencies --json` (→ only
an optional `@astrojs/markdown-remark` peer, no conflict). I also confirmed
`@astrojs/sitemap` (`3.7.4`), `@tailwindcss/vite` (`4.3.3`), and — as a peer-conflict
sanity check — `@astrojs/check`'s declared `typescript` peer range (`^5.0.0 || ^6.0.0`,
which docs-site's `typescript: ^5.6.0` satisfies cleanly) before pinning anything.

`marketing-site/package.json` mirrors docs-site's `scripts` block verbatim (`build`,
`dev`, `preview`, `test` = `vitest run`, `type-check` = `astro check`), pins `astro` to
`^7.3.2` (the docs-site line, not the repo root's `astro@6.4.8` playground line), adds
`@astrojs/sitemap` (`^3.7.4`) and `@tailwindcss/vite` (`^4.3.3`) to `dependencies` per the
task's forward-wiring instruction for later Phase-1 tasks, and mirrors docs-site's
`devDependencies` set (`@astrojs/check`, `typescript`, `vitest`) at the same version
ranges docs-site currently pins (the task's instruction to "confirm current version"
applied explicitly to astro/sitemap/tailwind-vite, not to the mirrored devDependency
ranges — I still verified via `npm view` that those ranges resolve without peer conflict
before trusting them).

`astro.config.mjs` is intentionally minimal: only `site` is set, derived from
`process.env.SITE_URL` with the `https://example.invalid` placeholder default, per the
task's explicit instruction not to add the Fonts block, sitemap integration, or Tailwind
wiring yet (those are ms-1-3 / ms-1-4 / ms-7-2).

`src/pages/index.astro` is a bare, brand-neutral, em-dash-free placeholder page (`<html>`
wrapper, one `<h1>`) — enough for `astro build` to emit `dist/` output and for the future
ms-1-5 brand-conformance gate to have a non-vacuous file-discovery target.

Registered the three `marketing-*` tokens in `.context/praxis/config/commands.json`
(read live before editing) alongside the existing `docs-*` entries, in the same shape,
making no other change to the file.

Ran `cd marketing-site && npm install` (no `ERESOLVE`; 431 packages installed cleanly on
the first attempt — no `--legacy-peer-deps` fallback was needed), then confirmed both
gates green: `npm run build` (static output emitted to `dist/`, 1 page built) and
`npm run type-check` (`astro check` → 0 errors, 0 warnings, 0 hints across 4 files).

## Files changed

- `/data/projects/wp-component-editor/marketing-site/package.json` — new: name
  `marketing-site`, `private: true`, `type: module`; scripts mirror docs-site; `astro`
  pinned `^7.3.2`; `@astrojs/sitemap` `^3.7.4` and `@tailwindcss/vite` `^4.3.3` added to
  dependencies; devDependencies (`@astrojs/check` `^0.9.0`, `typescript` `^5.6.0`,
  `vitest` `^4.0.18`) mirror docs-site.
- `/data/projects/wp-component-editor/marketing-site/tsconfig.json` — new: extends
  `astro/tsconfigs/strict`, identical to docs-site.
- `/data/projects/wp-component-editor/marketing-site/vitest.config.ts` — new: Vitest
  `node` environment config, identical to docs-site.
- `/data/projects/wp-component-editor/marketing-site/.gitignore` — new: mirrors
  docs-site's ~10-line ignore set (`dist/`, `.astro/`, `node_modules/`, log globs,
  `.env*`, `.DS_Store`).
- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — new: minimal
  config setting only `site` from `SITE_URL` env var with a placeholder default; no
  integrations (deferred to later tasks per Boundaries).
- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — new: bare
  placeholder page (brand-neutral copy, no U+2014) so `astro build` emits output and the
  future brand-conformance gate has a file to scan.
- `/data/projects/wp-component-editor/marketing-site/package-lock.json` — new: generated
  by `npm install`.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json` — added
  three keys under `validation` alongside the existing `docs-*` entries:
  `"marketing-build": "cd marketing-site && npm run build"`,
  `"marketing-type-check": "cd marketing-site && npm run type-check"`,
  `"marketing-test": "cd marketing-site && npm run test"`. No other change to the file.

## Deviations

None. `npm install` succeeded on the first attempt with no `ERESOLVE` conflicts, so the
`--legacy-peer-deps` fallback path in the task prompt was not needed. All version-critical
facts (astro patch, peer ranges, sibling package versions) were confirmed against the live
npm registry rather than assumed.

## Lessons applied

- `verify-framework-specifics-against-installed-source` (cited by name in the task prompt)
  — applied directly: ran `npm view astro version --json`, `npm view astro
  peerDependencies --json`, `npm view @astrojs/sitemap version`, `npm view
  @tailwindcss/vite version`, and `npm view @astrojs/check peerDependencies --json`
  before writing any version string into `package.json`, rather than trusting training
  data or the docs-site snapshot for currently-published patches.
- `test-failures-never-out-of-scope` (weight 5) — both validation gates (`npm run build`,
  `npm run type-check`) were run to green before declaring the task complete; neither was
  passed through red.
- `handoff-runtime-read` (implicit, since this task's `context` array is empty by design)
  — read the live docs-site files and the live `commands.json` at the start of the
  session rather than trusting any stale snapshot quoted in the task prompt.
- `spec-assumption-verification` — did not assume the `commands.json` file lives at a
  root-level `config/` directory; located it via the live grep the task prompt suggested
  and confirmed the correct nested path before editing.

## Process reflection

See `handoffs/process-reflection-generator.md`.
