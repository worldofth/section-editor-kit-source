# Yoast Bridge Architecture — wpi-4-2

This file overrides a specific architectural instinct that would otherwise produce the wrong shape. The natural-instinct site for the async fetch is **inside the registered `content` modification callback**. That instinct is **wrong**. This file explains why and prescribes the correct shape.

## Why this file exists

Yoast's `YoastSEO.app.registerModification('content', cb)` runs `cb(data)` **synchronously** every time Yoast re-analyses the post (which happens on every editor focus change, every keystroke in the post title/excerpt, and every explicit `YoastSEO.app.refresh()` call). The callback's return value IS the content that Yoast analyses — it is consumed in-line, not awaited.

If you `await` inside the callback, the function returns a `Promise` rather than a string. Yoast does not understand the Promise — it stringifies it as `[object Promise]` (or treats it as falsy and falls back to `post_content`), and the analysis runs against garbage. Worse, the next callback invocation fires the next fetch, building up a queue of in-flight requests that never resolve into actual analysis content.

The correct shape decouples the analysis-time read (synchronous, from a module-level cache) from the content-update path (asynchronous, debounced, fetches from `/wce/v1/render-content/{postId}` and updates the cache).

## Recommended architecture

```
                                                  ┌────────────────────────────┐
                                                  │ Module-level state          │
                                                  │                             │
                                                  │   let cachedHtml: string = ''│
                                                  │                             │
                                                  └────────────────────────────┘
                                                        ▲                  │
                                                        │ (writes)         │ (reads)
                                                        │                  ▼
┌──────────────────────────────┐               ┌───────────────────────────────┐
│ Subscriber (async, debounced) │               │ registerModification('content', cb) │
│                              │               │                               │
│ Listens for editor-data       │               │ cb(data) returns:             │
│ change events.                │               │   data + cachedHtml           │
│                              │               │                               │
│ On change:                    │               │ MUST be synchronous.          │
│  - clear pending timer        │               │ NO await.                     │
│  - start debounce timer       │               │ NO async function.            │
│  - on fire:                   │               │                               │
│     apiFetch POST             │               │ Yoast calls this on every     │
│       /wce/v1/render-content/{postId}│         │ analysis tick.                │
│     try/catch (err instanceof Response)│      │                               │
│     on success:               │               │                               │
│        cachedHtml = body.html │───────────────┤                               │
│        YoastSEO.app.refresh() │               │                               │
└──────────────────────────────┘               └───────────────────────────────┘
```

Three independent components share only the module-level `cachedHtml` variable:

1. **The registered `content` modification callback** — synchronous. Reads `cachedHtml`. Concatenates with the incoming `data` argument and returns. Wrapped in try/catch so a defensive-coding failure (e.g., `data` is `undefined`) returns `cachedHtml` alone rather than throwing.

2. **The debounced subscriber** — asynchronous. Listens for editor-data change events (the boundary mechanism is implementation-author's choice; see "Where the new code lives" below). On each event, clears any pending debounce timer, starts a new one. When the timer fires, calls `apiFetch` against the render-content REST route, updates `cachedHtml`, calls `YoastSEO.app.refresh()` to trigger Yoast to re-analyse.

3. **The bootstrap function** — runs once at module load. Feature-detects `window.YoastSEO?.app?.registerPlugin`. Registers a no-op listener on `YoastSEO:ready` (already present from wpi-4-1; this task expands it). On `YoastSEO:ready`, calls `YoastSEO.app.registerPlugin('WPComponentEditor', { status: 'ready' })`, then `registerModification('content', cb, 'WPComponentEditor', 10)`. Then attaches the debounced subscriber to the editor-data change boundary.

### Bootstrap order (canonical)

```
1. window.YoastSEO?.app?.registerPlugin  →  if absent, exit silently
2. jQuery(document).on('YoastSEO:ready', () => {
3.   YoastSEO.app.registerPlugin('WPComponentEditor', { status: 'ready' })
4.   YoastSEO.app.registerModification('content', cb, 'WPComponentEditor', 10)
5.   attachDebouncedSubscriber()  // boundary to editor-data changes
6. })
```

Steps 3 and 4 MUST complete BEFORE step 5 attaches the subscriber. Step 5 emits the first fetch and step 5's success handler calls `YoastSEO.app.refresh()`; without registerPlugin + registerModification already in place, `refresh()` triggers an analysis cycle that calls `cb` against an unregistered modification (a no-op at best; in some Yoast versions it warns and skips). This is the canonical `module-store-subscribe-before-publish-effect-ordering` (weight 2) failure shape adapted to this domain: the registerPlugin + registerModification are the "subscriber mounts" and the refresh() call is the "publish."

### Cancellation / cleanup contract

The bridge does NOT need to clean up on unmount — there is no React tree owning this module's lifecycle, and Yoast itself owns the document-level event listener. The debounce timer can be a module-level `let` that holds the latest `setTimeout` id; clearing on subsequent calls is sufficient.

If a future feature requires re-mounting the bridge (e.g., switching between posts in a single-page app), revisit this decision. For the current use case (one page-load per post-edit screen), no cleanup is needed.

## Where the new code lives

**Primary file**: `src/integrations/yoast/index.ts` (created in wpi-4-1 as a skeleton; this task expands it).

**Optional split** (choose one):

- **Option A — single-file**: keep all three components in `src/integrations/yoast/index.ts`. Simpler to read; the file is small enough that the bootstrap + callback + subscriber fit without crowding.
- **Option B — three-file split**: bootstrap in `index.ts`, callback + cachedHtml in `yoastBridge.ts`, subscriber + fetch in `renderContentClient.ts`. Separates concerns cleanly; easier to mock in Vitest tests (the subscriber's fetch can be tested in isolation).

**Default**: Option A unless the file exceeds ~150 lines or the bootstrap + subscriber wiring becomes unclear. The Vitest test surface is small enough that a single-file shape doesn't impede testability.

### Editor-data change boundary

This is the implementation-author's choice. Three options, increasing in cost:

1. **DOM observer on the React root container** — `MutationObserver` watching the `.cf-section-editor` element. Cheap, but fires on every render and may miss data-only changes that don't visually update the DOM.
2. **Custom event from the editor** — the React tree dispatches a `wce:data-changed` event on `window` when `EditorStateContext` mutates. Requires a one-line change in the React tree. Most precise.
3. **MessageChannel or postMessage from the editor** — the React tree emits a structured message; the integration module subscribes. Over-engineered for the current use case.

**Default**: Option 1 (`MutationObserver`) if the editor doesn't already emit a custom event. The debounce window absorbs the over-firing. Option 2 if the React tree already has a hook into `EditorStateContext` change detection that can dispatch a lightweight event. Inspect `src/contexts/EditorStateContext.tsx` to determine availability.

#### `YoastSEO:ready` fires before React hydration — sentinel observer pattern

`YoastSEO:ready` fires on jQuery body-listener resolution and can fire BEFORE the React tree mounts `.cf-section-editor` on the post-edit screen. If the subscriber attempts `document.querySelector('.cf-section-editor')` directly inside the `YoastSEO:ready` callback and the editor has not yet mounted, the query returns `null` and the observer never attaches — the bridge appears to wire correctly but no debounced fetch ever fires.

The canonical pattern is a **body-level sentinel MutationObserver** that watches for the editor mount, disconnects itself, and then attaches the real debounced subscriber:

```
attachDebouncedSubscriber():
  editorRoot = document.querySelector('.cf-section-editor')
  if editorRoot:
    attachEditorObserver(editorRoot)            // fast path: editor already mounted
    return
  // slow path: .cf-section-editor not yet in the DOM
  sentinel = new MutationObserver((_, obs):
    root = document.querySelector('.cf-section-editor')
    if root:
      obs.disconnect()                          // sentinel has done its job
      attachEditorObserver(root)
  )
  sentinel.observe(document.body, { childList: true, subtree: true })
```

The sentinel is observed on `document.body` with `subtree: true` so any React mount under the body fires it; it disconnects on first hit so it does not stay live for the entire session. The reference implementation is at `src/integrations/yoast/index.ts:184-211` (functions `attachDebouncedSubscriber` and `attachEditorObserver`); the corresponding Vitest coverage is at `src/integrations/yoast/index.test.ts:270-321` (`describe('attachDebouncedSubscriber sentinel behavior', ...)`).

Future bridge integrations whose host plugin's `:ready` event may fire before React hydration should mirror this pattern. The wpi-4-2 generator discovered this timing race mid-execution; the sentinel observer is the canonical resolution.

## What does NOT change

- The REST route `POST /wce/v1/render-content/{postId}` is consumed as-is. Do NOT modify `RestController.php` or `SectionRenderService.php`.
- The Vite entry from wpi-4-1 (`src/integrations/yoast/index.ts`) is consumed as-is. Do NOT add new Vite entries.
- The AssetLoader gate from wpi-4-1 is consumed as-is. Do NOT modify `AssetLoader.php`.
- The wp-component-editor.php wiring + `script_loader_tag` filter from wpi-4-1 are consumed as-is. Do NOT modify them.
- The handle name chosen in wpi-4-1 is the contract. Read wpi-4-1's `generator-result-1.md` at runtime to confirm the handle.
- No `@tanstack/react-query` or `@wordpress/api-fetch` npm packages. Phase 5 owns those. This task uses `window.wp.apiFetch` via the global.

## New value shape semantics

`cachedHtml: string` — the latest fetched render-content output. Initial value `''` (empty string). The registered modification callback reads it synchronously and concatenates with Yoast's incoming `data` argument. The subscriber writes it after each successful fetch.

The cache has no invalidation beyond "last write wins." Yoast does not need historical reads; only the latest snapshot drives the next analysis.

## Test surface

Vitest tests in `src/integrations/yoast/index.test.ts` (or paired with the implementation files if Option B split is chosen):

1. **Feature-detection** — when `window.YoastSEO` is undefined, the bootstrap exits silently; no fetch fires.
2. **Sync-callback discipline** — the registered `content` modification callback returns synchronously. Stub `cachedHtml = 'TEST_HTML'`, call `cb('original-data')`, assert the return value equals `'original-data' + 'TEST_HTML'` (or your chosen concatenation order).
3. **Debounce trigger** — emit N change events within the debounce window; assert only ONE fetch fires.
4. **Refresh trigger** — after a successful fetch resolves, assert `YoastSEO.app.refresh()` is called exactly once.
5. **apiFetch rejection-shape path** — mock `apiFetch` to reject with `new Response(JSON.stringify({}), { status: 500 })`; assert the error is caught via `instanceof Response`; assert `cachedHtml` is NOT updated; assert `YoastSEO.app.refresh()` is NOT called.

Mocks are module-level constants per `mock-referential-stability` discipline. Mock `window.YoastSEO` as a stable object; mock `wp.apiFetch` as a stable `vi.fn()`.

## Anti-patterns

The following shapes are wrong; the prompt and this static-context file collectively reject them. The evaluator's Phase 3 dimensions verify each:

1. **`async` callback** — `registerModification('content', async (data) => { ... })`. Yoast's callback contract is sync; an async function returns a Promise that Yoast cannot consume.
2. **`await` inside the callback** — same failure mode as (1).
3. **Fetch inside the callback** — even without `await`, kicking off a fetch on every analysis tick floods the network with requests proportional to keystroke frequency. The debounced subscriber is the single fetch driver.
4. **Subscriber attached before registerModification** — fires the first fetch + refresh() before Yoast has the modification, so the first analysis cycle uses an empty cache silently.
5. **No try/catch around external calls** — a single unhandled exception inside `cb` or the subscriber throws into Yoast's analysis cycle, breaking the editor's Yoast sidebar. The defensive posture is non-negotiable.
6. **Module-level `let cachedHtml: string | null = null`** — a null initial value forces the callback to handle the null case, adding a branch. Initial `''` is simpler and semantically equivalent (Yoast sees empty supplemental content until the first fetch lands).

## Reference: yoast-acf-analysis

The official `yoast-acf-analysis` plugin (`Yoast/yoast-acf-analysis` on GitHub) is the canonical precedent for this shape. It:

- Registers a Yoast plugin handle (`'acf'`).
- Registers a synchronous `content` modification callback returning concatenated rendered HTML from ACF fields.
- Subscribes to ACF's field-change events; on each change, re-computes the rendered HTML synchronously and calls `YoastSEO.app.refresh()`.

The differences from this task:

- `yoast-acf-analysis` computes the rendered HTML client-side (ACF fields are already in the DOM). This task fetches from a REST route (the `_wce_data` content lives in post meta, not in the editor's DOM).
- `yoast-acf-analysis` has no async surface. This task's fetch is async, which is why the debounced-subscriber + cachedHtml + refresh() pattern is the right shape.

`yoast-acf-analysis` is the reason for the 24.6 minimum-version pin (wpi-4-1's AssetLoader gate).
