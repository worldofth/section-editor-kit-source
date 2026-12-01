import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ConfigProvider } from './ConfigContext'
import { EditorStateProvider, useEditorState } from './EditorStateContext'
import { HistoryProvider, useHistory, historyLimit } from './HistoryContext'
import type { SectionConfig, Section } from '@/types/index'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

const mockHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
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

describe('HistoryContext integration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('basic undo', () => {
    it('reverts a field update after undo', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'Changed')
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Changed')
      expect(result.current.history.canUndo).toBe(true)

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Original')
      expect(result.current.history.canUndo).toBe(false)
    })
  })

  describe('basic redo', () => {
    it('restores a field update after undo then redo', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'Changed')
      })

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Original')
      expect(result.current.history.canRedo).toBe(true)

      act(() => {
        result.current.history.redo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Changed')
      expect(result.current.history.canRedo).toBe(false)
    })
  })

  describe('multi-step undo/redo', () => {
    it('push 3 updates, undo twice matches state after first update, redo once matches second', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0', subheading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'subheading'], 'Sub1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V3')
      })

      expect(result.current.history.entries).toHaveLength(3)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V3')
      expect(sectionsOf(result.current.editor.values)[0].values?.subheading).toBe('Sub1')

      // Undo twice: should revert V3 and Sub1
      act(() => {
        result.current.history.undo()
      })
      act(() => {
        result.current.history.undo()
      })

      // State should match after first update: heading='V1', subheading='' (original)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V1')
      expect(sectionsOf(result.current.editor.values)[0].values?.subheading).toBe('')
      expect(result.current.history.pointer).toBe(0)

      // Redo once: should restore subheading
      act(() => {
        result.current.history.redo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V1')
      expect(sectionsOf(result.current.editor.values)[0].values?.subheading).toBe('Sub1')
      expect(result.current.history.pointer).toBe(1)
    })
  })

  describe('branch discard', () => {
    it('discards redo branch when a new update is pushed after undo', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0', subheading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'subheading'], 'Sub1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V3')
      })

      expect(result.current.history.entries).toHaveLength(3)

      // Undo twice
      act(() => {
        result.current.history.undo()
      })
      act(() => {
        result.current.history.undo()
      })

      expect(result.current.history.canRedo).toBe(true)

      // Push a new update (should discard the redo branch)
      vi.advanceTimersByTime(600)
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'NewBranch')
      })

      expect(result.current.history.canRedo).toBe(false)
      expect(result.current.history.entries).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('NewBranch')
    })
  })

  describe('boundary: undo when canUndo is false', () => {
    it('does nothing and does not error when undoing with empty history', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      expect(result.current.history.canUndo).toBe(false)

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Original')
      expect(result.current.history.canUndo).toBe(false)
    })
  })

  describe('boundary: redo when canRedo is false', () => {
    it('does nothing and does not error when redoing at end of history', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'Changed')
      })

      expect(result.current.history.canRedo).toBe(false)

      act(() => {
        result.current.history.redo()
      })

      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Changed')
      expect(result.current.history.canRedo).toBe(false)
    })
  })

  describe('section operations', () => {
    it('undo removes an added section, redo restores it', () => {
      const { result } = renderHook(useTestHooks, { wrapper: createWrapper([]) })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(0)

      act(() => {
        result.current.editor.addSection(['content'], 'hero')
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].handle).toBe('hero')
      expect(result.current.history.canUndo).toBe(true)

      // Undo the add
      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(0)

      // Redo the add
      act(() => {
        result.current.history.redo()
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].handle).toBe('hero')
    })

    it('undo restores a removed section', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Keep Me' } },
        { id: 's2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Click' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.removeSection(['content'],0)
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].handle).toBe('button')

      act(() => {
        result.current.history.undo()
      })

      expect(sectionsOf(result.current.editor.values)).toHaveLength(2)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('Keep Me')
    })
  })

  describe('isUndoRedo guard', () => {
    it('undo and redo do not push new history entries', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0', subheading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'subheading'], 'Sub1')
      })

      expect(result.current.history.entries).toHaveLength(2)

      // Undo should not add a new entry
      act(() => {
        result.current.history.undo()
      })

      expect(result.current.history.entries).toHaveLength(2)
      expect(result.current.history.pointer).toBe(0)

      // Redo should not add a new entry
      act(() => {
        result.current.history.redo()
      })

      expect(result.current.history.entries).toHaveLength(2)
      expect(result.current.history.pointer).toBe(1)
    })

    it('repeated undo/redo cycles maintain correct entry count', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })

      for (let i = 0; i < 5; i++) {
        act(() => { result.current.history.undo() })
        act(() => { result.current.history.redo() })
      }

      expect(result.current.history.entries).toHaveLength(1)
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe('V1')
    })
  })

  describe('setValues clears history', () => {
    it('clears history when setValues is called', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0', subheading: '' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      act(() => {
        result.current.editor.updateField(['content', 0, 'subheading'], 'Sub1')
      })

      expect(result.current.history.entries).toHaveLength(2)

      act(() => {
        result.current.editor.setValues(valuesOf([
          { id: 's2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'New' } },
        ]))
      })

      expect(result.current.history.entries).toHaveLength(0)
      expect(result.current.history.canUndo).toBe(false)
      expect(result.current.history.canRedo).toBe(false)
    })
  })

  describe('getDirtySectionsSince (integration)', () => {
    it('returns section indices affected since watermark', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
        { id: 's2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Click' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Entry 0: affects section 0
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      // Entry 1: affects section 1
      act(() => {
        result.current.editor.updateField(['content', 1, 'text'], 'Updated')
      })
      vi.advanceTimersByTime(600)

      // Entry 2: affects section 0 again
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V2')
      })

      expect(result.current.history.entries).toHaveLength(3)

      // watermark=-1: all entries dirty
      const allDirty = result.current.history.getDirtySectionsSince(-1)
      expect(allDirty).toEqual(new Map([['content', new Set([0, 1])]]))

      // watermark=0: entries 1 and 2 are dirty (sections 0 and 1)
      const sinceFirst = result.current.history.getDirtySectionsSince(0)
      expect(sinceFirst).toEqual(new Map([['content', new Set([0, 1])]]))

      // watermark=1: only entry 2 is dirty (section 0)
      const sinceSecond = result.current.history.getDirtySectionsSince(1)
      expect(sinceSecond).toEqual(new Map([['content', new Set([0])]]))

      // watermark=2 (at pointer): nothing dirty
      const atPointer = result.current.history.getDirtySectionsSince(2)
      expect(atPointer).toEqual(new Map())
    })
  })

  describe('watermark after undo', () => {
    it('only includes entries up to current pointer in dirty set', () => {
      const initial: Section[] = [
        { id: 's1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'V0' } },
        { id: 's2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Click' } },
      ]

      const { result } = renderHook(useTestHooks, { wrapper: createWrapper(initial) })

      // Entry 0: affects section 0
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V1')
      })
      vi.advanceTimersByTime(600)

      // Entry 1: affects section 1
      act(() => {
        result.current.editor.updateField(['content', 1, 'text'], 'Updated')
      })
      vi.advanceTimersByTime(600)

      // Entry 2: affects section 0
      act(() => {
        result.current.editor.updateField(['content', 0, 'heading'], 'V2')
      })

      expect(result.current.history.entries).toHaveLength(3)
      expect(result.current.history.pointer).toBe(2)

      // Undo once: pointer moves to 1
      act(() => {
        result.current.history.undo()
      })

      expect(result.current.history.pointer).toBe(1)

      // watermark=-1: only entries 0 and 1 contribute (section 0 and 1)
      const dirty = result.current.history.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1])]]))

      // Undo again: pointer moves to 0
      act(() => {
        result.current.history.undo()
      })

      expect(result.current.history.pointer).toBe(0)

      // watermark=-1: only entry 0 contributes (section 0)
      const dirtyAfterTwo = result.current.history.getDirtySectionsSince(-1)
      expect(dirtyAfterTwo).toEqual(new Map([['content', new Set([0])]]))

    })
  })

  describe('configurable history limits', () => {
    it('enforces history limit by evicting oldest entries', () => {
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

      expect(result.current.history.entries).toHaveLength(historyLimit)
      expect(result.current.history.entries[0].description).toBe('Update heading')
      expect(sectionsOf(result.current.editor.values)[0].values?.heading).toBe(`V${overflow}`)
      expect(result.current.history.pointer).toBe(historyLimit - 1)
    })
  })
})
