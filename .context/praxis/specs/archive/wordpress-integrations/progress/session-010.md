# Session 010 — wpi-4-1: Scaffold Yoast Integration

**Date**: 2026-05-22  
**Phase**: 4  
**Status**: passed  
**Iteration**: 1

## Task Summary

**ID**: wpi-4-1  
**Title**: Scaffold Yoast integration — new Vite entry, conditional AssetLoader enqueue, version check  
**Verdict**: PASS

A complete four-touchpoint scaffold for Yoast SEO integration was implemented and validated:

1. Vite entry registration (`yoastIntegration: 'src/integrations/yoast/index.ts'`) unconditionally in `rollupOptions.input`
2. TypeScript skeleton module with feature-detection and no-op `YoastSEO:ready` listener
3. `AssetLoader::enqueueYoastIntegration()` method with Yoast-active gate, version-≥24.6 check, and ESM-discipline enqueue
4. `wp-component-editor.php` wiring: `admin_enqueue_scripts` hook (post-screen gate only) and `script_loader_tag` filter extension for handle `wce-yoast-integration`

This scaffold establishes the plumbing for the full Yoast integration (wpi-4-2), which will implement plugin registration, content modification, and debounced fetch.

## Implementation Overview

### Files Changed

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/vite.config.ts` | Added `yoastIntegration: 'src/integrations/yoast/index.ts'` unconditionally to `rollupOptions.input` |
| `/data/projects/wp-component-editor/src/integrations/yoast/index.ts` | NEW — skeleton: feature-detect + no-op `YoastSEO:ready` listener in try/catch IIFE |
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | Added `enqueueYoastIntegration()` method with manifest lookup, Yoast-active gate, version-gate admin notice, and ESM-discipline enqueue |
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` | Called `enqueueYoastIntegration()` from `admin_enqueue_scripts` hook (post-screen gate only); widened `script_loader_tag` filter handle check to OR with `wce-yoast-integration` |

### Touchpoint Verification

1. **Vite entry**: ✓ `yoastIntegration` entry is present in `rollupOptions.input` (unconditional, not gated by `!isFreeBuild()`)
2. **Skeleton module**: ✓ `src/integrations/yoast/index.ts` feature-detects `window.YoastSEO?.app?.registerPlugin`, registers no-op `YoastSEO:ready` listener, wrapped in try/catch IIFE, no console.log calls
3. **AssetLoader method**: ✓ `enqueueYoastIntegration()` present with manifest lookup, Yoast-active gate (`!defined('WPSEO_VERSION')` bails), version gate (< 24.6 shows upgrade notice), `wp_enqueue_script` with handle `wce-yoast-integration`, dependency `['wp-api-fetch']`, version `null`, footer `true`
4. **wp-component-editor.php wiring**: ✓ `enqueueYoastIntegration()` called from `admin_enqueue_scripts` hook inside `if ($screen->base === 'post')` gate (skips config-editor screens); `script_loader_tag` filter extended with OR condition for `wce-yoast-integration` handle

### Handle Name

The script handle used across all four touchpoints is: **`wce-yoast-integration`**

This exact handle must be referenced in wpi-4-2 when implementing plugin registration and content modification logic, and in any cross-build handling (free vs. premium emit).

### Build Verification

Free build output after `npm run build:free`:

```json
{
  "file": "assets/yoastIntegration-BdG9yptu.js",
  "name": "yoastIntegration",
  "src": "src/integrations/yoast/index.ts",
  "isEntry": true
}
```

Bundle emitted at 0.35 kB (gzip 0.24 kB). No `css` field (as expected — skeleton has no styles).

## Validation Results

All mechanical checks passed (Phase 1):
- **Type-check**: PASS (zero errors)
- **Lint**: PASS (zero errors)
- **PHP test**: PASS (free suite 440 tests / 1401 assertions; premium suite 239 tests / 1294 assertions)
- **Free build**: PASS (`yoastIntegration-BdG9yptu.js` manifest entry confirmed)
- **Peer dependencies**: No issues detected

All browser validations passed (Phase 2):

**Path A — Yoast active** (version 27.6):
- Navigated to post-new page; Yoast SEO metabox visible in sidebar (feature-detect working)
- cURL evidence shows `<script type="module" src="...yoastIntegration-BdG9yptu.js" id="wce-yoast-integration-js"></script>`
- `type="module"` injected by `script_loader_tag` filter ✓
- `?ver=` NOT appended (version-null discipline) ✓
- **Verdict: PASS** — Bundle IS loaded when Yoast is active

**Path B — Yoast deactivated**:
- Deactivated `wordpress-seo` via admin Plugins UI
- Reloaded post-new page; Yoast SEO metabox absent from sidebar
- cURL evidence shows no `yoastIntegration` script tag on page
- **Verdict: PASS** — Bundle NOT loaded when Yoast is deactivated

**State restoration**: Yoast SEO re-activated; plugin now shows active in admin. State fully restored.

All qualitative checks passed (Phase 3):
- Vite entry unconditionality (lines 83–114 of vite.config.ts): ✓ No `!isFreeBuild()` guard
- AssetLoader screen-and-Yoast gate (lines 62–129 of AssetLoader.php): ✓ Manifest lookup, `!defined('WPSEO_VERSION')` bail, version-compare guard, proper enqueue
- wp-component-editor.php wiring (lines 115–169): ✓ Enqueue call inside `if ($screen->base === 'post')` guard; `script_loader_tag` filter extended in-place
- Skeleton module discipline (src/integrations/yoast/index.ts): ✓ Vanilla TypeScript, feature-detection, no-op listener, try/catch IIFE, no console.log
- Predecessor reality (REST route verification): ✓ `render-content/(?P<postId>` route confirmed present (unchanged)
- Lessons enumeration: ✓ Task's `lessons` array is empty; phrasing is correct form

## Deviations

**None recorded**. The task's `deviations` array remains empty. All four touchpoints landed as specified; no scope shifts, technical constraints, or requirement changes were encountered during implementation.

## Lessons Applied

The task's `lessons` array is empty; no prescribed lessons applied.

Project-wide hygiene disciplines applied:
- `test-failures-never-out-of-scope`: Ran `make test` before declaring done; both free and premium suites pass
- `handoff-runtime-read`: Read all four target files live before drafting edits
- `premium-suite-default-test`: `make test` unconditionally runs both suites

## Phase 4 Progress Signal

**wpi-4-1 is complete and PASSED.**

This is the first of two implementation tasks in Phase 4 (Yoast SEO content-analysis integration). After this session, the next pending task is **wpi-4-2** (Implement Yoast plugin registration + content modification + debounced fetch; dual-path browser test).

## Coordination Notes

**wpi-4-2 generator must**:
- Reference handle `wce-yoast-integration` when implementing full Yoast bridge (registerPlugin + registerModification + debounced content fetch)
- Note that the premium plugin's AssetLoader does NOT currently handle `wce-yoast-integration` — cross-build handling (free vs. premium emit) is a wpi-4-2 concern if it surfaces
- Use the REST route `POST /wce/v1/render-content/{postId}` (confirmed present at runtime, unchanged by this task)

**Diagram impact**: See below.

## Diagram Assessment

**File**: `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/overall-architecture.md`

**Decision**: NOT UPDATED; deferred to wpi-4-2.

**Rationale**: The diagram's current abstraction level focuses on top-level subsystems (WordPress mount paths, context providers, React islands for admin pages). The Yoast scaffold is plumbing-level (a Vite entry + enqueue method + gate logic) and does not yet represent a visible runtime interaction at the diagram's scale. 

The diagram does not currently show per-integration entries or ESM filters, so adding a node for `yoastIntegration` and an edge from `AssetLoader` to it would create visual imbalance without equivalent nodes for the existing `main` and `preview` entries.

When wpi-4-2 lands, the visible runtime path will be expanded (plugin registration, content modification, debounced fetch from POST /render-content/{postId}), at which point the diagram will be a natural place to record the Yoast-specific flow. At that time, if the abstraction level permits, adding a "Yoast Integration" node (similar in style to the existing `wcepro-editor-script` island node) and edges from `AssetLoader` to the bundle and from the bundle to the REST route will provide audit-trail value.

**Deferred to**: wpi-4-2 generator or wpi-4-review phase reviewer.
