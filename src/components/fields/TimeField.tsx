import { useState } from 'react'
import { TimePicker } from '@/components/ui/time-picker'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

function parseTime(val: string): { hours: number; minutes: number } {
  if (!val) return { hours: 0, minutes: 0 }
  const [h, m] = val.split(':').map(Number)
  return { hours: h || 0, minutes: m || 0 }
}

export function TimeField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'time' ? config.options : undefined
  const use12Hour = options?.format !== '24h'

  const timeValue = parseTime(value)

  function handleTimeChange(time: { hours: number; minutes: number }) {
    setIsDirty(true)
    const serialized = `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`
    onChange(serialized)
  }

  function handleBlur(e: React.FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDirty(true)
      onBlur()
    }
  }

  return (
    <div className="space-y-1">
      <Label htmlFor={inputId} className={hasErrors ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div onBlur={handleBlur}>
        <TimePicker
          value={timeValue}
          onChange={handleTimeChange}
          use12Hour={use12Hour}
        />
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
