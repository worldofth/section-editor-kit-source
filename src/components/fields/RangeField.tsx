import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

function parseDualValue(value: string, defaultMin: number, defaultMax: number): [number, number] {
  const parts = value.split(',')
  const low = Number(parts[0]) || defaultMin
  const high = Number(parts[1]) || defaultMax
  return [low, high]
}

export function RangeField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'range' ? config.options : undefined
  const min = options?.min ?? 0
  const max = options?.max ?? 100
  const step = options?.step ?? 1
  const isDual = options?.dual === true

  const handleBlur = () => { setIsDirty(true); onBlur() }

  if (isDual) {
    const [low, high] = parseDualValue(value ?? '', min, max)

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

        <div className="flex items-center gap-3">
          <Slider
            value={[low, high]}
            onValueChange={(arr) => onChange(arr.join(','))}
            onValueCommit={() => handleBlur()}
            min={min}
            max={max}
            step={step}
            minStepsBetweenThumbs={1}
            aria-label={config.label}
            aria-invalid={hasErrors}
            aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
          />
          <span className="min-w-[7ch] text-right text-sm tabular-nums">{low}–{high}</span>
        </div>

        <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
      </div>
    )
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

      <div className="flex items-center gap-3">
        <Slider
          value={[Number(value) || min]}
          onValueChange={([v]) => onChange(String(v))}
          onValueCommit={() => handleBlur()}
          min={min}
          max={max}
          step={step}
          aria-label={config.label}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
        />
        <span className="min-w-[3ch] text-right text-sm tabular-nums">{value ?? ''}</span>
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
