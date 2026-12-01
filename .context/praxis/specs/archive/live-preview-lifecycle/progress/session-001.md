## Session 1 — 2026-07-16T10:00:00Z

### Task: lpl-1-1 - Flip live-preview flag in free build profile + manifest assertion + Yoast debounce rider coverage
**Status**: passed
**Complexity**: 30min

### What was done

The free-tier live-preview enablement landed as three surgical edits across two files:

1. **Flag flip**: `build-profiles/free.yaml` line 28 changed `live-preview: false` → `true`. This single change un-tree-shakes the preview panel from `App.tsx` (lines 107, 146) into the free plugin bundle, making live preview available to free-tier users on post types with `preview: true` in their post-type config.

2. **Manifest assertion update**: `vite-plugins/feature-flags.test.ts` line 272 (inside the free-profile manifest-shape test) flipped `expect(manifest.features['live-preview']).toBe(false)` → `.toBe(true)` to reflect the new flag state. The sibling premium assertion (line 213) was left at `.toBe(true)` and required no change.

3. **Debounce rider test**: Added a new describe block to `src/integrations/yoast/index.test.ts` (inserted between the existing `debounce trigger` and `attachDebouncedSubscriber sentinel behavior` blocks) named `'debounce rider — live preview enabled'`. The test case `'fires exactly ONE fetch at the 500ms window (not 1000ms) after 5 rapid mutations when the live-preview flag is on'` validates that `DEBOUNCE_WINDOW_MS` at `src/integrations/yoast/index.ts:77` tightens from 1000ms to 500ms when `__FEATURE_LIVE_PREVIEW__` is `true` — an accepted FR1 behaviour change for the free tier's Yoast integration.

   The test implementation required careful handling of module-level const evaluation. Since `DEBOUNCE_WINDOW_MS` is computed at import time and not exported, it is not observable through static imports (which remain pinned to the false → 1000ms world). The test follows the pattern already established by the file's `bootstrap feature-detect early exit` describe block: stub `__FEATURE_LIVE_PREVIEW__` to `true`, call `vi.resetModules()`, then dynamically `await import('./index')` to force a fresh module instance that evaluates `DEBOUNCE_WINDOW_MS` under the true stub. The test body mirrors the `debounce trigger` block's fake-timer and MutationObserver-attach setup; assertions check fetch call count at 400ms (not-yet-fired) and 900ms (fired-exactly-once), landing in the discriminating 500–1000ms range that proves the 500ms window is active. The `afterEach` restores `__FEATURE_LIVE_PREVIEW__` back to `false` and calls `vi.resetModules()` again, mirroring the feature-detection block's stub lifecycle so sibling tests continue to see the canonical false world.

### Decisions Made

- **Accepted FR1 timing change**: The Yoast debounce tightening from 1000ms to 500ms is an accepted behaviour change for free-tier analysis responsiveness. The generator's choice of timing boundary (900ms vs 1000ms) to validate the 500ms window was justified: staying strictly under 1000ms at the "fired" assertion point ensures the window is genuinely 500ms and not accidentally stale.

- **Validation gate scope**: All eight validation checks ran (type-check, lint, test, build:free, build:premium, php-test, lint-config, browser) rather than the lighter type-check/lint subset. This reflects the flag flip's true blast radius: the flag un-tree-shakes editor-side preview branches into the free bundle, so both builds must succeed, the full Vitest suite guards both the flipped assertion and the new test, the browser smoke confirms the actual UX (free site renders the two-column preview layout), and config lint + PHP tests provide belt-and-suspenders coverage for any hidden gating or side effects.

### Validations

- **Type-check**: PASS (tsc -b --noEmit, no output)
- **Lint**: PASS (eslint ., no output)
- **Tests**: PASS (131 test files, 2054 tests; src/integrations/yoast/index.test.ts now reports 17 tests: 16 pre-existing + 1 new rider test; vite-plugins/feature-flags.test.ts reports 11 tests, all passing with the flipped assertion)
- **Build (free)**: PASS (clean build; A preview-DJRh5ExS.js chunk is now present in the free dist output, confirming the preview code un-tree-shook into the bundle; dist assets regenerated after all three source edits)
- **Build (premium)**: PASS (clean build, no output anomalies)
- **PHP tests**: PASS (make test via Docker; both free and premium containers healthy; 261 PHP tests, 1369 assertions, no failures)
- **Config lint**: PASS (npm run lint:config, no output)
- **Browser smoke**: PASS (free site login and preview panel rendering; two-column layout visible; preview iframe loads real content via POST to `/sek-preview/{id}/full`)

### Issues encountered and fixed

None. All three edits matched the generator brief's inlined shapes exactly on the first attempt. The evaluator's browser checkpoint noted a pre-existing documentation inaccuracy (the brief names `post_type=main` which is not a registered post type; it is the config-registry FALLBACK key; the actual registrable types are WordPress's built-in post, page, etc., which fall back to `main.yaml` config). The evaluator correctly pivoted to `/edit.php?post_type=page` and validated the same preview-config surface the brief intended. This is orthogonal to the flag flip and is not a code-level defect.

### Learnings

- **Config-enablement lesson validated**: The brief's inlined config facts were complete and accurate. The only research needed was reading the named runtime files (`build-profiles/free.yaml`, feature-flags test, Yoast integration, App.tsx, `free-tier-surface.md` research artefact) — all confirmed the brief verbatim. The `site/web/app/themes/sage/config/post-types/main.yaml` already carries `preview: true` and needed no touch, and the runtime `feature-flags.json` manifest is inert (no consumers) so it is not a second gate. This pattern (exact config coords + preconditions in the brief) should continue to work for well-scoped enablement tasks.

- **Tree-shaking visibility**: The preview-DJRh5ExS.js chunk appearing in the free dist output is the tangible proof the flag flip worked. Tree-shaking is invisible in source code; the bundle diff is the reality test. Phase 1's acceptance criterion (free site renders the preview panel for a post type with `preview: true`) confirms the editor surface reached the user, but the chunk is the link between the YAML flag and the shipped JavaScript.

- **Debounce-rider test pattern established**: Combining `vi.stubGlobal()` + `vi.resetModules()` + dynamic `await import()` with fake-timer integration works seamlessly. The test file's existing feature-detection block provided the precedent; mirroring it for a new use case (validating a different dynamic constant under a different stub value) cost minimal friction. This pattern is stable for any future module-level const validation.

### Lessons Applied

`config-enablement` — The generator brief inlined every config fact this task depended on, eliminating discovery cycles. The `main.yaml` citation and confirmation that preview already is `true` there, plus the explicit statement that the runtime feature-flags.json manifest is inert, meant the only work was reading named runtime files (not searching) and confirming they matched the brief. This discipline prevented config rediscovery loops and kept the task surgical.

### Next action

The free-tier preview enablement is complete. The flag is flipped, the manifest assertion is updated, and the Yoast debounce rider is covered by test. Phase 1 review (`lpl-1-review`) is the next task; it depends only on this task and is now unblocked.

---
