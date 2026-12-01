import * as React from "react"
import { Command } from "cmdk"
import { X } from "lucide-react"
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { cn } from "@/lib/utils"

interface MultiSelectOption {
  label: string
  value: string
}

interface MultiSelectProps {
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  className?: string
}

function SortableChip({
  chipValue,
  label,
  onRemove,
}: {
  chipValue: string
  label: string
  onRemove: (value: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chipValue })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
  }

  return (
    <span
      ref={setNodeRef}
      style={style}
      className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      {label}
      <button
        type="button"
        className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
        onClick={(e) => {
          e.stopPropagation()
          onRemove(chipValue)
        }}
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}

function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const containerRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const availableOptions = React.useMemo(
    () => options.filter((opt) => !value.includes(opt.value)),
    [options, value]
  )

  const getLabel = React.useCallback(
    (val: string) => {
      const opt = options.find((o) => o.value === val)
      return opt ? opt.label : val
    },
    [options]
  )

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      onChange([...value, selectedValue])
      setSearch("")
    },
    [value, onChange]
  )

  const handleRemove = React.useCallback(
    (removedValue: string) => {
      onChange(value.filter((v) => v !== removedValue))
    },
    [value, onChange]
  )

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Backspace" && search === "" && value.length > 0) {
        onChange(value.slice(0, -1))
      }
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.blur()
      }
    },
    [search, value, onChange]
  )

  const handleBlur = React.useCallback(
    (e: React.FocusEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.relatedTarget as Node)
      ) {
        setOpen(false)
        setSearch("")
      }
    },
    []
  )

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = value.indexOf(String(active.id))
      const newIndex = value.indexOf(String(over.id))
      if (oldIndex === -1 || newIndex === -1) return

      onChange(arrayMove(value, oldIndex, newIndex))
    },
    [value, onChange]
  )

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      onBlur={handleBlur}
    >
      <Command shouldFilter={true}>
        <div
          className={cn(
            "border-input flex min-h-9 flex-wrap items-center gap-1 rounded-md border bg-transparent px-2 py-1.5",
            "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]"
          )}
          onClick={() => inputRef.current?.focus()}
        >
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={value} strategy={horizontalListSortingStrategy}>
              {value.map((v) => (
                <SortableChip
                  key={v}
                  chipValue={v}
                  label={getLabel(v)}
                  onRemove={handleRemove}
                />
              ))}
            </SortableContext>
          </DndContext>
          <Command.Input
            ref={inputRef}
            value={search}
            onValueChange={setSearch}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={value.length === 0 ? placeholder : undefined}
            className="flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        {open && (
          <Command.List
            className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md"
          >
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No results
            </Command.Empty>
            {availableOptions.map((opt) => (
              <Command.Item
                key={opt.value}
                value={opt.label}
                onSelect={() => handleSelect(opt.value)}
                className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
              >
                {opt.label}
              </Command.Item>
            ))}
          </Command.List>
        )}
      </Command>
    </div>
  )
}

export { MultiSelect }
