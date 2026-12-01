---
title: "WordPress Integration Bridge: Plugin → Bundle → REST"
type: flowchart
status: outdated
created: 2026-05-22
updated: 2026-11-26
spec: wordpress-integrations
changelog:
  - date: 2026-05-22
    reason: "Initial creation from wpi-4-review F-4 remediation: the wpi-4-1 tasks/index.yaml entry declared `architecture/overall-architecture.md` in its `diagrams:` field but the documentation step deferred the update with the rationale that the overall-architecture diagram models internal React data-flow, not external WordPress plugin integrations. This new sub-diagram captures the bridge surface — AssetLoader gate → bundle enqueue → REST consumption — with the Yoast SEO content-analysis bridge as the first inhabitant. The diagram is coarse-grained enough to admit future WordPress-plugin integrations (e.g., Phase 6's premium shortcode field bridge) without restructure."
  - date: 2026-11-25
    reason: "Names pre-brand wce identifiers; current names after Phase 2: sekeditor/v1 and sekeditorp/v1 REST, sekeditor-* and sekeditorp-* handles, window.sekeditorCurrentValues (psl-2-5). Marked outdated, not rewritten, in this phase (maker decision at task creation, 2026-11-25). Render not run."
  - date: 2026-11-26
    reason: "Status stays outdated. Names pre-brand wce identifiers; current names after Phase 2: sekeditor/v1 and sekeditorp/v1 REST, sekeditor-* and sekeditorp-* handles, window.sekeditorCurrentValues (psl-2-5); bootstrap now registers when YoastSEO.app is ready (psl-3-4a): the BOOTSTRAP_IIFE and YOAST_READY nodes and the bridge's feature-detect notes (and extension step 7) still draw a bail-if-absent early exit and a document-bound jQuery listener, while the code registers at once if the app is present, otherwise on YoastSEO:ready bound on window or a 250 ms poll (bounded at 30 s), exactly once. Fence not edited, so no render is owed."
---

# WordPress Integration Bridge: Plugin → Bundle → REST

This diagram captures the surface where WordPress Component Editor integrates with **external WordPress plugins** — the bridge that sits between a third-party plugin's editor surface (Yoast SEO's content-analysis panel, in the first instance) and the WCE editor's data layer. The Yoast SEO bridge implemented in Phase 4 is the canonical inhabitant; subsequent integrations (e.g., Phase 6's premium shortcode field) plug into the same shape.

The internal React-tree data flow lives in `overall-architecture.md`. This diagram is the **boundary** between that internal tree and the external plugins WordPress hosts alongside it.

## Architecture Overview

```mermaid
flowchart TD
    %% ── Detection gates (PHP) ──
    WP_BOOT["WordPress admin boot<br/>admin_enqueue_scripts"]
    SCREEN_GATE{"Screen is post-edit?"}
    PLUGIN_GATE{"Target plugin<br/>active + version OK?"}
    MANIFEST_GATE{"Vite manifest<br/>has entry?"}

    WP_BOOT --> SCREEN_GATE
    SCREEN_GATE -->|Yes| ASSET_LOADER["AssetLoader::enqueueYoastIntegration()<br/><em>or future bridge equivalent</em>"]
    SCREEN_GATE -->|No| SKIP_NO_SCREEN["No bundle enqueue<br/>(silent skip)"]
    ASSET_LOADER --> MANIFEST_GATE
    MANIFEST_GATE -->|No| SKIP_NO_MANIFEST["Silent return<br/>(pre-build environment)"]
    MANIFEST_GATE -->|Yes| PLUGIN_GATE
    PLUGIN_GATE -->|"Constant absent<br/>(plugin inactive)"| SKIP_INACTIVE["Silent return<br/>(no bundle enqueued)"]
    PLUGIN_GATE -->|"Version below minimum"| ADMIN_NOTICE["add_action('admin_notices')<br/><em>user-visible warning<br/>(but still enqueue)</em>"]
    PLUGIN_GATE -->|"Version current"| ENQUEUE_PASS["Pass to enqueue"]
    ADMIN_NOTICE --> ENQUEUE_PASS

    %% ── Bundle enqueue (PHP → browser) ──
    ENQUEUE_PASS --> WP_ENQUEUE["wp_enqueue_script<br/>handle: wce-yoast-integration<br/>deps: ['wp-api-fetch']<br/>version: null (ESM URL identity)"]
    WP_ENQUEUE --> ESM_FILTER["script_loader_tag filter<br/><em>injects type=&quot;module&quot;<br/>strips ?ver= cache-buster<br/>gates on handle name</em>"]
    ESM_FILTER --> BROWSER_LOAD["Browser parses ES module<br/>src/integrations/yoast/index.ts"]

    %% ── In-browser bridge module ──
    subgraph bridge_module ["Bridge module (src/integrations/yoast/index.ts)"]
        direction TB
        BOOTSTRAP_IIFE["Bootstrap IIFE<br/><em>feature-detect window.YoastSEO?.app?.registerPlugin<br/>bail silently if absent (defense-in-depth)</em>"]
        YOAST_READY["Listen for YoastSEO:ready<br/>(jQuery event)"]
        REGISTER_PLUGIN["registerPlugin('WPComponentEditor')<br/>+ registerModification('content', cb, ...)"]
        SYNC_CB["Synchronous content callback<br/><em>returns data + cachedHtml</em><br/><em>NO await — Yoast consumes sync</em>"]
        SENTINEL_MO["Body-level sentinel MutationObserver<br/><em>waits for .cf-section-editor mount<br/>YoastSEO:ready may fire before React hydration</em>"]
        EDITOR_MO["Editor-root MutationObserver<br/><em>debounced — 500ms when<br/>__FEATURE_LIVE_PREVIEW__,<br/>1000ms otherwise</em>"]
        ASYNC_FETCH["Async triggerFetch()<br/><em>wp.apiFetch POST<br/>(parse: true)<br/>catch swallows WP_Error</em>"]
        CACHE["Module-level cachedHtml: string<br/><em>last write wins<br/>read by sync callback,<br/>written by async fetch</em>"]

        BOOTSTRAP_IIFE --> YOAST_READY
        YOAST_READY --> REGISTER_PLUGIN
        REGISTER_PLUGIN --> SENTINEL_MO
        SENTINEL_MO -->|".cf-section-editor mounted"| EDITOR_MO
        EDITOR_MO -->|"mutation → debounce timer fires"| ASYNC_FETCH
        ASYNC_FETCH -->|"on success: update"| CACHE
        ASYNC_FETCH -->|"on success: trigger"| YOAST_REFRESH["YoastSEO.app.refresh()"]
        YOAST_REFRESH -->|"analysis cycle invokes"| SYNC_CB
        SYNC_CB -->|"reads"| CACHE
    end

    BROWSER_LOAD --> BOOTSTRAP_IIFE

    %% ── Values reader (cross-tree boundary) ──
    APP_TSX["App.tsx useEffect<br/><em>writes window.wceCurrentValues<br/>on every values change</em>"]
    WCE_VALUES["window.wceCurrentValues<br/><em>module-level global</em>"]
    APP_TSX -->|"writes"| WCE_VALUES
    WCE_VALUES -->|"read by"| ASYNC_FETCH

    %% ── REST consumption ──
    REST_ROUTE["POST /wce/v1/render-content/{postId}<br/><em>(RestController.php<br/>→ SectionRenderService)</em>"]
    SECTIONS_RENDER["SectionRenderService<br/><em>renders post sections to HTML<br/>(server-side Blade render)</em>"]
    ASYNC_FETCH -.->|"apiFetch path<br/>{ values }"| REST_ROUTE
    REST_ROUTE --> SECTIONS_RENDER
    SECTIONS_RENDER -.->|"{ html }"| ASYNC_FETCH

    %% ── External plugin surfaces ──
    YOAST_SIDEBAR["Yoast SEO sidebar<br/><em>content-analysis traffic-light<br/>(third-party UI)</em>"]
    YOAST_REFRESH -.->|"Yoast re-analyses<br/>with cb's content"| YOAST_SIDEBAR

    %% ── Styling ──
    classDef php fill:#f0f4ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a5f
    classDef gate fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef skip fill:#f1f5f9,stroke:#94a3b8,stroke-width:1px,color:#475569,stroke-dasharray: 5 5
    classDef js fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b
    classDef rest fill:#fdf2f8,stroke:#db2777,stroke-width:2px,color:#831843
    classDef external fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef state fill:#fef9c3,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class WP_BOOT,ASSET_LOADER,WP_ENQUEUE,ESM_FILTER,ADMIN_NOTICE php
    class SCREEN_GATE,PLUGIN_GATE,MANIFEST_GATE gate
    class SKIP_NO_SCREEN,SKIP_NO_MANIFEST,SKIP_INACTIVE skip
    class BROWSER_LOAD,BOOTSTRAP_IIFE,YOAST_READY,REGISTER_PLUGIN,SYNC_CB,SENTINEL_MO,EDITOR_MO,ASYNC_FETCH,APP_TSX js
    class REST_ROUTE,SECTIONS_RENDER rest
    class YOAST_SIDEBAR,YOAST_REFRESH external
    class CACHE,WCE_VALUES state
```

### Key Points

- **Three-gate detection before any bundle parse cost** — The PHP side enforces three gates in order: (1) screen-is-post-edit (set by `wp-component-editor.php`'s `admin_enqueue_scripts` callback at `wp-component-editor.php:146`), (2) manifest entry present (the Vite build emitted the `src/integrations/yoast/index.ts` entry), (3) target plugin active + version current (e.g., `defined('WPSEO_VERSION')` + `version_compare(WPSEO_VERSION, '24.6', '<')`). Each gate fails silently with no error or warning; the version-below-minimum branch still enqueues but additionally registers an `admin_notices` callback prompting the user to upgrade. The defensive posture is non-negotiable per the spec's acceptance criterion: "With the target plugin deactivated, the editor loads without JS errors and behaves identically to before this spec landed."

- **ESM filter is load-bearing for plugin handles** — WordPress's enqueue pipeline emits `<script src=...>` without `type="module"`, which causes Vite ESM bundles to fail silently as classic scripts. The free plugin's `script_loader_tag` filter (registered once at `wp-component-editor.php:156-169`) gates on the handle name (`wce-editor-script`, `wce-yoast-integration`) and injects `type="module"`. It also strips the `?ver=` cache-buster query because ESM module identity is URL-based — a query string causes the browser to treat the main bundle as a different module than the one lazy chunks import via relative paths, creating duplicate React instances ("Invalid hook call" #321). The same filter pattern serves any future bridge handles; just append the new handle to the gate condition.

- **Two-layer defense (PHP gate + JS feature-detect)** — Even when the PHP gate succeeds, the JavaScript bootstrap IIFE feature-detects `window.YoastSEO?.app?.registerPlugin` and bails silently if absent. This is defense-in-depth: the PHP gate prevents the bundle from being enqueued when the plugin is inactive, and the JS gate covers the edge case where the bundle loads but the global is somehow not present (e.g., script ordering anomalies, partial plugin activation). The acceptance criterion's "zero JS errors with target plugin deactivated" requires both layers; either one alone closes the path.

- **Sentinel MutationObserver handles YoastSEO:ready timing race** — `YoastSEO:ready` fires on jQuery body-listener resolution and can fire BEFORE the React tree mounts `.cf-section-editor` on the post-edit screen. The bridge handles this with a body-level sentinel MutationObserver that watches for `.cf-section-editor` to appear, disconnects itself once it does, and then attaches the real editor-root debounced subscriber. The pattern is canonical for any future bridge whose host plugin emits a `:ready` event before React hydration completes.

- **Module-level `cachedHtml` is the only shared state** — Three independent components (sync callback, async subscriber, bootstrap IIFE) share only one piece of module-level state: `let cachedHtml: string = ''`. The sync callback reads it; the async subscriber writes it; the bootstrap wires the registrations. This separation is the architectural axis that lets the bridge run in Yoast's synchronous analysis cycle without blocking on the REST round-trip. Yoast sees empty supplemental content until the first fetch resolves; thereafter, every analysis tick reads the latest cached HTML.

- **The synchronous content modification callback MUST stay synchronous** — Yoast's `YoastSEO.app.registerModification('content', cb)` consumes `cb`'s return value in-line as a string. If `cb` is `async` or contains `await`, the function returns a Promise that Yoast stringifies as `[object Promise]` (or treats as falsy and falls back to `post_content`). The wpi-4-2 architectural-decision-context (`tasks/wpi-4-2/generator/yoast-bridge-architecture.md`) describes this in depth; the discipline is also locked in by `src/integrations/yoast/index.test.ts`'s sync-callback assertions and by the Phase 4 review's Appendix B audit.

- **`wp.apiFetch` rejection-shape contract** — The bridge uses `wp.apiFetch` with the default `parse: true` mode, which resolves with the parsed body on 2xx and rejects with a WP_Error-shaped object `{ code, message, data }` on non-2xx. The catch branch at `src/integrations/yoast/index.ts:133-137` is a bare `catch {}` that swallows the rejection — `cachedHtml` is NOT updated (keep prior state) and `YoastSEO.app.refresh()` is NOT called. This is the conservative posture: a failed render keeps Yoast at its prior analysis rather than re-analysing against stale or partial content. The contract is enumerated in the `wp-apifetch-parse-false-rejects` lesson.

- **Values reader is a global window field, not a prop chain** — App.tsx's `useEffect` writes `window.wceCurrentValues = currentValues` on every values change. The bridge's async `triggerFetch` reads it at fetch time. This intentionally avoids a React-tree prop chain (the bridge module is loaded via WordPress's enqueue pipeline, not the React tree's import graph). The global is a stable boundary: as long as App.tsx writes it on every values change and the bridge reads it at fetch time, the bridge can run entirely outside the React tree.

- **REST route is shared with live preview** — The `POST /wce/v1/render-content/{postId}` endpoint was introduced in Phase 2 (`wpi-2-2`) as the canonical "render post sections to HTML" primitive. Live preview (Phase 0, pre-spec) and the Yoast bridge both consume it. Future bridges that need rendered HTML should consume the same endpoint rather than introducing new render routes — `SectionRenderService` is the single source of section-render truth.

### Extension pattern for future plugin integrations

When adding a new third-party plugin bridge (e.g., a Phase 6 premium shortcode field bridge), follow this shape:

1. **PHP — AssetLoader gate**: add a sibling method (e.g., `enqueuePluginXIntegration()`) on `AssetLoader.php` with the three-gate detection (manifest entry, plugin-active constant or function check, version-current `version_compare`). Match the existing `enqueueYoastIntegration` shape — manifest-null silent return, plugin-absent silent return, version-old admin notice + continue, version-current pass.

2. **PHP — admin_enqueue_scripts wiring**: call the new method from `wp-component-editor.php`'s `admin_enqueue_scripts` callback, gated on the appropriate screen check (post-edit, config-editor, or other admin surface — Yoast is post-edit-only).

3. **PHP — script_loader_tag filter**: extend the existing filter at `wp-component-editor.php:157` to include the new handle. Match: `$handle !== 'wce-editor-script' && $handle !== 'wce-yoast-integration' && $handle !== 'wce-plugin-x-integration'`.

4. **Vite — new entry**: add the new bridge module path to `vite.config.ts`'s `rollupOptions.input` so the build emits a separate bundle with a manifest entry.

5. **JS — bridge module**: create `src/integrations/plugin-x/index.ts` mirroring the Yoast bridge's three-component architecture (bootstrap IIFE with feature-detect + early exit; synchronous adapter into the plugin's contract; async subscriber + cachedState if the plugin needs server-rendered content; sentinel MutationObserver if the plugin's `:ready` event may fire before React mounts).

6. **JS — values reader**: read `window.wceCurrentValues` rather than threading props through the React tree. App.tsx already writes this global; new bridges consume it.

7. **JS — feature-detect first, defense-in-depth always**: the bridge module MUST run a bootstrap-time feature detect against the target plugin's primary export and bail silently if absent. This is the JS-layer mirror of the PHP-gate, and it covers script-ordering edge cases the PHP gate cannot.

8. **PHP-test — version-gate coverage**: add PHPUnit tests for each of the four gates (manifest-null, plugin-absent, version-old emits notice, version-current enqueues + no notice). Reference `tests/AssetLoaderTest.php`'s `test_enqueue_yoast_integration_*` family for the canonical shape, including the `version_compare` direction-lock pattern.

9. **JS-test — bootstrap early-exit + sync-callback discipline**: add Vitest coverage exercising the IIFE bootstrap with `vi.resetModules()` + dynamic `import('./index')` to verify the early-exit branch when the target plugin global is absent. Add explicit sync-callback assertions if the plugin contract requires synchronous returns.

10. **Browser test — dual-path verification**: with the target plugin active, verify the bridge's primary deliverable (e.g., Yoast's traffic-light updating). With the target plugin deactivated, verify zero JS errors, editor mounts, no spurious REST calls. Both paths should be exercised on the docker site.

This 10-point template is the consolidation of the wpi-4-1 + wpi-4-2 deliverables; the Phase 6 premium shortcode field will be the second inhabitant if its bridge surface is plugin-host similar.
