import { useState } from 'react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MultiSelect } from '@/components/ui/multi-select'
import { ComboboxSelect } from '@/components/ui/combobox-select'
import { TransferList } from './TransferList'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * SelectField renders a dropdown select for single mode or a multi-select
 * with chips for multiple mode.
 *
 * Single mode uses the Radix Select component. Multiple mode uses the
 * MultiSelect component with chip-based selection and search. Values in
 * multiple mode are stored as string[] arrays.
 *
 * When dispatched via FieldRenderer's multi-value path, the `value` prop
 * contains a string[] and `onChange` accepts a string[]. When dispatched
 * via the standard TextFieldProps path (single mode), both are strings.
 *
 * Errors are only displayed after the field has been interacted with (dirty state).
 */
export function SelectField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'select' ? config.options : undefined
  const isMultiple = options?.multiple === true
  const fieldOptions = options?.options ?? []

  const handleBlur = () => { setIsDirty(true); onBlur() }

  if (isMultiple) {
    // In multi mode the value is a string[] (dispatched via MultiValueFieldProps path).
    // Guard against legacy string values that may reach the component before
    // reconciliation runs (e.g. optimistic updates).
    const selected: string[] = Array.isArray(value)
      ? (value as unknown as string[])
      : (typeof value === 'string' && value !== '' ? value.split(',') : [])
    const isTransfer = options?.display === 'transfer'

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

        {isTransfer ? (
          <TransferList
            options={fieldOptions}
            value={selected}
            onChange={(arr) => {
              ;(onChange as unknown as (v: string[]) => void)(arr)
              setIsDirty(true)
            }}
            onBlur={handleBlur}
            searchable={options?.searchable}
          />
        ) : (
          <MultiSelect
            options={fieldOptions}
            value={selected}
            onChange={(arr) => {
              ;(onChange as unknown as (v: string[]) => void)(arr)
              setIsDirty(true)
            }}
            placeholder={fieldsStrings.selectOptionsPlaceholder}
          />
        )}

        <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
      </div>
    )
  }

  if (options?.display === 'combobox') {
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

        <ComboboxSelect
          id={inputId}
          options={fieldOptions}
          value={value}
          onChange={(v) => { onChange(v); setIsDirty(true) }}
          onBlur={handleBlur}
          hasErrors={hasErrors}
        />

        <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
      </div>
    )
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

      <Select
        value={value || undefined}
        onValueChange={(v) => { onChange(v); setIsDirty(true) }}
        onOpenChange={(open) => { if (!open) handleBlur() }}
      >
        <SelectTrigger
          id={inputId}
          className={hasErrors ? 'border-destructive' : undefined}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        >
          <SelectValue placeholder={fieldsStrings.selectAnOptionPlaceholder} />
        </SelectTrigger>
        <SelectContent>
          {fieldOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
