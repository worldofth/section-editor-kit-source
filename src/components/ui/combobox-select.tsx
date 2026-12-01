import * as React from "react"
import { Command } from "cmdk"
import { cn } from "@/lib/utils"

interface ComboboxSelectProps {
  options: Array<{ label: string; value: string }>
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  className?: string
  id?: string
  hasErrors?: boolean
}

function findBestMatch(
  input: string,
  options: Array<{ label: string; value: string }>
): string | undefined {
  if (!input) return options[0]?.label
  const lower = input.toLowerCase()
  // Prefer starts-with match, then substring match
  const startsWith = options.find((o) => o.label.toLowerCase().startsWith(lower))
  if (startsWith) return startsWith.label
  const includes = options.find((o) => o.label.toLowerCase().includes(lower))
  if (includes) return includes.label
  return undefined
}

function ComboboxSelect({
  options,
  value,
  onChange,
  onBlur,
  placeholder = "Type or select...",
  className,
  id,
  hasErrors,
}: ComboboxSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [highlighted, setHighlighted] = React.useState(
    () => findBestMatch(value, options) ?? ""
  )
  const containerRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  // When the input value changes, update the highlight to the best match
  React.useEffect(() => {
    const match = findBestMatch(value, options)
    if (match) {
      setHighlighted(match)
    }
  }, [value, options])

  // Scroll the highlighted item into view within the dropdown
  React.useEffect(() => {
    if (!open || !listRef.current || !highlighted) return
    const normalizedMatch = highlighted.toLowerCase()
    const items = listRef.current.querySelectorAll("[cmdk-item]")
    for (const item of items) {
      if (item.getAttribute("data-value") === normalizedMatch) {
        item.scrollIntoView({ block: "nearest" })
        break
      }
    }
  }, [open, highlighted])

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      onChange(selectedValue)
      setOpen(false)
    },
    [onChange]
  )

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.blur()
      }
    },
    []
  )

  const handleBlur = React.useCallback(
    (e: React.FocusEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.relatedTarget as Node)
      ) {
        setOpen(false)
        onBlur?.()
      }
    },
    [onBlur]
  )

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      onBlur={handleBlur}
    >
      <Command shouldFilter={false} value={highlighted} onValueChange={setHighlighted}>
        <div
          className={cn(
            "border-input flex min-h-9 items-center rounded-md border bg-transparent px-3",
            "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
            hasErrors && "border-destructive",
          )}
        >
          <Command.Input
            ref={inputRef}
            id={id}
            value={value}
            onValueChange={onChange}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            aria-invalid={hasErrors}
            aria-describedby={hasErrors && id ? `${id}-errors` : undefined}
          />
        </div>
        {open && (
          <Command.List
            ref={listRef}
            className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md"
          >
            {options.map((opt) => (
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

export { ComboboxSelect }
