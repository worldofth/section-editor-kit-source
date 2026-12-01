import { useState } from 'react'
import { Info, Copy, Trash2, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import type { Field } from '@/types/index'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { editorStrings } from '@/strings/editor'
import { cn } from '@/lib/utils'

interface InactiveFieldsPanelProps {
  entries: Record<string, Field>
  onDelete: (key: string) => void
}

function truncateJson(value: Field, maxLen = 80): string {
  const str = JSON.stringify(value)
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen) + '…'
}

/**
 * Serialise a Field value for clipboard output.
 *
 * Primitive string values are written as-is (no JSON quoting) so that pasting
 * into a text editor yields the raw string rather than a double-quoted JSON
 * literal. Objects and arrays still serialise via JSON.stringify.
 *
 * Extracted as a module-level helper so it can be unit-tested independently
 * of the component's clipboard mock setup.
 */
function serialiseForClipboard(value: Field): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (value === null) return 'null'
  if (value === undefined) return ''
  return JSON.stringify(value)
}

/** Arrival-stagger cap (sba-5-3 motion ladder): items beyond this index share
 *  the max delay rather than growing unboundedly for long inactive-field lists. */
const STAGGER_MAX_INDEX = 8

interface EntryRowProps {
  fieldKey: string
  value: Field
  onDelete: (key: string) => void
  /** Arrival-stagger index (mount-render only). undefined = no stagger (a
   *  later, non-mount render — see hasAnimatedRef in InactiveFieldsPanel). */
  staggerIndex?: number
}

function EntryRow({ fieldKey, value, onDelete, staggerIndex }: EntryRowProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(serialiseForClipboard(value))
      toast.success(editorStrings.copiedToClipboard)
    } catch {
      toast.error(editorStrings.copyFailed)
    }
  }

  const staggerProps =
    staggerIndex === undefined
      ? {}
      : {
          className: 'animate-in fade-in-0 fill-mode-backwards',
          style: {
            animationDelay: `calc(var(--sek-motion-stagger-xs) * ${Math.min(staggerIndex, STAGGER_MAX_INDEX)})`,
          },
        }

  return (
    <div
      data-slot="inactive-field-row"
      className={cn(
        'flex items-start justify-between gap-2 py-2 border-b border-border/50 last:border-b-0',
        staggerProps.className
      )}
      style={staggerProps.style}
    >
      <div className="flex-1 min-w-0">
        <span className="text-[13px] font-medium text-foreground">{fieldKey}</span>
        <p className="text-[11px] text-muted-foreground font-mono truncate mt-0.5">
          {truncateJson(value)}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {confirmingDelete ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 bg-muted/60 hover:bg-muted text-muted-foreground"
              onClick={() => {
                onDelete(fieldKey)
                setConfirmingDelete(false)
              }}
              aria-label={editorStrings.confirmRemoveInactiveFieldAria(fieldKey)}
            >
              <Check className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 bg-muted/60 hover:bg-muted"
              onClick={() => setConfirmingDelete(false)}
              aria-label={editorStrings.cancelRemoveInactiveFieldAria(fieldKey)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleCopy}
              aria-label={editorStrings.copyInactiveFieldAria(fieldKey)}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              onClick={() => setConfirmingDelete(true)}
              aria-label={editorStrings.removeInactiveFieldAria(fieldKey)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * InactiveFieldsPanel surfaces orphaned field values that no longer match any
 * field in the current config. Rendered at the bottom of TopLevelFields (for
 * top-level orphans) and ComponentBody (for per-section orphans).
 *
 * Hidden when empty. When non-empty, renders as a collapsed accordion section
 * with informational (not error) styling. Each entry has Copy and Delete actions.
 * Delete uses an inline confirm pattern (Check / X) mirroring RepeaterField.
 */
export function InactiveFieldsPanel({ entries, onDelete }: InactiveFieldsPanelProps) {
  const keys = Object.keys(entries)

  // Arrival-stagger guard (sba-5-3 motion ladder): a `useState` LAZY
  // INITIALIZER computes the mount-time stagger-delay map exactly once and
  // its setter is never called, so re-renders never touch it. This is the
  // compiler-safe replacement for a "hasAnimatedRef" mounted-ref pattern —
  // `react-hooks/refs` (this repo's lint config) forbids reading `ref.current`
  // during render entirely, so the guard can't live in a ref read at render
  // time. Keys absent from the map (added after mount) render unstaggered.
  // Declared unconditionally above the keys.length early return per
  // rules-of-hooks.
  const [staggerDelayMap] = useState(
    () => new Map(keys.map((key, index) => [key, Math.min(index, STAGGER_MAX_INDEX)]))
  )

  if (keys.length === 0) return null

  return (
    <div className="mt-4">
      <Accordion type="single" collapsible>
        <AccordionItem value="inactive-fields" className="[&]:border-b border border-border/60 rounded-md bg-muted/20">
          <AccordionTrigger className="px-3 py-2.5 text-[13px] hover:no-underline">
            <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
              <Info className="h-3.5 w-3.5 shrink-0" />
              {editorStrings.inactiveFieldsTitle}
              <span className="text-[11px] rounded-full bg-muted px-1.5 py-0.5 font-normal">
                {keys.length}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="px-3 pb-1">
              <p className="text-[11px] text-muted-foreground mb-2">
                {editorStrings.inactiveFieldsDescription}
              </p>
              {keys.map((key) => (
                <EntryRow
                  key={key}
                  fieldKey={key}
                  value={entries[key]}
                  onDelete={onDelete}
                  staggerIndex={staggerDelayMap.get(key)}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
