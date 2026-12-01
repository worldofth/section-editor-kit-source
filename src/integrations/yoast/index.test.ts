/**
 * Yoast SEO integration bridge tests — wpi-4-2.
 *
 * Tests cover:
 *  1. Feature-detection — YoastSEO absent → silent no-op, no fetch fired.
 *  2. Sync-callback discipline — contentModificationCallback returns data + cachedHtml synchronously.
 *  3. Debounce trigger — N change events within window → exactly ONE fetch.
 *  4. Refresh trigger — successful fetch → YoastSEO.app.refresh() called once.
 *  5. apiFetch rejection path (parse:true WP_Error shape) — cachedHtml NOT updated, refresh NOT called.
 *
 * Mock strategy (mock-referential-stability lesson):
 *   - wp.apiFetch is a module-level vi.fn() — stable reference across all tests.
 *   - window.YoastSEO is stubbed at module level; per-test resets via beforeEach.
 *   - DOM globals (MutationObserver, document.getElementById) are stubbed as needed.
 *
 * Feature-flag stubbing:
 *   __FEATURE_LIVE_PREVIEW__ is declared as a build-time constant but Vitest
 *   doesn't inject it via vite.config.ts define in its test environment unless
 *   explicitly stubbed. We stub it with vi.stubGlobal so the debounce-window
 *   selection branch is exercised with a known value.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// ─── Hoisted stubs ────────────────────────────────────────────────────────────
// Static `import` declarations are hoisted above every other top-level
// statement, so a plain `vi.stubGlobal(...)` written here would run AFTER
// './index' had already evaluated. The module's bootstrap IIFE would then see
// no Yoast app and start its real 250ms readiness poll (setInterval), which
// outlives the test environment and can fail the run with
// "ReferenceError: window is not defined". vi.hoisted() runs before the
// imports, so the IIFE sees a complete Yoast app and registers at once.
//
// mock-referential-stability: module-level constants, not inline objects. The
// refresh mock is stable so spy call counts are readable across assertions.
const {
  mockApiFetch,
  mockRefresh,
  mockRegisterPlugin,
  mockRegisterModification,
  mockYoastApp,
  realIntervalStarts,
} = vi.hoisted(() => {
    const mockApiFetch = vi.fn<() => Promise<unknown>>()
    const mockRefresh = vi.fn()
    const mockRegisterPlugin = vi.fn()
    const mockRegisterModification = vi.fn()
    const mockYoastApp = {
      registerPlugin: mockRegisterPlugin,
      registerModification: mockRegisterModification,
      refresh: mockRefresh,
    }
    vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', false)
    vi.stubGlobal('wp', { apiFetch: mockApiFetch })
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })

    // Counts setInterval calls that reach the REAL timer. vi.useFakeTimers()
    // replaces globalThis.setInterval while it is installed, so a poll started
    // under fake timers never reaches this wrapper. Pinned by the top-level
    // afterEach below.
    const realIntervalStarts = { count: 0 }
    const realSetInterval = globalThis.setInterval
    globalThis.setInterval = ((...args: Parameters<typeof setInterval>) => {
      realIntervalStarts.count += 1
      return realSetInterval(...args)
    }) as typeof setInterval

    return {
      mockApiFetch,
      mockRefresh,
      mockRegisterPlugin,
      mockRegisterModification,
      mockYoastApp,
      realIntervalStarts,
    }
  })

// ─── Import module under test ─────────────────────────────────────────────────
// The IIFE runs at import time. The YoastSEO global is already stubbed above,
// but the IIFE needs jQuery to proceed to the YoastSEO:ready listener. For
// feature-detection tests we control whether registerPlugin is present.
// For tests that exercise triggerFetch / attachDebouncedSubscriber directly,
// we call the exported functions without relying on the IIFE path.

import {
  contentModificationCallback,
  triggerFetch,
  attachDebouncedSubscriber,
  _getCachedHtml,
  _resetCachedHtml,
  _setCachedHtml,
} from './index'

// ─── Pin: no case may start a real readiness poll ─────────────────────────────
// The module's bootstrap polls with setInterval while Yoast is absent. A poll
// on the real timer outlives the jsdom environment and fails the whole run
// ("window is not defined", exit 1) even though every test passed. Every
// evaluation of the module must therefore either see a complete Yoast app
// (no poll) or run under fake timers. The count covers the file-level static
// import (checked by the first case's afterEach) and every later case.
afterEach(() => {
  expect(realIntervalStarts.count).toBe(0)
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Minimal WP_Error-shaped object that wp.apiFetch(parse:true) rejects with on non-2xx. */
function makeWpError(code = 'rest_render_content_render_failed', status = 500) {
  return { code, message: 'Section render failed', data: { status } }
}

// ─── Test suites ──────────────────────────────────────────────────────────────

describe('contentModificationCallback', () => {
  beforeEach(() => {
    _resetCachedHtml()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()
  })

  it('appends cachedHtml to data (sync return)', () => {
    _setCachedHtml('CACHED')
    const result = contentModificationCallback('ORIGINAL')
    expect(result).toBe('ORIGINALCACHED')
  })

  it('returns cachedHtml alone when data is not a string', () => {
    _setCachedHtml('CACHED')
    // Defensive: Yoast passes non-string in some edge cases
    const result = contentModificationCallback(undefined as unknown as string)
    expect(result).toBe('CACHED')
  })

  it('returns empty string when both data and cachedHtml are empty', () => {
    _resetCachedHtml()
    const result = contentModificationCallback('')
    expect(result).toBe('')
  })

  it('is synchronous — return value is a string, not a Promise', () => {
    const result = contentModificationCallback('test')
    expect(typeof result).toBe('string')
    // Verify it is NOT a Promise (async function would return a Promise)
    expect(result).not.toHaveProperty('then')
  })
})

describe('triggerFetch', () => {
  beforeEach(() => {
    _resetCachedHtml()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()

    // Stub post_ID hidden input (WordPress admin context)
    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '42'
    document.body.appendChild(postIdInput)

    // Stub window.sekeditorCurrentValues
    Object.defineProperty(window, 'sekeditorCurrentValues', {
      value: { heading: 'Hello' },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    // Clean up DOM stubs
    const el = document.getElementById('post_ID')
    if (el) el.remove()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).sekeditorCurrentValues
  })

  it('calls wp.apiFetch with the correct path and body on success', async () => {
    mockApiFetch.mockResolvedValueOnce({ html: '<p>Rendered</p>' })

    await triggerFetch()

    expect(mockApiFetch).toHaveBeenCalledOnce()
    expect(mockApiFetch).toHaveBeenCalledWith({
      path: '/sekeditor/v1/render-content/42',
      method: 'POST',
      data: { values: { heading: 'Hello' } },
    })
  })

  it('updates cachedHtml on successful fetch', async () => {
    mockApiFetch.mockResolvedValueOnce({ html: '<p>Rendered HTML</p>' })

    await triggerFetch()

    expect(_getCachedHtml()).toBe('<p>Rendered HTML</p>')
  })

  it('calls YoastSEO.app.refresh() exactly once after successful fetch', async () => {
    mockApiFetch.mockResolvedValueOnce({ html: '<section>Content</section>' })

    await triggerFetch()

    expect(mockRefresh).toHaveBeenCalledOnce()
  })

  it('does NOT update cachedHtml on apiFetch rejection (WP_Error shape)', async () => {
    _setCachedHtml('PRIOR_HTML')
    // parse:true rejection: wp.apiFetch rejects with a WP_Error-shaped object
    mockApiFetch.mockRejectedValueOnce(makeWpError())

    await triggerFetch()

    // cachedHtml must remain at its prior value — not cleared, not changed
    expect(_getCachedHtml()).toBe('PRIOR_HTML')
  })

  it('does NOT call YoastSEO.app.refresh() on apiFetch rejection', async () => {
    mockApiFetch.mockRejectedValueOnce(makeWpError())

    await triggerFetch()

    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('silently no-ops when post_ID input is absent (not on a post-edit screen)', async () => {
    // Remove the post_ID input installed in beforeEach
    const el = document.getElementById('post_ID')
    if (el) el.remove()

    await triggerFetch()

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(mockRefresh).not.toHaveBeenCalled()
  })
})

describe('debounce trigger', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    _resetCachedHtml()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()

    // Stub post_ID input and values
    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '99'
    document.body.appendChild(postIdInput)

    Object.defineProperty(window, 'sekeditorCurrentValues', {
      value: { body: 'Test content' },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    const el = document.getElementById('post_ID')
    if (el) el.remove()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).sekeditorCurrentValues
  })

  it('fires exactly ONE fetch after 5 rapid mutations when debounce window elapses', async () => {
    mockApiFetch.mockResolvedValue({ html: '<p>ok</p>' })

    // Create a .sek-editor container and attach the observer
    const editorRoot = document.createElement('div')
    editorRoot.className = 'sek-editor'
    document.body.appendChild(editorRoot)

    attachDebouncedSubscriber()

    // attachEditorObserver fires an initial triggerFetch() immediately on attach.
    // Drain that initial call before counting debounce-triggered fetches.
    await vi.runAllTimersAsync()
    mockApiFetch.mockClear()

    // Simulate 5 rapid DOM mutations within the debounce window
    // __FEATURE_LIVE_PREVIEW__ is false → DEBOUNCE_WINDOW_MS = 1000ms
    for (let i = 0; i < 5; i++) {
      const child = document.createElement('span')
      child.textContent = `Change ${i}`
      editorRoot.appendChild(child)
    }

    // Advance time by less than the debounce window → fetch must NOT have fired
    vi.advanceTimersByTime(500)
    // Flush any pending microtasks
    await Promise.resolve()

    expect(mockApiFetch).not.toHaveBeenCalled()

    // Advance past the debounce window (1000ms total for LIVE_PREVIEW=false)
    vi.advanceTimersByTime(600)
    await Promise.resolve()
    // Allow the async triggerFetch to resolve
    await vi.runAllTimersAsync()

    expect(mockApiFetch).toHaveBeenCalledOnce()

    // Cleanup
    editorRoot.remove()
  })
})

// ─── Yoast debounce rider — __FEATURE_LIVE_PREVIEW__ tightens 500ms vs 1000ms ──
// DEBOUNCE_WINDOW_MS is a module-level const computed at import time from the
// stubbed global and is not exported, so the 500ms branch cannot be exercised
// through the file's static import above (that instance was fixed at 1000ms
// when the file loaded). Following the same vi.resetModules() + fresh
// await import('./index') pattern as the 'bootstrap feature-detect early exit'
// block below (vitest 4 ships vi.resetModules() but not vi.isolateModules()),
// combined with the fake-timer setup from the 'debounce trigger' block above —
// a combination that does not occur elsewhere in this file.

describe('debounce rider — live preview enabled', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    _resetCachedHtml()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()

    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '123'
    document.body.appendChild(postIdInput)

    Object.defineProperty(window, 'sekeditorCurrentValues', {
      value: { body: 'live preview rider test' },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    const el = document.getElementById('post_ID')
    if (el) el.remove()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).sekeditorCurrentValues
    document.querySelectorAll('.sek-editor').forEach((el) => el.remove())

    // Restore the file-level assumption: sibling tests (and the static import
    // at the top of this file) were written against
    // __FEATURE_LIVE_PREVIEW__ = false. Re-stub and reset modules so any
    // subsequent fresh import in this file re-executes against the false world.
    vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', false)
    vi.resetModules()
  })

  it('fires exactly ONE fetch at the 500ms window (not 1000ms) after 5 rapid mutations when the live-preview flag is on', async () => {
    vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', true)
    vi.resetModules()
    const mod = await import('./index')

    mockApiFetch.mockResolvedValue({ html: '<p>ok</p>' })

    // Create a .sek-editor container and attach the observer via the fresh
    // module instance (mod's own DEBOUNCE_WINDOW_MS was computed as 500ms).
    const editorRoot = document.createElement('div')
    editorRoot.className = 'sek-editor'
    document.body.appendChild(editorRoot)

    mod.attachDebouncedSubscriber()

    // attachEditorObserver fires an initial triggerFetch() immediately on attach.
    // Drain that initial call before counting debounce-triggered fetches.
    await vi.runAllTimersAsync()
    mockApiFetch.mockClear()

    // Simulate 5 rapid DOM mutations within the debounce window
    for (let i = 0; i < 5; i++) {
      const child = document.createElement('span')
      child.textContent = `Change ${i}`
      editorRoot.appendChild(child)
    }

    // Advance to just under 500ms — a correctly-computed 500ms window has not
    // fired yet (a stale 1000ms window would also not have fired here, so this
    // assertion alone does not discriminate the two windows).
    vi.advanceTimersByTime(400)
    await Promise.resolve()
    expect(mockApiFetch).not.toHaveBeenCalled()

    // Advance past 500ms total (900ms) but still under 1000ms — this is the
    // window that discriminates: a correctly-computed 500ms window fires here,
    // a stale 1000ms window would not.
    vi.advanceTimersByTime(500)
    await Promise.resolve()
    await vi.runAllTimersAsync()

    expect(mockApiFetch).toHaveBeenCalledOnce()

    editorRoot.remove()
  })
})

describe('attachDebouncedSubscriber sentinel behavior', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    _resetCachedHtml()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()

    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '77'
    document.body.appendChild(postIdInput)

    Object.defineProperty(window, 'sekeditorCurrentValues', {
      value: { body: 'sentinel test' },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    const el = document.getElementById('post_ID')
    if (el) el.remove()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).sekeditorCurrentValues
    document.querySelectorAll('.sek-editor').forEach((el) => el.remove())
  })

  it('defers observer attachment when .sek-editor is absent and attaches after it appears', async () => {
    mockApiFetch.mockResolvedValue({ html: '<p>sentinel ok</p>' })

    // .sek-editor is NOT in the DOM — simulate the YoastSEO:ready-before-React-mount scenario
    expect(document.querySelector('.sek-editor')).toBeNull()

    attachDebouncedSubscriber()

    // No fetch should have fired yet (no editorRoot found)
    await Promise.resolve()
    expect(mockApiFetch).not.toHaveBeenCalled()

    // Now simulate React mounting the editor
    const editorRoot = document.createElement('div')
    editorRoot.className = 'sek-editor'
    document.body.appendChild(editorRoot)

    // Allow MutationObserver microtasks to fire
    await vi.runAllTimersAsync()

    // The sentinel should have detected the mount and fired an initial fetch
    expect(mockApiFetch).toHaveBeenCalledOnce()
  })
})

describe('feature detection', () => {
  it('triggerFetch tolerates undefined YoastSEO.app.refresh (no throw, completes normally)', async () => {
    mockApiFetch.mockReset()
    mockRefresh.mockReset()

    // Verifies triggerFetch's defensive optional-chain call to refresh() —
    // when refresh is undefined, the optional chain short-circuits and no throw
    // escapes. This does NOT exercise the bootstrap IIFE's early-exit branch
    // (the IIFE ran at module-import time when YoastSEO was fully stubbed);
    // that branch is covered by the separate `bootstrap feature-detect early exit`
    // describe block below using vi.isolateModules() + vi.resetModules().
    const savedRefresh = mockYoastApp.refresh
    // @ts-expect-error — intentionally testing undefined path
    mockYoastApp.refresh = undefined

    _resetCachedHtml()
    mockApiFetch.mockResolvedValueOnce({ html: '<p>ok</p>' })

    // Stub post_ID input
    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '1'
    document.body.appendChild(postIdInput)

    // Should not throw even with refresh undefined
    await expect(triggerFetch()).resolves.toBeUndefined()

    postIdInput.remove()
    mockYoastApp.refresh = savedRefresh
  })
})

// ─── Bootstrap IIFE feature-detect early-exit ─────────────────────────────────
// These tests exercise the IIFE bootstrap path at index.ts:216-254 — the
// real feature-detect branch (`if (!window.YoastSEO?.app?.registerPlugin) return`
// at line 220). The IIFE runs at module-import time, so we use vi.resetModules()
// + a fresh dynamic import() to force the module to re-execute its top-level
// IIFE against the desired pre-import global state.
//
// Per F-2 (Phase 4 review): the existing `feature detection` describe block
// above only verifies triggerFetch's runtime resilience to a partially-stubbed
// YoastSEO object; it does NOT execute the IIFE's early-exit branch (that ran
// once at the top-level import). These tests close that coverage gap.
//
// vitest 4 ships vi.resetModules() but not vi.isolateModules() / Async — the
// reset-then-fresh-import pattern is the canonical substitute.

describe('bootstrap feature-detect early exit', () => {
  beforeEach(() => {
    // The bootstrap polls while Yoast is absent; fake timers keep that poll
    // from outliving the case and registering against the restored stub.
    vi.useFakeTimers()
    mockApiFetch.mockReset()
    mockRefresh.mockReset()
    mockRegisterPlugin.mockReset()
    mockRegisterModification.mockReset()
    // Drop any leftover .sek-editor so the sentinel cannot have attached
    document.querySelectorAll('.sek-editor').forEach((el) => el.remove())
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    // Restore the canonical YoastSEO stub for any tests in other suites that
    // may run after this one in the same Vitest worker.
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
  })

  it('does not call registerPlugin / registerModification when window.YoastSEO is undefined', async () => {
    // Reset the module registry and stub YoastSEO to undefined BEFORE
    // re-importing the module so the IIFE's feature-detect runs against the
    // absent shape.
    vi.resetModules()
    vi.stubGlobal('YoastSEO', undefined)

    await import('./index')

    // The IIFE should have exited at the `if (!window.YoastSEO?.app?.registerPlugin) return`
    // guard — no jQuery wiring, no registerPlugin, no registerModification.
    expect(mockRegisterPlugin).not.toHaveBeenCalled()
    expect(mockRegisterModification).not.toHaveBeenCalled()
    // No fetch should fire from a bootstrap that exited at feature-detect.
    expect(mockApiFetch).not.toHaveBeenCalled()
  })

  it('does not attach any MutationObserver to document.body when YoastSEO is absent', async () => {
    // Spy on MutationObserver.prototype.observe to detect any subscriber
    // attachment. The IIFE's sentinel observer is the only path that targets
    // document.body, so observing zero calls (against document.body) proves
    // the early-exit fired.
    const observeSpy = vi.spyOn(MutationObserver.prototype, 'observe')

    vi.resetModules()
    vi.stubGlobal('YoastSEO', undefined)

    await import('./index')

    // No MutationObserver.observe call against document.body should have been
    // made by the bootstrap path.
    const observedTargets = observeSpy.mock.calls.map((call) => call[0])
    expect(observedTargets).not.toContain(document.body)

    observeSpy.mockRestore()
  })

  it('does not call wp.apiFetch when YoastSEO is absent (no debounced subscriber attached)', async () => {
    vi.resetModules()
    vi.stubGlobal('YoastSEO', undefined)

    await import('./index')

    // The IIFE exited before attachDebouncedSubscriber ran, so the initial
    // triggerFetch that subscriber would have fired never happens.
    expect(mockApiFetch).not.toHaveBeenCalled()
  })
})

// ─── Bootstrap registers when Yoast becomes available (psl-3-4a) ──────────────
// Yoast 27.6 builds window.YoastSEO.app in a DOM-ready callback, after this
// deferred module has evaluated, and triggers YoastSEO:ready on `window`
// (jQuery(window).trigger, wordpress-seo js/dist/post-edit.js). Each case sets
// the stubs, then imports a fresh module so it controls what exists when the
// IIFE evaluates.

type JqHandler = () => void

/** jQuery stand-in modelling the installed jQuery 3.7.1 event path
 *  (site/web/wp/wp-includes/js/jquery/jquery.js, `trigger`): a trigger on
 *  `window` runs window handlers only; a trigger on `document` runs document
 *  handlers, then window handlers. */
function installJqueryStub() {
  const handlers = { window: [] as JqHandler[], document: [] as JqHandler[] }
  const jq = (target: Window | Document) => ({
    on: (_event: string, fn: JqHandler) => {
      if (target === window) handlers.window.push(fn)
      else if (target === document) handlers.document.push(fn)
    },
  })
  vi.stubGlobal('jQuery', jq)
  return {
    triggerOnWindow: () => handlers.window.slice().forEach((fn) => fn()),
    triggerOnDocument: () => {
      handlers.document.slice().forEach((fn) => fn())
      handlers.window.slice().forEach((fn) => fn())
    },
  }
}

describe('bootstrap registers when Yoast becomes available', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockApiFetch.mockReset()
    mockApiFetch.mockResolvedValue({ html: '<p>ok</p>' })
    mockRefresh.mockReset()
    mockRegisterPlugin.mockReset()
    mockRegisterModification.mockReset()
    document.querySelectorAll('.sek-editor').forEach((el) => el.remove())
    // A mounted editor and a post id: registration attaches the editor
    // observer (no body-level sentinel left behind by a case) and fires the
    // initial fetch, which the cases below watch.
    const postIdInput = document.createElement('input')
    postIdInput.id = 'post_ID'
    postIdInput.value = '5'
    document.body.appendChild(postIdInput)
    const editorRoot = document.createElement('div')
    editorRoot.className = 'sek-editor'
    document.body.appendChild(editorRoot)
    vi.resetModules()
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (globalThis as any).jQuery
    document.getElementById('post_ID')?.remove()
    document.querySelectorAll('.sek-editor').forEach((el) => el.remove())
    vi.resetModules()
  })

  it('registers immediately, once, when Yoast is already ready at evaluation', async () => {
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })

    await import('./index')

    expect(mockRegisterPlugin).toHaveBeenCalledOnce()
    expect(mockRegisterPlugin).toHaveBeenCalledWith('WPComponentEditor', { status: 'ready' })
    expect(mockRegisterModification).toHaveBeenCalledOnce()
  })

  it('calls registerModification after registerPlugin', async () => {
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })

    await import('./index')

    expect(mockRegisterPlugin.mock.invocationCallOrder[0]).toBeLessThan(
      mockRegisterModification.mock.invocationCallOrder[0]
    )
    expect(mockRegisterModification).toHaveBeenCalledWith(
      'content',
      expect.any(Function),
      'WPComponentEditor',
      10
    )
  })

  it('attaches the subscriber (initial fetch) only after the modification is registered', async () => {
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })

    await import('./index')

    expect(mockApiFetch).toHaveBeenCalled()
    expect(mockRegisterModification.mock.invocationCallOrder[0]).toBeLessThan(
      mockApiFetch.mock.invocationCallOrder[0]
    )
  })

  it('does not register at evaluation when Yoast is not ready, then registers once when YoastSEO:ready fires on window', async () => {
    vi.stubGlobal('YoastSEO', undefined)
    const jq = installJqueryStub()

    await import('./index')

    expect(mockRegisterPlugin).not.toHaveBeenCalled()

    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
    // Fake timers are NOT advanced: a poll tick cannot satisfy this case
    // (R4-L2), only the window-bound event handler can.
    jq.triggerOnWindow()

    expect(mockRegisterPlugin).toHaveBeenCalledOnce()
    expect(mockRegisterModification).toHaveBeenCalledOnce()
  })

  it('registers once when the app appears and jQuery is absent (poll path)', async () => {
    vi.stubGlobal('YoastSEO', undefined)

    await import('./index')
    vi.advanceTimersByTime(250)
    expect(mockRegisterPlugin).not.toHaveBeenCalled()

    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
    vi.advanceTimersByTime(250)

    expect(mockRegisterPlugin).toHaveBeenCalledOnce()
    expect(mockRegisterModification).toHaveBeenCalledOnce()
    // The poll stops on success.
    expect(vi.getTimerCount()).toBe(0)
  })

  it('registers once when Yoast was already ready at evaluation and YoastSEO:ready fires afterwards', async () => {
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
    const jq = installJqueryStub()

    await import('./index')
    jq.triggerOnWindow()

    expect(mockRegisterPlugin).toHaveBeenCalledOnce()
    expect(mockRegisterModification).toHaveBeenCalledOnce()
  })

  it('registers once when YoastSEO:ready fires twice and the poll then ticks', async () => {
    vi.stubGlobal('YoastSEO', undefined)
    const jq = installJqueryStub()

    await import('./index')
    vi.stubGlobal('YoastSEO', { app: mockYoastApp })
    jq.triggerOnWindow()
    jq.triggerOnWindow()
    vi.advanceTimersByTime(1000)

    expect(mockRegisterPlugin).toHaveBeenCalledOnce()
    expect(mockRegisterModification).toHaveBeenCalledOnce()
  })

  it('does nothing and leaves no timer running when Yoast never arrives within the bound', async () => {
    vi.stubGlobal('YoastSEO', undefined)
    const jq = installJqueryStub()

    await expect(import('./index')).resolves.toBeDefined()
    expect(() => vi.advanceTimersByTime(31000)).not.toThrow()
    expect(() => jq.triggerOnWindow()).not.toThrow()

    expect(mockRegisterPlugin).not.toHaveBeenCalled()
    expect(mockRegisterModification).not.toHaveBeenCalled()
    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})
