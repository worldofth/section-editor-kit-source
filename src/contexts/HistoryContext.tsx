/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import type { Patch } from 'immer'
import { createHistoryManager, type HistoryEntry, type HistoryManager } from '@/lib/historyManager'
import { useEditorState } from './EditorStateContext'

export const historyLimit = Number(import.meta.env.VITE_HISTORY_LIMIT) || (import.meta.env.DEV ? 20 : 100)
export const coalesceWindowMs = Number(import.meta.env.VITE_COALESCE_WINDOW_MS) || 500

interface HistoryContextValue {
  undo: () => void
  redo: () => void
  goToEntry: (index: number) => void
  canUndo: boolean
  canRedo: boolean
  entries: HistoryEntry[]
  pointer: number
  getDirtySectionsSince: (watermark: number) => Map<string, Set<number>>
}

const HistoryContext = createContext<HistoryContextValue | null>(null)

interface HistoryProviderProps {
  children: ReactNode
}

export function HistoryProvider({ children }: HistoryProviderProps) {
  const { values, _onMutationRef, _onHistoryClearRef, _applyPatchesInternal } = useEditorState()
  const managerRef = useRef<HistoryManager>(createHistoryManager({ maxEntries: historyLimit, coalesceWindowMs }))

  // Register mutation callback so EditorStateProvider forwards patches here.
  // The callback only mutates the plain-JS history manager (no setState).
  // Re-renders are driven by the sections change that accompanies every mutation.
  useEffect(() => {
    _onMutationRef.current = (
      patches: Patch[],
      inversePatches: Patch[],
      description: string,
      coalescingKey: string,
      affectedPaths: string[]
    ) => {
      managerRef.current.push(patches, inversePatches, description, coalescingKey, affectedPaths)
    }
    return () => { _onMutationRef.current = null }
  }, [_onMutationRef])

  // Register history-clear callback so setSections resets the history
  useEffect(() => {
    _onHistoryClearRef.current = () => {
      managerRef.current.clear()
    }
    return () => { _onHistoryClearRef.current = null }
  }, [_onHistoryClearRef])

  const undo = useCallback(() => {
    const patches = managerRef.current.undo()
    if (patches) {
      _applyPatchesInternal(patches)
    }
  }, [_applyPatchesInternal])

  const redo = useCallback(() => {
    const patches = managerRef.current.redo()
    if (patches) {
      _applyPatchesInternal(patches)
    }
  }, [_applyPatchesInternal])

  const goToEntry = useCallback((index: number) => {
    const patches = managerRef.current.goToEntry(index)
    if (patches) {
      _applyPatchesInternal(patches)
    }
  }, [_applyPatchesInternal])

  // Returns a new Set on each call. If a future consumer (e.g. live preview)
  // needs referential stability, memoize at the call site or add a cache here.
  const getDirtySectionsSince = useCallback(
    (watermark: number) => managerRef.current.getDirtySectionsSince(watermark),
    []
  )

  // Re-evaluate whenever values identity changes. Every mutation, undo, redo,
  // or setValues call produces a new values record, which triggers a
  // re-render of HistoryProvider (via EditorStateContext) and re-creates this
  // value with the latest manager state.
  const value = useMemo((): HistoryContextValue => ({
    undo,
    redo,
    goToEntry,
    canUndo: managerRef.current.canUndo,
    canRedo: managerRef.current.canRedo,
    entries: managerRef.current.getEntries(),
    pointer: managerRef.current.getPointer(),
    getDirtySectionsSince,
  // eslint-disable-next-line react-hooks/exhaustive-deps -- values is the change signal for mutable managerRef
  }), [values, undo, redo, goToEntry, getDirtySectionsSince])

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
}

export function useHistory() {
  const context = useContext(HistoryContext)
  if (!context) {
    throw new Error('useHistory must be used within a HistoryProvider')
  }
  return context
}
