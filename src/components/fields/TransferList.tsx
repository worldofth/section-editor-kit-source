import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
  MeasuringStrategy,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type CollisionDetection,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { fieldsStrings } from '@/strings/fields'

interface TransferListOption {
  label: string
  value: string
}

interface TransferListProps {
  options: TransferListOption[]
  value: string[]
  onChange: (value: string[]) => void
  onBlur?: () => void
  className?: string
  searchable?: boolean
}

function SortableItem({
  id,
  label,
  onClick,
  isHighlighted,
  onTransfer,
  transferDirection,
}: {
  id: string
  label: string
  onClick: (e: React.MouseEvent) => void
  isHighlighted: boolean
  onTransfer?: (id: string) => void
  transferDirection: 'right' | 'left'
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  const transferKey = transferDirection === 'right' ? 'ArrowRight' : 'ArrowLeft'
  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="transfer-item"
      className={cn(
        'cursor-grab rounded-sm px-3 py-1.5 text-sm hover:bg-accent active:cursor-grabbing',
        isDragging && 'opacity-50',
        isHighlighted && 'bg-primary/10 outline outline-1 outline-primary/30'
      )}
      onClick={onClick}
      {...attributes}
      {...listeners}
      role="option"
      aria-selected={isHighlighted}
      onKeyDown={(e) => {
        if (e.shiftKey && e.key === transferKey && onTransfer) {
          e.preventDefault()
          onTransfer(id)
        }
      }}
    >
      {label}
    </div>
  )
}

function DroppablePanel({ id, children, isOver }: { id: string; children: React.ReactNode; isOver: boolean }) {
  const { setNodeRef } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'max-h-48 min-h-[6rem] overflow-y-auto px-1 pb-1 rounded-b-md transition-colors',
        isOver && 'bg-primary/5'
      )}
    >
      {children}
    </div>
  )
}

function handleItemClick(
  itemValue: string,
  event: React.MouseEvent,
  items: TransferListOption[],
  setHighlighted: React.Dispatch<React.SetStateAction<Set<string>>>,
  setAnchor: React.Dispatch<React.SetStateAction<string | null>>,
  anchor: string | null
) {
  if (event.shiftKey && anchor) {
    const anchorIdx = items.findIndex((i) => i.value === anchor)
    const clickIdx = items.findIndex((i) => i.value === itemValue)
    if (anchorIdx !== -1 && clickIdx !== -1) {
      const start = Math.min(anchorIdx, clickIdx)
      const end = Math.max(anchorIdx, clickIdx)
      const range = items.slice(start, end + 1).map((i) => i.value)
      setHighlighted(new Set(range))
    }
  } else if (event.ctrlKey || event.metaKey) {
    setHighlighted((prev) => {
      const next = new Set(prev)
      if (next.has(itemValue)) next.delete(itemValue)
      else next.add(itemValue)
      return next
    })
    setAnchor(itemValue)
  } else {
    setHighlighted(new Set([itemValue]))
    setAnchor(itemValue)
  }
}

type ContainerId = 'available' | 'selected'
type DragItemsState = { available: string[]; selected: string[] }

function findContainer(id: string, items: DragItemsState): ContainerId | undefined {
  if (id === 'available' || id === 'selected') return id as ContainerId
  if (items.available.includes(id)) return 'available'
  if (items.selected.includes(id)) return 'selected'
  return undefined
}

const measuringConfig = {
  droppable: { strategy: MeasuringStrategy.Always as const },
}

function TransferList({ options, value, onChange, onBlur, className, searchable }: TransferListProps) {
  const [highlightedAvailable, setHighlightedAvailable] = useState<Set<string>>(new Set())
  const [highlightedSelected, setHighlightedSelected] = useState<Set<string>>(new Set())
  const [anchorAvailable, setAnchorAvailable] = useState<string | null>(null)
  const [anchorSelected, setAnchorSelected] = useState<string | null>(null)
  const [searchAvailable, setSearchAvailable] = useState('')
  const [searchSelected, setSearchSelected] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dragItems, setDragItems] = useState<DragItemsState | null>(null)
  const [activeOriginContainer, setActiveOriginContainer] = useState<ContainerId | null>(null)

  const lastOverId = useRef<UniqueIdentifier | null>(null)
  const recentlyMovedToNewContainer = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const optionsByValue = useMemo(() => {
    const map = new Map<string, TransferListOption>()
    for (const opt of options) map.set(opt.value, opt)
    return map
  }, [options])

  const available = useMemo(
    () =>
      options
        .filter((opt) => !value.includes(opt.value))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [options, value]
  )

  const selected = useMemo(
    () =>
      value
        .map((v) => optionsByValue.get(v))
        .filter((opt): opt is TransferListOption => opt !== undefined),
    [value, optionsByValue]
  )

  // During drag, use dragItems for rendering; otherwise use the real data
  const renderAvailableIds = dragItems ? dragItems.available : available.map((o) => o.value)
  const renderSelectedIds = dragItems ? dragItems.selected : value

  const renderAvailable = useMemo(
    () =>
      renderAvailableIds
        .map((id) => optionsByValue.get(id))
        .filter((opt): opt is TransferListOption => opt !== undefined),
    [renderAvailableIds, optionsByValue]
  )

  const renderSelected = useMemo(
    () =>
      renderSelectedIds
        .map((id) => optionsByValue.get(id))
        .filter((opt): opt is TransferListOption => opt !== undefined),
    [renderSelectedIds, optionsByValue]
  )

  const filteredAvailable = useMemo(
    () =>
      searchable && searchAvailable
        ? renderAvailable.filter((opt) =>
            opt.label.toLowerCase().includes(searchAvailable.toLowerCase())
          )
        : renderAvailable,
    [renderAvailable, searchable, searchAvailable]
  )

  const filteredSelected = useMemo(
    () =>
      searchable && searchSelected
        ? renderSelected.filter((opt) =>
            opt.label.toLowerCase().includes(searchSelected.toLowerCase())
          )
        : renderSelected,
    [renderSelected, searchable, searchSelected]
  )

  const handleAdd = (itemValue: string) => {
    onChange([...value, itemValue])
  }

  const handleRemove = (itemValue: string) => {
    onChange(value.filter((v) => v !== itemValue))
  }

  // Custom collision detection: pointerWithin first, rectIntersection fallback,
  // then drill into container to find closest item.
  const collisionDetectionStrategy: CollisionDetection = useCallback(
    (args) => {
      // If dragging over a container directly, return it
      if (activeId && activeId in { available: true, selected: true }) {
        return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter((c) => c.id in { available: true, selected: true }) })
      }

      const pointerCollisions = pointerWithin(args)
      const collisions = pointerCollisions.length > 0 ? pointerCollisions : rectIntersection(args)

      let overId = getFirstCollision(collisions, 'id')

      if (overId != null) {
        // If we collided with a container, find the closest item within it
        if (overId === 'available' || overId === 'selected') {
          const containerItems = dragItems
            ? dragItems[overId as ContainerId]
            : overId === 'available'
              ? available.map((o) => o.value)
              : value

          if (containerItems.length > 0) {
            const closestId = closestCenter({
              ...args,
              droppableContainers: args.droppableContainers.filter(
                (c) => c.id !== overId && containerItems.includes(String(c.id))
              ),
            })
            if (closestId.length > 0) {
              overId = closestId[0].id
            }
          }
        }

        lastOverId.current = overId
        return [{ id: overId }]
      }

      // When recently moved to a new container, return the last valid over id
      // to avoid layout thrashing
      if (recentlyMovedToNewContainer.current) {
        lastOverId.current = activeId
      }

      return lastOverId.current ? [{ id: lastOverId.current }] : []
    },
    [activeId, dragItems, available, value]
  )

  // Reset the recentlyMovedToNewContainer ref after layout settles
  useEffect(() => {
    requestAnimationFrame(() => {
      recentlyMovedToNewContainer.current = false
    })
  }, [dragItems])

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id)
    setActiveId(id)

    const availableIds = available.map((o) => o.value)
    const items: DragItemsState = { available: availableIds, selected: [...value] }
    setDragItems(items)
    setActiveOriginContainer(
      availableIds.includes(id) ? 'available' : value.includes(id) ? 'selected' : null
    )
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over || !dragItems) return

    const activeIdStr = String(active.id)
    const overId = String(over.id)

    const activeContainer = findContainer(activeIdStr, dragItems)
    const overContainer = findContainer(overId, dragItems)

    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    setDragItems((prev) => {
      if (!prev) return prev

      const activeItems = [...prev[activeContainer]]
      const overItems = [...prev[overContainer]]
      const activeIndex = activeItems.indexOf(activeIdStr)

      // Calculate insertion index in the target container
      const overIndex = overItems.indexOf(overId)
      let newIndex: number
      if (overId === overContainer) {
        // Dropped on the container itself — append
        newIndex = overItems.length
      } else {
        const isBelowOverItem =
          over && active.rect.current.translated
            ? active.rect.current.translated.top > over.rect.top + over.rect.height
            : false
        const modifier = isBelowOverItem ? 1 : 0
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length
      }

      // Remove from source, insert into target
      activeItems.splice(activeIndex, 1)
      overItems.splice(newIndex, 0, activeIdStr)

      recentlyMovedToNewContainer.current = true

      return {
        ...prev,
        [activeContainer]: activeItems,
        [overContainer]: overItems,
      }
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!dragItems) {
      setActiveId(null)
      return
    }

    const activeIdStr = String(active.id)
    const activeContainer = findContainer(activeIdStr, dragItems)

    if (!activeContainer) {
      setActiveId(null)
      setDragItems(null)
      return
    }

    if (!over) {
      // No drop target — cancel
      setActiveId(null)
      setDragItems(null)
      return
    }

    const overId = String(over.id)
    const overContainer = findContainer(overId, dragItems)

    if (overContainer) {
      const activeIndex = dragItems[activeContainer].indexOf(activeIdStr)
      const overIndex = dragItems[overContainer].indexOf(overId)

      let finalItems = { ...dragItems }

      // Same-container reorder
      if (activeContainer === overContainer && activeIndex !== overIndex) {
        finalItems = {
          ...finalItems,
          [overContainer]: arrayMove(finalItems[overContainer], activeIndex, overIndex),
        }
      }

      // Commit: derive selected from dragItems.selected order,
      // available will be re-derived from options.filter(!selected.includes)
      onChange(finalItems.selected)
    }

    setActiveId(null)
    setDragItems(null)
    setActiveOriginContainer(null)
    setHighlightedAvailable(new Set())
    setHighlightedSelected(new Set())
  }

  function handleDragCancel() {
    setDragItems(null)
    setActiveId(null)
    setActiveOriginContainer(null)
  }

  // Determine panel highlight: highlight when dragging over the opposite panel
  const overPanelId = useMemo(() => {
    if (!activeId || !dragItems || !activeOriginContainer) return null
    const currentContainer = findContainer(activeId, dragItems)
    if (currentContainer && activeOriginContainer !== currentContainer) {
      return currentContainer
    }
    return null
  }, [activeId, dragItems, activeOriginContainer])

  return (
    <DndContext
      collisionDetection={collisionDetectionStrategy}
      sensors={sensors}
      measuring={measuringConfig}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className={cn('flex items-stretch gap-2', className)}>
        {/* Available panel */}
        <div
          role="listbox"
          aria-label={fieldsStrings.transferAvailableAria}
          className="flex-1 rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-ring"
          tabIndex={0}
          onBlur={onBlur}
        >
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {fieldsStrings.transferAvailableLabel}
          </div>
          {searchable && (
            <div className="px-2 pb-1">
              <Input
                placeholder={fieldsStrings.transferSearchPlaceholder}
                value={searchAvailable}
                onChange={(e) => setSearchAvailable(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
          )}
          <DroppablePanel id="available" isOver={overPanelId === 'available'}>
            <SortableContext items={filteredAvailable.map(opt => opt.value)} strategy={verticalListSortingStrategy}>
              {filteredAvailable.map((opt) => (
                <SortableItem
                  key={opt.value}
                  id={opt.value}
                  label={opt.label}
                  isHighlighted={highlightedAvailable.has(opt.value)}
                  transferDirection="right"
                  onClick={(e) =>
                    handleItemClick(
                      opt.value,
                      e,
                      filteredAvailable,
                      setHighlightedAvailable,
                      setAnchorAvailable,
                      anchorAvailable
                    )
                  }
                  onTransfer={(id) => onChange([...value, id])}
                />
              ))}
            </SortableContext>
          </DroppablePanel>
        </div>

        {/* Arrow buttons */}
        <div className="flex flex-col items-center justify-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={available.length === 0}
            onClick={() => {
              if (highlightedAvailable.size > 0) {
                const toAdd = available
                  .filter((opt) => highlightedAvailable.has(opt.value))
                  .map((opt) => opt.value)
                onChange([...value, ...toAdd])
                setHighlightedAvailable(new Set())
              } else if (available.length > 0) {
                handleAdd(available[0].value)
              }
            }}
          >
            <ChevronRight />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={selected.length === 0}
            onClick={() => {
              if (highlightedSelected.size > 0) {
                onChange(value.filter((v) => !highlightedSelected.has(v)))
                setHighlightedSelected(new Set())
              } else if (selected.length > 0) {
                handleRemove(selected[selected.length - 1].value)
              }
            }}
          >
            <ChevronLeft />
          </Button>
        </div>

        {/* Selected panel */}
        <div
          role="listbox"
          aria-label={fieldsStrings.transferSelectedAria}
          className="flex-1 rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-ring"
          tabIndex={0}
          onBlur={onBlur}
        >
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {fieldsStrings.transferSelectedLabel}
          </div>
          {searchable && (
            <div className="px-2 pb-1">
              <Input
                placeholder={fieldsStrings.transferSearchPlaceholder}
                value={searchSelected}
                onChange={(e) => setSearchSelected(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
          )}
          <DroppablePanel id="selected" isOver={overPanelId === 'selected'}>
            <SortableContext items={filteredSelected.map(opt => opt.value)} strategy={verticalListSortingStrategy}>
              {filteredSelected.map((opt) => (
                <SortableItem
                  key={opt.value}
                  id={opt.value}
                  label={opt.label}
                  isHighlighted={highlightedSelected.has(opt.value)}
                  transferDirection="left"
                  onClick={(e) =>
                    handleItemClick(
                      opt.value,
                      e,
                      filteredSelected,
                      setHighlightedSelected,
                      setAnchorSelected,
                      anchorSelected
                    )
                  }
                  onTransfer={(id) => onChange(value.filter((v) => v !== id))}
                />
              ))}
            </SortableContext>
          </DroppablePanel>
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeId ? (
          <div className="rounded-sm bg-card px-3 py-1.5 text-sm shadow-md border">
            {optionsByValue.get(activeId)?.label}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export { TransferList }
