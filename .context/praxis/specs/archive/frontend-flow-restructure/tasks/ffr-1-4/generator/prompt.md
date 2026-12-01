# Generator — ffr-1-4: Rework design-motion.mjs for built output (the riskiest integration)

You are a generator reworking the motion gate script for the Astro build-then-serve model from ffr-1-1, and updating its Vitest spec. This is the spec's highest-risk integration: `design-motion.mjs` depends on a served URL mapping 1:1 onto an on-disk file for its sibling temp-writes, plus a Vite-dev-mode CSS-fetch workaround that build-then-serve changes. Phase 1's boundary is the go/no-go gate — if this cannot be made green at acceptable cost, the spec stops and rethinks before Phase 2, so surface any genuine blocker honestly rather than forcing a brittle pass.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Predecessor Output (read first — ffr-1-1)

Read `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-1-1/handoffs/generator-result-*.md` (latest iteration). You need, concretely: the built-output root directory (the `dist/`-style tree), the served route shape, how the built page links its stylesheet (a literal `playground.css`, or a hashed/relocated asset like `/_astro/playground.<hash>.css`), and whether the serving mechanism serves dot-prefixed files. These four facts drive every change below. The plan's line numbers are advisory — re-locate by structural marker.

## The file today (runtime-read: `scripts/design-motion.mjs`)

Read it live. The four load-bearing surfaces and why each is at risk under build-then-serve:

1. **`urlToLocalPath(urlString)`** maps `new URL(url).pathname` under `PLAYGROUND_DIR` (the Vite playground *source* root). `prepareMotionCaptureHtml` uses it to write the hidden dot-prefixed sibling temp files (`.design-motion-capture-<uuid>.css/.html`) next to the real variant. Under build-then-serve the served URL now resolves into the **built** tree, not the source root — retarget the base (`PLAYGROUND_DIR` → the built-output root from ffr-1-1) so the sibling write lands next to the *served* built file, keeping every other relative reference in the page resolving unchanged.

2. **Dot-prefixed sibling serving.** The temp `.css`/`.html` siblings must be *served* by whatever serves the built output on 5173. Some static servers hide dotfiles by default. Verify the built-output server serves the dot-prefixed temp files; if it does not, adjust the temp-file naming/placement strategy so the captured page and its stripped-CSS sibling are both reachable by URL (without re-introducing the file into `generate-playground-nav.mjs`'s scan, which excludes `name.startsWith('.')`).

3. **The `?direct` CSS-fetch trick** in `prepareMotionCaptureHtml`/`fetchTextOrThrow` exists ONLY because Vite dev-mode serves compiled CSS as a JS module (`Content-Type: text/javascript`) unless `?direct` is appended. In build-then-serve the built stylesheet is a real static `.css` served as `text/css` — the `?direct` suffix is no longer needed and may 404 or mis-serve against a static server. Remove or gate the `?direct` workaround for the built model; fetch the real built stylesheet directly. Re-verify the assumption against the actual served response (do not carry the dev-mode workaround forward blindly).

4. **`STYLESHEET_LINK_RE` / `resolveStylesheetHref`** match a `<link ... href="...playground.css...">` literal. If ffr-1-1's built page links a hashed or relocated stylesheet, this regex will not match and `resolveStylesheetHref` throws. Reconcile the matcher to the built page's actual stylesheet link shape.

Keep intact: **`DETERMINISM_RULE_RE` / `stripDeterminismRule`** — the determinism rule must remain matchable in the *compiled/built* stylesheet (ffr-1-1 was told to keep it matchable; confirm it still matches the built CSS and update the regex only if the build reshaped the rule). The pure Node-side heuristic/cap functions (`runHeuristics`, `evaluateCaps`, `buildManifest`, etc.) are testable-by-design and should not need changing.

## Update the spec (runtime-read: `scripts/design-motion.test.ts`)

Read it live. It hard-codes the plain-Vite model in several places: the "REAL, live variant-a.html fixture (drift proof)" reads `playground/website/home/variant-a.html`; `urlToLocalPath('http://localhost:5173/website/home/variant-a.html')` is asserted to map to `/playground/website/home/variant-a.html`; the temp-capture round-trip asserts a `playground/website/home/...` local path. Update these to the built model: the live-file drift-proof must read a real **built** page (from ffr-1-1's tree), and the `urlToLocalPath` assertions must expect the **built** root. Preserve the pure-function fixture tests (`stripDeterminismRule`, `resolveStylesheetHref` against fixture strings) except where the built stylesheet-link shape genuinely changes the expected `href`.

## Boundaries

You do not run the validation gates or the phase review. You do not touch the `init/SKILL.md` mirrors, `generate-playground-nav.mjs`, or `design-floor.mjs`. You do not run git commit. If a genuine blocker means the motion gate cannot survive build-then-serve at acceptable cost, stop and surface it in the handoff for the Phase 1 go/no-go gate rather than shipping a brittle pass.

## Lessons to apply

Prescribed lesson: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). The motion capture drives the **built** Astro output — a `.astro`/CSS source edit is inert until `astro build` runs, so any live `node scripts/design-motion.mjs <built-url>` verification must run against the freshly-built, served output, and freshness is confirmed on the built artefact. Name in your handoff how this shaped your verification. Also honour the universal `test-failures-never-out-of-scope` (fix any type-check/lint/test red, including pre-existing) and `handoff-runtime-read` (ffr-1-1's handoff is authoritative for the built path/stylesheet/serving facts).

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what changed across the four surfaces, files changed (absolute paths), a live `node scripts/design-motion.mjs <built-page-url>` run producing a motion manifest against a built page (or a documented reason it could not run, with the fallback verification used), Deviations (adapting to the built serving reality is expected), and Lessons applied. Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
