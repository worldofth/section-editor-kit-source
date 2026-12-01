/**
 * Cross-field undo/redo integration tests.
 *
 * Exercises undo/redo across multiple field types and section operations:
 * 1. Text coalescing (rapid keystrokes merge into 1 step)
 * 2. Coalescing break on path change (different fields = separate steps)
 * 3. Selection field discrete steps (with >500ms gaps between changes)
 * 4. Compound field sub-field independence (link label vs URL = separate keys)
 * 5. Section operations round-trip (add, remove, duplicate, move)
 * 6. Branch discard (new edit after undo discards redo branch)
 * 7. Section removal undo preserves UUID (restored section keeps original id)
 * 8. setValues clears history (Load Sample / Reset wipes undo stack)
 * 9. Ring buffer limit (oldest entries evicted when limit exceeded)
 * 10. goToEntry navigation (jump to arbitrary history entry via aggregate patches)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { HistoryProvider, useHistory, historyLimit } from '@/contexts/HistoryContext'
import type { SectionConfig, Section } from '@/types/index'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

// ---------------------------------------------------------------------------
// Mock config: hero section with text, select, and link fields
// ---------------------------------------------------------------------------

const mockHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
    {
      handle: 'alignment',
      label: 'Alignment',
      type: 'select',
      options: {
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Center', value: 'center' },
          { label: 'Right', value: 'right' },
        ],
      },
    },
    {
      handle: 'cta',
      label: 'CTA Link',
      type: 'link',
    },
  ],
}

const mockButtonSection: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'elements',
  templatePath: 'sections/button.blade.php',
  fields: [
    { handle: 'text', label: 'Button Text', type: 'text' },
  ],
}

const mockConfig = configOf([mockHeroSection, mockButtonSection])

// ---------------------------------------------------------------------------
// Provider wrapper and test hook
// ---------------------------------------------------------------------------

function createWrapper(initialSections: Section[] = []) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ConfigProvider config={mockConfig}>
        <EditorStateProvider initialValues={valuesOf(initialSections)}>
          <HistoryProvider>{children}</HistoryProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )
  }
}

function useTestHooks() {
  const editor = useEditorState()
  const history = useHistory()
  return { editor, history }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('UndoRedo integration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // =========================================================================
  // 1. Text coalescing
  // =========================================================================

  describe('text coalescing', () => {
    it('merges rapid character-by-character typing into 1 undo step', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Simulate typing "hello" one character at a time with <500ms gaps
      const chars = ['h', 'he', 'hel', 'hell', 'hello']
      for (const partial of chars) {
        act(() => {
          result.current.editor.updateField(['content', 0, 'heading'], partial)
        })
        vi.advanceTimersByTime(100) // 100ms between keystrokes
      }

      // All 5 updates share the same coalescingKey ('field:0.heading')
      // and fall within the 500ms coalesce window, so they merge into 1 entry
      expect(result.current.history.entries).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('hello')

      // Undo should restore the empty string
      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('')
      expect(result.current.history.canUndo).toBe(false)
    })
  })

  // =========================================================================
  // 2. Coalescing break on path change
  // =========================================================================

  describe('coalescing break on path change', () => {
    it('creates separate undo steps when switching between fields', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: '', subheading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Type in field A (heading)
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'Title')
      })
      vi.advanceTimersByTime(100)

      // Type in field B (subheading) — different coalescingKey
      act(() => {
        result.current.editor.updateField(['content', 0, 'subheading'], 'Subtitle')
      })

      // Two separate entries because coalescingKeys differ:
      // 'field:0.heading' vs 'field:0.subheading'
      expect(result.current.history.entries).toHaveLength(2)

      // Undo first: subheading reverts
      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)[0].values?.subheading).toBe('')
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Title')

      // Undo second: heading reverts
      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('')
    })
  })

  // =========================================================================
  // 3. Selection field discrete steps
  // =========================================================================

  describe('selection field discrete steps', () => {
    it('produces 3 separate undo steps when select changes are >500ms apart', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { alignment: 'left' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Change 1: left -> center
      act(() => {
        result.current.editor.updateField(['content', 0, 'alignment'], 'center')
      })
      vi.advanceTimersByTime(600) // Past coalesce window

      // Change 2: center -> right
      act(() => {
        result.current.editor.updateField(['content', 0, 'alignment'], 'right')
      })
      vi.advanceTimersByTime(600)

      // Change 3: right -> left
      act(() => {
        result.current.editor.updateField(['content', 0, 'alignment'], 'left')
      })

      expect(result.current.history.entries).toHaveLength(3)

      // Undo all three
      act(() => { result.current.history.undo() })
      expect(sectionsOf(result.current.editor.values)[0].values?.alignment).toBe('right')

      act(() => { result.current.history.undo() })
      expect(sectionsOf(result.current.editor.values)[0].values?.alignment).toBe('center')

      act(() => { result.current.history.undo() })
      expect(sectionsOf(result.current.editor.values)[0].values?.alignment).toBe('left')

      expect(result.current.history.canUndo).toBe(false)
    })
  })

  // =========================================================================
  // 4. Compound field sub-field independence
  // =========================================================================

  describe('compound field sub-field independence', () => {
    it('treats link label and link URL as separate undo steps', () => {
      const initial: Section[] = [
        {
          id: 's1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: {
            cta: { label: '', type: 'url', value: '', target: '_self' },
          },
        },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Update link label (path: [0, 'cta', 'label'])
      act(() => {
        result.current.editor.updateField(['content', 0, 'cta', 'label'], 'Click me')
      })
      vi.advanceTimersByTime(100)

      // Update link URL (path: [0, 'cta', 'value'])
      act(() => {
        result.current.editor.updateField(['content', 0, 'cta', 'value'], 'https://example.com')
      })

      // coalescingKeys differ: 'field:0.cta.label' vs 'field:0.cta.value'
      expect(result.current.history.entries).toHaveLength(2)

      // Undo URL change
      act(() => {
        result.current.history.undo()
      })
      const ctaAfterUndoUrl = sectionsOf(result.current.editor.values)[0].values?.cta as Record<string, unknown>
      expect(ctaAfterUndoUrl.value).toBe('')
      expect(ctaAfterUndoUrl.label).toBe('Click me')

      // Undo label change
      act(() => {
        result.current.history.undo()
      })
      const ctaAfterUndoLabel = sectionsOf(result.current.editor.values)[0].values?.cta as Record<string, unknown>
      expect(ctaAfterUndoLabel.label).toBe('')
    })
  })

  // =========================================================================
  // 5. Section operations round-trip
  // =========================================================================

  describe('section operations round-trip', () => {
    it('add section -> undo (removed) -> redo (restored with same data)', () => {
      const { result } = renderHook(useTestHooks, { wrapper: createWrapper([]) })

      act(() => {
        result.current.editor.addSection(['content'], 'hero')
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      const addedHandle = sectionsOf(result.current.editor.values)[0].handle

      // Undo: section removed
      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)).toHaveLength(0)

      // Redo: section restored
      act(() => {
        result.current.history.redo()
      })
      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].handle).toBe(addedHandle)
    })

    it('remove section -> undo (restored)', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Saved' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.removeSection(['content'],0)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(0)

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Saved')
    })

    it('duplicate section -> undo (duplicate removed)', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.duplicateSection(['content'],0)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[1].values?.heading).toBe('Original')

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
    })

    it('move section -> undo (positions restored)', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'First' } },
        { id: 's2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Second' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Move section 0 to position 1
      act(() => {
        result.current.editor.moveSection(['content'],0, 1)
      })

      expect(sectionsOf(result.current.editor.values)[0].handle).toBe('button')
      expect(sectionsOf(result.current.editor.values)[1].handle).toBe('hero')

      // Undo: original order restored
      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)[0].handle).toBe('hero')
      expect(sectionsOf(result.current.editor.values)[1].handle).toBe('button')
    })

    it('section operations never coalesce even within 500ms', () => {
      const { result } = renderHook(useTestHooks, { wrapper: createWrapper([]) })

      act(() => {
        result.current.editor.addSection(['content'], 'hero')
      })
      vi.advanceTimersByTime(50) // Well within coalesce window

      act(() => {
        result.current.editor.addSection(['content'], 'button')
      })

      // Despite being within the coalesce window, section ops never coalesce
      expect(result.current.history.entries).toHaveLength(2)
    })
  })

  // =========================================================================
  // 6. Branch discard
  // =========================================================================

  describe('branch discard', () => {
    it('push A, push B, undo, push C -> redo unavailable, history is [A, C]', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Push A
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'A')
      })
      vi.advanceTimersByTime(600)

      // Push B
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'B')
      })
      vi.advanceTimersByTime(600)

      expect(result.current.history.entries).toHaveLength(2)

      // Undo (back to A)
      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('A')
      expect(result.current.history.canRedo).toBe(true)

      // Push C (discards B from redo branch)
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'C')
      })

      expect(result.current.history.canRedo).toBe(false)
      expect(result.current.history.entries).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('C')

      // Verify the entries are A and C
      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('A')

      act(() => {
        result.current.history.undo()
      })
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('')
      expect(result.current.history.canUndo).toBe(false)
    })
  })

  // =========================================================================
  // 7. Section removal undo preserves UUID
  // =========================================================================

  describe('section removal undo preserves UUID', () => {
    it('undo of section removal restores original section with same id', () => {
      const initial: Section[] = [
        { id: 'uuid-hero-123', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Hello' } },
        { id: 'uuid-button-456', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Click' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Capture original section identity
      const originalId = sectionsOf(result.current.editor.values)[0].id
      const originalHandle = sectionsOf(result.current.editor.values)[0].handle
      const originalValues = sectionsOf(result.current.editor.values)[0].values

      // Remove first section
      act(() => {
        result.current.editor.removeSection(['content'],0)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].id).toBe('uuid-button-456')

      // Undo the removal
      act(() => {
        result.current.history.undo()
      })

      // Restored section must have the exact same id, handle, and values
      expect(sectionsOf(result.current.editor.values)).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[0].id).toBe(originalId)
      expect(sectionsOf(result.current.editor.values)[0].handle).toBe(originalHandle)
      expect(sectionsOf(result.current.editor.values)[0].values).toEqual(originalValues)
    })
  })

  // =========================================================================
  // 8. setValues clears history
  // =========================================================================

  describe('setValues clears history', () => {
    it('calling setValues resets history entries and pointer', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Build up some history
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'A')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'B')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.addSection(['content'], 'button')
      })

      expect(result.current.history.entries).toHaveLength(3)
      expect(result.current.history.canUndo).toBe(true)

      // Replace sections entirely (simulating "Load Sample" or "Reset")
      act(() => {
        result.current.editor.setValues(valuesOf([
          { id: 'fresh-1', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Fresh' } },
        ]))
      })

      expect(result.current.history.entries).toHaveLength(0)
      expect(result.current.history.pointer).toBe(-1)
      expect(result.current.history.canUndo).toBe(false)
      expect(result.current.history.canRedo).toBe(false)
      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].id).toBe('fresh-1')
    })
  })

  // =========================================================================
  // 9. Ring buffer limit
  // =========================================================================

  describe('ring buffer limit', () => {
    it('evicts oldest entries when exceeding maxEntries', () => {
      const overflow = historyLimit + 5
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      for (let i = 1; i <= overflow; i++) {
        vi.advanceTimersByTime(600)
        act(() => {
          result.current.editor.updateField(['content', 0, 'heading'], `V${i}`)
        })
      }

      // Should be capped at historyLimit
      expect(result.current.history.entries).toHaveLength(historyLimit)
      // Current value is the last pushed
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe(`V${overflow}`)
      // Pointer is at the end
      expect(result.current.history.pointer).toBe(historyLimit - 1)

      // The oldest entries were evicted, so undoing all entries
      // doesn't go back to V0 but to V(overflow - historyLimit)
      for (let i = 0; i < historyLimit; i++) {
        act(() => {
          result.current.history.undo()
        })
      }

      const oldestSurviving = overflow - historyLimit
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe(`V${oldestSurviving}`)
      expect(result.current.history.canUndo).toBe(false)
    })

    it('adjusts pointer correctly after eviction', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Push exactly historyLimit entries
      for (let i = 1; i <= historyLimit; i++) {
        vi.advanceTimersByTime(600)
        act(() => {
          result.current.editor.updateField(['content', 0, 'heading'], `V${i}`)
        })
      }

      expect(result.current.history.entries).toHaveLength(historyLimit)
      expect(result.current.history.pointer).toBe(historyLimit - 1)

      // Push one more (triggers eviction of oldest)
      vi.advanceTimersByTime(600)
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'VOverflow')
      })

      // Still at the limit, pointer still at end
      expect(result.current.history.entries).toHaveLength(historyLimit)
      expect(result.current.history.pointer).toBe(historyLimit - 1)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('VOverflow')
    })
  })

  // =========================================================================
  // 10. goToEntry navigation
  // =========================================================================

  describe('goToEntry navigation', () => {
    it('jumps backward multiple steps via aggregate patches', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Build 4 history entries: V1, V2, V3, V4
      for (let i = 1; i <= 4; i++) {
        vi.advanceTimersByTime(600)
        act(() => {
          result.current.editor.updateField(['content', 0, 'heading'], `V${i}`)
        })
      }

      expect(result.current.history.entries).toHaveLength(4)
      expect(result.current.history.pointer).toBe(3)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V4')

      // Jump directly to entry 0 (skipping entries 3, 2, 1)
      act(() => {
        result.current.history.goToEntry(0)
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V1')
      expect(result.current.history.pointer).toBe(0)
      expect(result.current.history.canUndo).toBe(true) // can still go to -1
      expect(result.current.history.canRedo).toBe(true)
    })

    it('jumps forward multiple steps via aggregate patches', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Build 4 history entries
      for (let i = 1; i <= 4; i++) {
        vi.advanceTimersByTime(600)
        act(() => {
          result.current.editor.updateField(['content', 0, 'heading'], `V${i}`)
        })
      }

      // Undo all the way back to initial state
      act(() => {
        result.current.history.goToEntry(-1)
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V0')
      expect(result.current.history.pointer).toBe(-1)

      // Jump forward to entry 2 (applies entries 0, 1, 2)
      act(() => {
        result.current.history.goToEntry(2)
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V3')
      expect(result.current.history.pointer).toBe(2)
      expect(result.current.history.canRedo).toBe(true) // entry 3 still ahead
    })

    it('handles mixed field and section operations in a single jump', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Start' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Entry 0: update heading
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'Changed')
      })
      vi.advanceTimersByTime(600)

      // Entry 1: add a section
      act(() => {
        result.current.editor.addSection(['content'], 'button')
      })
      vi.advanceTimersByTime(600)

      // Entry 2: update button text
      act(() => {
        result.current.editor.updateField(['content', 1, 'text'], 'Click')
      })

      expect(result.current.history.entries).toHaveLength(3)
      expect(sectionsOf(result.current.editor.values)).toHaveLength(2)

      // Jump all the way back to initial state (before any entries)
      act(() => {
        result.current.history.goToEntry(-1)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Start')

      // Jump to entry 2 (reapplies heading change + section add + button text)
      act(() => {
        result.current.history.goToEntry(2)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Changed')
      expect(sectionsOf(result.current.editor.values)[1].values?.text).toBe('Click')
    })
  })
})
