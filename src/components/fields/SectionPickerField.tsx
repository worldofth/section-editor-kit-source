import { createElement, useMemo, useState } from 'react'
import { Check, Trash2, X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ComponentSelectorModal } from '@/components/ComponentSelectorModal'
import { useSectionLists } from '@/contexts/FieldTypesContext'
import { resolveSections } from '@/lib/sectionLists'
import { getIcon } from '@/lib/iconRegistry'
import { FieldErrors } from './FieldErrors'
import type { BaseFieldProps } from './types'
import type { BaseFieldConfig, SectionConfig } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

/** Narrowed config type — FieldRenderer only renders SectionPickerField for type: 'section-picker'. */
type SectionPickerConfig = BaseFieldConfig & { type: 'section-picker'; sections?: string }

interface SectionPickerFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange' | 'config'> {
  config: SectionPickerConfig
  value: string[]
  onChange: (value: string[]) => void
}

// ---------------------------------------------------------------------------
// SectionPickerCard — individual card with remove confirmation
// ---------------------------------------------------------------------------

interface SectionPickerCardProps {
  handle: string
  config: SectionConfig | undefined
  onRemove: (handle: string) => void
}

function SectionPickerCard({ handle, config, onRemove }: SectionPickerCardProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  if (!config) {
    return (
      <div className="flex items-center justify-between px-3 py-2 border border-border rounded bg-card text-[13px]">
        <span className="text-destructive font-mono">{fieldsStrings.unknownSectionHandle(handle)}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => onRemove(handle)}
          aria-label={fieldsStrings.removeHandleAria(handle)}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 border border-border rounded bg-card shadow-sm">
      <div className="flex items-center justify-center h-6 w-6 shrink-0">
        {createElement(getIcon(config.icon), {
          className: 'h-4 w-4 text-muted-foreground',
        })}
      </div>

      <span className="flex-1 text-[13px] font-medium truncate">{config.label}</span>

      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full shrink-0">
        {config.category}
      </span>

      <div className="flex items-center gap-1 shrink-0">
        {isConfirmingDelete ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 bg-destructive/15 text-destructive hover:bg-destructive/30 hover:text-destructive"
              onClick={() => {
                onRemove(handle)
                setIsConfirmingDelete(false)
              }}
              aria-label={fieldsStrings.confirmRemoveAria(config.label)}
            >
              <Check className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 bg-muted/60 hover:bg-muted"
              onClick={() => setIsConfirmingDelete(false)}
              aria-label={fieldsStrings.cancelRemoveAria(config.label)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => setIsConfirmingDelete(true)}
            aria-label={fieldsStrings.removeAria(config.label)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// SectionPickerField — card list + modal for adding sections
// ---------------------------------------------------------------------------

/**
 * SectionPickerField renders a list of section cards with inline remove
 * confirmation, plus an "Add sections" button that opens ComponentSelectorModal
 * in multi-select mode for adding new sections.
 *
 * Value is stored as a string[] of section handles (e.g. ["hero", "cta"]).
 */
export function SectionPickerField({ config, path, value, errors, onChange, onBlur }: SectionPickerFieldProps) {
  const [open, setOpen] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  const sectionLists = useSectionLists()
  // Theme sections from PHP lack `fields` (only metadata for display) — cast is safe
  // because ComponentSelectorModal and cards only use label, handle, category, icon, description.
  const availableSections = resolveSections(config.sections ?? 'sections', sectionLists) as SectionConfig[]

  const sectionByHandle = useMemo(
    () => new Map(availableSections.map((s) => [s.handle, s])),
    [availableSections]
  )

  const selectedHandles = Array.isArray(value) ? value : []
  const inputId = `field-${path.join('.')}`
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0

  function handleRemove(handle: string) {
    setIsDirty(true)
    const next = selectedHandles.filter((h) => h !== handle)
    onChange(next)
    onBlur()
  }

  function handleModalDone(handles: string[]) {
    setIsDirty(true)
    onChange(handles)
    onBlur()
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className={hasErrors ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div id={inputId} aria-describedby={hasErrors ? `${inputId}-errors` : undefined}>
        {selectedHandles.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {fieldsStrings.noSectionsSelected}
          </p>
        ) : (
          <div className="space-y-1.5">
            {selectedHandles.map((handle) => (
              <SectionPickerCard
                key={handle}
                handle={handle}
                config={sectionByHandle.get(handle)}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        {fieldsStrings.addSectionsButton}
      </Button>

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />

      <ComponentSelectorModal
        open={open}
        onOpenChange={setOpen}
        availableSections={availableSections}
        onSelect={() => {}}
        mode="multi-select"
        onDone={handleModalDone}
        initialSelection={selectedHandles}
      />
    </div>
  )
}
