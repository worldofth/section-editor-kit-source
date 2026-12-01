import { useState } from 'react'
import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

function parseRange(value: string): DateRange | undefined {
  if (!value) return undefined
  const parts = value.split(',')
  if (parts.length !== 2) return undefined
  const from = new Date(parts[0])
  const to = new Date(parts[1])
  if (isNaN(from.getTime()) || isNaN(to.getTime())) return undefined
  return { from, to }
}

function serializeDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function DateRangeField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [open, setOpen] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const selected = parseRange(value)

  function handleSelect(range: DateRange | undefined) {
    setIsDirty(true)
    if (range?.from && range?.to) {
      onChange(`${serializeDate(range.from)},${serializeDate(range.to)}`)
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setIsDirty(true)
      onBlur()
    }
  }

  const displayText = selected?.from && selected?.to
    ? `${format(selected.from, 'PPP')} \u2013 ${format(selected.to, 'PPP')}`
    : fieldsStrings.pickADateRange

  return (
    <div className="space-y-1">
      <Label className={hasErrors ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={inputId}
            className={[
              'flex h-8 items-center gap-2 rounded border bg-card px-3 py-1 text-[13px] shadow-sm transition-colors',
              'focus:outline-none focus:ring-1 focus:ring-ring',
              hasErrors ? 'border-destructive' : 'border-input',
            ].join(' ')}
            aria-invalid={hasErrors}
            aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className={selected ? 'text-foreground' : 'text-muted-foreground'}>
              {displayText}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            captionLayout="dropdown"
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
