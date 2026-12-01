import type {
  PreviewConfig,
  PreviewMessage,
  PreviewStatusMessage,
  PreviewUpdateMessage,
} from './types'

// Fragments response shape (server → client). `fragments[id]` is raw template
// output (multi-root possible) or a legacy-wrapped fallback for a section whose
// template doesn't yet self-emit its `{!! $sekAttr !!}` marker (FR5). `warnings`
// is present only when non-empty and is consumed by logging, never parsed.
interface FragmentWarning {
  sectionId: string
  templatePath: string
  message: string
}

interface FragmentsResponse {
  fragments: Record<string, string>
  warnings?: FragmentWarning[]
}

function readConfig(): PreviewConfig | null {
  const script = document.querySelector<HTMLScriptElement>(
    'script[type="application/json"][data-sek-preview]',
  )
  if (!script) {
    console.error('[SEK Preview] Missing config script tag (data-sek-preview)')
    return null
  }
  try {
    return JSON.parse(script.textContent || '{}')
  } catch {
    console.error('[SEK Preview] Invalid config JSON')
    return null
  }
}

// A section is the ordered set of the container's DIRECT CHILDREN carrying its
// id — direct-child scoping makes nested anchors (a theme hand-writing
// data-section-id inside its own markup) structurally unreachable by every
// mutation path below.
function queryOwnSet(container: Element, id: string): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(':scope > [data-section-id="' + CSS.escape(id) + '"]'),
  )
}

function executeScroll(sectionId: string): boolean {
  const container = document.querySelector('[data-sek-sections]')
  if (!container) return false
  const el = queryOwnSet(container, sectionId)[0]
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return true
  }
  return false
}

// Fires a lifecycle hook: the optional window-level function call plus the
// unconditional bubbling CustomEvent, both receiving the temp wrapper as
// `container`. Absence of window.sekInit/sekDestroy is a silent no-op.
function fireLifecycle(phase: 'init' | 'destroy', container: HTMLElement): void {
  const win = window as SekWindow
  if (phase === 'init') {
    win.sekInit?.(container)
    container.dispatchEvent(new CustomEvent('sek:init', { detail: { container }, bubbles: true }))
  } else {
    win.sekDestroy?.(container)
    container.dispatchEvent(new CustomEvent('sek:destroy', { detail: { container }, bubbles: true }))
  }
}

// Destroy-side wrapper mechanics: insert a temp wrapper before the outgoing
// group's first element, MOVE the outgoing elements into it (still attached),
// fire destroy while attached, then hand the (still-attached) wrapper back to
// the caller. The caller decides when to actually remove it — immediately for
// a plain removal, or after the replacement content lands for an update (so
// the wrapper doubles as a stable position placeholder that is never a stale
// reference to another section's mutation).
function beginDestroy(container: Element, elements: HTMLElement[]): HTMLElement | null {
  if (elements.length === 0) return null
  const wrapper = document.createElement('div')
  container.insertBefore(wrapper, elements[0])
  for (const el of elements) {
    wrapper.appendChild(el)
  }
  fireLifecycle('destroy', wrapper)
  return wrapper
}

// Insert-side wrapper mechanics (insertion half only — init + unwrap are
// deferred to the batch's init phase so all insertions land before any init
// hook fires): create a temp wrapper, insert it at the target position, set
// its innerHTML to the fragment. Whatever the fragment contains (including any
// top-level text nodes, which cannot carry anchors and are not tracked) is
// inserted as-is.
function insertFragment(container: Element, html: string, before: Node | null): HTMLElement {
  const wrapper = document.createElement('div')
  container.insertBefore(wrapper, before)
  wrapper.innerHTML = html
  return wrapper
}

// Position for a brand-new section (no existing element set): find the next
// sibling id (per allSectionIds order) that currently exists in the DOM and
// return its first element as the insertion anchor; null (append) when none
// exists.
function findInsertionAnchor(container: Element, sectionId: string, allSectionIds: string[]): Node | null {
  const sectionIndex = allSectionIds.indexOf(sectionId)
  for (let i = sectionIndex + 1; i < allSectionIds.length; i++) {
    const existing = queryOwnSet(container, allSectionIds[i])
    if (existing.length > 0) return existing[0]
  }
  return null
}

// Reorder element GROUPS (preserving intra-group order) to match
// allSectionIds. Untracked/unknown ids are never referenced here and are left
// wherever they sit. No lifecycle hooks fire — moved elements are the same
// nodes, never re-created.
//
// Accepted tradeoff (lpl-3-review L2): when the order differs at all, this
// re-appends EVERY tracked id's element set to the container tail in expected
// order rather than computing a minimal-move diff. It is O(n) DOM moves with
// listeners preserved (appendChild relocates, never re-serialises), and at
// realistic section counts the whole-set re-append is immaterial. A
// minimal-move diff would be tidier but is not worth the added complexity;
// current form is intentional, not an oversight.
function reorderSections(container: Element, allSectionIds: string[]): void {
  const trackedOrder = new Set(allSectionIds)
  const currentOrder: string[] = []
  const seen = new Set<string>()
  for (const child of Array.from(container.children)) {
    const id = child.getAttribute('data-section-id')
    if (id && trackedOrder.has(id) && !seen.has(id)) {
      seen.add(id)
      currentOrder.push(id)
    }
  }

  const expectedOrder = allSectionIds.filter(id => seen.has(id))
  const isOrdered = expectedOrder.every((id, i) => currentOrder[i] === id)
  if (isOrdered) return

  for (const id of expectedOrder) {
    for (const el of queryOwnSet(container, id)) {
      container.appendChild(el)
    }
  }
}

// Window-level cleanup for idempotent re-initialization.
// When the preview HTML is reloaded via document.write(), the browser's module
// cache may prevent re-execution of the module-level initPreview() call.
// Forcing re-execution (via cache-busted script URL) needs to clean up the
// previous instance's event handlers before setting up new ones.
interface SekWindow extends Window {
  __sekeditorPreviewCleanup?: () => void
  // Net-new, undefined-in-repo theme lifecycle hooks (FR7). The reference
  // implementation lives in the theme (lpl-4-1); this module only calls them.
  sekInit?: (container: HTMLElement) => void
  sekDestroy?: (container: HTMLElement) => void
  // Feature-detected only — never imported.
  jQuery?: (selector: unknown) => { trigger: (eventName: string) => unknown }
}

export function initPreview(): (() => void) | undefined {
  // Clean up any previous initialization (idempotent re-entry after reload)
  const sekWindow = window as SekWindow
  if (sekWindow.__sekeditorPreviewCleanup) {
    sekWindow.__sekeditorPreviewCleanup()
    sekWindow.__sekeditorPreviewCleanup = undefined
  }

  const configOrNull = readConfig()
  if (!configOrNull) return undefined
  const config = configOrNull

  let rendering = false
  let activeAbort: AbortController | null = null
  // Scroll target queued while a render is in-flight — flushed in finally block
  let queuedScrollTarget: string | null = null
  // Scroll target for an element that doesn't exist yet (e.g. newly added section
  // whose fragment hasn't arrived) — retried after the next update completes
  let pendingScrollTarget: string | null = null

  // Tracked-id universe: seeded from the container's direct-child anchors at
  // init (post-Phase-2, those are exactly the server-rendered top-level
  // sections — covers "user's first action is deleting a section"), grown on
  // every sek:update, never shrunk within a page lifetime. Removal only ever
  // targets ids in this set.
  const trackedIds = new Set<string>()
  const initialContainer = document.querySelector('[data-sek-sections]')
  if (initialContainer) {
    for (const child of Array.from(initialContainer.children)) {
      const id = child.getAttribute('data-section-id')
      if (id) trackedIds.add(id)
    }
  }

  function sendStatus(status: PreviewStatusMessage['status'], error?: string): void {
    const message: PreviewStatusMessage = { type: 'sek:status', status }
    if (error !== undefined) {
      message.error = error
    }
    window.parent.postMessage(message, config.adminOrigin)
  }

  function flushQueuedScroll(): void {
    const target = queuedScrollTarget ?? pendingScrollTarget
    queuedScrollTarget = null
    pendingScrollTarget = null
    if (target !== null) {
      requestAnimationFrame(() => {
        if (!executeScroll(target)) {
          // Element still doesn't exist — keep pending for next update
          pendingScrollTarget = target
        }
      })
    }
  }

  async function handleUpdate(msg: PreviewUpdateMessage): Promise<void> {
    // Abort any in-flight fetch so the latest update always wins
    activeAbort?.abort()
    const abort = new AbortController()
    activeAbort = abort

    rendering = true
    sendStatus('rendering')

    try {
      const response = await fetch(config.fragmentUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': config.nonce,
        },
        body: JSON.stringify({ sections: msg.sections }),
        signal: abort.signal,
      })

      if (!response.ok) {
        throw new Error(`Fragment request failed: ${response.status}`)
      }

      const data: FragmentsResponse = await response.json()

      // FR5's fragments channel: consume warnings emitted since lpl-2-1.
      for (const warning of data.warnings ?? []) {
        console.warn(`[SEK Preview] ${warning.message}`)
      }

      const allSectionIds = msg.allSectionIds

      // Grow the tracked-id universe — never remove ids within a page lifetime.
      if (allSectionIds) {
        for (const id of allSectionIds) trackedIds.add(id)
      }
      for (const id of Object.keys(data.fragments)) trackedIds.add(id)

      const container = document.querySelector('[data-sek-sections]')
      if (container) {
        let mutated = false

        // Remove: tracked ids no longer present in the current topology.
        // Untracked anchors are never candidates — they're never in trackedIds.
        const removeIds = new Set<string>()
        if (allSectionIds) {
          for (const id of trackedIds) {
            if (!allSectionIds.includes(id)) removeIds.add(id)
          }
        }

        // Partition fragment ids into update (existing element set present)
        // vs insert (no existing element set).
        const updateIds: string[] = []
        const insertIds: string[] = []
        for (const id of Object.keys(data.fragments)) {
          if (removeIds.has(id)) continue
          const existing = queryOwnSet(container, id)
          if (existing.length > 0) {
            updateIds.push(id)
          } else {
            insertIds.push(id)
          }
        }

        // Phase 1: ALL destroys — removals' outgoing sets + updates' outgoing
        // sets. Plain removals are fully torn down here (nothing depends on
        // their position). Update placeholders stay attached as position
        // markers for phase 2.
        for (const id of removeIds) {
          const elements = queryOwnSet(container, id)
          const wrapper = beginDestroy(container, elements)
          if (wrapper) {
            wrapper.remove()
            mutated = true
          }
        }

        const updatePlaceholders = new Map<string, HTMLElement>()
        for (const id of updateIds) {
          const elements = queryOwnSet(container, id)
          const wrapper = beginDestroy(container, elements)
          if (wrapper) {
            updatePlaceholders.set(id, wrapper)
          }
          mutated = true
        }

        // Phase 2: ALL removals/insertions. Updates insert their new set
        // immediately before their still-attached placeholder, then discard
        // the placeholder — this can never race against another section's
        // mutation because the placeholder is a dedicated node. Brand-new
        // inserts position via the live (freshly-queried) sibling search.
        const pendingWrappers: HTMLElement[] = []
        for (const id of updateIds) {
          const placeholder = updatePlaceholders.get(id)
          if (!placeholder) continue
          const newWrapper = insertFragment(container, data.fragments[id], placeholder)
          placeholder.remove()
          pendingWrappers.push(newWrapper)
        }
        if (allSectionIds) {
          for (const id of insertIds) {
            const anchor = findInsertionAnchor(container, id, allSectionIds)
            pendingWrappers.push(insertFragment(container, data.fragments[id], anchor))
            mutated = true
          }
        }

        // Phase 3: ALL inits — fire on the still-attached wrapper, then unwrap.
        // Boundary note (lpl-3-review L3): a brand-new section whose fragment is
        // text-only (the accepted top-level-text-node limitation) yields a
        // wrapper holding no element carrying the id, yet init still fires and
        // replaceWith(...childNodes) unwraps whatever is there — no crash. The
        // Phase-4 reference sekInit MUST therefore tolerate receiving a
        // container that holds no anchored section root (see the lpl-3-1
        // lifecycle-contract handoff).
        for (const wrapper of pendingWrappers) {
          fireLifecycle('init', wrapper)
          wrapper.replaceWith(...wrapper.childNodes)
        }

        // Phase 4: reorder groups to match allSectionIds. No lifecycle here.
        if (allSectionIds) {
          reorderSections(container, allSectionIds)
        }

        // jQuery post-load rider — once per batch that mutated (reorder-only
        // batches fire nothing).
        if (mutated) {
          const win = window as SekWindow
          if (typeof win.jQuery !== 'undefined') {
            win.jQuery(document.body).trigger('post-load')
          }
        }
      }

      sendStatus('ready')
    } catch (err) {
      // Silently ignore aborted fetches — a newer update superseded this one
      if (err instanceof DOMException && err.name === 'AbortError') return
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      console.error('[SEK Preview] Update failed:', errorMessage)
      sendStatus('error', errorMessage)
    } finally {
      // Only clear rendering state if this is still the active request
      if (activeAbort === abort) {
        activeAbort = null
        rendering = false
        flushQueuedScroll()
      }
    }
  }

  function handleScroll(sectionId: string): void {
    if (rendering) {
      queuedScrollTarget = sectionId
      return
    }
    if (!executeScroll(sectionId)) {
      // Element doesn't exist yet (scroll arrived before the fragment update).
      // Store as pending so it's retried after the next update completes.
      pendingScrollTarget = sectionId
    }
  }

  const messageHandler = (event: MessageEvent) => {
    if (event.origin !== config.adminOrigin) return

    const data = event.data as PreviewMessage | undefined
    if (!data?.type?.startsWith('sek:')) return

    switch (data.type) {
      case 'sek:update':
        void handleUpdate(data)
        break
      case 'sek:scroll':
        handleScroll(data.sectionId)
        break
    }
  }

  const clickHandler = (event: MouseEvent) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a')
    if (anchor) {
      event.preventDefault()
    }
  }

  window.addEventListener('message', messageHandler)
  document.addEventListener('click', clickHandler, true)
  window.onbeforeunload = function () { return false }
  sendStatus('ready')

  const cleanup = () => {
    window.removeEventListener('message', messageHandler)
    document.removeEventListener('click', clickHandler, true)
    window.onbeforeunload = null
  }

  sekWindow.__sekeditorPreviewCleanup = cleanup

  return cleanup
}

// Script is loaded as type="module" which defers execution until DOM is parsed
initPreview()
