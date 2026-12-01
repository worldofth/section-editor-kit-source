import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash2, ChevronDown, GripVertical, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { FieldRenderer } from './FieldRenderer'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, RepeaterFieldOptions, SectionConfigField, ValidationError } from '@/types/index'
import { useNotifySubscribers } from '@/contexts/EditorStateContext'
import { fieldsStrings } from '@/strings/fields'

type RepeaterConfig = BaseFieldConfig & {
  type: 'repeater'
  options?: RepeaterFieldOptions
  fields: SectionConfigField[]
}

type Entry = Record<string, unknown> & { _id: string }

function toInternalEntries(value: unknown): Entry[] {
  if (!Array.isArray(value)) return []
  return value.map((entry: Record<string, unknown>) => ({
    ...entry,
    _id: crypto.randomUUID(),
  }))
}

function toExternalEntries(entries: Entry[]): Record<string, unknown>[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructure to exclude _id from external output
  return entries.map(({ _id, ...rest }) => rest)
}

interface SortableEntryRenderProps {
  dragHandleRef: (node: HTMLElement | null) => void
  dragHandleListeners: React.HTMLAttributes<HTMLElement>
  style: React.CSSProperties
  nodeRef: (node: HTMLElement | null) => void
}

function SortableEntry({ id, children }: { id: string; children: (props: SortableEntryRenderProps) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 10 : undefined,
  }
  return <>{children({ dragHandleRef: setActivatorNodeRef, dragHandleListeners: { ...listeners, ...attributes } as React.HTMLAttributes<HTMLElement>, style, nodeRef: setNodeRef })}</>
}

interface EntryCardProps {
  entry: Entry
  index: number
  collapsible: boolean
  isCollapsed: boolean
  removeDisabled: boolean
  confirmingDeleteId: string | null
  entryFields: React.ReactNode
  onToggleCollapse: (id: string) => void
  onRemove: (id: string) => void
  onConfirmDelete: (id: string) => void
  onCancelDelete: () => void
  dragHandleRef: (node: HTMLElement | null) => void
  dragHandleListeners: React.HTMLAttributes<HTMLElement>
  style: React.CSSProperties
  nodeRef: (node: HTMLElement | null) => void
}

function EntryCard({
  entry,
  index,
  collapsible,
  isCollapsed,
  removeDisabled,
  confirmingDeleteId,
  entryFields,
  onToggleCollapse,
  onConfirmDelete,
  onCancelDelete,
  onRemove,
  dragHandleRef,
  dragHandleListeners,
  style,
  nodeRef,
}: EntryCardProps) {
  return (
    <div ref={nodeRef} style={style} className="rounded-md border">
      <div className="flex items-center gap-1 px-3 py-2">
        <button
          ref={dragHandleRef}
          {...dragHandleListeners}
          type="button"
          className="cursor-grab touch-none"
          aria-label={fieldsStrings.dragEntryAria(index + 1)}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        {collapsible ? (
          <button
            type="button"
            className="flex items-center gap-1 text-sm font-medium flex-1"
            onClick={() => onToggleCollapse(entry._id)}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isCollapsed ? '-rotate-90' : ''}`}
            />
            {fieldsStrings.entryLabel(index + 1)}
          </button>
        ) : (
          <span className="text-sm font-medium flex-1">{fieldsStrings.entryLabel(index + 1)}</span>
        )}
        {confirmingDeleteId === entry._id ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="bg-destructive/15 text-destructive hover:bg-destructive/30 hover:text-destructive"
              onClick={() => { onRemove(entry._id); onCancelDelete() }}
              aria-label={fieldsStrings.confirmRemoveEntryAria(index + 1)}
            >
              <Check className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="bg-muted/60 hover:bg-muted"
              onClick={onCancelDelete}
              aria-label={fieldsStrings.cancelRemoveEntryAria(index + 1)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onConfirmDelete(entry._id)}
            disabled={removeDisabled}
            aria-label={fieldsStrings.removeEntryAria(index + 1)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      {collapsible ? (
        !isCollapsed && <div className="space-y-4 px-3 pb-3">{entryFields}</div>
      ) : (
        <div className="space-y-4 px-3 pb-3">{entryFields}</div>
      )}
    </div>
  )
}

export function RepeaterField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const repeaterConfig = config as RepeaterConfig
  const { maxEntries, minEntries, collapsible = false } = repeaterConfig.options ?? {}
  const fields = useMemo(() => repeaterConfig.fields ?? [], [repeaterConfig.fields])
  const notifySubscribers = useNotifySubscribers()

  const inputId = `field-${path.join('.')}`

  const internalChange = useRef(false)

  const [entries, setEntries] = useState<Entry[]>(() => toInternalEntries(value))
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setEntries(toInternalEntries(value)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to prevent loops
  }, [value])

  const handleFieldChange = useCallback(
    (entryId: string, fieldHandle: string, fieldValue: unknown) => {
      // Compute the entry index from the current rendered props BEFORE calling
      // setEntries, so that the subscriber notification can happen outside the
      // updater. This mirrors the pattern in EditorStateContext.updateField
      // where subscribers fire after setValuesInternal rather than inside it,
      // avoiding StrictMode double-fire (React double-invokes state updaters in
      // development, which would otherwise cause each subscriber to run twice).
      const entryIndex = entries.findIndex((e) => e._id === entryId)

      setEntries((prev) => {
        const next = prev.map((entry) =>
          entry._id === entryId ? { ...entry, [fieldHandle]: fieldValue } : entry,
        )
        internalChange.current = true
        onChange(toExternalEntries(next))
        return next
      })

      // Notify showWhen subscribers at the sub-entry path (e.g. ["fields", 2, "type"]).
      // RepeaterField propagates changes as onChange(wholeArray) which only fires
      // subscriptions at the repeater's own path level. Watchers subscribed at
      // sub-entry paths (used by useFieldVisibility for showWhen conditions) never
      // receive updates unless we notify them here explicitly.
      if (entryIndex !== -1) {
        notifySubscribers([...path, entryIndex, fieldHandle], fieldValue)
      }
    },
    [entries, onChange, notifySubscribers, path],
  )

  const addEntryRef = useRef<HTMLButtonElement>(null)

  const addEntry = useCallback(() => {
    const newEntry: Entry = {
      _id: crypto.randomUUID(),
      ...Object.fromEntries(fields.map((f) => [f.handle, ''])),
    }
    setEntries((prev) => {
      const next = [...prev, newEntry]
      internalChange.current = true
      onChange(toExternalEntries(next))
      return next
    })
  }, [fields, onChange])

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e._id !== id)
        internalChange.current = true
        onChange(toExternalEntries(next))
        // Move focus to the add button after removal
        requestAnimationFrame(() => addEntryRef.current?.focus())
        return next
      })
    },
    [onChange],
  )

  const toggleCollapsed = useCallback((id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setEntries((prev) => {
      const oldIndex = prev.findIndex(e => e._id === active.id)
      const newIndex = prev.findIndex(e => e._id === over.id)
      if (oldIndex === -1 || newIndex === -1) return prev
      const next = arrayMove(prev, oldIndex, newIndex)
      internalChange.current = true
      onChange(toExternalEntries(next))
      return next
    })
  }, [onChange])

  const removeDisabled = minEntries !== undefined && entries.length <= minEntries
  const canAdd = maxEntries === undefined || entries.length < maxEntries

  const buildEntryFields = (entry: Entry, entryIndex: number) =>
    fields.map((fieldConfig) => {
      const subFieldPath = [...path, entryIndex, fieldConfig.handle]
      const subFieldErrors = errors.filter((e: ValidationError) =>
        e.fieldPath.length === subFieldPath.length &&
        subFieldPath.every((seg, i) => e.fieldPath[i] === seg),
      )
      return (
        <FieldRenderer
          key={fieldConfig.handle}
          config={fieldConfig}
          path={subFieldPath}
          value={entry[fieldConfig.handle] ?? ''}
          errors={subFieldErrors}
          onChange={(v) => handleFieldChange(entry._id, fieldConfig.handle, v)}
          onBlur={onBlur}
        />
      )
    })

  return (
    <div className="space-y-1">
      <Label className={errors.length > 0 ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={entries.map(e => e._id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3 pt-1">
            {entries.map((entry, index) => (
              <SortableEntry key={entry._id} id={entry._id}>
                {({ dragHandleRef, dragHandleListeners, style, nodeRef }) => (
                  <EntryCard
                    entry={entry}
                    index={index}
                    collapsible={collapsible}
                    isCollapsed={collapsedIds.has(entry._id)}
                    removeDisabled={removeDisabled}
                    confirmingDeleteId={confirmingDeleteId}
                    entryFields={buildEntryFields(entry, index)}
                    onToggleCollapse={toggleCollapsed}
                    onRemove={removeEntry}
                    onConfirmDelete={setConfirmingDeleteId}
                    onCancelDelete={() => setConfirmingDeleteId(null)}
                    dragHandleRef={dragHandleRef}
                    dragHandleListeners={dragHandleListeners}
                    style={style}
                    nodeRef={nodeRef}
                  />
                )}
              </SortableEntry>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {canAdd && (
        <Button
          ref={addEntryRef}
          type="button"
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={addEntry}
        >
          <Plus className="h-4 w-4" />
          {fieldsStrings.addEntryButton}
        </Button>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}
