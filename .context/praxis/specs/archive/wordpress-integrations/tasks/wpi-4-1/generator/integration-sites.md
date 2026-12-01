# Integration Sites — wpi-4-1 (Yoast integration scaffold)

Four touchpoints, each at a specific file. Read each file before editing. Line numbers below were accurate at task-creation time; predecessors may have shifted them. Use the structural markers (function names, hook names, constant declarations) to relocate.

## 1. Vite entry registration (TypeScript / Vite config)

**File**: `/data/projects/wp-component-editor/vite.config.ts`

**Location**: `rollupOptions.input` block around lines 83–109 (the `main` / `preview` / conditional-premium entries).

**What to add**:

```ts
yoastIntegration: 'src/integrations/yoast/index.ts',
```

**Where**: place alongside `main` and `preview` — UNCONDITIONALLY, not inside the `!isFreeBuild() && {...}` spread blocks. Yoast integration is a free-build feature (the spec's Phase 4 requirements section: "JS module enqueued only on post-edit screens" — both free and premium consumers of Yoast use the same module; premium's AssetLoader can dequeue and re-enqueue as it already does for the main editor).

**Failure mode if wrong**: gating the entry on `!isFreeBuild()` would tree-shake it out of the free dist, breaking the spec's free-build requirement to integrate with Yoast.

## 2. New TypeScript module (skeleton)

**File**: `/data/projects/wp-component-editor/src/integrations/yoast/index.ts` (NEW; directory does not exist yet)

**Shape**: a no-op skeleton with three behaviours, no JSX, no React imports.

```ts
// Feature-detect Yoast at module load. If absent, silently exit.
declare global {
  interface Window {
    YoastSEO?: {
      app?: {
        registerPlugin?: (...args: unknown[]) => unknown
      }
    }
  }
}

(function bootstrapYoastIntegration(): void {
  try {
    // (1) Feature-detect: bail silently if Yoast surface is not present.
    if (typeof window === 'undefined') return
    if (!window.YoastSEO?.app?.registerPlugin) return

    // (2) Listen for YoastSEO:ready jQuery event with a no-op handler.
    //     Full plugin registration + content modification lives in wpi-4-2.
    //     Use type-cast to access jQuery from the window without importing types
    //     (WordPress provides jQuery globally on admin screens).
    const jq = (window as unknown as { jQuery?: (doc: unknown) => { on: (event: string, fn: () => void) => void } }).jQuery
    if (typeof jq !== 'function') return
    jq(document).on('YoastSEO:ready', () => {
      // wpi-4-2 will implement registerPlugin + registerModification here.
    })
  } catch {
    // Defensive: never throw into the editor host.
  }
})()

export {}
```

**Failure mode if wrong**: a module that registers a Yoast plugin handle now (rather than deferring to wpi-4-2) would conflict with wpi-4-2's expanded bridge. Keep it strictly to feature-detect + no-op ready listener.

**Notes**:
- Adjust the exact shape per your reading of nearby TypeScript modules in `src/preview/` (they show the project's TS style).
- The `export {}` keeps the file a module (TypeScript). The IIFE is the entire runtime payload.
- Do NOT add any console.log calls in production paths. The skeleton is silent.

## 3. AssetLoader enqueue method (PHP)

**File**: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`

**Existing method**: `enqueue()` at line 18 enqueues the main editor handle.
**Existing method**: `getPreviewScriptUrl()` at line 62 exposes the preview entry URL.

**What to add**: a new method `enqueueYoastIntegration()` (or similarly named) that:

1. Reads the Vite manifest entry for `src/integrations/yoast/index.ts`.
2. Bails (returns) when the entry is missing (early-build / dev state).
3. Bails when Yoast SEO is not active: check `defined('WPSEO_VERSION')`.
4. When Yoast IS active AND `version_compare(WPSEO_VERSION, '24.6', '<')`, register an `admin_notices` callback emitting a user-friendly upgrade prompt; still enqueue (the integration may still partially work on older versions; the notice prompts the user to upgrade).
5. Enqueue the script with handle `wce-yoast-integration` (or similar `wce-`-prefixed handle), pass `null` for the version (ESM module identity per the existing main handle), depend on `['wp-api-fetch']` (Yoast plugin already provides `jquery`; `wp-api-fetch` is needed by wpi-4-2's later fetch usage but adding it now is safer than retrofitting).

**Shape reference**: model the enqueue body on the existing `enqueue()` method at AssetLoader.php:18-60. The version-null + ESM-handle discipline is identical.

**Failure mode if wrong**:
- Enqueuing without the Yoast-active gate would load the bundle on every post-edit screen even when Yoast is uninstalled, wasting bandwidth (it would no-op at runtime, but the network cost is real).
- Forgetting the version-gate admin notice means users on Yoast <24.6 get silently-broken integration with no signal to upgrade.
- Skipping the manifest lookup means the enqueue tries to read a non-existent file when wpi-4-2 has not yet built the bundle on a fresh dev environment.

## 4. wp-component-editor.php wiring (PHP)

**File**: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php`

**Existing wiring**: the main editor enqueue is added inside the `admin_enqueue_scripts` callback at line 115. The `script_loader_tag` ESM filter is registered at line 149.

**What to add**:

(a) Inside the existing `admin_enqueue_scripts` callback (lines 115–142), add the Yoast enqueue call. It must run independently of the main-editor enqueue's `hasConfig($postType)` gate — Yoast integration applies on post-edit screens regardless of whether the post type has a wce config (Yoast analyses any post-edit screen). Concretely: after the existing main-editor enqueue path completes, call `$assetLoader->enqueueYoastIntegration()` (or the method's actual name) but ONLY when `$screen->base === 'post'`. Do NOT call it on config-editor screens (`str_contains($screen->id, 'wce-config-edit')`); Yoast is not active on those screens.

(b) Update the `script_loader_tag` filter (lines 149–162) to ALSO match the new `wce-yoast-integration` handle. Either extend the existing closure with an OR condition, or register a sibling filter call. Prefer extending the closure so the ESM-tag injection is centralised.

**Failure mode if wrong**:
- Skipping the post-edit-screen gate would attempt to enqueue on screens where the script's intended consumer (Yoast) is not present.
- Skipping the ESM filter update means the new bundle loads as a classic script; its `import` statements fail to parse; the browser silently ignores the script and Yoast integration does not work — with no clear signal at runtime.

## Cross-cutting failure modes

**The bundle does NOT load** — typically one of: (a) Vite entry not added, (b) AssetLoader manifest lookup misses (run `npm run build:free` to populate `dist/.vite/manifest.json` after vite.config.ts is edited; the test harness build also produces a manifest), (c) script_loader_tag filter does not match the new handle, (d) wp-component-editor.php does not call the enqueue method.

**The bundle loads but Yoast doesn't see it** — wpi-4-2 territory; out of scope here.

**The bundle loads on a screen with no Yoast** — the AssetLoader gate is incorrectly permissive. Check that `defined('WPSEO_VERSION')` is present in the gate.

**Build fails with module-not-found** — `src/integrations/yoast/index.ts` is missing or the path in vite.config.ts is mistyped.

## Touchpoint summary table

| # | File | Type | Change |
|---|------|------|--------|
| 1 | `vite.config.ts` | TS config | Add `yoastIntegration` to `rollupOptions.input`, UNCONDITIONAL |
| 2 | `src/integrations/yoast/index.ts` | NEW TS module | Skeleton: feature-detect + no-op `YoastSEO:ready` listener |
| 3 | `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | PHP | New method enqueueYoastIntegration(); manifest lookup; Yoast-active gate; version-gate admin notice |
| 4 | `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | PHP | Call enqueue method from admin_enqueue_scripts hook; extend script_loader_tag filter |

All four must change in one commit. Missing any one breaks the chain silently.
