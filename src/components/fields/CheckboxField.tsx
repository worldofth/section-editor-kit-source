import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * CheckboxField renders a group of checkboxes for multi-value selection.
 *
 * Value is stored as a string[] array. Each checkbox toggles its option value
 * in/out of the set. Options are read from config.options.options after narrowing
 * config.type to 'checkbox'.
 *
 * When dispatched via FieldRenderer's multi-value path, the `value` prop
 * contains a string[] and `onChange` accepts a string[].
 *
 * Errors are only displayed after the field has been interacted with (dirty state).
 */
export function CheckboxField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const fieldOptions = config.type === 'checkbox' ? (config.options?.options ?? []) : []
  // In multi-value mode the value is a string[] (dispatched via MultiValueFieldProps path).
  // Guard against legacy comma-separated strings for backward compat.
  const selected: string[] = Array.isArray(value)
    ? (value as unknown as string[])
    : (typeof value === 'string' && value !== '' ? value.split(',') : [])

  function handleToggle(optionValue: string, checked: boolean) {
    setIsDirty(true)
    const next = checked
      ? [...selected, optionValue]
      : selected.filter((v) => v !== optionValue)
    ;(onChange as unknown as (v: string[]) => void)(next)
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

      <div
        role="group"
        aria-label={config.label}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        className="space-y-2"
        onBlur={() => { setIsDirty(true); onBlur() }}
      >
        {fieldOptions.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <Checkbox
              id={`${inputId}-${option.value}`}
              checked={selected.includes(option.value)}
              onCheckedChange={(checked) => handleToggle(option.value, checked === true)}
            />
            <Label htmlFor={`${inputId}-${option.value}`} className="font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
