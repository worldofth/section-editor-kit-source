import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePreview, type UsePreviewOptions } from '@/hooks/usePreview'
import type { PreviewPanelHandle } from '@/components/PreviewPanel'

// --- Mocks ---

const mockSendMessage = vi.fn()
const mockReload = vi.fn()
const mockPreviewHandle: PreviewPanelHandle = {
  sendMessage: mockSendMessage,
  getIframe: () => null,
  reload: mockReload,
}

let mockSections: Array<{ id: string; handle: string; templatePath?: string; values?: Record<string, unknown> }> = []
let mockValues: Record<string, unknown> = { content: mockSections }
let mockPointer = -1
const mockGetDirtySectionsSince = vi.fn<(watermark: number) => Map<string, Set<number>>>(() => new Map())

interface MockFieldConfig {
  handle: string
  type: string
  triggersPreviewRefresh?: boolean
  fields?: MockFieldConfig[]
}
let mockConfigFields: MockFieldConfig[] = []

vi.mock('@/contexts/EditorStateContext', () => ({
  useEditorState: () => ({ values: mockValues }),
}))

vi.mock('@/contexts/HistoryContext', () => ({
  useHistory: () => ({
    pointer: mockPointer,
    getDirtySectionsSince: mockGetDirtySectionsSince,
  }),
}))

vi.mock('@/contexts/ConfigContext', () => ({
  useConfig: () => ({
    config: { fields: mockConfigFields },
  }),
}))

// --- Helpers ---

function createPreviewRef(handle: PreviewPanelHandle | null = mockPreviewHandle) {
  return { current: handle }
}

function fireStatusMessage(status: 'ready' | 'rendering' | 'error', error?: string) {
  const event = new MessageEvent('message', {
    data: { type: 'sek:status', status, ...(error ? { error } : {}) },
  })
  window.dispatchEvent(event)
}

function setup(opts: Partial<UsePreviewOptions> = {}) {
  const previewRef = opts.previewRef ?? createPreviewRef()
  return renderHook(() =>
    usePreview({
      previewRef: previewRef as React.RefObject<PreviewPanelHandle | null>,
      previewDebounce: opts.previewDebounce ?? 500,
    }),
  )
}

// --- Tests ---

describe('usePreview', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockSections = [
      { id: 'sec-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hello' } },
      { id: 'sec-2', handle: 'content', templatePath: 'sections/content.blade.php', values: { body: 'World' } },
    ]
    mockValues = { content: mockSections }
    mockPointer = -1
    mockConfigFields = [
      { handle: 'content', type: 'sections' },
    ]
    mockSendMessage.mockClear()
    mockReload.mockClear()
    mockGetDirtySectionsSince.mockClear()
    mockGetDirtySectionsSince.mockReturnValue(new Map())
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('starts with idle status and no error', () => {
    const { result } = setup()
    expect(result.current.status).toBe('idle')
    expect(result.current.error).toBeNull()
  })

  it('does not send updates before iframe is ready', () => {
    setup()
    act(() => { vi.advanceTimersByTime(1000) })
    expect(mockSendMessage).not.toHaveBeenCalled()
  })

  it('initializes watermark on first sek:ready message', () => {
    mockPointer = 2
    const { result } = setup()

    act(() => { fireStatusMessage('ready') })

    // After ready, status should still be idle (initial ready doesn't change status)
    expect(result.current.status).toBe('idle')
  })

  it('debounces updates and sends after delay', () => {
    mockPointer = 0

    const { rerender } = setup({ previewDebounce: 300 })

    // Simulate iframe ready
    act(() => { fireStatusMessage('ready') })

    // Now trigger a sections change: sec-1's values actually change; sec-2
    // keeps its original object reference (untouched, as immer would leave it).
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))

    // Trigger re-render to simulate sections change
    mockSections = [
      { ...mockSections[0], values: { title: 'Hello Edited' } },
      mockSections[1],
    ]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    // Should not have sent immediately
    expect(mockSendMessage).not.toHaveBeenCalled()

    // Advance past debounce
    act(() => { vi.advanceTimersByTime(300) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'sek:update',
      sections: [
        {
          id: 'sec-1',
          templatePath: 'sections/hero.blade.php',
          handle: 'hero',
          values: { title: 'Hello Edited' },
        },
      ],
      allSectionIds: ['sec-1', 'sec-2'],
    })
  })

  it('resets debounce timer on rapid changes', () => {
    mockPointer = 0
    const { rerender } = setup({ previewDebounce: 300 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    // Advance 200ms (less than 300ms debounce)
    act(() => { vi.advanceTimersByTime(200) })
    expect(mockSendMessage).not.toHaveBeenCalled()

    // Trigger another change
    mockPointer = 2
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    // Advance another 200ms (400ms total, but only 200ms since last change)
    act(() => { vi.advanceTimersByTime(200) })
    expect(mockSendMessage).not.toHaveBeenCalled()

    // Advance remaining 100ms
    act(() => { vi.advanceTimersByTime(100) })
    expect(mockSendMessage).toHaveBeenCalledTimes(1)
  })

  it('includes only dirty sections in the message', () => {
    mockPointer = 0
    const { rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    // Only sec-2's values actually change; sec-1 keeps its original reference.
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([1])]]))
    mockSections = [
      mockSections[0],
      { ...mockSections[1], values: { body: 'World Edited' } },
    ]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'sek:update',
      sections: [
        {
          id: 'sec-2',
          templatePath: 'sections/content.blade.php',
          handle: 'content',
          values: { body: 'World Edited' },
        },
      ],
      allSectionIds: ['sec-1', 'sec-2'],
    })
  })

  it('advances watermark on successful sek:ready after update', () => {
    mockPointer = 0
    const { rerender } = setup({ previewDebounce: 100 })

    // Initial ready at pointer 0
    act(() => { fireStatusMessage('ready') })

    // Trigger update
    mockPointer = 2
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)

    // Iframe reports success
    act(() => { fireStatusMessage('ready') })

    // Now getDirtySectionsSince should be called with the new pointer
    // Trigger another change
    mockPointer = 3
    mockGetDirtySectionsSince.mockReturnValue(new Map())
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    // getDirtySectionsSince was called with watermark=2 (the pointer at success time)
    const lastCall = mockGetDirtySectionsSince.mock.calls[mockGetDirtySectionsSince.mock.calls.length - 1]
    expect(lastCall[0]).toBe(2)
  })

  it('does not advance watermark on sek:error', () => {
    mockPointer = 0
    const { result, rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    // Trigger update
    mockPointer = 2
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    // Iframe reports error
    act(() => { fireStatusMessage('error', 'Render failed') })

    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe('Render failed')

    // Trigger another change - getDirtySectionsSince should still use old watermark (0)
    mockPointer = 3
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0, 1])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    const lastCall = mockGetDirtySectionsSince.mock.calls[mockGetDirtySectionsSince.mock.calls.length - 1]
    expect(lastCall[0]).toBe(0)
  })

  it('sets status to rendering when update is sent', () => {
    mockPointer = 0
    const { result, rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    act(() => { vi.advanceTimersByTime(100) })

    expect(result.current.status).toBe('rendering')
  })

  it('sets status to debouncing while waiting', () => {
    mockPointer = 0
    const { result, rerender } = setup({ previewDebounce: 300 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    expect(result.current.status).toBe('debouncing')
  })

  it('handles sections with missing templatePath gracefully', () => {
    mockPointer = 0
    mockSections = [
      { id: 'sec-1', handle: 'hero', values: { title: 'Hello' } },
    ]
    mockValues = { content: mockSections }
    const { rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [{ ...mockSections[0], values: { title: 'Hello Edited' } }]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'sek:update',
      sections: [
        {
          id: 'sec-1',
          templatePath: '',
          handle: 'hero',
          values: { title: 'Hello Edited' },
        },
      ],
      allSectionIds: ['sec-1'],
    })
  })

  it('does not send when dirty set is empty', () => {
    mockPointer = 0
    const { result, rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map())
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).not.toHaveBeenCalled()
    expect(result.current.status).toBe('idle')
  })

  it('clears timer and listener on unmount', () => {
    mockPointer = 0
    const { unmount, rerender } = setup({ previewDebounce: 300 })

    act(() => { fireStatusMessage('ready') })

    // Start a debounce
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })

    // Unmount before timer fires
    unmount()

    // Timer should not fire
    act(() => { vi.advanceTimersByTime(300) })
    expect(mockSendMessage).not.toHaveBeenCalled()

    // Message event should not cause issues
    act(() => { fireStatusMessage('ready') })
    // No error thrown = success
  })

  it('ignores non-preview messages', () => {
    const { result } = setup()

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'unrelated:message', status: 'ready' },
        }),
      )
    })

    expect(result.current.status).toBe('idle')
  })

  it('includes allSectionIds in update messages', () => {
    mockPointer = 0
    mockSections = [
      { id: 'alpha', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
      { id: 'beta', handle: 'content', templatePath: 'sections/content.blade.php', values: {} },
      { id: 'gamma', handle: 'footer', templatePath: 'sections/footer.blade.php', values: {} },
    ]
    mockValues = { content: mockSections }
    const { rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    const message = mockSendMessage.mock.calls[0][0]
    expect(message.allSectionIds).toEqual(['alpha', 'beta', 'gamma'])
  })

  it('sends update with empty sections when all sections are removed', () => {
    mockPointer = 0
    const { rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    // Remove all sections — dirty indices point to now-removed positions
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0, 1])]]))
    mockSections = []
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    // Should still send with allSectionIds: [] so iframe can remove stale DOM
    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'sek:update',
      sections: [],
      allSectionIds: [],
    })
  })

  it('collects allSectionIds from multiple sections fields', () => {
    const mainSections = [
      { id: 'main-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hi' } },
      { id: 'main-2', handle: 'cta', templatePath: 'sections/cta.blade.php', values: { label: 'Go' } },
    ]
    const sidebarSections = [
      { id: 'side-1', handle: 'widget', templatePath: 'sections/widget.blade.php', values: { text: 'A' } },
    ]
    mockValues = { main: mainSections, sidebar: sidebarSections }
    mockPointer = 0

    const { rerender } = setup({ previewDebounce: 100 })
    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['main', new Set([0])]]))
    mockValues = { main: [...mainSections], sidebar: [...sidebarSections] }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    const message = mockSendMessage.mock.calls[0][0]
    expect(message.allSectionIds).toEqual(['main-1', 'main-2', 'side-1'])
  })

  it('only sends dirty sections from the affected field when multiple sections fields exist', () => {
    const mainSections = [
      { id: 'main-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hi' } },
      { id: 'main-2', handle: 'cta', templatePath: 'sections/cta.blade.php', values: { label: 'Go' } },
    ]
    const sidebarSections = [
      { id: 'side-1', handle: 'widget', templatePath: 'sections/widget.blade.php', values: { text: 'A' } },
      { id: 'side-2', handle: 'ad', templatePath: 'sections/ad.blade.php', values: { slot: 'top' } },
    ]
    mockValues = { main: mainSections, sidebar: sidebarSections }
    mockPointer = 0

    const { rerender } = setup({ previewDebounce: 100 })
    act(() => { fireStatusMessage('ready') })

    // Only side-2's values actually change; every other section keeps its
    // original object reference.
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['sidebar', new Set([1])]]))
    mockValues = {
      main: mainSections,
      sidebar: [sidebarSections[0], { ...sidebarSections[1], values: { slot: 'bottom' } }],
    }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'sek:update',
      sections: [
        {
          id: 'side-2',
          templatePath: 'sections/ad.blade.php',
          handle: 'ad',
          values: { slot: 'bottom' },
        },
      ],
      allSectionIds: ['main-1', 'main-2', 'side-1', 'side-2'],
    })
  })

  it('sends dirty sections from multiple fields in the same update', () => {
    const mainSections = [
      { id: 'main-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hi' } },
    ]
    const sidebarSections = [
      { id: 'side-1', handle: 'widget', templatePath: 'sections/widget.blade.php', values: { text: 'A' } },
    ]
    mockValues = { main: mainSections, sidebar: sidebarSections }
    mockPointer = 0

    const { rerender } = setup({ previewDebounce: 100 })
    act(() => { fireStatusMessage('ready') })

    // Both fields' sole section actually changes.
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([
      ['main', new Set([0])],
      ['sidebar', new Set([0])],
    ]))
    mockValues = {
      main: [{ ...mainSections[0], values: { title: 'Hi Edited' } }],
      sidebar: [{ ...sidebarSections[0], values: { text: 'A Edited' } }],
    }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    const message = mockSendMessage.mock.calls[0][0]
    expect(message.sections).toEqual([
      {
        id: 'main-1',
        templatePath: 'sections/hero.blade.php',
        handle: 'hero',
        values: { title: 'Hi Edited' },
      },
      {
        id: 'side-1',
        templatePath: 'sections/widget.blade.php',
        handle: 'widget',
        values: { text: 'A Edited' },
      },
    ])
    expect(message.allSectionIds).toEqual(['main-1', 'side-1'])
  })

  it('skips non-section values when computing allSectionIds', () => {
    const mainSections = [
      { id: 'main-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
    ]
    // Mix sections with scalar values
    mockValues = { title: 'Page Title', main: mainSections, enabled: 'true' }
    mockPointer = 0

    const { rerender } = setup({ previewDebounce: 100 })
    act(() => { fireStatusMessage('ready') })

    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['main', new Set([0])]]))
    mockValues = { title: 'Page Title', main: [...mainSections], enabled: 'true' }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })

    expect(mockSendMessage).toHaveBeenCalledTimes(1)
    const message = mockSendMessage.mock.calls[0][0]
    expect(message.allSectionIds).toEqual(['main-1'])
  })

  it('clears error on successful ready after error', () => {
    mockPointer = 0
    const { result, rerender } = setup({ previewDebounce: 100 })

    act(() => { fireStatusMessage('ready') })

    // Trigger update + error
    mockPointer = 1
    mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
    mockSections = [...mockSections]
    mockValues = { content: mockSections }
    act(() => { rerender() })
    act(() => { vi.advanceTimersByTime(100) })
    act(() => { fireStatusMessage('error', 'Failed') })

    expect(result.current.error).toBe('Failed')

    // Now success
    act(() => { fireStatusMessage('ready') })

    expect(result.current.status).toBe('idle')
    expect(result.current.error).toBeNull()
  })

  describe('nested compound/tabs values', () => {
    it('finds sections nested inside a tabs compound object', () => {
      const nestedSections = [
        { id: 'nested-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hi' } },
        { id: 'nested-2', handle: 'cta', templatePath: 'sections/cta.blade.php', values: { label: 'Go' } },
      ]
      mockValues = {
        page_tabs: {
          __kind: 'tabs',
          content_tab: {
            content: nestedSections,
          },
          settings_tab: {
            bg_color: '#fff',
          },
        },
      }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Dirty map uses the sections field handle 'content', not the compound handle 'page_tabs'.
      // nested-1's values actually change; nested-2 keeps its original reference.
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockValues = {
        page_tabs: {
          __kind: 'tabs',
          content_tab: {
            content: [{ ...nestedSections[0], values: { title: 'Hi Edited' } }, nestedSections[1]],
          },
          settings_tab: {
            bg_color: '#fff',
          },
        },
      }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      const message = mockSendMessage.mock.calls[0][0]
      expect(message.sections).toEqual([
        {
          id: 'nested-1',
          templatePath: 'sections/hero.blade.php',
          handle: 'hero',
          values: { title: 'Hi Edited' },
        },
      ])
      expect(message.allSectionIds).toEqual(['nested-1', 'nested-2'])
    })

    it('collects sections from both flat and nested positions', () => {
      const flatSections = [
        { id: 'flat-1', handle: 'widget', templatePath: 'sections/widget.blade.php', values: { text: 'A' } },
      ]
      const nestedSections = [
        { id: 'nested-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hi' } },
      ]
      mockValues = {
        sidebar: flatSections,
        page_tabs: {
          __kind: 'tabs',
          content_tab: {
            content: nestedSections,
          },
        },
      }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Both sections' values actually change.
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([
        ['sidebar', new Set([0])],
        ['content', new Set([0])],
      ]))
      mockValues = {
        sidebar: [{ ...flatSections[0], values: { text: 'A Edited' } }],
        page_tabs: {
          __kind: 'tabs',
          content_tab: {
            content: [{ ...nestedSections[0], values: { title: 'Hi Edited' } }],
          },
        },
      }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      const message = mockSendMessage.mock.calls[0][0]
      expect(message.allSectionIds).toEqual(['flat-1', 'nested-1'])
      expect(message.sections).toHaveLength(2)
    })
  })

  // Iteration-2 surface amendment: dirty-tracking is keyed by section id
  // (compare each section's `values` against the baseline held for that
  // same id), not by the array index `getDirtySectionsSince` reports. A
  // reorder always flags both endpoints' indices dirty (moveSection's
  // affectedPaths), so these scenarios prove selection no longer trusts
  // that index-based signal for deciding WHICH sections' values to send.
  describe('id-keyed dirty tracking (reorder vs content change)', () => {
    it('reorder-only: swapped positions produce zero per-section values entries', () => {
      mockPointer = 0
      const { rerender } = setup({ previewDebounce: 100 })

      act(() => { fireStatusMessage('ready') })

      // Swap sec-1 and sec-2's positions — same section object references
      // (immer would never re-create untouched values on a pure move), but
      // the dirty map flags both endpoints per moveSection's affectedPaths.
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0, 1])]]))
      mockSections = [mockSections[1], mockSections[0]]
      mockValues = { content: mockSections }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).toHaveBeenCalledWith({
        type: 'sek:update',
        sections: [],
        allSectionIds: ['sec-2', 'sec-1'],
      })
    })

    it('mixed reorder+edit: only the section whose values actually changed is sent', () => {
      mockPointer = 0
      const { rerender } = setup({ previewDebounce: 100 })

      act(() => { fireStatusMessage('ready') })

      // Swap positions AND edit sec-2's values in the same batch — sec-1
      // keeps its original reference, sec-2 gets a genuinely new one.
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0, 1])]]))
      mockSections = [
        { ...mockSections[1], values: { body: 'World Edited' } },
        mockSections[0],
      ]
      mockValues = { content: mockSections }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).toHaveBeenCalledWith({
        type: 'sek:update',
        sections: [
          {
            id: 'sec-2',
            templatePath: 'sections/content.blade.php',
            handle: 'content',
            values: { body: 'World Edited' },
          },
        ],
        allSectionIds: ['sec-2', 'sec-1'],
      })
    })

    it('unchanged single-section update: content-identical values (fresh reference) are not resent', () => {
      mockPointer = 0
      const { rerender } = setup({ previewDebounce: 100 })

      act(() => { fireStatusMessage('ready') })

      // Dirty map flags index 0 (e.g. a no-op field-blur push), but sec-1's
      // values are byte-identical to its baseline — a freshly-constructed
      // object, not the original reference, exercising the JSON-equality
      // fallback rather than the `===` fast path.
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockSections = [
        { id: 'sec-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hello' } },
        mockSections[1],
      ]
      mockValues = { content: mockSections }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).toHaveBeenCalledWith({
        type: 'sek:update',
        sections: [],
        allSectionIds: ['sec-1', 'sec-2'],
      })
    })
  })

  describe('rendering timeout', () => {
    it('resets status to idle after 10s if iframe never responds', () => {
      mockPointer = 0
      const { result, rerender } = setup({ previewDebounce: 100 })

      act(() => { fireStatusMessage('ready') })

      // Trigger an update that sets status to rendering
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockSections = [...mockSections]
      mockValues = { content: mockSections }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')

      // Do NOT send sek:status ready — simulate broken iframe
      // Advance 10 seconds
      act(() => { vi.advanceTimersByTime(10_000) })

      expect(result.current.status).toBe('idle')
    })

    it('does not reset if iframe responds with ready before timeout', () => {
      mockPointer = 0
      const { result, rerender } = setup({ previewDebounce: 100 })

      act(() => { fireStatusMessage('ready') })

      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockSections = [...mockSections]
      mockValues = { content: mockSections }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')

      // Iframe responds after 2 seconds
      act(() => { vi.advanceTimersByTime(2_000) })
      act(() => { fireStatusMessage('ready') })

      expect(result.current.status).toBe('idle')

      // Advance past original timeout — should still be idle (not reset again)
      act(() => { vi.advanceTimersByTime(8_000) })

      expect(result.current.status).toBe('idle')
    })

    it('resets rendering timeout on full reload', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { result, rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')

      // Do NOT respond — advance 10 seconds
      act(() => { vi.advanceTimersByTime(10_000) })

      expect(result.current.status).toBe('idle')
    })
  })

  describe('status lifecycle after full reload', () => {
    it('returns to idle when iframe posts ready after full reload', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { result, rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Trigger full reload
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')
      expect(mockReload).toHaveBeenCalledTimes(1)

      // Iframe posts ready after reload completes
      act(() => { fireStatusMessage('ready') })

      expect(result.current.status).toBe('idle')
    })

    it('sends fragment updates after full reload completes', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { result, rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Step 1: Trigger full reload via triggersPreviewRefresh field
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')
      expect(mockReload).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).not.toHaveBeenCalled()

      // Step 2: Iframe posts ready after reload completes
      act(() => { fireStatusMessage('ready') })
      expect(result.current.status).toBe('idle')

      // Step 3: Make a section edit (heading change) — this should trigger
      // a fragment update, not be stuck
      mockPointer = 2
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockSections = [
        { id: 'sec-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Updated' } },
        { id: 'sec-2', handle: 'content', templatePath: 'sections/content.blade.php', values: { body: 'World' } },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })

      // Should be debouncing, not stuck
      expect(result.current.status).toBe('debouncing')

      // Step 4: Debounce fires — fragment update should be sent
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'sek:update',
          sections: [
            expect.objectContaining({ id: 'sec-1', values: { title: 'Updated' } }),
          ],
        }),
      )
      expect(result.current.status).toBe('rendering')
    })

    it('does not overwrite rendering with debouncing when values change during reload', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { result, rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Trigger full reload
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')

      // Values change while reload is in flight
      mockPointer = 2
      mockSections = [...mockSections]
      mockValues = { content: mockSections, pageTitle: 'Hello World!' }
      act(() => { rerender() })

      // Status should NOT be overwritten to 'debouncing'
      expect(result.current.status).toBe('rendering')
    })
  })

  describe('triggersPreviewRefresh', () => {
    it('calls reload instead of sendMessage when a triggersPreviewRefresh field changes', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Dirty map includes the triggersPreviewRefresh field
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockReload).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).not.toHaveBeenCalled()
    })

    it('sends fragment update for normal section field changes (not triggersPreviewRefresh)', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Only a section field is dirty (not triggersPreviewRefresh)
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['content', new Set([0])]]))
      mockSections = [...mockSections]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockSendMessage).toHaveBeenCalledTimes(1)
      expect(mockReload).not.toHaveBeenCalled()
    })

    it('debounces reload — rapid changes to a refresh field only trigger one reload', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'H' }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 300 })
      act(() => { fireStatusMessage('ready') })

      // First change
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'He' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })
      expect(mockReload).not.toHaveBeenCalled()

      // Second change before debounce expires
      mockPointer = 2
      mockValues = { content: mockSections, pageTitle: 'Hel' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })
      expect(mockReload).not.toHaveBeenCalled()

      // Debounce fires after 300ms from last change
      act(() => { vi.advanceTimersByTime(200) })
      expect(mockReload).toHaveBeenCalledTimes(1)
    })

    it('uses full reload when both a refresh field and a section field change in the same batch', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Both a section and a triggersPreviewRefresh field are dirty
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([
        ['content', new Set([0])],
        ['pageTitle', new Set()],
      ]))
      mockSections = [...mockSections]
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      // Full reload takes precedence
      expect(mockReload).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).not.toHaveBeenCalled()
    })

    it('calls reload when a triggersPreviewRefresh field is nested inside tabs', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        {
          handle: 'page_tabs',
          type: 'tabs',
          fields: [
            {
              handle: 'settings_tab',
              type: 'tab',
              fields: [
                { handle: 'bg_color', type: 'color', triggersPreviewRefresh: true },
              ],
            },
          ],
        },
      ]
      mockValues = { content: mockSections, page_tabs: { settings_tab: { bg_color: '#fff' } } }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      // Dirty map key is the root-level handle 'page_tabs' (buildAffectedPath behaviour)
      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['page_tabs', new Set()]]))
      mockValues = { content: mockSections, page_tabs: { settings_tab: { bg_color: '#000' } } }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockReload).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).not.toHaveBeenCalled()
    })

    it('calls reload when a triggersPreviewRefresh field is nested inside a repeater', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        {
          handle: 'items',
          type: 'repeater',
          fields: [
            { handle: 'color', type: 'color', triggersPreviewRefresh: true },
          ],
        },
      ]
      mockValues = { content: mockSections, items: [{ color: '#fff' }] }
      mockPointer = 0

      const { rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['items', new Set()]]))
      mockValues = { content: mockSections, items: [{ color: '#000' }] }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(mockReload).toHaveBeenCalledTimes(1)
      expect(mockSendMessage).not.toHaveBeenCalled()
    })

    it('sets status to rendering after triggersPreviewRefresh reload', () => {
      mockConfigFields = [
        { handle: 'content', type: 'sections' },
        { handle: 'pageTitle', type: 'text', triggersPreviewRefresh: true },
      ]
      mockValues = { content: mockSections, pageTitle: 'Hello' }
      mockPointer = 0

      const { result, rerender } = setup({ previewDebounce: 100 })
      act(() => { fireStatusMessage('ready') })

      mockPointer = 1
      mockGetDirtySectionsSince.mockReturnValue(new Map([['pageTitle', new Set()]]))
      mockValues = { content: mockSections, pageTitle: 'Hello World' }
      act(() => { rerender() })
      act(() => { vi.advanceTimersByTime(100) })

      expect(result.current.status).toBe('rendering')
    })
  })
})
