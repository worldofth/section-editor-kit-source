/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { applyPatches, type Patch } from 'immer'
import type { Field, Path, SectionConfig } from '@/types/index'
import {
  addSectionWithPatches,
  removeSectionWithPatches,
  duplicateSectionWithPatches,
  moveSectionWithPatches,
  updateFieldWithPatches,
  removeSectionLostValueWithPatches,
} from '@/lib/sectionsDataLayer'
import { useConfig } from './ConfigContext'
import { useSectionLists } from './FieldTypesContext'

export type MutationCallback = (
  patches: Patch[],
  inversePatches: Patch[],
  description: string,
  coalescingKey: string,
  affectedPaths: string[]
) => void

type ValuesRecord = Record<string, Field>

/**
 * Walks a Path to find the sections field handle and section index.
 *
 * The sections field is the string segment whose next element is a number
 * (the section index). Returns `"handle.index"` when found, or just the
 * first path segment (top-level handle) when the path contains no section index.
 *
 * Assumption: sections are the only field type that uses numeric array indices
 * in the values record. Compound fields (tabs, repeaters) use string keys.
 * If a future field type stores arrays with numeric indices at the values
 * level, this heuristic would need revisiting.
 *
 * Examples:
 *   ['content', 0, 'heading']                          -> 'content.0'
 *   ['page_tabs', 'content_tab', 'content', 0, 'heading'] -> 'content.0'
 *   ['title']                                           -> 'title'
 */
function buildAffectedPath(path: Path): string {
  for (let i = 0; i < path.length - 1; i++) {
    if (typeof path[i] === 'string' && typeof path[i + 1] === 'number') {
      return `${path[i]}.${path[i + 1]}`
    }
  }
  return String(path[0])
}

interface EditorStateContextValue {
  /** Current values record (the source of truth for all runtime data). */
  values: ValuesRecord
  /**
   * Top-level orphaned field values from the most recent reconciliation.
   * Populated when a fields-based content type's saved payload contains
   * keys that no longer match any fieldConfig handle. Persisted through
   * save → reload cycles via the HiddenInput serialiser so they survive
   * config changes without data loss. Phase 2 will surface these in an
   * InactiveFieldsPanel; Phase 1 only threads the value through state.
   */
  lostValues: ValuesRecord
  /** Add a new section at the given path. Uses config to determine
   *  whether this is a root or nested section. When initialValues is
   *  provided (clipboard paste path), those values are overlaid on top
   *  of the section's empty-defaults so the pasted data is preserved.
   *  When syntheticConfig is provided, it is used directly without looking
   *  up the handle in the YAML-derived fieldConfigs — required for a
   *  config from a registered section list (see isRegisteredSectionConfig). */
  addSection: (path: Path, sectionHandle: string, afterIndex?: number, initialValues?: Record<string, unknown>, syntheticConfig?: SectionConfig) => void
  removeSection: (path: Path, index: number) => void
  duplicateSection: (path: Path, index: number) => void
  moveSection: (path: Path, fromIndex: number, toIndex: number) => void
  /** Update a single field value. The path must end with a field handle. */
  updateField: (path: Path, value: unknown) => void
  /** Replace the entire values record. */
  setValues: (values: ValuesRecord) => void
  /**
   * Replace the top-level lostValues record.
   * The setter mirrors the setValues pattern: it replaces the entire record
   * atomically. Phase 2's delete action (removing an inactive-field entry)
   * will call this to remove the deleted key from lostValues state; the
   * HiddenInput serialiser reads lostValues from context and writes the
   * updated record to the hidden input on the next render cycle.
   */
  setLostValues: (lostValues: ValuesRecord) => void
  /**
   * Remove a single key from a section's lostValues map.
   * Flows through the Immer patch / history pipeline so undo/redo observes
   * the deletion. path is the basePath of the section (e.g. ['content', 0]).
   */
  removeSectionLostValue: (path: Path, key: string) => void
  /** Subscribe to value changes at a specific field path. Returns an unsubscribe function. */
  subscribe: (path: Path, callback: (value: unknown) => void) => () => void
  /** Read the current value at a field path from the values state. */
  getFieldValue: (path: Path) => unknown
  /**
   * Fire subscription callbacks at the given path without mutating state.
   * Used by RepeaterField to propagate sub-entry field changes to showWhen
   * watchers that subscribed at paths like ["fields", N, "type"].
   */
  notifySubscribers: (path: Path, value: unknown) => void
  /** @internal Mutable ref for HistoryProvider to register its mutation callback. */
  _onMutationRef: React.RefObject<MutationCallback | null>
  /** @internal Mutable ref for HistoryProvider to register its history-clear callback. */
  _onHistoryClearRef: React.RefObject<(() => void) | null>
  /** @internal Apply Immer patches directly. Used by HistoryProvider for undo/redo. */
  _applyPatchesInternal: (patches: Patch[]) => void
}

const EditorStateContext = createContext<EditorStateContextValue | null>(null)

interface EditorStateProviderProps {
  initialValues?: ValuesRecord
  /** Top-level orphaned field values from the pre-mount reconciliation.
   *  Passed by initSectionEditors() alongside initialValues so that the provider's
   *  initial state already carries the lostValues without an extra render. */
  initialLostValues?: ValuesRecord
  children: ReactNode
}

/**
 * Manages the mutable values state and exposes CRUD operations.
 *
 * Each operation wraps the corresponding pure function from sectionsDataLayer
 * in a useCallback so consumers receive stable references. State updates go
 * through the functional form of setState to avoid stale closures when
 * multiple operations happen in quick succession.
 *
 * Mutation operations use WithPatches variants to capture Immer patches. After
 * each mutation, the _onMutationRef callback is invoked (if registered by
 * HistoryProvider) so patches flow into the undo/redo history.
 *
 * `sectionLists` wiring: Only `addSection` threads `sectionLists` through to
 * `addSectionWithPatches`. This is intentional — `addSectionRecipe` is the
 * only data-layer mutation that calls `findSectionConfigByPath`, which in
 * turn calls `resolveSections` to resolve a handle-string `sections:` ref
 * (e.g. `sections: "child-section"`) to a concrete SectionConfig. The
 * remove/duplicate/move recipes operate on concrete array indices and never
 * invoke `findSectionConfigByPath`, so they do not need `sectionLists`. If a
 * future change makes any of those recipes resolve handle-string refs at
 * mutation time, wire `sectionLists` through the corresponding callback the
 * same way `addSection` does. See the `mutation-context-wiring` lesson.
 */
export function EditorStateProvider({ initialValues = {}, initialLostValues = {}, children }: EditorStateProviderProps) {
  const { config } = useConfig()
  const sectionLists = useSectionLists()
  const [values, setValuesInternal] = useState<ValuesRecord>(initialValues)
  const [lostValues, setLostValuesInternal] = useState<ValuesRecord>(initialLostValues)
  const valuesRef = useRef(values)
  useEffect(() => { valuesRef.current = values }, [values])
  const subscriptionsRef = useRef<Map<string, Set<(value: unknown) => void>>>(new Map())

  // Refs set by HistoryProvider to receive mutation/clear notifications
  const onMutationRef = useRef<MutationCallback | null>(null)
  const onHistoryClearRef = useRef<(() => void) | null>(null)
  // Guard to prevent undo/redo patch application from recording into history
  const isUndoRedoRef = useRef(false)

  // Mutation operations call onMutationRef inside the state updater so that patches
  // are available regardless of whether React evaluates the updater eagerly (Path A)
  // or defers it (Path B — when fiber.lanes !== NoLanes due to pending updates).
  // This is technically an impure side-effect inside the updater. React StrictMode
  // double-invokes updaters in development, which would cause duplicate history
  // entries. The lastNotifiedPatchesRef dedup guard below prevents this: if the
  // same patches array reference is seen twice (which happens during StrictMode's
  // second invocation), the duplicate notification is skipped.
  const lastNotifiedPatchesRef = useRef<Patch[] | null>(null)

  const addSection = useCallback(
    (path: Path, sectionHandle: string, afterIndex?: number, initialValues?: Record<string, unknown>, syntheticConfig?: SectionConfig) => {
      setValuesInternal((current) => {
        const [nextValues, patches, inversePatches] = addSectionWithPatches(
          current, path, config.fields, sectionHandle, afterIndex, sectionLists, initialValues, syntheticConfig
        )
        if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
          lastNotifiedPatchesRef.current = patches
          // Navigate to the actual target array to determine the new section's index.
          // Must handle section.values indirection: numeric path segments address
          // Section objects whose fields live in .values, not directly on the object.
          // Mirrors the getFieldValue walk so nested paths like
          // ['content', 0, 'ksSections'] resolve correctly.
          let targetArray: unknown = nextValues
          for (const seg of path) {
            if (targetArray == null) break
            if (typeof seg === 'number') {
              const arr = targetArray as unknown[]
              const element = arr[seg] as Record<string, unknown> | undefined
              if (
                element !== undefined &&
                element !== null &&
                typeof element === 'object' &&
                'id' in element &&
                'handle' in element
              ) {
                // Section object: descend into its values record
                targetArray = (element as { values?: Record<string, unknown> }).values
              } else {
                targetArray = element
              }
            } else {
              targetArray = (targetArray as Record<string, unknown>)[seg]
            }
          }
          const arrayLen = Array.isArray(targetArray) ? targetArray.length : 0
          const newIndex = afterIndex !== undefined ? afterIndex + 1 : arrayLen - 1
          // buildAffectedPath([...path, newIndex]) produces the correct dirty-map key
          // for both root-level and nested adds:
          //   ['ksSections', 0]              → 'ksSections.0'   (root-level section field)
          //   ['content', 0, 'ksSections', 0] → 'content.0'     (nested: marks parent section dirty)
          // This matches the key space that walkSectionArrays uses in usePreview, which
          // only visits root-level section arrays and plain-object compounds — it does
          // not descend into Section[] arrays. For nested adds the parent root-level
          // section (content.0) is the granularity the preview dispatcher can observe.
          onMutationRef.current?.(patches, inversePatches, `Add ${sectionHandle}`, 'section:add', [buildAffectedPath([...path, newIndex])])
        }
        return nextValues
      })
    },
    [config.fields, sectionLists]
  )

  const removeSection = useCallback((path: Path, index: number) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = removeSectionWithPatches(current, path, index)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        onMutationRef.current?.(patches, inversePatches, 'Remove section', 'section:remove', [buildAffectedPath([...path, index])])
      }
      return nextValues
    })
  }, [])

  const duplicateSection = useCallback((path: Path, index: number) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = duplicateSectionWithPatches(current, path, index)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        onMutationRef.current?.(patches, inversePatches, 'Duplicate section', 'section:duplicate', [buildAffectedPath([...path, index])])
      }
      return nextValues
    })
  }, [])

  const moveSection = useCallback((path: Path, fromIndex: number, toIndex: number) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = moveSectionWithPatches(current, path, fromIndex, toIndex)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        onMutationRef.current?.(patches, inversePatches, 'Move section', 'section:move', [buildAffectedPath([...path, fromIndex]), buildAffectedPath([...path, toIndex])])
      }
      return nextValues
    })
  }, [])

  const updateField = useCallback((path: Path, value: unknown) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = updateFieldWithPatches(current, path, value)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        const affectedPath = buildAffectedPath(path)
        onMutationRef.current?.(patches, inversePatches, `Update ${String(path[path.length - 1])}`, 'field:' + path.join('.'), [affectedPath])
      }
      return nextValues
    })

    const key = path.join('.')
    const callbacks = subscriptionsRef.current.get(key)
    if (callbacks) {
      callbacks.forEach((cb) => cb(value))
    }
  }, [])

  const setValues = useCallback((newValues: ValuesRecord) => {
    setValuesInternal(newValues)
    onHistoryClearRef.current?.()
  }, [])

  const setLostValues = useCallback((newLostValues: ValuesRecord) => {
    setLostValuesInternal(newLostValues)
  }, [])

  const removeSectionLostValue = useCallback((path: Path, key: string) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(current, path, key)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        onMutationRef.current?.(patches, inversePatches, `Remove inactive field ${key}`, `lostValue:${path.join('.')}.${key}`, [buildAffectedPath(path)])
      }
      return nextValues
    })
  }, [])

  // The isUndoRedoRef guard prevents mutation updaters (addSection, updateField, etc.)
  // from recording into history during undo/redo. The guard is safe despite being set
  // synchronously around setValuesInternal because: (1) _applyPatchesInternal only
  // calls applyPatches (a pure state transform), never the WithPatches mutation
  // functions, so the mutation updaters' guard checks are never reached during this
  // call; (2) no mutation callback can interleave because JS is single-threaded and
  // mutations originate from separate user events.
  const _applyPatchesInternal = useCallback((patches: Patch[]) => {
    isUndoRedoRef.current = true
    const newState = applyPatches(valuesRef.current, patches)
    setValuesInternal(newState)
    isUndoRedoRef.current = false

    // Fire subscription callbacks for paths affected by the patches so that
    // showWhen visibility updates correctly after undo/redo.
    // We read values from newState rather than patch.value because Immer
    // `remove` ops have no value property (patch.value would be undefined).
    for (const patch of patches) {
      const key = patch.path.join('.')
      const callbacks = subscriptionsRef.current.get(key)
      if (callbacks) {
        // Walk the new state to read the post-patch value at this path
        let value: unknown = newState
        for (const segment of patch.path) {
          if (value == null) break
          value = (value as Record<string | number, unknown>)[segment]
        }
        callbacks.forEach((cb) => cb(value))
      }
    }
  }, [])

  const subscribe = useCallback((path: Path, callback: (value: unknown) => void): (() => void) => {
    const key = path.join('.')
    let set = subscriptionsRef.current.get(key)
    if (!set) {
      set = new Set()
      subscriptionsRef.current.set(key, set)
    }
    set.add(callback)
    return () => {
      set!.delete(callback)
      if (set!.size === 0) {
        subscriptionsRef.current.delete(key)
      }
    }
  }, [])

  /**
   * Fire subscription callbacks at the given path without mutating state.
   *
   * Used by RepeaterField to notify showWhen watchers subscribed at sub-entry
   * paths (e.g. ["fields", 2, "type"]) when a repeater entry field changes.
   * RepeaterField propagates changes as onChange(wholeArray) which only fires
   * subscriptions at the repeater's own path, leaving sub-entry watchers stale.
   *
   * **Subscriber idempotency.** Subscribers registered through `subscribe`
   * must be safe under double-invocation. React StrictMode double-invokes
   * state updaters in development, and although this function is itself
   * outside any updater, the ultimate trigger of a `notifySubscribers` call
   * (a repeater `onChange`) can fire twice in dev when the parent component
   * re-renders in StrictMode. Subscribers should therefore be idempotent with
   * respect to repeated identical values — e.g. `useFieldVisibility` relies
   * on React's `setState` bail-out when the computed visibility doesn't
   * change. The `updateField` path has an explicit `lastNotifiedPatchesRef`
   * dedup guard for history entries; this path has no equivalent because it
   * never produces patches, so idempotency is the contract subscribers must
   * uphold.
   */
  const notifySubscribers = useCallback((path: Path, value: unknown) => {
    const key = path.join('.')
    const callbacks = subscriptionsRef.current.get(key)
    if (callbacks) {
      callbacks.forEach((cb) => cb(value))
    }
  }, [])

  const getFieldValue = useCallback((path: Path): unknown => {
    let current: unknown = valuesRef.current
    for (const segment of path) {
      if (current == null) return undefined
      if (typeof segment === 'number') {
        // ────────────────────────────────────────────────────────────────
        // Section-vs-repeater-entry discrimination.
        //
        // A numeric segment in a Path addresses one of two possible
        // array shapes stored inside the values record:
        //
        //   1. A `Section[]` — each element is a full Section object with
        //      `id`, `handle`, and a nested `values` record that holds
        //      the actual field data. To descend one more level you must
        //      step through `.values` to reach the field handles.
        //
        //   2. A plain repeater entry array — each element is already the
        //      field record (a flat `Record<string, unknown>` whose keys
        //      are sub-field handles). There is NO `.values` wrapper;
        //      descending through the element itself is correct.
        //
        // The previous heuristic `element?.values !== undefined` was a
        // structural coincidence: it worked only because `Section.values`
        // happens to always be populated today. It would silently misbehave
        // if (a) a future refactor ever produced a Section without
        // `values`, or (b) a user-authored repeater had a sub-field whose
        // handle was literally `values`.
        //
        // Instead, identify a Section positively by checking for the two
        // identity fields every Section carries (`id` and `handle`).
        // Repeater entries are plain field records and do not carry this
        // identity pair, so the check is robust against either failure
        // mode above. If the element is neither a Section nor a plain
        // record, the branch falls through and the walk will terminate on
        // the next iteration's null check.
        // ────────────────────────────────────────────────────────────────
        const arr = current as unknown[]
        const element = arr[segment] as Record<string, unknown> | undefined
        if (
          element !== undefined &&
          element !== null &&
          typeof element === 'object' &&
          'id' in element &&
          'handle' in element
        ) {
          // Section: descend through its values record.
          current = (element as { values?: Record<string, unknown> }).values
        } else {
          // Plain repeater entry (or undefined): descend directly.
          current = element
        }
      } else {
        current = (current as Record<string, unknown>)[segment]
      }
    }
    return current
  }, [])

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- context value must update when values/lostValues changes; Compiler can't verify stable-ref callbacks
  const value = useMemo(
    () => ({
      values,
      lostValues,
      addSection,
      removeSection,
      duplicateSection,
      moveSection,
      updateField,
      setValues,
      setLostValues,
      removeSectionLostValue,
      subscribe,
      getFieldValue,
      notifySubscribers,
      _onMutationRef: onMutationRef,
      _onHistoryClearRef: onHistoryClearRef,
      _applyPatchesInternal,
    }),
    [values, lostValues, addSection, removeSection, duplicateSection, moveSection, updateField, setValues, setLostValues, removeSectionLostValue, subscribe, getFieldValue, notifySubscribers, _applyPatchesInternal]
  )

  return <EditorStateContext.Provider value={value}>{children}</EditorStateContext.Provider>
}

/** Returns the editor state and CRUD operations. Must be called within an EditorStateProvider. */
export function useEditorState() {
  const context = useContext(EditorStateContext)
  if (!context) {
    throw new Error('useEditorState must be used within an EditorStateProvider')
  }
  return context
}

/**
 * Returns notifySubscribers when inside an EditorStateProvider, or a no-op
 * when rendered outside one (e.g. in unit tests that don't mount a provider).
 */
export function useNotifySubscribers(): (path: Path, value: unknown) => void {
  const context = useContext(EditorStateContext)
  return context?.notifySubscribers ?? (() => {})
}
