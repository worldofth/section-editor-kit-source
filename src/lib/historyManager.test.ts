import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Patch } from 'immer'
import { createHistoryManager } from './historyManager'

function mockPatch(path: (string | number)[], value: unknown): Patch {
  return { op: 'replace', path, value }
}

describe('historyManager', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts with empty state', () => {
    const hm = createHistoryManager()
    expect(hm.getEntries()).toEqual([])
    expect(hm.getPointer()).toBe(-1)
    expect(hm.canUndo).toBe(false)
    expect(hm.canRedo).toBe(false)
  })

  describe('basic push', () => {
    it('pushes an entry and advances pointer', () => {
      const hm = createHistoryManager()
      const patches = [mockPatch([0, 'values', 'title'], 'hello')]
      const inverse = [mockPatch([0, 'values', 'title'], '')]

      hm.push(patches, inverse, 'Update title', 'field:0.title', ['content.0'])

      expect(hm.getEntries()).toHaveLength(1)
      expect(hm.getPointer()).toBe(0)
      expect(hm.getEntries()[0].description).toBe('Update title')
      expect(hm.getEntries()[0].patches).toEqual(patches)
      expect(hm.getEntries()[0].inversePatches).toEqual(inverse)
      expect(hm.getEntries()[0].coalescingKey).toBe('field:0.title')
      expect(hm.getEntries()[0].affectedPaths).toEqual(['content.0'])
    })

    it('pushes multiple entries sequentially', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-a', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-b', ['content.1'])

      expect(hm.getEntries()).toHaveLength(2)
      expect(hm.getPointer()).toBe(1)
    })
  })

  describe('undo', () => {
    it('returns inversePatches and decrements pointer', () => {
      const hm = createHistoryManager()
      const inverse = [mockPatch([0, 'values', 'title'], '')]
      hm.push([mockPatch([0, 'values', 'title'], 'hello')], inverse, 'Update title', 'field:0.title', ['content.0'])

      const result = hm.undo()

      expect(result).toEqual(inverse)
      expect(hm.getPointer()).toBe(-1)
      expect(hm.canUndo).toBe(false)
      expect(hm.canRedo).toBe(true)
    })

    it('returns null when nothing to undo', () => {
      const hm = createHistoryManager()
      expect(hm.undo()).toBeNull()
    })
  })

  describe('redo', () => {
    it('returns patches and advances pointer after undo', () => {
      const hm = createHistoryManager()
      const patches = [mockPatch([0, 'values', 'title'], 'hello')]
      hm.push(patches, [mockPatch([0, 'values', 'title'], '')], 'Update title', 'field:0.title', ['content.0'])

      hm.undo()
      const result = hm.redo()

      expect(result).toEqual(patches)
      expect(hm.getPointer()).toBe(0)
      expect(hm.canUndo).toBe(true)
      expect(hm.canRedo).toBe(false)
    })

    it('returns null when nothing to redo', () => {
      const hm = createHistoryManager()
      expect(hm.redo()).toBeNull()
    })

    it('returns null when at the end of history', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-a', ['content.0'])
      expect(hm.redo()).toBeNull()
    })
  })

  describe('canUndo/canRedo boundaries', () => {
    it('empty history: cannot undo or redo', () => {
      const hm = createHistoryManager()
      expect(hm.canUndo).toBe(false)
      expect(hm.canRedo).toBe(false)
    })

    it('after push: can undo, cannot redo', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-a', ['content.0'])
      expect(hm.canUndo).toBe(true)
      expect(hm.canRedo).toBe(false)
    })

    it('after undo: can redo, cannot undo at start', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-a', ['content.0'])
      hm.undo()
      expect(hm.canUndo).toBe(false)
      expect(hm.canRedo).toBe(true)
    })

    it('after partial undo of multiple entries: can both undo and redo', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-a', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-b', ['content.1'])

      hm.undo() // undo second, pointer=0

      expect(hm.canUndo).toBe(true)
      expect(hm.canRedo).toBe(true)
    })
  })

  describe('coalescing same key within window', () => {
    it('merges entries with same coalescingKey within coalesce window', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      const patches1 = [mockPatch([0, 'values', 'title'], 'h')]
      const inverse1 = [mockPatch([0, 'values', 'title'], '')]
      hm.push(patches1, inverse1, 'Type h', 'field:0.title', ['content.0'])

      vi.advanceTimersByTime(100)

      const patches2 = [mockPatch([0, 'values', 'title'], 'he')]
      const inverse2 = [mockPatch([0, 'values', 'title'], 'h')]
      hm.push(patches2, inverse2, 'Type e', 'field:0.title', ['content.0'])

      expect(hm.getEntries()).toHaveLength(1)

      const entry = hm.getEntries()[0]
      // patches should be concatenated
      expect(entry.patches).toEqual([...patches1, ...patches2])
      // inversePatches should be reverse-concatenated (new first, then old)
      expect(entry.inversePatches).toEqual([...inverse2, ...inverse1])
      expect(hm.getPointer()).toBe(0)
    })

    it('coalesces multiple rapid edits into a single entry', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'h')], [mockPatch([0], '')], 'Type h', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([0], 'he')], [mockPatch([0], 'h')], 'Type e', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([0], 'hel')], [mockPatch([0], 'he')], 'Type l', 'field:0.title', ['content.0'])

      expect(hm.getEntries()).toHaveLength(1)
      expect(hm.getEntries()[0].patches).toHaveLength(3)
      // Inverse patches: newest first to undo in reverse order
      expect(hm.getEntries()[0].inversePatches).toHaveLength(3)
      expect(hm.getEntries()[0].inversePatches[0]).toEqual(mockPatch([0], 'he'))
      expect(hm.getEntries()[0].inversePatches[1]).toEqual(mockPatch([0], 'h'))
      expect(hm.getEntries()[0].inversePatches[2]).toEqual(mockPatch([0], ''))
    })

    it('merges affectedPaths with deduplication', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit', 'field:0.title', ['content.0', 'content.1'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], 'a')], 'Edit', 'field:0.title', ['content.1', 'content.2'])

      expect(hm.getEntries()).toHaveLength(1)
      const paths = hm.getEntries()[0].affectedPaths
      expect(paths).toContain('content.0')
      expect(paths).toContain('content.1')
      expect(paths).toContain('content.2')
      expect(paths).toHaveLength(3)
    })
  })

  describe('coalescing breaks on key change', () => {
    it('creates separate entries for different coalescingKeys', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit title', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], '')], 'Edit desc', 'field:0.description', ['content.0'])

      expect(hm.getEntries()).toHaveLength(2)
    })
  })

  describe('coalescing breaks on window expiry', () => {
    it('creates separate entries when window expires', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], 'a')], 'Edit', 'field:0.title', ['content.0'])

      expect(hm.getEntries()).toHaveLength(2)
    })
  })

  describe('coalescing breaks on section operations', () => {
    it('never coalesces section:add operations', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'sec1')], [mockPatch([0], '')], 'Add section', 'section:add', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([1], 'sec2')], [mockPatch([1], '')], 'Add section', 'section:add', ['content.1'])

      expect(hm.getEntries()).toHaveLength(2)
    })

    it('never coalesces section:remove operations', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], null)], [mockPatch([0], 'sec1')], 'Remove', 'section:remove', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([1], null)], [mockPatch([1], 'sec2')], 'Remove', 'section:remove', ['content.1'])

      expect(hm.getEntries()).toHaveLength(2)
    })

    it('never coalesces section:duplicate operations', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'dup1')], [mockPatch([0], '')], 'Duplicate', 'section:duplicate', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([1], 'dup2')], [mockPatch([1], '')], 'Duplicate', 'section:duplicate', ['content.1'])

      expect(hm.getEntries()).toHaveLength(2)
    })

    it('never coalesces section:move operations', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      hm.push([mockPatch([0], 'm1')], [mockPatch([0], '')], 'Move', 'section:move', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([1], 'm2')], [mockPatch([1], '')], 'Move', 'section:move', ['content.1'])

      expect(hm.getEntries()).toHaveLength(2)
    })
  })

  describe('ring buffer eviction', () => {
    it('evicts oldest entry when exceeding maxEntries', () => {
      const hm = createHistoryManager({ maxEntries: 3 })

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([3], 'd')], [mockPatch([3], '')], 'Fourth', 'key-4', ['content.3'])

      expect(hm.getEntries()).toHaveLength(3)
      expect(hm.getEntries()[0].description).toBe('Second')
      expect(hm.getEntries()[1].description).toBe('Third')
      expect(hm.getEntries()[2].description).toBe('Fourth')
      expect(hm.getPointer()).toBe(2)
    })
  })

  describe('branch discard', () => {
    it('discards entries after pointer when pushing after undo', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      // Undo twice: pointer goes from 2 -> 1 -> 0
      hm.undo()
      hm.undo()
      expect(hm.getPointer()).toBe(0)

      // Push new entry: should discard 'Second' and 'Third'
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([3], 'd')], [mockPatch([3], '')], 'New', 'key-4', ['content.3'])

      expect(hm.getEntries()).toHaveLength(2)
      expect(hm.getEntries()[0].description).toBe('First')
      expect(hm.getEntries()[1].description).toBe('New')
      expect(hm.getPointer()).toBe(1)
      expect(hm.canRedo).toBe(false)
    })
  })

  describe('undo/redo round-trip', () => {
    it('returns correct patches through full undo then full redo', () => {
      const hm = createHistoryManager()

      const patches1 = [mockPatch([0], 'a')]
      const inverse1 = [mockPatch([0], '')]
      const patches2 = [mockPatch([1], 'b')]
      const inverse2 = [mockPatch([1], '')]
      const patches3 = [mockPatch([2], 'c')]
      const inverse3 = [mockPatch([2], '')]

      hm.push(patches1, inverse1, 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push(patches2, inverse2, 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push(patches3, inverse3, 'Third', 'key-3', ['content.2'])

      // Undo all
      expect(hm.undo()).toEqual(inverse3)
      expect(hm.undo()).toEqual(inverse2)
      expect(hm.undo()).toEqual(inverse1)
      expect(hm.canUndo).toBe(false)

      // Redo all
      expect(hm.redo()).toEqual(patches1)
      expect(hm.redo()).toEqual(patches2)
      expect(hm.redo()).toEqual(patches3)
      expect(hm.canRedo).toBe(false)
    })
  })

  describe('clear', () => {
    it('resets to empty state', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])

      hm.clear()

      expect(hm.getEntries()).toEqual([])
      expect(hm.getPointer()).toBe(-1)
      expect(hm.canUndo).toBe(false)
      expect(hm.canRedo).toBe(false)
    })
  })

  describe('getDirtySectionsSince', () => {
    it('returns affected paths from watermark+1 to pointer', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2', 'content.3'])

      // watermark=0 means "I've consumed up to entry 0, give me what's new"
      const dirty = hm.getDirtySectionsSince(0)
      expect(dirty).toEqual(new Map([['content', new Set([1, 2, 3])]]))
    })

    it('returns all paths when watermark is -1', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1', 'content.2'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1, 2])]]))
    })

    it('returns empty map when watermark equals pointer', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])

      // watermark at pointer
      expect(hm.getDirtySectionsSince(1)).toEqual(new Map())
    })

    it('returns empty map on empty history', () => {
      const hm = createHistoryManager()
      expect(hm.getDirtySectionsSince(-1)).toEqual(new Map())
    })

    it('handles undo correctly with forward watermark (pointer behind entries length)', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      // Undo last entry, pointer=1
      hm.undo()

      // Watermark at -1: forward scan from 0 to 1
      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1])]]))
    })

    it('backward scan: returns paths affected by undone entries', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      // pointer=2, watermark=2 (preview was up-to-date)
      // Undo twice: pointer goes to 0
      hm.undo()
      hm.undo()

      // watermark=2 > pointer=0: backward scan from pointer+1=1 to watermark=2
      const dirty = hm.getDirtySectionsSince(2)
      expect(dirty).toEqual(new Map([['content', new Set([1, 2])]]))
    })

    it('backward scan after single undo', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2', 'content.3'])

      // pointer=2, undo once -> pointer=1
      hm.undo()

      // watermark=2: backward scan covers entry at index 2
      const dirty = hm.getDirtySectionsSince(2)
      expect(dirty).toEqual(new Map([['content', new Set([2, 3])]]))
    })

    it('mixed sequence: edit, undo, redo, edit', () => {
      const hm = createHistoryManager()

      // Push 3 entries: sections 0, 1, 2
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      // Simulate: preview consumed all 3 entries, watermark=2
      // Undo once: pointer=1
      hm.undo()
      // Backward scan: watermark=2, pointer=1 -> section 2 is dirty
      expect(hm.getDirtySectionsSince(2)).toEqual(new Map([['content', new Set([2])]]))

      // Preview updates, watermark=1
      // Redo: pointer=2
      hm.redo()
      // Forward scan: watermark=1, pointer=2 -> section 2 is dirty
      expect(hm.getDirtySectionsSince(1)).toEqual(new Map([['content', new Set([2])]]))

      // Preview updates, watermark=2
      // Push new entry affecting section 3 (branch discard happens but pointer was at end)
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([3], 'd')], [mockPatch([3], '')], 'Fourth', 'key-4', ['content.3'])
      // Forward scan: watermark=2, pointer=3 -> section 3 is dirty
      expect(hm.getDirtySectionsSince(2)).toEqual(new Map([['content', new Set([3])]]))
    })

    it('forward scan with watermark -1 returns all paths', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1, 2])]]))
    })

    it('includes coalesced affectedPaths', () => {
      const hm = createHistoryManager({ coalesceWindowMs: 500 })

      // Two rapid edits that coalesce, affecting sections 0 and 1
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(100)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], 'a')], 'Edit', 'field:0.title', ['content.1'])

      // Both sections should be in the coalesced entry
      expect(hm.getEntries()).toHaveLength(1)
      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1])]]))
    })

    it('ring buffer eviction: stale watermark triggers full refresh', () => {
      const hm = createHistoryManager({ maxEntries: 3 })

      // Push 5 entries; entries 0 and 1 will be evicted
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([3], 'd')], [mockPatch([3], '')], 'Fourth', 'key-4', ['content.3'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([4], 'e')], [mockPatch([4], '')], 'Fifth', 'key-5', ['content.4'])

      // entries now: [Third, Fourth, Fifth], pointer=2
      // Real stale case: watermark=4 (original index before eviction) but pointer=2
      // end=4 >= entries.length=3 -> triggers full refresh
      const dirty = hm.getDirtySectionsSince(4)
      expect(dirty).toEqual(new Map([['content', new Set([2, 3, 4])]]))
    })

    it('ring buffer eviction: negative start triggers full refresh', () => {
      const hm = createHistoryManager({ maxEntries: 3 })

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([3], 'd')], [mockPatch([3], '')], 'Fourth', 'key-4', ['content.3'])

      // Undo all: pointer=-1
      hm.undo()
      hm.undo()
      hm.undo()
      expect(hm.getPointer()).toBe(-1)

      // pointer === watermark === -1, returns empty map
      expect(hm.getDirtySectionsSince(-1)).toEqual(new Map())

      // Now redo one: pointer=0
      hm.redo()
      // watermark=-1, pointer=0: forward, start=0, end=0
      expect(hm.getDirtySectionsSince(-1)).toEqual(new Map([['content', new Set([1])]]))
    })

    it('tracks multiple sections fields independently', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit content', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], '')], 'Edit sidebar', 'key-2', ['sidebar.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'c')], [mockPatch([0], '')], 'Edit content again', 'key-3', ['content.2'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([
        ['content', new Set([0, 2])],
        ['sidebar', new Set([1])],
      ]))
    })

    it('handles top-level field paths (no section index)', () => {
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit title', 'key-1', ['title'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['title', new Set()]]))
    })

    it('parses nested-path affected paths using just handle.index (not full path)', () => {
      // After the buildAffectedPath fix, a nested path like
      // ['page_tabs', 'content_tab', 'content', 0, 'heading'] produces
      // affectedPath = 'content.0' (not 'page_tabs.content_tab.content.0')
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit nested heading', 'field:page_tabs.content_tab.content.0.heading', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], '')], 'Edit nested subheading', 'field:page_tabs.content_tab.content.1.subheading', ['content.1'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1])]]))
    })

    it('handles section operations from nested paths correctly', () => {
      // Section add via nested path produces 'content.0' not 'page_tabs.content_tab.content.0'
      const hm = createHistoryManager()

      hm.push([mockPatch([0], 'sec')], [mockPatch([0], '')], 'Add section', 'section:add', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], null)], [mockPatch([0], 'sec')], 'Remove section', 'section:remove', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'dup')], [mockPatch([0], '')], 'Duplicate', 'section:duplicate', ['content.2'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([0], 'm')], [mockPatch([0], '')], 'Move', 'section:move', ['content.0', 'content.3'])

      const dirty = hm.getDirtySectionsSince(-1)
      expect(dirty).toEqual(new Map([['content', new Set([0, 1, 2, 3])]]))
    })
  })

  describe('goToEntry', () => {
    it('returns null when targetIndex equals pointer (no-op)', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      expect(hm.getPointer()).toBe(0)
      expect(hm.goToEntry(0)).toBeNull()
      expect(hm.getPointer()).toBe(0)
    })

    it('returns null for out-of-bounds targetIndex (too high)', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      expect(hm.goToEntry(5)).toBeNull()
      expect(hm.getPointer()).toBe(0)
    })

    it('returns null for out-of-bounds targetIndex (below -1)', () => {
      const hm = createHistoryManager()
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      expect(hm.goToEntry(-2)).toBeNull()
      expect(hm.getPointer()).toBe(0)
    })

    it('navigates backward collecting inversePatches', () => {
      const hm = createHistoryManager()
      const inverse1 = [mockPatch([0], '')]
      const inverse2 = [mockPatch([1], '')]
      const inverse3 = [mockPatch([2], '')]

      hm.push([mockPatch([0], 'a')], inverse1, 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], inverse2, 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([2], 'c')], inverse3, 'Third', 'key-3', ['content.2'])

      // Go from pointer=2 to targetIndex=0 (undo entries 2 and 1)
      const result = hm.goToEntry(0)
      expect(result).toEqual([...inverse3, ...inverse2])
      expect(hm.getPointer()).toBe(0)
    })

    it('navigates forward collecting patches', () => {
      const hm = createHistoryManager()
      const patches1 = [mockPatch([0], 'a')]
      const patches2 = [mockPatch([1], 'b')]
      const patches3 = [mockPatch([2], 'c')]

      hm.push(patches1, [mockPatch([0], '')], 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push(patches2, [mockPatch([1], '')], 'Second', 'key-2', ['content.1'])
      vi.advanceTimersByTime(600)
      hm.push(patches3, [mockPatch([2], '')], 'Third', 'key-3', ['content.2'])

      // Undo all three, pointer = -1
      hm.undo()
      hm.undo()
      hm.undo()
      expect(hm.getPointer()).toBe(-1)

      // Go from pointer=-1 to targetIndex=2 (redo entries 0, 1, 2)
      const result = hm.goToEntry(2)
      expect(result).toEqual([...patches1, ...patches2, ...patches3])
      expect(hm.getPointer()).toBe(2)
    })

    it('navigates to -1 (undo all entries)', () => {
      const hm = createHistoryManager()
      const inverse1 = [mockPatch([0], '')]
      const inverse2 = [mockPatch([1], '')]

      hm.push([mockPatch([0], 'a')], inverse1, 'First', 'key-1', ['content.0'])
      vi.advanceTimersByTime(600)
      hm.push([mockPatch([1], 'b')], inverse2, 'Second', 'key-2', ['content.1'])

      const result = hm.goToEntry(-1)
      expect(result).toEqual([...inverse2, ...inverse1])
      expect(hm.getPointer()).toBe(-1)
      expect(hm.canUndo).toBe(false)
      expect(hm.canRedo).toBe(true)
    })
  })

  describe('default config', () => {
    it('uses maxEntries=100 and coalesceWindowMs=500 by default', () => {
      const hm = createHistoryManager()

      // Test coalesce window of 500ms
      hm.push([mockPatch([0], 'a')], [mockPatch([0], '')], 'Edit', 'field:0.title', ['content.0'])
      vi.advanceTimersByTime(499)
      hm.push([mockPatch([0], 'b')], [mockPatch([0], 'a')], 'Edit', 'field:0.title', ['content.0'])
      expect(hm.getEntries()).toHaveLength(1) // coalesced within 500ms

      vi.advanceTimersByTime(501)
      hm.push([mockPatch([0], 'c')], [mockPatch([0], 'b')], 'Edit', 'field:0.title', ['content.0'])
      expect(hm.getEntries()).toHaveLength(2) // separate, window expired
    })
  })
})
