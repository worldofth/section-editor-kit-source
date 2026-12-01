# Generator Result — wpi-4-1: Scaffold Yoast Integration

## What was implemented

Four touchpoints were implemented to scaffold the Yoast SEO integration bridge for the WP Component Editor:

1. **Vite entry registration** — `yoastIntegration: 'src/integrations/yoast/index.ts'` was added unconditionally to `rollupOptions.input` in `vite.config.ts`, alongside `main` and `preview`. It is NOT gated by `!isFreeBuild()` — Yoast integration is a free-build feature, and tree-shaking it from the free dist would violate the spec's Phase 4 requirements.

2. **TypeScript skeleton module** — `src/integrations/yoast/index.ts` was created as a no-op skeleton. It feature-detects `window.YoastSEO?.app?.registerPlugin` at module load (silently exits if absent), then listens for the `YoastSEO:ready` jQuery event with an empty handler. A `declare global` block extends the `Window` interface minimally. Everything is wrapped in a try/catch IIFE so no failure can propagate into the editor host. No `console.log` calls; the module is silent in production. The `export {}` makes it a TypeScript module.

3. **AssetLoader enqueue method** — `enqueueYoastIntegration()` was added to `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`. The method: (a) bails if the manifest is null or if the `src/integrations/yoast/index.ts` manifest entry is absent; (b) bails when `WPSEO_VERSION` is not defined (Yoast not installed/active); (c) when Yoast IS active but `version_compare(WPSEO_VERSION, '24.6', '<')` is true, registers an `admin_notices` callback emitting a user-friendly upgrade prompt (still proceeds to enqueue); (d) enqueues with handle `wce-yoast-integration`, dependency `['wp-api-fetch']`, version `null` (ESM module identity discipline), `$in_footer = true`; (e) includes a CSS-enqueue branch mirroring `enqueue()` for parity (will no-op since the skeleton has no styles).

4. **wp-component-editor.php wiring** — Two changes were made: (a) inside the existing `admin_enqueue_scripts` callback, after `$assetLoader->enqueue()`, a new block calls `$assetLoader->enqueueYoastIntegration()` guarded by `$screen->base === 'post'` — this runs independently of the `hasConfig($postType)` gate so Yoast integration applies to all post types; (b) the `script_loader_tag` filter's handle check was widened to `$handle !== 'wce-editor-script' && $handle !== 'wce-yoast-integration'`, ensuring the ESM `type="module"` injection and `?ver=` stripping applies to the new handle.

**REST route verification**: confirmed at runtime via Grep that `render-content/(?P<postId>` exists in `RestController::register()` at lines 107 and 248. The route is present and unchanged.

## Files changed

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/vite.config.ts` | Added `yoastIntegration: 'src/integrations/yoast/index.ts'` unconditionally to `rollupOptions.input` |
| `/data/projects/wp-component-editor/src/integrations/yoast/index.ts` | NEW — skeleton: feature-detect + no-op `YoastSEO:ready` listener in try/catch IIFE |
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | Added `enqueueYoastIntegration()` method with manifest lookup, Yoast-active gate, version-gate admin notice, and ESM-discipline enqueue |
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` | Called `enqueueYoastIntegration()` from `admin_enqueue_scripts` hook (post-screen gate only); widened `script_loader_tag` filter handle check to OR with `wce-yoast-integration` |

## Deviations

None. The task's `deviations` array is empty; no deviations were made.

## Lessons applied

The lessons array is empty; no prescribed lessons applied.

(Cross-cutting project hygiene notes: `test-failures-never-out-of-scope` (weight 5) was applied by running `make test` before declaring done and verifying both free (440 tests) and premium (239 tests) suites pass. `handoff-runtime-read` was applied by reading all four target files live before drafting edits. `premium-suite-default-test` (weight 2) was applied by running `make test` which unconditionally runs both suites. These are project-wide hygiene disciplines, not prescribed lessons for this task.)

## Handle choice

The handle name used for the new script is: **`wce-yoast-integration`**

The wpi-4-2 generator must reference this exact handle when implementing `registerPlugin` + `registerModification` logic, and when the premium plugin's AssetLoader needs to dequeue/re-enqueue it.

## Build verification

Output of `cat dist/.vite/manifest.json | python3 -c "..." ` for the `src/integrations/yoast/index.ts` entry after `npm run build:free`:

```json
{
  "file": "assets/yoastIntegration-BdG9yptu.js",
  "name": "yoastIntegration",
  "src": "src/integrations/yoast/index.ts",
  "isEntry": true
}
```

The `css` field is absent (as expected — the skeleton module has no styles).

## Validation summary

- `npm run type-check` — PASS (zero errors)
- `npm run lint` — PASS (zero errors)
- `make test` — PASS: free suite 440 tests / 1401 assertions; premium suite 239 tests / 1294 assertions
- `npm run build:free` — PASS: `yoastIntegration-BdG9yptu.js` emitted at 0.35 kB; manifest entry present at `src/integrations/yoast/index.ts`
- Peer-dependency preflight: `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` — no output (no issues)

## Notes

**Peer-dependency preflight result**: no peer-dep issues detected (`npm ls --depth=0 | rg -i 'peer dep|missing|UNMET'` returned no output).

**Enqueue call placement**: The `$assetLoader->enqueueYoastIntegration()` call is placed after `$assetLoader->enqueue()` inside the existing `admin_enqueue_scripts` callback. Because the existing callback already returns early for non-post / non-config-editor screens, the Yoast enqueue call is only reached when `$screen->base === 'post'` or `$isConfigEditorScreen === true`. The inner `if ($screen->base === 'post')` guard ensures it does NOT fire on config-editor screens, satisfying the requirement from the prompt and `integration-sites.md` section 4.

**ESM filter extension**: extended in-place (OR condition in the existing closure) rather than registering a sibling filter — this keeps the ESM-tag injection logic centralised in one place, consistent with the registration comment ("Registering at bootstrap … prevents closure stacking").

## Coordination notes

The `wce-yoast-integration` handle name is the cross-task interface for wpi-4-2. The wpi-4-2 generator should:
- Reference `wce-yoast-integration` when implementing the full Yoast bridge (registerPlugin + registerModification)
- Note that the premium plugin's AssetLoader does NOT currently handle `wce-yoast-integration` — cross-build handling (free vs premium emit of the new entry) is a wpi-4-2 concern if it surfaces

The REST route `POST /wce/v1/render-content/{postId}` was confirmed present at runtime (lines 107 and 248 of `RestController.php`). It is unchanged by this task and ready for wpi-4-2 consumption.
