import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useHistory } from '@/contexts/HistoryContext'
import { useConfig } from '@/contexts/ConfigContext'
import { extractSections } from '@/lib/valuesRecord'
import type { PreviewPanelHandle } from '@/components/PreviewPanel'
import type { SectionConfigField } from '@/types/index'
import type { PreviewSectionData, PreviewUpdateMessage, PreviewStatusMessage } from '@/preview/types'

export type PreviewStatus = 'idle' | 'debouncing' | 'rendering' | 'error'

export interface UsePreviewOptions {
  previewRef: React.RefObject<PreviewPanelHandle | null>
  previewDebounce?: number
  enabled?: boolean
}

interface UsePreviewReturn {
  status: PreviewStatus
  error: string | null
}

/**
 * Recursively walks config fields to find any with `triggersPreviewRefresh: true`.
 * Returns the set of root-level field handles that contain (or are) such fields.
 *
 * The dirty map keys produced by `buildAffectedPath` are always the top-level
 * field handle for non-section paths, so we need to map nested refresh fields
 * back to their root ancestor handle for matching.
 */
function collectRefreshHandles(fields: SectionConfigField[]): Set<string> {
  const result = new Set<string>()

  function hasRefreshField(field: SectionConfigField): boolean {
    if (field.triggersPreviewRefresh) return true
    if ('fields' in field && Array.isArray(field.fields)) {
      for (const child of field.fields as SectionConfigField[]) {
        if (hasRefreshField(child)) return true
      }
    }
    return false
  }

  for (const field of fields) {
    if (hasRefreshField(field)) {
      result.add(field.handle)
    }
  }

  return result
}

function isPreviewStatusMessage(data: unknown): data is PreviewStatusMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    (data as Record<string, unknown>).type === 'sek:status'
  )
}

// Content comparison for a single section's `values`, used to key dirty
// tracking by section id instead of array index (iteration-2 surface
// amendment). The reference check is the cheap common-case path: immer
// guarantees a stable `values` reference for any section untouched by an
// edit (updateFieldRecipe/moveSectionRecipe only produce a fresh reference
// along the actual write path), so a reorder — which only shifts array
// position — never trips it even though the index-based dirty map flags the
// shifted positions. The JSON fallback keeps the check correct if that
// reference-stability invariant is ever violated by a future data-layer
// change, or where a caller (e.g. a test) constructs a content-identical but
// referentially-distinct values object.
//
// Documented limitation (lpl-3-review L1): the JSON.stringify fallback is
// key-ORDER sensitive — two content-equal objects whose keys were inserted in
// different order stringify differently and compare unequal, spuriously
// re-including that section in the batch. This is inert in practice: the `===`
// fast path handles the immer common case, and immer preserves source key
// order along the write path, so the fallback only ever runs for
// referentially-distinct-but-content-identical objects that a caller
// constructs by hand. A maintainer who ever needs the fallback to hold across
// genuinely reordered keys must swap this for a key-order-insensitive deep
// compare (recursive sorted-key stringify or a structural equality helper).
function sectionValuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  return JSON.stringify(a) === JSON.stringify(b)
}

// Safety timeout: if the iframe doesn't respond within this window, reset status.
const RENDERING_TIMEOUT_MS = 10_000

export function usePreview({ previewRef, previewDebounce = 500, enabled = true }: UsePreviewOptions): UsePreviewReturn {
  const { values } = useEditorState()
  const { pointer, getDirtySectionsSince } = useHistory()
  const { config } = useConfig()

  const [status, setStatus] = useState<PreviewStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const lastPreviewPointerRef = useRef<number | null>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const renderingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusRef = useRef<PreviewStatus>('idle')
  // Id-keyed baseline for dirty tracking (iteration-2 surface amendment):
  // each entry is the `values` this hook most recently attributed to that
  // section id, either via the initial-ready seed or the last sendUpdate
  // that ran. Compared against the section's current `values` — by id, not
  // by array index — to decide whether that section belongs in the outgoing
  // sek:update message.
  const previousValuesByIdRef = useRef<Map<string, unknown>>(new Map())

  // Build a set of root-level field handles whose tree contains a
  // triggersPreviewRefresh field.  Walks tabs, tab children, and repeaters.
  const refreshFieldHandles = useMemo(
    () => collectRefreshHandles(config.fields),
    [config.fields]
  )

  // Helper: set status and keep ref in sync
  const setStatusSync = useCallback((s: PreviewStatus) => {
    statusRef.current = s
    setStatus(s)
  }, [])

  // Helper: set rendering status with safety timeout
  const setRendering = useCallback(() => {
    setStatusSync('rendering')
    if (renderingTimeoutRef.current !== null) {
      clearTimeout(renderingTimeoutRef.current)
    }
    renderingTimeoutRef.current = setTimeout(() => {
      renderingTimeoutRef.current = null
      // Only reset if still rendering — a successful ready may have arrived
      if (statusRef.current === 'rendering') {
        setStatusSync('idle')
      }
    }, RENDERING_TIMEOUT_MS)
  }, [setStatusSync])

  // Helper: clear rendering timeout (called when we receive a definitive status)
  const clearRenderingTimeout = useCallback(() => {
    if (renderingTimeoutRef.current !== null) {
      clearTimeout(renderingTimeoutRef.current)
      renderingTimeoutRef.current = null
    }
  }, [])

  const sendUpdate = useCallback(() => {
    if (!enabled) return
    const watermark = lastPreviewPointerRef.current
    if (watermark === null) return

    const dirtyMap = getDirtySectionsSince(watermark)
    if (dirtyMap.size === 0) {
      clearRenderingTimeout()
      setStatusSync('idle')
      return
    }

    // Check if any dirty path corresponds to a triggersPreviewRefresh field.
    // These are top-level fields (not inside sections), so their dirty map entry
    // has an empty set of indices.
    let needsFullReload = false
    for (const fieldHandle of dirtyMap.keys()) {
      if (refreshFieldHandles.has(fieldHandle)) {
        needsFullReload = true
        break
      }
    }

    if (needsFullReload) {
      lastPreviewPointerRef.current = pointer
      previewRef.current?.reload()
      setRendering()
      // reload() POSTs the current in-memory `values` (see PreviewPanel),
      // so the freshly-reloaded iframe reflects exactly this snapshot.
      // Reseed the id-keyed baseline to it now — otherwise the next
      // fragment update would diff against a pre-reload baseline and
      // needlessly re-include sections the reload already picked up.
      previousValuesByIdRef.current = new Map(extractSections(values).map(s => [s.id, s.values]))
      return
    }

    // Collect every currently known section (topology walk, unchanged by
    // this fix), then decide per-id whether that section actually belongs
    // in this batch by comparing its `values` against the baseline held for
    // that same id — not by trusting the array-index-based dirty map, which
    // flags a reorder's shifted positions even though reorder never changes
    // any section's content (iteration-2 surface amendment).
    const allSections = extractSections(values)
    const sectionData: PreviewSectionData[] = []
    for (const section of allSections) {
      const hasBaseline = previousValuesByIdRef.current.has(section.id)
      const baseline = previousValuesByIdRef.current.get(section.id)
      if (!hasBaseline || !sectionValuesEqual(baseline, section.values)) {
        sectionData.push({
          id: section.id,
          templatePath: section.templatePath ?? '',
          handle: section.handle,
          values: (section.values ?? {}) as Record<string, unknown>,
        })
      }
    }
    previousValuesByIdRef.current = new Map(allSections.map(s => [s.id, s.values]))

    // Always send the message even when sectionData is empty — allSectionIds
    // drives topology management (removing the last section needs
    // allSectionIds: []), and a reorder-only batch legitimately carries zero
    // per-section values entries.
    const message: PreviewUpdateMessage = {
      type: 'sek:update',
      sections: sectionData,
      allSectionIds: allSections.map(s => s.id),
    }

    previewRef.current?.sendMessage(message)
    setRendering()
  }, [enabled, values, pointer, getDirtySectionsSince, previewRef, refreshFieldHandles, setStatusSync, setRendering, clearRenderingTimeout])

  // Stable ref for sendUpdate so the debounce effect doesn't re-trigger
  // when sendUpdate's dependencies (pointer, etc.) change.
  const sendUpdateRef = useRef(sendUpdate)
  useEffect(() => {
    sendUpdateRef.current = sendUpdate
  }, [sendUpdate])

  // Debounce values changes
  useEffect(() => {
    if (!enabled) return
    // Don't start debouncing until the iframe has reported ready
    if (lastPreviewPointerRef.current === null) return

    // Don't overwrite 'rendering' with 'debouncing' — a render is already in
    // flight and will either resolve via sek:status or the safety timeout.
    // Still schedule the debounce timer so any new changes are picked up once
    // the current render completes.
    if (statusRef.current !== 'rendering') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: synchronous status update before scheduling debounce timer
      setStatusSync('debouncing')
    }
    debounceTimerRef.current = setTimeout(() => {
      sendUpdateRef.current()
    }, previewDebounce)

    return () => {
      if (debounceTimerRef.current !== null) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
    }
  }, [enabled, values, previewDebounce, setStatusSync])

  // Listen for status messages from the iframe
  useEffect(() => {
    if (!enabled) return

    const handler = (event: MessageEvent) => {
      // Defense-in-depth: only accept messages from our own origin.
      // Empty origin is allowed because same-page dispatches (and jsdom) use ''.
      if (event.origin !== '' && event.origin !== window.location.origin) return
      if (!isPreviewStatusMessage(event.data)) return

      const msg = event.data

      if (msg.status === 'ready') {
        clearRenderingTimeout()
        if (lastPreviewPointerRef.current === null) {
          // Initial ready: initialize watermark and seed the id-keyed
          // values baseline from what the iframe just rendered, so the
          // first genuine edit's fragment update reports only the
          // section(s) that actually changed, not the full initial set.
          lastPreviewPointerRef.current = pointer
          previousValuesByIdRef.current = new Map(extractSections(values).map(s => [s.id, s.values]))
        } else {
          // Successful fragment update: advance watermark
          lastPreviewPointerRef.current = pointer
          setStatusSync('idle')
          setError(null)
        }
      } else if (msg.status === 'rendering') {
        setRendering()
      } else if (msg.status === 'error') {
        clearRenderingTimeout()
        setStatusSync('error')
        setError(msg.error ?? 'Unknown preview error')
        // Don't advance pointer so next cycle retries dirty sections
      }
    }

    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [enabled, pointer, values, clearRenderingTimeout, setStatusSync, setRendering])

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
      if (renderingTimeoutRef.current !== null) {
        clearTimeout(renderingTimeoutRef.current)
        renderingTimeoutRef.current = null
      }
    }
  }, [])

  return { status, error }
}
