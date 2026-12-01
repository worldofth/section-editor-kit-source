import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { useSvgSprite } from '@/hooks/useSvgSprite'
import { FieldErrors } from './FieldErrors'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

export function IconField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  const options = config.type === 'icon' ? config.options : undefined
  const icons = options?.icons ?? []
  const svgPath = options?.svgPath ?? ''
  const searchable = options?.searchable !== false

  const { loading, error, renderIcon } = useSvgSprite(svgPath)

  const filteredIcons = search
    ? icons.filter((icon) => icon.label.toLowerCase().includes(search.toLowerCase()))
    : icons

  const selectedIcon = icons.find((icon) => icon.value === value)

  function handleSelect(iconValue: string) {
    setIsDirty(true)
    onChange(iconValue)
    setOpen(false)
    setSearch('')
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setIsDirty(true)
      setSearch('')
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
            {selectedIcon && !loading && !error ? (
              <>
                {renderIcon(selectedIcon.value, {
                  className: 'h-4 w-4 shrink-0',
                  'aria-hidden': true,
                })}
                <span className="text-foreground">{selectedIcon.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{fieldsStrings.selectIcon}</span>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-auto space-y-2" align="start">
          {loading && (
            <p className="text-xs text-muted-foreground">{fieldsStrings.loadingIcons}</p>
          )}

          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}

          {!loading && !error && (
            <>
              {searchable && (
                <Input
                  placeholder={fieldsStrings.searchIconsPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-7 text-xs"
                />
              )}

              <div className="grid max-h-64 grid-cols-4 gap-1.5 overflow-y-auto">
                {filteredIcons.map((icon) => {
                  const isSelected = value === icon.value
                  return (
                    <button
                      key={icon.value}
                      type="button"
                      title={icon.label}
                      className={[
                        'flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-sm border transition-colors',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isSelected
                          ? 'border-primary ring-2 ring-inset ring-primary'
                          : 'border-input hover:border-foreground/30',
                      ].join(' ')}
                      onClick={() => handleSelect(icon.value)}
                    >
                      {renderIcon(icon.value, {
                        className: 'h-5 w-5',
                        'aria-hidden': true,
                      })}
                      <span className="max-w-14 truncate text-[9px] leading-tight text-muted-foreground">{icon.label}</span>
                    </button>
                  )
                })}
              </div>

              {filteredIcons.length === 0 && (
                <p className="text-xs text-muted-foreground">{fieldsStrings.noIconsFound}</p>
              )}
            </>
          )}
        </PopoverContent>
      </Popover>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}
