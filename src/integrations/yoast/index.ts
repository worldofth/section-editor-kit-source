// Yoast SEO integration bridge — full implementation (wpi-4-2).
//
// Architecture: three components share a module-level `cachedHtml` variable.
//
//   1. Bootstrap (IIFE) — registers at once if window.YoastSEO.app already has
//      registerPlugin + registerModification; otherwise waits for Yoast (this
//      module is deferred and Yoast builds its app later, in a DOM-ready
//      callback) via the YoastSEO:ready jQuery event bound on `window`, where
//      Yoast triggers it, plus a bounded poll (250ms up to 30s). A module-level
//      flag makes registration happen exactly once however it is reached.
//      Registration calls registerPlugin + registerModification
//      before attaching the debounced subscriber. Order is canonical:
//      registerPlugin + registerModification MUST complete before the subscriber
//      fires its first refresh() so Yoast's analysis cycle has the registered
//      modification in place.  (module-store-subscribe-before-publish-effect-ordering)
//
//   2. Synchronous content modification callback — reads cachedHtml synchronously.
//      NO await, NO async. Yoast consumes the return value in-line as a string;
//      an async function would return a Promise that Yoast stringifies as
//      "[object Promise]". The fetch lives entirely in component 3.
//
//   3. Debounced subscriber — MutationObserver on the .sek-editor root,
//      debounces with setTimeout, fetches POST /sekeditor/v1/render-content/{postId},
//      updates cachedHtml, calls YoastSEO.app.refresh().
//
// No console.log in production paths — this module is silent by design.

// ─── Global Window extensions ─────────────────────────────────────────────────

declare global {
  interface Window {
    YoastSEO?: {
      app?: {
        registerPlugin?: (handle: string, opts: { status: string }) => void
        registerModification?: (
          modification: string,
          callback: (data: string) => string,
          pluginHandle: string,
          priority: number
        ) => void
        refresh?: () => void
      }
    }
    /** Current SEK editor values — written by App.tsx via useEffect on every
     *  values change. Read here by the debounced subscriber at fetch time. */
    sekeditorCurrentValues?: Record<string, unknown>
  }
}

// wp.apiFetch global — provided by WP core; the script declares 'wp-api-fetch'
// as a dependency in AssetLoader::enqueueYoastIntegration().
declare const wp: {
  apiFetch: <T>(opts: {
    path: string
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
    data?: unknown
  }) => Promise<T>
}

// jQuery is provided globally by WordPress on admin screens.
// Typed minimally to avoid importing @types/jquery for a single usage.
type JQueryStatic = (target: Window | Document) => {
  on: (event: string, fn: () => void) => void
}

// ─── Module-level state ────────────────────────────────────────────────────────

/** Latest rendered HTML from /sekeditor/v1/render-content/{postId}.
 *  Initial value '' (empty string, not null) so the callback never has to
 *  handle a null branch — Yoast sees empty supplemental content until the
 *  first fetch resolves. */
let cachedHtml: string = ''

/** Pending debounce timer handle. Cleared and reset on each change event. */
let debounceTimer: ReturnType<typeof setTimeout> | null = null

// ─── Debounce window ──────────────────────────────────────────────────────────

// 500ms matches usePreview's window when live preview is enabled (reuse the
// same rendering cadence so Yoast and the preview panel stay in sync).
// 1000ms keeps the Yoast-only fetch cheap when preview is disabled.
const DEBOUNCE_WINDOW_MS: number = __FEATURE_LIVE_PREVIEW__ ? 500 : 1000

// ─── Post-ID reader ───────────────────────────────────────────────────────────

/** Reads the current post ID from WordPress admin context.
 *  On post-edit screens WordPress renders a hidden #post_ID input.
 *  Returns undefined when not on a post-edit screen. */
function readPostId(): number | undefined {
  const el = document.getElementById('post_ID') as HTMLInputElement | null
  if (!el?.value) return undefined
  const id = parseInt(el.value, 10)
  return isNaN(id) || id <= 0 ? undefined : id
}

// ─── Content values reader ────────────────────────────────────────────────────

/** Reads the current editor values from the module-level global written by
 *  App.tsx's useEffect on every values change. Returns {} when unavailable. */
function readCurrentValues(): Record<string, unknown> {
  return window.sekeditorCurrentValues ?? {}
}

// ─── Render-content response shape ───────────────────────────────────────────

interface RenderContentResponse {
  html: string
}

// ─── Async fetch handler ──────────────────────────────────────────────────────

/** Called by the debounce timer. Fetches /sekeditor/v1/render-content/{postId},
 *  updates cachedHtml on success, then calls YoastSEO.app.refresh() so Yoast
 *  re-analyses with the updated content.
 *
 *  Uses default parse:true — resolves with the parsed body on 2xx, rejects
 *  with a WP_Error-shaped object { code, message, data } on non-2xx.
 *  (wp-apifetch-parse-false-rejects: parse:true chosen; WP_Error rejection shape
 *  is handled by the catch branch which swallows silently.) */
async function triggerFetch(): Promise<void> {
  debounceTimer = null
  try {
    const postId = readPostId()
    if (!postId) return // not on a post-edit screen

    const values = readCurrentValues()

    const body = await wp.apiFetch<RenderContentResponse>({
      path: `/sekeditor/v1/render-content/${postId}`,
      method: 'POST',
      data: { values },
    })

    // Update cache and trigger Yoast re-analysis. cachedHtml update MUST happen
    // before refresh() is called so the synchronous callback reads fresh HTML.
    cachedHtml = body.html ?? ''
    window.YoastSEO?.app?.refresh?.()
  } catch {
    // parse:true rejection: err is WP_Error-shaped { code, message, data }.
    // Do NOT update cachedHtml (keep prior state). Do NOT call refresh().
    // Yoast continues with its prior content state — acceptable behaviour.
  }
}

// ─── Synchronous content modification callback ────────────────────────────────

/** Registered with YoastSEO.app.registerModification('content', ...).
 *  MUST be synchronous — Yoast consumes the return value in-line as a string.
 *  Reads cachedHtml from module scope. Wrapped in try/catch so a defensive
 *  failure returns cachedHtml alone rather than throwing into Yoast's cycle. */
function contentModificationCallback(data: string): string {
  try {
    return (typeof data === 'string' ? data : '') + cachedHtml
  } catch {
    return cachedHtml
  }
}

// ─── Debounced subscriber ─────────────────────────────────────────────────────

/** Attaches the content MutationObserver once editorRoot is available.
 *  Called either immediately (when .sek-editor is already mounted) or
 *  from the body-level sentinel observer after React mounts the editor. */
function attachEditorObserver(editorRoot: Element): void {
  const observer = new MutationObserver(() => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer)
    }
    debounceTimer = setTimeout(() => {
      triggerFetch().catch(() => {
        // triggerFetch already swallows errors internally; this outer catch
        // handles any unexpected Promise rejection from the async wrapper.
      })
    }, DEBOUNCE_WINDOW_MS)
  })

  observer.observe(editorRoot, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: false, // attribute changes don't indicate content edits
  })

  // Fire an initial fetch now that the editor is mounted, so Yoast's analysis
  // starts with the post's rendered content immediately after React hydration.
  triggerFetch().catch(() => {})
}

/** Attaches a MutationObserver to .sek-editor to detect DOM changes
 *  driven by React re-renders. On each mutation, resets the debounce timer.
 *  When the timer fires, triggerFetch() runs.
 *
 *  If .sek-editor is not yet in the DOM (YoastSEO:ready fires before
 *  React mounts the editor), a sentinel body-level observer watches for its
 *  appearance and attaches the real observer when it arrives. */
function attachDebouncedSubscriber(): void {
  const editorRoot = document.querySelector('.sek-editor')
  if (editorRoot) {
    attachEditorObserver(editorRoot)
    return
  }

  // .sek-editor not yet mounted — YoastSEO:ready fired before React
  // hydration completed. Watch document.body for the editor to appear.
  const sentinel = new MutationObserver((_mutations, obs) => {
    const root = document.querySelector('.sek-editor')
    if (root) {
      obs.disconnect() // sentinel has done its job
      attachEditorObserver(root)
    }
  })

  sentinel.observe(document.body, {
    childList: true,
    subtree: true,
  })
}

// ─── Registration (exactly once) ──────────────────────────────────────────────

/** Plugin handle Yoast stores for this bridge. Unchanged since wpi-4-2. */
const YOAST_PLUGIN_HANDLE = 'WPComponentEditor'

/** Poll cadence while waiting for Yoast. 250ms is imperceptible next to the
 *  analysis start-up it waits on and cheap (two property reads per tick). */
const READY_POLL_INTERVAL_MS = 250

/** Give up after 30s. Yoast builds window.YoastSEO.app in a DOM-ready callback
 *  and then initialises its analysis worker; on a slow admin screen that takes
 *  seconds, not minutes. The bound only exists so a page where Yoast never
 *  arrives is not polled for the life of the tab. */
const READY_POLL_MAX_MS = 30000

/** Set once the bridge has registered, so the immediate path, the
 *  YoastSEO:ready event and the poll can never each register. */
let registered: boolean = false

/** Pending readiness poll, cleared on success or when the bound is reached. */
let readyPollTimer: ReturnType<typeof setInterval> | null = null

function stopReadyPoll(): void {
  if (readyPollTimer !== null) {
    clearInterval(readyPollTimer)
    readyPollTimer = null
  }
}

/** True once Yoast's app exposes both registration methods. */
function yoastAppAvailable(): boolean {
  const app = window.YoastSEO?.app
  return typeof app?.registerPlugin === 'function' && typeof app?.registerModification === 'function'
}

/** Registers with Yoast if its app is available and this module has not
 *  registered yet. Safe to call from any readiness path; never throws. */
function registerWithYoast(): void {
  if (registered || !yoastAppAvailable()) return
  // Set before registering: a throw below must not make a later signal retry.
  registered = true
  stopReadyPoll()
  try {
    // (1) Register the plugin handle. MUST happen before registerModification
    //     and before the first refresh() call from the subscriber.
    window.YoastSEO!.app!.registerPlugin!(YOAST_PLUGIN_HANDLE, { status: 'ready' })

    // (2) Register the synchronous content modification callback.
    //     Priority 10 — same as yoast-acf-analysis canonical precedent.
    window.YoastSEO!.app!.registerModification!(
      'content',
      contentModificationCallback,
      YOAST_PLUGIN_HANDLE,
      10
    )

    // (3) Attach the debounced subscriber. Steps 1 + 2 are complete above
    //     so the first refresh() from triggerFetch() will find the registered
    //     modification in place. (module-store-subscribe-before-publish-effect-ordering)
    attachDebouncedSubscriber()
  } catch {
    // Defensive: never throw into the editor host.
  }
}

// ─── Bootstrap IIFE ───────────────────────────────────────────────────────────

;(function bootstrapYoastIntegration(): void {
  try {
    if (typeof window === 'undefined') return

    // Yoast already up when this deferred module evaluates: register at once.
    if (yoastAppAvailable()) {
      registerWithYoast()
      return
    }

    // Normal page load: this module is deferred ESM and Yoast builds
    // window.YoastSEO.app later, in a DOM-ready callback. Wait for it.
    //
    // (a) The YoastSEO:ready jQuery event. Yoast triggers it on `window`
    //     (jQuery(window).trigger('YoastSEO:ready'), wordpress-seo 27.6
    //     js/dist/post-edit.js), and jQuery does not propagate a window
    //     trigger down to `document`, so the handler must be bound on `window`.
    const jq = (window as unknown as { jQuery?: JQueryStatic }).jQuery
    if (typeof jq === 'function') {
      jq(window).on('YoastSEO:ready', registerWithYoast)
    }

    // (b) A bounded poll for the app itself: covers a missing jQuery and the
    //     event having fired before this module bound its handler.
    let elapsedMs = 0
    readyPollTimer = setInterval(() => {
      elapsedMs += READY_POLL_INTERVAL_MS
      registerWithYoast()
      if (elapsedMs >= READY_POLL_MAX_MS) stopReadyPoll()
    }, READY_POLL_INTERVAL_MS)
  } catch {
    // Defensive: never throw into the editor host.
  }
})()

// Named exports for testing only — not part of the public API.
// Production consumers do not import from this module; Vite tree-shakes
// these exports from the compiled bundle since no production caller references them.
export { contentModificationCallback, triggerFetch, attachDebouncedSubscriber, attachEditorObserver }
/** Read the current module-level cached HTML (test accessor). */
export function _getCachedHtml(): string { return cachedHtml }
/** Reset cachedHtml to '' for test isolation. */
export function _resetCachedHtml(): void { cachedHtml = '' }
/** Set cachedHtml to a known value for sync-callback tests. */
export function _setCachedHtml(html: string): void { cachedHtml = html }
