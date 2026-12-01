import { useState } from 'react'
import { HexColorPicker, HexColorInput } from 'react-colorful'
import { Label } from '@/components/ui/label'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { useSvgSprite } from '@/hooks/useSvgSprite'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

export function ColorField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [open, setOpen] = useState(false)
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'color' ? config.options : undefined
  const swatches = options?.swatches ?? []
  const svgPath = options?.svgPath ?? ''
  const showFreeform = !(options?.swatchesOnly === true || options?.freeform === false)

  const { loading, error, renderIcon } = useSvgSprite(svgPath)

  function handleSwatchClick(hex: string) {
    setIsDirty(true)
    onChange(hex)
    setOpen(false)
  }

  function handlePickerChange(hex: string) {
    setIsDirty(true)
    onChange(hex)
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
            <span
              className="h-4 w-4 shrink-0 rounded-sm border border-input"
              style={value ? { backgroundColor: value } : { backgroundColor: 'var(--sek-color-surface-variant)' }}
            />
            <span className="text-foreground">{value || fieldsStrings.selectColor}</span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-auto space-y-3" align="start">
          {svgPath && loading && (
            <p className="text-xs text-muted-foreground">{fieldsStrings.loadingIcons}</p>
          )}

          {svgPath && error && (
            <p className="text-xs text-destructive">{error}</p>
          )}

          {swatches.length > 0 && (
            <div className="grid grid-cols-4 gap-1.5">
              {swatches.map((swatch) => {
                const isSelected = value === swatch.value
                const symbolId = swatch.icon
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    title={swatch.label || swatch.value}
                    className={[
                      'relative flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-sm border transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isSelected
                        ? 'border-primary ring-2 ring-primary'
                        : 'border-input hover:border-foreground/30',
                    ].join(' ')}
                    onClick={() => handleSwatchClick(swatch.value)}
                  >
                    <span
                      className="h-7 w-7 rounded-sm border border-foreground/10"
                      style={{ backgroundColor: swatch.value }}
                    >
                      {symbolId && svgPath && renderIcon(symbolId, {
                        className: 'h-3.5 w-3.5',
                        'aria-hidden': true,
                        style: { color: 'white', filter: 'drop-shadow(0 0 1px rgba(0,0,0,0.5))' },
                      })}
                    </span>
                    <span className="max-w-14 truncate text-[9px] leading-tight text-muted-foreground">{swatch.label || swatch.value}</span>
                  </button>
                )
              })}
            </div>
          )}

          {showFreeform && (
            <div className="space-y-2">
              <HexColorPicker
                color={value || '#000000'}
                onChange={handlePickerChange}
                style={{ width: '100%' }}
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">#</span>
                <HexColorInput
                  color={value || '#000000'}
                  onChange={handlePickerChange}
                  className="h-7 w-full rounded border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
          )}
        </PopoverContent>
      </Popover>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
