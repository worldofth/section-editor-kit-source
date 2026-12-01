import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

export function CalendarField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [open, setOpen] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'calendar' ? config.options : undefined
  const displayFormat = options?.format ?? 'PPP'

  const selectedDate = value ? new Date(value) : undefined

  function handleSelect(date: Date | undefined) {
    setIsDirty(true)
    if (date) {
      onChange(date.toISOString().split('T')[0])
    }
    setOpen(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setIsDirty(true)
      onBlur()
    }
  }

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
              {selectedDate ? format(selectedDate, displayFormat) : fieldsStrings.pickADate}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            selected={selectedDate}
            onSelect={handleSelect}
          />
        </PopoverContent>
      </Popover>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
