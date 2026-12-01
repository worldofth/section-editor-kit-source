# Generator — ffr-1-1: Install Astro and scaffold the playground in build-then-serve mode

You are a generator implementing the Astro playground foundation for the frontend-flow-restructure spec. This is the Phase 1 spike: migrate `playground/` from the plain-Vite static-HTML model to an **Astro build-then-serve** project, preserving every guarantee the visual gate depends on, and prove the gate survives before any route is touched.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## The load-bearing decision: build-then-serve, NOT dev-server-direct

Author `.astro` components and per-variant pages, run `astro build` to emit static `.html` into a served output directory, and point the existing gate scripts at that built output. Do **not** serve `src/pages/*.astro` from the Astro dev server directly. Two hard reasons (from the plan's Approach):

1. `scripts/design-motion.mjs` maps a served URL 1:1 onto an **on-disk `.html` file** for its sibling temp-writes (`urlToLocalPath`, `prepareMotionCaptureHtml`). A dev-server clean route has no on-disk `.html` at the served path, so that logic breaks. A built `dist/`-style output restores the 1:1 map.
2. The Astro dev server injects an HMR client script, which muddies determinism. `astro build` output for the plain-`class`/`<slot>` subset ships **zero client JS**, keeping screenshots deterministic.

Fence yourself to the static subset: plain `class="..."` (never `className`), real `<slot>`, no `class:list`, no `{expr}` interpolation, no `client:*` islands.

## Read these before you change anything (runtime-read list)

Read each live file at the start of your session — the live file is authoritative over any description in this prompt. Locate sites by the named marker, not by line number.

- `playground/vite.config.ts` — the current playground dev-server config you are replacing or reconciling with `astro.config.mjs`. Note it is deliberately self-contained (does NOT import the root `vite.config.ts`).
- `playground/playground.css` — the token-layer `@import` chain: `tailwindcss` → `./determinism.css` → `../src/styles/tokens.generated.css`. This chain, and the `@theme` block mapping `--sek-*` tokens to utility colours, MUST be linked from every built page at first paint. Do not re-implement the token layer; consume it.
- `playground/determinism.css` — the unconditional transition/animation neutralisation. It MUST survive the build as a **regex-matchable rule** — `scripts/design-motion.mjs`'s `DETERMINISM_RULE_RE` strips it to escape it. Confirm the Astro/Vite build does not minify or reshape it out of matchability.
- `playground/website/placeholder-page/placeholder-variant.html` — the current on-disk variant contract (a plain `<body class="p-8">` linking `playground.css`). Your Astro placeholder page must render an equivalent plain-body surface at a stable, direct-URL-addressable route.
- `scripts/generate-playground-nav.mjs` — the nav generator (reworked separately in ffr-1-2). Read `scanTargets` / `listVariants` / `renderNav` to understand the `<target>/<page>/<variant>` tree the built output must preserve so ffr-1-2 can scan `dist/`. You do NOT rework this script; you make its inputs (the built tree) coherent.
- `.frameworks/frontend/routes/design/SKILL.md` — Context Loading step 7 documents the infra contract the gate drives (direct-URL addressability, `--sek-*` at first paint, determinism, flattenable static DOM). Preserve every clause.
- `.context/praxis/research/frontend-flow-restructure-research.md` § "PRESERVE / BREAK" (section 2) — the explicit list of what the migration must preserve and what breaks under Astro. Treat it as the acceptance checklist.
- `package.json` — the `scripts` block. `design:nav` and `design:dev` currently drive the plain-Vite playground; reconcile them to the build-then-serve flow. `build` (`tsc -b && vite build`) is the **plugin** build and stays a plugin concern — do not fold the Astro playground build into it. Add a dedicated playground build script (e.g. `design:build`) and, if useful, a preview script.

## Implementation guidance

1. **Install Astro.** It is not currently a dependency. Add it to `package.json`, pin the version, and record the pinned version in your handoff. If `npm install` exits with `ERESOLVE`, retry with `--legacy-peer-deps` and document the peer conflict (name the package, the peer it wants, the peer this project has).
2. **Scaffold the Astro project under `playground/`** with a components/pages structure and an `astro.config.mjs` whose output is a served static directory (e.g. `dist/`). **Pin the served port to 5173** in config — the gate scripts hard-code `http://localhost:5173`; config-pinning avoids editing the scripts' URL constants (that is a separate concern for ffr-1-3/ffr-1-4). Prefer config-pinning over touching the scripts.
3. **Preserve the token + determinism layers.** Built pages must link the same `playground.css` chain (or an equivalent that resolves the identical `--sek-*` tokens and the `determinism.css` rule) at first paint. Keep `determinism.css` a matchable rule in the built stylesheet.
4. **Author a placeholder page** mirroring `placeholder-variant.html`'s plain-body shape, resolvable at a stable direct route, so ffr-1-2's nav scan and the determinism proof have a real page.
5. **Reconcile `package.json` scripts** so `design:nav` and `design:dev` (or their successors) drive the built-output flow rather than the retired plain-Vite dev server.

## Prove determinism (the browser leg)

The rendered surface executes the **built** Astro output, never the `.astro` source. After building, serve the built output on port 5173 and drive `agent-browser` to prove byte-identical captures:

- Run `agent-browser set viewport 1280 800` before any capture (the tool-side half of the determinism contract).
- Capture the placeholder page **twice, unchanged**, and record an `md5sum` equality across the two captures. Equal hashes are the determinism proof. Cite both screenshot filenames and keep them present at handoff.
- Record the built-artefact freshness signal explicitly: the hash/timestamp of the built output you actually served, confirming the served page is the freshly-built one and not a stale artefact.

## Coordination note (carry forward — do not fix here)

The four playground infra files (`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`) and the placeholder variant carry `DRIFT-GUARD` comments stating they are mirrored inline in `.frameworks/frontend/routes/init/SKILL.md` (Step 3, Files 1–5) with no automated sync. Your Astro migration changes the real infra but MUST NOT touch the `init/SKILL.md` mirrors — that lockstep update is Phase 7 (ffr-7-1). Record a `COORDINATION-NOTE (open)` in your handoff naming `init/SKILL.md` as the surface that must absorb the now-Astro infra, deferred because init-route rework is out of this task's scope.

## Boundaries

You do not run the validation gates or the phase review — a separate evaluator and reviewer handle those. You do not touch the `init/SKILL.md` mirrors. You do not rework `generate-playground-nav.mjs`, `design-floor.mjs`, or `design-motion.mjs` (those are ffr-1-2/1-3/1-4) — but your built-output layout is their contract, so make it coherent and document the exact built path shape (`dist/<target>/<page>/<variant>.html` or whatever you land) in your handoff so the successors work against reality, not the plan's guess. You do not run git commit; the orchestrator commits.

## Lessons to apply

Prescribed lesson: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). The rendered surface the gate screenshots is the **built** Astro output, not the `.astro` source — a source edit is inert in the browser until `astro build` runs. Screenshot the built result, and confirm freshness on the built artefact (its hash/timestamp), exactly as the plugin-bundle discipline confirms freshness on `dist/assets/main-*.js`. Name in your handoff how this shaped your determinism proof (built-then-serve, not source-served).

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), the pinned Astro version, the concrete built-output path shape, the determinism proof (both screenshot paths + the two md5 hashes), Deviations (the emergent Astro layout vs the plan's predicted shape is expected here — record it honestly), the `COORDINATION-NOTE (open)` for `init/SKILL.md`, and Lessons applied.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
