import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * RadioField renders a radio group with options from config.
 *
 * Uses Radix RadioGroup for accessible single-value selection.
 * Options are read from config.options.options (FieldOption[]).
 *
 * Errors are only displayed after the field has been interacted with (dirty state).
 */
export function RadioField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const fieldOptions = config.type === 'radio' ? (config.options?.options ?? []) : []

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

      <RadioGroup
        value={value || undefined}
        onValueChange={(v) => { onChange(v); setIsDirty(true) }}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        onBlur={() => { setIsDirty(true); onBlur() }}
      >
        {fieldOptions.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem value={option.value} id={`${inputId}-${option.value}`} />
            <Label htmlFor={`${inputId}-${option.value}`} className="font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
