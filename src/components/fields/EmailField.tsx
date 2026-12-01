import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { InputAdornment } from './InputAdornment'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * EmailField renders an email input with label, description, and validation errors.
 *
 * This is functionally identical to TextField but uses type="email" for
 * browser-native email input behavior (keyboard on mobile, basic validation hints).
 *
 * Errors are only displayed after the field has been interacted with (dirty state),
 * preventing validation messages from appearing on untouched fields.
 */
export function EmailField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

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

      <InputAdornment adornment={config.adornment ?? { pre: { icon: 'mail' } }} hasErrors={hasErrors}>
        <Input
          id={inputId}
          type="email"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => { setIsDirty(true); onBlur() }}
          className={hasErrors ? 'border-destructive' : undefined}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        />
      </InputAdornment>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
