import { Clipboard, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useConfig } from '@/contexts/ConfigContext'
import { editorStrings } from '@/strings/editor'
import type { ClipboardEntry } from '@/types/clipboard'

export interface ClipboardCardProps {
  entry: ClipboardEntry
  onPaste: () => void
  onRemove: () => void
  /** pa-5-4 will use this to grey out sections disallowed on the target destination.
   *  For pa-5-3, the prop is declared but does not change rendering (default: false). */
  disabled?: boolean
}

const TRUNCATE_LENGTH = 40

function truncateValue(value: string): string {
  return value.length > TRUNCATE_LENGTH ? value.slice(0, TRUNCATE_LENGTH) + '…' : value
}

/**
 * ClipboardCard renders a single clipboard entry with:
 * - The section label (or raw handle if the config is missing / orphaned)
 * - A preview of the first 3 fields in YAML declaration order
 * - A Paste button and a Remove button
 *
 * Field iteration uses config.fields order (NOT section_data key order) to
 * match the spec's "YAML declaration order" requirement. For children / tabs /
 * repeater fields the preview shows "<N> items" instead of the raw value.
 */
export function ClipboardCard({ entry, onPaste, onRemove, disabled = false }: ClipboardCardProps) {
  const { getSectionConfig } = useConfig()
  const config = getSectionConfig(entry.section_handle)
  const label = config?.label ?? entry.section_handle

  // If the section config is gone (orphaned), the paste button is disabled.
  const isOrphaned = config === undefined

  // Build the first-3-field preview lines from config.fields order.
  const previewLines: Array<{ key: string; display: string }> = []
  if (config) {
    const fieldsToShow = config.fields.slice(0, 3)
    for (const field of fieldsToShow) {
      const value = entry.section_data[field.handle]
      let display: string

      if (field.type === 'children' || field.type === 'tabs' || field.type === 'repeater') {
        const count = Array.isArray(value) ? value.length : 0
        display = `${count} item${count !== 1 ? 's' : ''}`
      } else if (value === undefined || value === null) {
        display = editorStrings.emptyValueGlyph
      } else {
        display = truncateValue(String(value))
      }

      previewLines.push({ key: field.handle, display })
    }
  }

  const cardElement = (
    <div className={cn('p-3 border border-border rounded bg-card flex flex-col gap-2', disabled && 'opacity-50 cursor-not-allowed')}>
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-sm leading-tight">{label}</h4>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={onRemove}
          aria-label={editorStrings.removeFromClipboardAria(label)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {isOrphaned ? (
        <p className="text-xs text-muted-foreground italic">{editorStrings.unknownSectionTypeShort}</p>
      ) : previewLines.length > 0 ? (
        <div className="text-xs text-muted-foreground space-y-0.5">
          {previewLines.map(({ key, display }) => (
            <div key={key}>
              <span className="font-semibold">{key}:</span> {display}
            </div>
          ))}
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full"
        onClick={onPaste}
        disabled={disabled || isOrphaned}
        aria-label={editorStrings.pasteAria(label)}
      >
        <Clipboard className="h-3.5 w-3.5 mr-1.5" />
        {editorStrings.pasteLabel}
      </Button>
    </div>
  )

  if (disabled) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{cardElement}</TooltipTrigger>
        <TooltipContent>{editorStrings.sectionNotAllowedTooltip}</TooltipContent>
      </Tooltip>
    )
  }
  return cardElement
}
