import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * TextareaField renders a multi-line text input with label, description,
 * validation errors, and an optional character count when maxLength is configured.
 *
 * Follows the TextField pattern but uses a <textarea> element for multi-line input.
 * Errors are only displayed after the field has been interacted with (dirty state).
 */
export function TextareaField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'textarea' ? config.options : undefined
  const maxLength = options?.maxLength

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

      <Textarea
        id={inputId}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => { setIsDirty(true); onBlur() }}
        className={hasErrors ? 'border-destructive' : undefined}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
      />

      {maxLength != null && (() => {
        const len = (value ?? '').length
        const overPercent = (len - maxLength) / maxLength
        const colorClass = overPercent > 0.1
          ? 'text-destructive'
          : overPercent > 0
            ? 'text-orange-600'
            : 'text-muted-foreground'
        const bgClass = overPercent > 0.1
          ? 'bg-destructive/10 rounded-md px-1.5'
          : overPercent > 0
            ? 'bg-orange-100 rounded-md px-1.5'
            : ''
        return (
          <p className="text-xs text-right">
            <span className={`${colorClass} ${bgClass} inline-block`}>
              {len}/{maxLength}
            </span>
          </p>
        )
      })()}

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
