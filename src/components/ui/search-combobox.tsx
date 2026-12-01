import * as React from "react"
import { Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SearchResult } from "@/contexts/CmsContext"

interface SearchComboboxProps {
  onSearch: (query: string) => void
  results: SearchResult[]
  loading: boolean
  error: string | null
  value: SearchResult | SearchResult[] | null
  onSelect: (item: SearchResult) => void
  onRemove?: (item: SearchResult) => void
  placeholder?: string
  multiple?: boolean
  renderResult?: (item: SearchResult) => React.ReactNode
  disabled?: boolean
}

function getSelectedIds(value: SearchResult | SearchResult[] | null): Set<number> {
  if (!value) return new Set()
  if (Array.isArray(value)) return new Set(value.map((v) => v.id))
  return new Set([value.id])
}

function SearchCombobox({
  onSearch,
  results,
  loading,
  error,
  value,
  onSelect,
  onRemove,
  placeholder = "Search...",
  multiple = false,
  renderResult,
  disabled = false,
}: SearchComboboxProps) {
  const [inputValue, setInputValue] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listboxId = React.useId() + "-listbox"

  const selectedIds = getSelectedIds(value)

  // Reset highlightedIndex when results change
  React.useEffect(() => {
    setHighlightedIndex(-1)
  }, [results])

  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const query = e.target.value
      setInputValue(query)
      setHighlightedIndex(-1)
      onSearch(query)
      setOpen(true)
    },
    [onSearch]
  )

  const handleSelect = React.useCallback(
    (item: SearchResult) => {
      onSelect(item)
      if (!multiple) {
        setInputValue(item.title)
        setOpen(false)
      }
    },
    [onSelect, multiple]
  )

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.blur()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        if (!open && inputValue) {
          setOpen(true)
        }
        setHighlightedIndex((prev) =>
          prev >= results.length - 1 ? 0 : prev + 1
        )
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setHighlightedIndex((prev) =>
          prev <= 0 ? results.length - 1 : prev - 1
        )
      } else if (e.key === "Enter") {
        if (highlightedIndex >= 0 && results[highlightedIndex]) {
          e.preventDefault()
          handleSelect(results[highlightedIndex])
        }
      }
    },
    [open, inputValue, results, highlightedIndex, handleSelect]
  )

  const handleBlur = React.useCallback(
    (e: React.FocusEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.relatedTarget as Node)
      ) {
        setOpen(false)
        // In single-select mode, restore selection text on blur
        if (!multiple && value && !Array.isArray(value)) {
          setInputValue(value.title)
        }
      }
    },
    [multiple, value]
  )

  const handleFocus = React.useCallback(() => {
    // In single-select mode with a selection, clear input for fresh search
    if (!multiple && value && !Array.isArray(value)) {
      setInputValue("")
      onSearch("")
    } else {
      onSearch(inputValue)
    }
    setOpen(true)
  }, [multiple, value, onSearch, inputValue])

  const showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)
  const showEmpty = !loading && !error && inputValue.length > 0 && results.length === 0

  // Scroll highlighted item into view
  React.useEffect(() => {
    if (highlightedIndex < 0 || !results[highlightedIndex]) return
    const itemId = `${listboxId}-option-${results[highlightedIndex].id}`
    const el = document.getElementById(itemId)
    el?.scrollIntoView?.({ block: "nearest" })
  }, [highlightedIndex, results, listboxId])

  if (disabled) {
    const displayText = !value
      ? ""
      : Array.isArray(value)
        ? value.map((v) => v.title).join(", ")
        : value.title
    return (
      <div className="border-input flex min-h-9 items-center rounded-md border bg-transparent px-3 opacity-50">
        <span className="py-1.5 text-sm" data-testid="search-combobox-disabled">
          {displayText}
        </span>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative" onBlur={handleBlur}>
      <div
        className={cn(
          "border-input flex min-h-9 items-center rounded-md border bg-transparent px-3",
          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]"
        )}
      >
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={!!(open && showDropdown)}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            highlightedIndex >= 0 && results[highlightedIndex]
              ? `${listboxId}-option-${results[highlightedIndex].id}`
              : undefined
          }
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {showDropdown && (
        <div
          role="listbox"
          id={listboxId}
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md"
        >
          {loading && (
            <div className="flex items-center justify-center py-2" data-testid="search-loading">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          )}
          {error && (
            <div className="px-2 py-1.5 text-sm text-destructive">{error}</div>
          )}
          {!loading && !error && results.map((item, index) => {
            const isSelected = selectedIds.has(item.id)
            const isHighlighted = index === highlightedIndex
            return (
              <div
                key={item.id}
                id={`${listboxId}-option-${item.id}`}
                role="option"
                aria-selected={isSelected}
                data-highlighted={isHighlighted}
                onMouseDown={(e) => {
                  e.preventDefault()
                  handleSelect(item)
                }}
                className={cn(
                  "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
                  "hover:bg-accent hover:text-accent-foreground",
                  isSelected && "opacity-50",
                  isHighlighted && "bg-accent text-accent-foreground"
                )}
              >
                {renderResult ? renderResult(item) : item.title}
              </div>
            )
          })}
          {showEmpty && (
            <div className="px-2 py-1.5 text-sm text-muted-foreground">
              No results found.
            </div>
          )}
        </div>
      )}

      {multiple && Array.isArray(value) && value.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {value.map((item) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs"
            >
              {item.title}
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  className="rounded-sm hover:bg-secondary-foreground/20"
                  aria-label={`Remove ${item.title}`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export { SearchCombobox }
