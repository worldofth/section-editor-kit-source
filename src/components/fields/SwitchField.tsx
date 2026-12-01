import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * SwitchField renders a toggle switch for boolean values.
 *
 * Value is stored as the string 'true' or 'false'. The label is rendered
 * inline with the switch for a compact layout.
 *
 * Errors are only displayed after the field has been interacted with (dirty state).
 */
export function SwitchField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <Switch
          id={inputId}
          checked={value === 'true'}
          onCheckedChange={(checked) => {
            setIsDirty(true)
            onChange(checked ? 'true' : 'false')
          }}
          onBlur={() => { setIsDirty(true); onBlur() }}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        />
        <Label
          htmlFor={inputId}
          className={hasErrors ? 'text-destructive' : undefined}
        >
          {config.label}
          {config.validation?.some((v) => v.type === 'required') && (
            <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
          )}
        </Label>
      </div>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
