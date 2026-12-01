import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { TimePicker } from '@/components/ui/time-picker'
import { Label } from '@/components/ui/label'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

function parseDatetime(val: string): { date: Date | undefined; hours: number; minutes: number } {
  if (!val) return { date: undefined, hours: 0, minutes: 0 }
  const d = new Date(val)
  if (isNaN(d.getTime())) return { date: undefined, hours: 0, minutes: 0 }
  return { date: d, hours: d.getHours(), minutes: d.getMinutes() }
}

function serializeDatetime(date: Date): string {
  const y = date.getFullYear()
  const mo = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const mi = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${mo}-${d}T${h}:${mi}:${s}`
}

export function DatetimeField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [open, setOpen] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'datetime' ? config.options : undefined
  const displayFormat = options?.format ?? 'PPP'

  const { date: selectedDate, hours, minutes } = parseDatetime(value)

  function handleDateSelect(date: Date | undefined) {
    setIsDirty(true)
    if (!date) return
    const combined = new Date(date)
    combined.setHours(hours, minutes, 0, 0)
    onChange(serializeDatetime(combined))
  }

  function handleTimeChange(time: { hours: number; minutes: number }) {
    setIsDirty(true)
    const base = selectedDate ? new Date(selectedDate) : new Date()
    if (!selectedDate) {
      base.setHours(0, 0, 0, 0)
    }
    base.setHours(time.hours, time.minutes, 0, 0)
    onChange(serializeDatetime(base))
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setIsDirty(true)
      onBlur()
    }
  }

  const displayText = selectedDate
    ? `${format(selectedDate, displayFormat)} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    : fieldsStrings.pickDateAndTime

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
            <span className={selectedDate ? 'text-foreground' : 'text-muted-foreground'}>
              {displayText}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            selected={selectedDate}
            onSelect={handleDateSelect}
          />
          <div className="flex justify-center border-t px-3 py-2">
            <TimePicker
              value={{ hours, minutes }}
              onChange={handleTimeChange}
            />
          </div>
        </PopoverContent>
      </Popover>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
