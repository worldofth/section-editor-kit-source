import type { Patch } from 'immer'

export interface HistoryEntry {
  patches: Patch[]
  inversePatches: Patch[]
  description: string
  timestamp: number
  coalescingKey: string
  /** Serialized paths identifying which field handle + section index changed.
   *  Each entry is "fieldHandle.sectionIndex" (e.g. "content.0", "sidebar.2").
   *  Top-level (non-section) fields use just the handle (e.g. "title"). */
  affectedPaths: string[]
}

export interface HistoryConfig {
  maxEntries: number
  coalesceWindowMs: number
}

export interface HistoryManager {
  push(
    patches: Patch[],
    inversePatches: Patch[],
    description: string,
    coalescingKey: string,
    affectedPaths: string[]
  ): void
  undo(): Patch[] | null
  redo(): Patch[] | null
  goToEntry(targetIndex: number): Patch[] | null
  canUndo: boolean
  canRedo: boolean
  getEntries(): HistoryEntry[]
  getPointer(): number
  /** Returns a map of field handle -> set of dirty section indices since the watermark.
   *  Top-level field changes produce a handle entry with an empty set. */
  getDirtySectionsSince(watermark: number): Map<string, Set<number>>
  clear(): void
}

const DEFAULT_CONFIG: HistoryConfig = {
  maxEntries: 100,
  coalesceWindowMs: 500,
}

function isSectionOperation(coalescingKey: string): boolean {
  return coalescingKey.startsWith('section:')
}

export function createHistoryManager(config: Partial<HistoryConfig> = {}): HistoryManager {
  const resolvedConfig: HistoryConfig = { ...DEFAULT_CONFIG, ...config }

  let entries: HistoryEntry[] = []
  let pointer = -1

  const manager: HistoryManager = {
    push(
      patches: Patch[],
      inversePatches: Patch[],
      description: string,
      coalescingKey: string,
      affectedPaths: string[]
    ): void {
      // Branch discard: if pointer is not at the end, discard entries after pointer
      if (pointer < entries.length - 1) {
        entries = entries.slice(0, pointer + 1)
      }

      const now = Date.now()

      // Coalescing: check if we can merge with the previous entry
      if (
        entries.length > 0 &&
        !isSectionOperation(coalescingKey) &&
        entries[entries.length - 1].coalescingKey === coalescingKey &&
        now - entries[entries.length - 1].timestamp <= resolvedConfig.coalesceWindowMs
      ) {
        const prev = entries[entries.length - 1]
        prev.patches = [...prev.patches, ...patches]
        prev.inversePatches = [...inversePatches, ...prev.inversePatches]
        prev.timestamp = now
        prev.affectedPaths = [
          ...new Set([...prev.affectedPaths, ...affectedPaths]),
        ]
        // pointer stays the same (still at end)
        return
      }

      // Push new entry
      entries.push({
        patches,
        inversePatches,
        description,
        timestamp: now,
        coalescingKey,
        affectedPaths,
      })
      pointer = entries.length - 1

      // Ring buffer eviction
      if (entries.length > resolvedConfig.maxEntries) {
        entries = entries.slice(entries.length - resolvedConfig.maxEntries)
        pointer = entries.length - 1
      }
    },

    undo(): Patch[] | null {
      if (!manager.canUndo) return null
      const entry = entries[pointer]
      pointer--
      return entry.inversePatches
    },

    redo(): Patch[] | null {
      if (!manager.canRedo) return null
      pointer++
      return entries[pointer].patches
    },

    goToEntry(targetIndex: number): Patch[] | null {
      if (targetIndex === pointer) return null
      if (targetIndex < -1 || targetIndex >= entries.length) return null

      const aggregatePatches: Patch[] = []

      if (targetIndex < pointer) {
        for (let i = pointer; i > targetIndex; i--) {
          aggregatePatches.push(...entries[i].inversePatches)
        }
      } else {
        for (let i = pointer + 1; i <= targetIndex; i++) {
          aggregatePatches.push(...entries[i].patches)
        }
      }

      pointer = targetIndex
      return aggregatePatches
    },

    get canUndo(): boolean {
      return pointer >= 0
    },

    get canRedo(): boolean {
      return pointer < entries.length - 1
    },

    getEntries(): HistoryEntry[] {
      return [...entries]
    },

    getPointer(): number {
      return pointer
    },

    getDirtySectionsSince(watermark: number): Map<string, Set<number>> {
      const result = new Map<string, Set<number>>()
      if (watermark === pointer) return result

      function addPaths(paths: string[]) {
        for (const p of paths) {
          const dotIdx = p.indexOf('.')
          if (dotIdx === -1) {
            // Top-level field (no section index)
            if (!result.has(p)) result.set(p, new Set())
          } else {
            const handle = p.slice(0, dotIdx)
            const idx = Number(p.slice(dotIdx + 1))
            let set = result.get(handle)
            if (!set) {
              set = new Set()
              result.set(handle, set)
            }
            set.add(idx)
          }
        }
      }

      let start: number
      let end: number

      if (pointer > watermark) {
        // Forward case: new edits or redo since watermark
        start = watermark + 1
        end = pointer
      } else {
        // Backward case: undo since watermark
        start = pointer + 1
        end = watermark
      }

      // Ring buffer eviction guard: if any index in the scan range
      // is out of bounds, the watermark is stale — mark all sections dirty
      if (start < 0 || end >= entries.length) {
        for (const entry of entries) {
          addPaths(entry.affectedPaths)
        }
        return result
      }

      for (let i = start; i <= end; i++) {
        addPaths(entries[i].affectedPaths)
      }

      return result
    },

    clear(): void {
      entries = []
      pointer = -1
    },
  }

  return manager
}
