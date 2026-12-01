# Generator Result — ffr-1-4: Rework design-motion.mjs for the Astro built output

## What was implemented

`scripts/design-motion.mjs`'s URL→on-disk sibling-write logic and Vite-dev-mode CSS-fetch workaround were retargeted from the retired plain-Vite static-HTML model to ffr-1-1's Astro **build-then-serve** model, and `scripts/design-motion.test.ts` was updated to prove the reworked helpers against the built-output shape. All four load-bearing surfaces the task named were reworked; the pure Node-side heuristic/cap/manifest functions were left untouched (they are model-agnostic).

Before touching code I verified every built-output fact live against ffr-1-1's tree rather than trusting the plan. I rebuilt the playground (`npm run design:build`), started `astro preview` on 5173, and confirmed with `curl`/probe writes:

1. **Built page URL → file map holds.** `http://localhost:5173/website/placeholder-page/placeholder-variant.html` serves `playground/dist/website/placeholder-page/placeholder-variant.html` (200, `text/html`).
2. **Stylesheet link shape changed.** The built page links `<link rel="stylesheet" href="/_astro/placeholder-variant.<hash>.css">` — the literal `playground.css` the old `STYLESHEET_LINK_RE` matched is gone.
3. **CSS is served as real `text/css` directly.** `curl -sI` on the bare `/_astro/…css` URL returns `Content-Type: text/css` — the Vite-dev `?direct` marker is unnecessary and would 404 against the static preview server.
4. **Dot-prefixed siblings are served.** A hand-written `.design-motion-capture-test123.css` / `.html` next to the built page both returned 200 (`text/css` / `text/html`) — the temp-sibling strategy survives unchanged; no rename/relocation was needed.
5. **`DETERMINISM_RULE_RE` still matches the built CSS.** The built bundle carries `*, *::before, *::after { animation-duration: 0s !important; … }` verbatim (ffr-1-1's `optimize:false` decision preserves it), so `stripDeterminismRule` needed no change.

### The four reworked surfaces (in `design-motion.mjs`)

1. **Served-root constant.** `PLAYGROUND_DIR` (`playground/`, the old Vite source root) → **`BUILT_OUTPUT_DIR`** (`playground/dist`, the Astro served root). `urlToLocalPath` now joins the built tree, so the dot-prefixed temp siblings are written next to the *served built* variant `.html` (which the preview server serves), not the inert source tree.
2. **Stylesheet matcher.** `STYLESHEET_LINK_RE` no longer matches a `…playground.css…` href literal. It now matches the built page's single Astro-injected `<link rel="stylesheet">` by its `rel`, and a companion `STYLESHEET_HREF_RE` extracts the href from the matched tag (two-step so it is robust to attribute order). `resolveStylesheetHref` throws with an updated, Astro-aware message if either the link or its href is absent.
3. **`?direct` removed.** `prepareMotionCaptureHtml` fetches the built stylesheet at its bare absolute URL; the dev-only `?direct` suffix and its (now-false) "CSS-as-JS-module" rationale were deleted from both the fetch and the module doc.
4. **`DETERMINISM_RULE_RE` / `stripDeterminismRule` kept intact** — confirmed still matchable against the real freshly-built bundle (no edit).

The module's load-bearing header comment (mechanism steps 1–2) was updated so its prose matches the built reality (`_astro` hashed link + direct `text/css` fetch) rather than describing the retired dev-server behaviour.

### Test updates (`design-motion.test.ts`)

- The `string-transform helpers` describe block now has a **`beforeAll` that runs `npm run design:build`** (execFileSync, args-as-array) and reads the freshly-built `dist/website/placeholder-page/placeholder-variant.html` + `dist/_astro/<entry>.<hash>.css`. This makes the two "live drift-proof" tests read a **real built page/CSS** (the only faithful surface — Astro injects the `<link>` and hashes the CSS at build time; the `.astro` source has neither) while guaranteeing freshness per the prescribed lesson.
- Retired drift-proof reads of the now-deleted `playground/website/home/variant-a.html` and source `playground/determinism.css` were replaced by reads of the built page/CSS.
- The `VARIANT_HTML_FIXTURE` was updated to the built-model link shape (`href="/_astro/placeholder-variant.<hash>.css"`); its extract assertion expects the `_astro` href and a `rel="stylesheet"` tag.
- `urlToLocalPath` and the temp-capture round-trip assertions now expect the **built `playground/dist/…` root** (was `playground/…`), using the surviving `website/placeholder-page/placeholder-variant.html` route (the old `website/home/variant-a.html` tree no longer exists).
- The cosmetic manifest-assembly label URL was updated to the placeholder route for consistency.

## Files changed

- `/data/projects/wp-component-editor/scripts/design-motion.mjs` — Retargeted the served-root constant (`PLAYGROUND_DIR` → `BUILT_OUTPUT_DIR = playground/dist`); reworked `STYLESHEET_LINK_RE` + added `STYLESHEET_HREF_RE` and rewrote `resolveStylesheetHref` to match the built page's `rel="stylesheet"` link generically; removed the `?direct` suffix from the compiled-CSS fetch in `prepareMotionCaptureHtml`; updated `urlToLocalPath`'s target + the module header comment to the built model. `DETERMINISM_RULE_RE`/`stripDeterminismRule` and all pure heuristic/cap/manifest functions unchanged.
- `/data/projects/wp-component-editor/scripts/design-motion.test.ts` — Added a `beforeAll` build-then-read of the Astro `dist/` tree; retargeted both live drift-proofs to the built page/CSS; updated the variant-HTML fixture to the `_astro` link shape; updated `urlToLocalPath` + temp-round-trip assertions to the `playground/dist` root and the surviving `placeholder-page/placeholder-variant` route.

## Live verification — motion manifest against a built page

The riskiest-integration proof: I authored a **throwaway** animated Astro page (`src/pages/website/motion-probe/motion-variant.astro`, an infinite `spin 1000ms ease-out` on a 40px `div.spinner`, importing `playground.css` so determinism.css's blanket `animation-duration:0s !important` applies at first paint), built it, and ran the real script against the built+served page:

```
node scripts/design-motion.mjs http://localhost:5173/website/motion-probe/motion-variant.html
```

produced a full manifest whose captured animation reports its **real authored timing**, not the determinism-zeroed 0ms:

```json
"animations": [{ "elementSelector": "div.spinner", "animationName": "spin",
                 "durationMs": 1000, "easing": "ease-out", "iterationCount": "infinite",
                 "keyframeSummary": "transform" }],
"animatedElementCount": 1, "longestDurationMs": 1000, "infiniteCount": 1,
"reducedMotionRespected": false
```

`durationMs: 1000` (not 0) proves end-to-end that all four reworked surfaces fire on the built output: the `_astro` link was matched, the CSS was fetched directly (no `?direct`), the determinism rule was stripped from the built bundle, and the dot-prefixed temp siblings were written under `playground/dist` and served by `astro preview`. The throwaway page was then removed and the playground rebuilt; `find playground/dist -name '.design-motion-capture-*'` returned empty (temp `finally` cleanup verified), and `git status` shows only the two `scripts/` files in my scope.

## Validation gates (all green)

- `npm run test -- scripts/design-motion.test.ts` → **26 passed** (the required gate).
- `npm run type-check` → clean (`tsc -b --noEmit`).
- `npm run lint` → clean (`eslint .`).
- `npm run test -- --run` (full suite) → **135 files / 2123 tests passed** — the `beforeAll` playground build runs cleanly inside the suite.

## Go/no-go for the Phase 1 gate

**GO.** The motion gate survives build-then-serve at low cost: no temp-file strategy change was needed (dotfiles serve fine), no determinism-rule regex change was needed (ffr-1-1 preserved it matchable), and the three genuine deltas (served-root, stylesheet matcher, `?direct` drop) were mechanical. No blocker surfaced.

## Deviations

Adapting to the built serving reality (expected per the prompt):

1. **`beforeAll` runs `npm run design:build` inside the unit test.** The stylesheet-link and determinism-rule live drift-proofs must read a *real built page/CSS*, but `dist/` is gitignored (so it may be absent/stale on a fresh checkout). Rather than read a committed fixture (there is no committed built HTML) or the `.astro` source (which carries no `<link>` and no compiled rule), the test builds fresh then reads — which is exactly what `bundle-rebuild-precondition-for-typescript-regressions` prescribes. Cost: ~0.7–1s added to the test file; timeout set to 120s. This is a heavier unit test than the retired source-file reads, but it is the only faithful "live" surface under Astro and it keeps the drift-proof honest.
2. **`STYLESHEET_LINK_RE` matches by `rel="stylesheet"`, not by href.** The retired regex deliberately matched the href literal so an unrelated future stylesheet wouldn't be mismatched. Under Astro the href is a content-hashed `_astro/` asset with no stable literal, and the built page emits exactly one `<link rel="stylesheet">` (the compiled token+determinism bundle), so `rel`-matching is now the correct and only stable anchor. Recorded because it inverts the old comment's rationale.

## Coordination notes

The working tree carries **uncommitted ffr-1-2 changes I did not author and did not touch**: `package.json`, `scripts/generate-playground-nav.mjs`, `scripts/generate-playground-nav.test.ts`, the ffr-1-2 handoff files, and a deletion of the stale committed `playground/index.html` (ffr-1-2 retargeted the nav scan/output to `dist/`). These are outside ffr-1-4's Boundaries (I was told not to touch `generate-playground-nav.mjs`). My change is confined to the two `scripts/design-motion.*` files. The `design:build` script chains `design:nav` (generate-playground-nav.mjs), so my `beforeAll` build transitively runs ffr-1-2's nav script — it ran cleanly and emits `dist/index.html`; no interaction issue.

Interface assumption consumed from ffr-1-1 (built-output contract, `generator-result-1.md` §"The concrete built-output path shape"): built page at `dist/<target>/<page>/<variant>.html`, served at `http://localhost:5173/<target>/<page>/<variant>.html`, stylesheet at `dist/_astro/<entry>.<hash>.css` linked as `/_astro/…`. All four re-verified live before coding (see "What was implemented"), so no stale-snapshot risk.

## Lessons applied

- **`bundle-rebuild-precondition-for-typescript-regressions` (prescribed, weight 5).** Shaped both the verification and the test design. The live `node scripts/design-motion.mjs <url>` proof ran against the **built, served** page (`dist/website/motion-probe/motion-variant.html`), never the `.astro` source — I `astro build`'d the throwaway probe before running, since a source edit is inert until the build re-emits `dist/`. Freshness was confirmed on the built artefact (the `_astro/<hash>.css` filename changed to `playground.DcMRiSIP.css` when the probe page was added, and the served HTML linked that exact hash — the content-hash-transition freshness signal, analogous to `dist/assets/main-*.js`). The same discipline drove the test's `beforeAll` build-then-read rather than reading a stale committed fixture.
- **`test-failures-never-out-of-scope` (universal, weight 5).** Ran the full suite (2123 tests), not just the target file — all green. The pre-existing red state the prompt warned about (design-motion.test.ts referencing deleted fixtures) is now fixed as part of this task. No red passed through.
- **`handoff-runtime-read` (universal, weight 5).** ffr-1-1's `generator-result-1.md` was read at runtime and treated as authoritative for the built path/stylesheet/serving facts; I re-verified each fact live before coding rather than trusting the plan's line numbers.
