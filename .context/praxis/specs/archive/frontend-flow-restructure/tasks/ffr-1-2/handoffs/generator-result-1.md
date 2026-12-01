# Generator Result — ffr-1-2: Rework generate-playground-nav.mjs for the built-output model

## What was implemented

`scripts/generate-playground-nav.mjs` now scans the **built** Astro output (`playground/dist/`,
per ffr-1-1's built-output contract) instead of the retired plain-Vite source tree
(`playground/<target>/<page>/<variant>.html`), and its scan/render logic is reworked from a
hard-coded three-level `target → page → variant` walk into an unbounded-depth recursion so the
restructure's altitude nesting (page/section/element, arbitrarily deep) is scanned correctly.

Concretely:

- **`DIST_DIR`** replaces the old `PLAYGROUND_DIR` constant, resolved to `playground/dist`
  (matching `playground/astro.config.mjs`'s `outDir: './dist'`, and the ffr-1-1 handoff's
  built-output contract table: a source page at
  `playground/src/pages/<target>/<page>/<variant>.astro` with `build.format: 'file'` emits
  `playground/dist/<target>/<page>/<variant>.html`).
- **`INDEX_PATH`** moves from `playground/index.html` to `playground/dist/index.html` — the
  generated nav shell now lives inside the served, gitignored `dist/` tree (reconciling the
  output location with the built-output serving model per the task's item 3), not the project
  root next to the Astro source.
- **`scanTargets(distDir = DIST_DIR)`** is rewritten around a new recursive helper,
  `scanGroup(dirPath, hrefSegments)`, that walks a directory to arbitrary depth, treating every
  `*.html` file found (at any depth) as a "variant" and every directory between the target and
  that file as a nested "group" (altitude level). It **prunes empty branches structurally** — a
  directory with no `*.html` anywhere beneath it (e.g. Astro's own `_astro/` compiled-CSS/JS
  directory, which sits at `dist/`'s top level alongside real targets) is dropped from the
  result rather than surfacing as a phantom empty target. This is a structural rule (no `.html`
  found), not a name-based exclusion of `_astro` specifically, so it keeps working regardless of
  what Astro's asset-directory naming does in a future version. `scanTargets` accepts an
  override directory (default `DIST_DIR`) precisely so tests can point it at a throwaway fixture
  tree instead of the real built output.
- **`renderNav`/`renderGroupItem`** replace the old fixed two-level
  `target → page → variant` render functions with a single recursive renderer that emits a
  heading per nesting level (`h2` for the target, `h3` for the first nested group, incrementing
  per level and capping at `h6` — there is no valid HTML heading beyond that) and constructs
  every variant's href directly from its accumulated path segments
  (`./<segment>/<segment>/.../<variant>.html`), preserving the direct-route convention (every
  variant resolves to a stable, predictable static route with no fixed depth assumed).
- **Both functions are exported**; `main()` is guarded by the `isMainModule` check (the same
  `pathToFileURL(process.argv[1]).href === import.meta.url` pattern already used in
  `design-motion.mjs`/`design-floor.mjs`), so importing the module for tests never writes
  `playground/dist/index.html`. `main()` additionally refuses to run (clear stderr message, exit
  code 1) if `DIST_DIR` doesn't exist yet, telling the caller to run `npm run design:build`
  first — this replaces the old script's unconditional `writeFileSync`, which would have thrown
  an opaque `ENOENT` in the new model if `design:nav` ran before any build.

**Wiring the regenerate invariant back into the build pipeline** (`package.json`,
one line): `design:build` now runs `astro build --root playground && npm run design:nav`
(previously just `astro build --root playground`). This was **not spelled out verbatim** in the
task's "What to change" list but is necessary to keep the "regenerate, never hand-edit"
invariant meaningful under the new model: `astro build` recreates `dist/` from scratch on every
run (any file written into it by a prior `design:nav` call does not survive the next build), and
in the retired model the old script header claimed `design:dev` regenerated the nav "automatically
as a pre-step" — a claim ffr-1-1 had already made stale (`design:dev` is now just
`design:build && design:preview`, no nav step). Wiring `design:nav` as `design:build`'s own final
step restores that automatic-regeneration property without touching `design:preview` or
`design:dev` themselves. See Deviations for the full rationale and the live end-to-end proof.

## Files changed

- `/data/projects/wp-component-editor/scripts/generate-playground-nav.mjs` — full rework: scans
  `playground/dist/` instead of `playground/`; recursive unbounded-depth scan/render replacing
  the fixed three-level walk; `INDEX_PATH` moved into `dist/`; `scanTargets`/`renderNav`
  exported; `main()` gated behind `isMainModule` and an explicit "run `design:build` first"
  guard; header comments rewritten to describe the built-output model and the dropped-stylesheet
  deviation (see below); `COORDINATION-NOTE (open)` added for the `init/SKILL.md` mirror.
- `/data/projects/wp-component-editor/scripts/generate-playground-nav.test.ts` — **NEW.** 14
  Vitest cases (`@vitest-environment node`, mirroring `design-floor.test.ts`/
  `design-motion.test.ts`'s precedent for `scripts/` files) covering: a 3-level
  target/page/variant scan; multiple targets sorted alphabetically; href construction matching
  the built-output direct-route shape; altitude nesting 5 levels deep
  (target/page/section/element/variant); a variant sitting directly under a page alongside a
  deeper sibling group; structural pruning of a `*.html`-free directory (an `_astro`-shaped
  fixture); hidden dot-prefixed dirs/files ignored; non-`.html` files ignored; the missing-`dist`
  case (`scanTargets` returns `[]`); the empty-but-existing-dir case; `renderNav`'s empty-tree
  message (asserts it references `playground/dist/`, `npm run design:build`, and
  `npm run design:nav`); a populated-tree case that does NOT render the empty message; and
  rendered-structure assertions for both the 3-level and altitude-nested trees (correct heading
  levels, correct hrefs). All fixture trees are built under `mkdtempSync(tmpdir())` and cleaned
  up in `afterEach` — no test ever scans or writes into the real `playground/dist/`.
- `/data/projects/wp-component-editor/package.json` — `design:build` script changed from
  `astro build --root playground` to `astro build --root playground && npm run design:nav`, so
  every build re-populates `dist/` with a fresh nav shell as its own final step (see the
  "Wiring the regenerate invariant" paragraph above and Deviations).
- `/data/projects/wp-component-editor/playground/index.html` — **DELETED** (`git rm`). This was
  the committed, retired-model nav artefact the old script wrote to
  `playground/` (project root, alongside the `.astro` source), explicitly named in the ffr-1-1
  handoff's built-output contract table as "a retired-model artefact" owned by this task. Its
  replacement (`playground/dist/index.html`) is a build output under the gitignored `dist/`
  tree and is never committed — matching the "generated artefact, regenerate don't hand-edit"
  invariant the rest of the built tree already follows.

## The built directory scanned

`playground/dist/` — resolved as `resolve(projectRoot, 'playground/dist')`, matching
`playground/astro.config.mjs`'s `outDir: './dist'` (relative to the Astro project root,
`playground/`). Verified live end-to-end (see Deviations' verification transcript): after
`rm -rf playground/dist && npm run design:build`, the real built tree is
`playground/dist/website/placeholder-page/placeholder-variant.html` plus
`playground/dist/_astro/placeholder-variant.<hash>.css`; the freshly-generated
`playground/dist/index.html` correctly lists the one target/page/variant and correctly omits
`_astro` as a phantom target (pruned — it has no `.html` beneath it).

## How altitude nesting is handled

`scanGroup(dirPath, hrefSegments)` recurses without any depth limit: every directory it walks is
either an intermediate "group" (has child directories and/or `.html` files somewhere beneath it)
or gets pruned (no `.html` anywhere beneath it). There is no hard-coded notion of "page" or
"section" — the tree's actual depth on disk, at any nesting shape the restructure's page-type
config produces, is what gets scanned and rendered. `renderGroupItem` mirrors this on the render
side: it recurses in lockstep with the scanned tree, incrementing the heading level
(`h2` target → `h3` → `h4` → ... capped at `h6`) per nesting level so the rendered nav's visual
hierarchy still reflects arbitrary depth without ever emitting an invalid heading tag. Verified
by the test suite's altitude-nesting cases: a 5-level fixture
(`website/home/hero/primary-cta/variant-a.html` — two levels deeper than the retired model's
fixed three) round-trips through both `scanTargets` (correct nested `groups`/`variants` shape,
correct href) and `renderNav` (correct `h4` heading for the third-level `hero` group).

## Deviations

1. **`playground.css` is no longer linked from the generated nav shell (structural, not
   optional).** The retired model's `playground/index.html` linked
   `<link rel="stylesheet" href="./playground.css">` — a real, unprocessed static file sitting
   next to it in the same source directory under the old plain-Vite dev-serve model. Under
   ffr-1-1's Astro build-then-serve model, `playground/playground.css` is only ever consumed via
   `@import` from an `.astro` page and compiled by Astro's Vite pipeline into a per-page,
   content-hashed `dist/_astro/<entry>.<hash>.css` bundle (confirmed live:
   `dist/_astro/placeholder-variant.BK_HAUFq.css` — the hash changes per build). There is no
   longer a stable, predictable stylesheet path this generator (which writes a raw HTML file
   directly to `dist/`, outside Astro's own build pass) can link to; `playground.css` itself is
   also explicitly out of my Boundaries (I must not touch it). I dropped the `<link>` entirely
   rather than link a hash it cannot know or reproduce a stable copy of. The generated page is
   now **unstyled but fully functional** — every Tailwind utility class in the markup (`p-8`,
   `text-2xl`, etc.) is currently inert without a stylesheet, but every link still resolves to a
   correct, direct, stable route (verified live — see the end-to-end proof below). This is
   recorded prominently in the generated file's own HTML comment (so a future reader of
   `dist/index.html` sees the explanation in place) and here. A durable fix (e.g. copying
   `playground.css` as a processed static asset via Astro's `public/` mechanism) would touch
   `playground.css`/`playground/` infra beyond this task's scope and is not attempted here.

2. **`design:build` now also runs `design:nav` as its final step (package.json edit, not
   explicitly listed in the task's "What to change").** Explained under "What was implemented"
   above. Verified live end-to-end:
   - `rm -rf playground/dist && npm run design:build` → `astro build` completes, then
     `design:nav` runs automatically and reports
     `Generated .../playground/dist/index.html — 1 target(s), 1 variant(s).`
   - `npm run design:preview` (backgrounded) → `curl http://localhost:5173/index.html` → `200`,
     body matches the generated shell; `curl .../website/placeholder-page/placeholder-variant.html`
     → `200`.
   - Preview server stopped afterward (`pkill -f "astro preview"`, confirmed via `pgrep` no
     longer matching a real process).
   Without this wiring, `npm run design:nav` run standalone (its only remaining caller) would
   still work correctly against whatever `dist/` currently holds, but nothing in the ordinary
   `design:build`/`design:dev` workflow would ever call it, and the very first `astro build` in
   a fresh checkout would leave `dist/` with no nav shell at all until a human remembered to run
   `design:nav` by hand — silently breaking the "regenerate, never hand-edit" invariant's
   practical meaning. This is a minimal (one-line), narrowly-scoped addition; it does not touch
   `design:preview`, `design:dev`, or any file `design-floor.mjs`/`design-motion.mjs`/
   `init/SKILL.md` own.

3. **Recursive/generic scan-and-render, not a "page/section/element" fixed vocabulary.** The
   task's "What to change" describes altitude nesting in terms of page/section/element,
   but I deliberately did not hard-code those three names as a second fixed depth (replacing one
   magic number with another). The restructure's actual page-type config can nest arbitrarily
   (see the `section-callsites-must-mirror-reconciliations-recursive-descent` lesson's warning
   against enumerating "places things can live"); an unbounded recursive walk driven purely by
   what's on disk is the structurally honest generalization and is what the test suite's 5-level
   fixture exercises.

## Coordination notes

### COORDINATION-NOTE (open) — `init/SKILL.md` mirror (Phase 7 / ffr-7-1)

`scripts/generate-playground-nav.mjs` carries a `DRIFT-GUARD` header stating it is mirrored
inline in `.frameworks/frontend/routes/init/SKILL.md` (Step 3, File 5 of 5) with no automated
sync. This task rewrote the real file's scan target (`playground/` → `playground/dist/`), its
recursion model (fixed 3-level → unbounded depth), its output location
(`playground/index.html` → `playground/dist/index.html`), and dropped its generated shell's
stylesheet link — but did **not** touch the `init/SKILL.md` mirror, which still describes the
retired plain-Vite three-level model. Per this task's Boundaries, that lockstep update is
**Phase 7 (ffr-7-1)**. The `COORDINATION-NOTE (open)` is recorded inline at the top of the
reworked file itself (not just here) so a reader of the live source sees the same pointer.

### Out-of-boundary, pre-existing test failure encountered — `scripts/design-motion.test.ts`

Running the full suite (`npx vitest run`, the canonical `test` validation command per
`.context/praxis/config/commands.json`) surfaces **one** failing test outside this task's own
files:

```
FAIL scripts/design-motion.test.ts > design-motion determinism-envelope escape — string-transform
     helpers (fixture + live-source drift proof) > extracts the stylesheet link from the REAL,
     live variant-a.html fixture (drift proof)
Error: ENOENT: no such file or directory, open
  '/data/projects/wp-component-editor/playground/website/home/variant-a.html'
```

**Confirmed pre-existing and unrelated to this task's diff**: I reproduced it against HEAD before
any of my changes (`git stash` → `npx vitest run scripts/design-motion.test.ts` → same single
failure, same error — then `git stash pop` to restore my work). Root cause: this test reads a
committed fixture file at its retired plain-Vite source path
(`playground/website/home/variant-a.html`), which no longer exists after ffr-1-1's migration to
Astro source pages under `playground/src/pages/...`. This is exactly the gap the ffr-1-1 handoff's
built-output contract table names as **owned by ffr-1-4** (`design-motion.mjs` rows 1–3: the
stylesheet-link regex, the `?direct` fetch suffix, and the `PLAYGROUND_DIR` constant all need
reworking for the built-output model) — and my own task prompt's Boundaries explicitly state
"You do not rework design-floor.mjs or design-motion.mjs (ffr-1-3/1-4)." Fixing this correctly
requires the same built-output rework `design-motion.mjs`'s production code itself needs (not
just repointing this one test's fixture path, which would paper over the real gap and produce a
false-green while the script's actual behavior against the new model remains unverified) —
squarely ffr-1-4's scoped deliverable, not a superficial fixture-path edit I should make inside
this task. I did not touch `design-motion.mjs` or `design-motion.test.ts`. Flagging this
explicitly per the tension between `test-failures-never-out-of-scope` and the explicit task
Boundaries: this is a known, already-disclosed (by ffr-1-1), explicitly-sequenced gap belonging
to a named successor task in the same phase, not an unexplained regression I introduced or could
responsibly absorb — surfacing it here rather than silently letting it hide in a "baseline" label
or silently fixing a file I was told not to touch.

**This task's own test suite is fully green**: `scripts/generate-playground-nav.test.ts` (14/14
passing), full `npm run lint` (clean, whole repo), full `npm run type-check` (clean, whole repo),
and the full `npx vitest run` suite is green except for the one named pre-existing failure above
(2122/2123 passing; 134/135 files passing).

## Lessons applied

- **`handoff-runtime-read` (weight 5, named in the task prompt).** Read the live
  `scripts/generate-playground-nav.mjs` at runtime (not just the task prompt's advisory line
  numbers) and read the ffr-1-1 handoff's built-output contract table (`generator-result-1.md`)
  plus its iter-2 delta (`generator-result-2.md`) fresh before drafting — the prompt itself
  explicitly deferred to this handoff as authoritative over its own line numbers, and it was:
  the concrete built-output shape (`dist/`, `build.format: 'file'`, the hashed `_astro/` CSS
  path) came entirely from that handoff, not from the prompt's advisory description.
- **`test-failures-never-out-of-scope` (weight 5, named in the task prompt).** Applied within
  this task's own boundary: ran the full test suite (not just the new file) before considering
  the task done, and would have fixed any failure inside a file this task owns or any failure my
  own diff introduced. The one failure encountered lives in a file this task is explicitly
  forbidden from touching (`design-motion.test.ts`, per Boundaries) and was confirmed pre-existing
  via a `git stash` A/B test — documented transparently above (per the sibling
  `out-of-scope-validation` discipline, weight 5) rather than silently fixed out-of-boundary or
  silently passed through unmentioned.
