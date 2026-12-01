## Session 1 - 2026-08-17T15:10:00Z DEVIATION SESSION

### Task: ffr-1-1 - Install Astro and scaffold the playground in build-then-serve mode; preserve token + determinism layers; prove byte-identical captures via agent-browser
**Status**: passed
**Complexity**: 4hr

### What was done

The playground render surface was migrated from plain-Vite static HTML to Astro in build-then-serve mode, preserving every guarantee the visual gate depends on and proving the gate survives on the built output before any real route is designed.

**Iteration 1 (2026-08-17 13:55–13:58):**
- Installed `astro@6.4.8` (exact, not latest) with `--legacy-peer-deps` to accommodate pre-existing peer-dep conflict between `@wordpress/e2e-test-utils-playwright` and `@types/node` versions
- Scaffolded `playground/astro.config.mjs` with three load-bearing decisions: `build.format: 'file'` (preserve `.html` naming), `server.port: 5173` (pinned for gate scripts), `tailwindcss({ optimize: false })` + `cssMinify: false` (preserve determinism rule)
- Created Astro source tree: `playground/src/pages/website/placeholder-page/placeholder-variant.astro` (page) and `playground/src/components/PlaceholderCard.astro` (slot-primitive component)
- Updated `package.json` scripts: `design:dev` now runs `design:build && design:preview` (build-then-serve) instead of direct dev server
- Added `playground/.gitignore` to exclude `dist/`, `.astro/`, `node_modules/`

**Evaluator iteration 1 result**: all Phase 1 checks passed (plugin build, astro build, determinism-rule survival, token layer, static-subset fidelity, port pinning, init/SKILL.md untouched). **BUT** `npm run lint` failed with 6 errors in `playground/.astro/content.d.ts` and `playground/.astro/types.d.ts` (auto-generated Astro type stubs); ESLint flat config does not read `.gitignore`, so `eslint.config.js` needed explicit `.astro/` ignore pattern. Browser phase skipped until lint passes.

**Iteration 2 (2026-08-17 14:02–14:06):**
- Fixed lint failure by adding `**/.astro/**` to `globalIgnores` in `eslint.config.js` line 9 (one entry added)
- Re-verified all Phase 1 checks green (plugin build, astro build, determinism-rule survival, token layer, static-subset fidelity)
- **Browser phase (Phase 2) now runs**: served freshly built playground via `astro preview`, captured determinism proof twice with `agent-browser`
  - Capture 1: direct-URL navigation to `http://localhost:5173/website/placeholder-page/placeholder-variant.html` rendered successfully, button's computed background resolved to `#486455` (`--sek-color-primary`)
  - Capture 2: same page re-captured, md5 hash `19daed96b31056bf1a933463ea338439` byte-identical to capture 1
  - Cross-iteration reproducibility: iter-1 independent capture matched the same md5, proving freshness and determinism

### Deviations from Plan

**Expected approach:**
The plan pictured "Astro 7.x latest" to minimize tech-debt exposure. The exact Astro build-then-serve config was emergent: the plan knew the target shape (`.html` direct-URL addressability, determinism, token-layer preservation) but not the config knobs.

**Reality required:**
- Astro 6.4.8 instead of latest (7.2.2): Latest depends on Vite 8, but the repo pins Vite 7 for its own plugin build (`tsc -b && vite build`). Astro 6.4.8 depends on `vite ^7.3.2`, allowing a single hoisted Vite 7.3.6 without dual-version bloat or nested Vite under `node_modules/astro/`.
- `--legacy-peer-deps` on npm install: Pre-existing peer-dep conflict between `@wordpress/e2e-test-utils-playwright@1.45.0` (requires `@types/node^20.17.10`) and repo's `@types/node@^24.10.1` (resolved 24.19.43). The conflict is orthogonal to Astro; the prescribed fallback applied.
- `tailwindcss({ optimize: false })` + `cssMinify: false`: Required (non-cosmetic) to preserve the determinism rule in `@tailwindcss/vite`'s optimized CSS. Without this, lightningcss downlevels `::before`/`::after` to legacy single-colon form, leaving the rule applying visually but no longer matching the `DETERMINISM_RULE_RE` regex. Discovered empirically by verifying iter-1's device-served determinism rule survived the build.
- Astro-layout emergent shape: Built output paths are `dist/<target>/<page>/<variant>.html` and served URLs are `/<target>/<page>/<variant>.html` (via `build.format: 'file'`); CSS is hashed and emitted to `_astro/<entry>.<hash>.css`. The `<link>` href no longer contains the literal `playground.css` name (Astro's asset pipeline renames it). Token+determinism *content* is identical and first-paint-linked; only the filename/href shape differs — recorded honestly as Deviation 4 in generator-result-1.

**Why the deviation:**
1. **Vite version constraint**: The repo maintains a unified plugin build pipeline; forking Vite versions would require nested Vite under astro and monorepo complexity. The v6 choice is the simpler, more maintainable engineering decision for this codebase.
2. **Lint failure + ESLint glob pattern**: Iteration 1 evaluator correctly identified the root cause (ESLint flat config ignores `.astro/` cache dir); iter-2 generator proposed a bare `.astro` pattern per the evaluator's suggestion, but empirical testing via `ESLint#isPathIgnored` revealed the bare leading-dot form does not match at any depth under flat config (unlike bare `dist`). The generator tested `**/.astro/**` empirically and confirmed it matched; the evaluator re-verified the correctness in iter-2 result.

**Disposition Shifts:**
- **Reinforced patterns**: Build-then-serve is the right model — screenshots are deterministic on the *built* output, not the source. Byte-identical md5 matching across two independent captures (including cross-iteration matching) confirms determinism holds on Astro's built HTML. The `bundle-rebuild-precondition-for-typescript-regressions` lesson was applied systematically: the `.astro/` stubs are a build product (emitted by `astro sync`), so freshness was verified by re-running `npm run design:build` before linting — confirming the ignore fix covered freshly-emitted stubs, not a possibly-stale `.astro/` from iter-1.
- **Challenged patterns**: The plan's "accept any Astro version" assumption was revised; Vite version coupling in the build pipeline is a real constraint. This task did not change the Vite version (stays 7.3.6 per the generator's audit), but the constraint is now explicit: any upstream Astro version bump that requires Vite 8 will require a corresponding decision at the plugin-build level.
- **New patterns emerged**: The determinism envelope (the motion script's `DETERMINISM_RULE_RE` regex) is load-bearing infrastructure: the config knob (`tailwindcss({ optimize: false })`) that preserves it must be audited empirically on every CSS-toolchain change, not just trusted by name.

### Validations

**Phase 1 checks (iteration 2):**
- Lint: **PASS** (was FAIL in iter-1; fixed by `**/.astro/**` ignore glob)
- Build (plugin): **PASS** (no regression from adding Astro)
- Build (astro): **PASS** (generates `dist/website/placeholder-page/placeholder-variant.html`)
- Determinism-rule survival: **PASS** (imported `stripDeterminismRule` and confirmed `animation-duration: 0s !important` rule matched `DETERMINISM_RULE_RE`)
- Token layer: **PASS** (`--sek-color-primary: #486455` present, `@theme` mapping present)
- Static-subset fidelity: **PASS** (zero `<script>` tags in built HTML)

**Phase 2 checks (iteration 2, first run):**
- Browser determinism (capture 1): **PASS** (direct-URL navigation rendered correctly, h1 = "website — placeholder", button computed background = `#486455`)
- Browser determinism (capture 2): **PASS** (byte-identical md5 `19daed96b31056bf1a933463ea338439`)
- Cross-iteration reproducibility: **PASS** (iter-1 independent capture matched same md5)

### Issues Encountered and Fixed

**Issue 1: ESLint lint failure on auto-generated Astro type stubs**

What broke: `npm run lint` exited 1 with 6 errors in `playground/.astro/content.d.ts` and `playground/.astro/types.d.ts` (Astro's `astro sync` emits these with `any`, empty-object `{}`, and triple-slash reference — all violations of the repo's strict `@typescript-eslint` rules).

Why it happened: ESLint flat config (`eslint.config.js`) does NOT read `.gitignore`. The `.gitignore` entry excluding `.astro/` from git had no effect on ESLint's file discovery. The config already ignored `dist/` (via bare `dist` pattern); it had no corresponding entry for `.astro/`.

How fixed (iter-2): Added `**/.astro/**` to `globalIgnores` in `eslint.config.js` line 9. Tested empirically via `ESLint#isPathIgnored` to confirm the pattern matched `playground/.astro/content.d.ts` and `playground/.astro/types.d.ts` (bare `.astro` did NOT match; the fully qualified glob does).

Learning: ESLint flat config glob semantics differ from bare-word directory matching in Prettier or other tools. A bare leading-dot name (`.astro`) is not treated as a directory wildcard. The fully qualified glob (`**/.astro/**`) matches the cache dir at any depth and is the correct pattern for ignore-list consistency.

### Lessons Applied

- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, prescribed)**: The determinism proof was *build-then-serve, never source-served* — the browser screenshotted the compiled `dist/…/placeholder-variant.html`, not the `.astro` source. Freshness on the built artefact was confirmed by checking the served HTTP body md5 against the on-disk built HTML md5 before capturing. The CSS content-hash filename (transitioning from `Oulflnn0` → `t3C198mP` → `xvRh_tq6` → `BK_HAUFq` across config iterations and rebuilds) was the freshness signal. This shaped the entire approach: the motion script's `DETERMINISM_RULE_RE` regex depends on the built CSS shape, so the fix (iter-2's `**/.astro/**` ignore) was validated by re-running `npm run design:build` to emit fresh stubs before linting — confirming the freshly-emitted stubs were ignored, not stale artifacts.

- **`test-failures-never-out-of-scope` (weight 5, universal lesson from CLAUDE.md)**: The lint failure was task-introduced (no Astro → no `playground/.astro/` before this task) and blocking. Per CLAUDE.md policy, test/lint failures are never out-of-scope; the failure was fixed in-task as a blocking issue rather than passed through as "generated code, not mine."

### Coordination Notes

```
COORDINATION-NOTE (open): [ffr-1-1] .frameworks/frontend/routes/init/SKILL.md — The four playground infra files (vite.config.ts, playground.css, determinism.css, generate-playground-nav.mjs) and the placeholder variant carry DRIFT-GUARD comments stating they are mirrored inline in init/SKILL.md (Step 3, Files 1–5) with no automated sync. This task changed the real playground infra (retired plain-Vite dev server, added astro.config.mjs + src/ Astro project + .gitignore, rewrote design:* scripts) but did NOT touch the init/SKILL.md mirrors — that lockstep update is Phase 7 (ffr-7-1), deferred because init-route rework is out of this task's scope. (deferred: init route mirrors are outside this task's edit boundary; Phase 7 owns the drift-guard reconciliation) → RESOLVED: closed by ffr-7-1 (init/SKILL.md reworked to the Astro/altitude substrate; all seven mirrors reconciled) — see progress/session-020.md and session-021.md. [Retroactive traceability back-pointer added by ffr-review-full; a naive `COORDINATION-NOTE (open)` grep must cross-check this closure.]
```

### Next action

- All Phase 1 and Phase 2 validations are green; the task is passed.
- Next task in priority: ffr-1-2 (Rework `scripts/generate-playground-nav.mjs` for the built-output model and altitude nesting).
- The five built-output contract realities for ffr-1-2/1-3/1-4 (table in generator-result-1 lines 81–91) document the concrete path shape these successors depend on.
