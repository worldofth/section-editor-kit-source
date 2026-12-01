import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useSvgSprite } from '@/hooks/useSvgSprite'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

/**
 * Toggle button group for single or multi-value selection.
 *
 * Backed by Radix ToggleGroup. Display mode (text, icon, icon-text) from
 * config.options.display; selection mode from config.options.multiple.
 * Icons rendered via useSvgSprite with config.options.svgPath.
 * Single mode value is a string; multiple mode value is a string[].
 *
 * When dispatched via FieldRenderer's multi-value path (multiple: true),
 * the `value` prop contains a string[] and `onChange` accepts a string[].
 * When dispatched via the standard TextFieldProps path (single mode),
 * both are strings.
 */
export function ButtonGroupField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const fieldOptions = config.type === 'button-group' ? (config.options?.options ?? []) : []
  const isMultiple = config.type === 'button-group' && config.options?.multiple === true
  const display = config.type === 'button-group' ? (config.options?.display ?? 'text') : 'text'
  const svgPath = config.type === 'button-group' ? (config.options?.svgPath ?? '') : ''

  const showIcon = display === 'icon' || display === 'icon-text'
  const { loading, error, renderIcon } = useSvgSprite(svgPath)

  // In multi mode the value is a string[] (dispatched via MultiValueFieldProps path).
  // Guard against legacy comma-separated strings for backward compat.
  const selected: string[] = isMultiple
    ? (Array.isArray(value)
        ? (value as unknown as string[])
        : (typeof value === 'string' && value !== '' ? value.split(',').filter(Boolean) : []))
    : (value ? [value as string] : [])

  const handleBlur = () => { setIsDirty(true); onBlur() }

  const items = fieldOptions.map((option) => {
    const symbolId = option.icon ?? option.value
    return (
      <ToggleGroupItem key={option.value} value={option.value}>
        {showIcon && renderIcon(symbolId, { className: 'h-4 w-4', 'aria-hidden': true })}
        {display !== 'icon' && <span>{option.label}</span>}
      </ToggleGroupItem>
    )
  })

  const sharedProps = {
    variant: 'outline' as const,
    'aria-label': config.label,
    'aria-invalid': hasErrors,
    'aria-describedby': hasErrors ? `${inputId}-errors` : undefined,
    onBlur: handleBlur,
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

      {showIcon && loading && (
        <p className="text-xs text-muted-foreground">{fieldsStrings.loadingIcons}</p>
      )}

      {showIcon && error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      {isMultiple ? (
        <ToggleGroup
          type="multiple"
          value={selected}
          onValueChange={(arr) => { setIsDirty(true); (onChange as unknown as (v: string[]) => void)(arr) }}
          {...sharedProps}
        >
          {items}
        </ToggleGroup>
      ) : (
        <ToggleGroup
          type="single"
          value={selected[0] ?? ''}
          onValueChange={(v) => { setIsDirty(true); onChange(v ?? '') }}
          {...sharedProps}
        >
          {items}
        </ToggleGroup>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
