import { useState, useContext } from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { ChevronDownIcon, GripVertical, Copy, Trash2, Check, X, ClipboardCopy } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  AccordionItem,
  AccordionContent,
} from '@/components/ui/accordion'
import { ComponentBody } from './ComponentBody'
import { Button } from '@/components/ui/button'
import { useConfig } from '@/contexts/ConfigContext'
import { useEditorState } from '@/contexts/EditorStateContext'
import { CmsContext } from '@/contexts/CmsContext'
import { cn } from '@/lib/utils'
import { isHandleReference } from '@/lib/sectionsDataLayer'
import { toast } from 'sonner'
import * as clipboardApi from '@/lib/clipboardApi'
import { editorStrings } from '@/strings/editor'
import type { Section, Path } from '@/types'

export interface ComponentCardProps {
  /** The section instance data */
  section: Section

  /** Index of this section within its parent array */
  index: number

  /** Path to the parent array containing this section (empty for root level) */
  parentPath: Path

  /** Whether to show the drag handle (default: true) */
  showDragHandle?: boolean

  /** Whether to show duplicate/remove action buttons (default: true) */
  showActions?: boolean

  /** Override the computed basePath ([...parentPath, index]) for non-array contexts like single children fields */
  basePathOverride?: Path

  /**
   * When true, this card's section originated from an inline section object in
   * the parent config (as opposed to a handle-reference string). Renders a
   * visual "Inline" badge and a stronger delete confirmation showing the nested
   * field count to prevent accidental data loss.
   */
  isInline?: boolean
}

/**
 * ComponentCard renders a single section as an accordion item.
 *
 * Uses Radix AccordionPrimitive directly to properly structure the header:
 * - Trigger (button) contains only the drag handle, label, and chevron
 * - Action buttons are siblings to the trigger, not nested inside it
 *
 * When showDragHandle is true, integrates with dnd-kit via useSortable hook
 * to make the card draggable. The drag handle receives the activator listeners
 * and ref so only dragging from the handle initiates reordering.
 */
export function ComponentCard({
  section,
  index,
  parentPath,
  showDragHandle = true,
  showActions = true,
  basePathOverride,
  isInline = false,
}: ComponentCardProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const { getSectionConfig } = useConfig()
  const { duplicateSection, removeSection } = useEditorState()
  const cmsContext = useContext(CmsContext)

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
    disabled: !showDragHandle,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 10 : undefined,
  }

  const config = getSectionConfig(section.handle)

  if (!config) {
    return (
      <AccordionItem value={section.id} ref={setNodeRef} style={style} {...attributes}>
        <AccordionPrimitive.Header className="flex">
          <AccordionPrimitive.Trigger className="flex flex-1 items-center justify-between py-2.5 px-3 text-[13px] font-medium">
            {isHandleReference(section) ? (
              // A children field's bare `sections: [hero]` entry in the config
              // editor: kept and saved unchanged, not edited here (pds-4.5-3).
              <span className="text-muted-foreground">
                {editorStrings.sectionReference((section as unknown as { sectionHandle: string }).sectionHandle)}
              </span>
            ) : (
              <span className="text-destructive">
                {editorStrings.unknownSectionType(section.handle)}
              </span>
            )}
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180" />
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
      </AccordionItem>
    )
  }

  const basePath: Path = basePathOverride ?? [...parentPath, index]

  const handleDuplicate = () => {
    duplicateSection(parentPath, index)
  }

  const handleRemove = () => {
    removeSection(parentPath, index)
  }

  const handleCopyToClipboard = async () => {
    if (!cmsContext) return
    try {
      await clipboardApi.copy(cmsContext.apiFetch, section.handle, section.values ?? {})
      // Informational, not a save/mutation success: the copy is a side-effect
      // notice ("here's what happened") per rules.json's toast ddp-07 "claim
      // first" pattern — no app state changed. toast.info renders the
      // lavender family; the sonner.tsx classNames make this channel
      // reachable via a real, verified user action (evaluator finding
      // sba-5-2-review checkpoint 8).
      toast.info(editorStrings.sectionCopiedToClipboard)
    } catch (err) {
      const message = err instanceof Error ? err.message : editorStrings.unknownError
      toast.error(editorStrings.sectionCopyFailed, { description: message })
    }
  }

  if (isDragging) {
    return (
      <AccordionItem
        value={section.id}
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="border-2! border-dashed! border-primary/40! rounded bg-primary/5 overflow-hidden"
      >
        <AccordionPrimitive.Header className="flex items-center invisible">
          <AccordionPrimitive.Trigger className="py-2.5 px-3 text-[13px]">
            <span>{config.label}</span>
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
      </AccordionItem>
    )
  }

  return (
    <AccordionItem
      value={section.id}
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="border border-border rounded bg-card shadow-sm overflow-hidden"
    >
      <AccordionPrimitive.Header className="flex items-center bg-card border-b border-border/60">
        <AccordionPrimitive.Trigger
          data-slot="section-card-trigger"
          className={cn(
            'flex flex-1 items-center gap-2 py-2.5 px-3 text-[13px] font-medium cursor-pointer transition-all text-left',
            '[&[data-state=open]>.chevron]:rotate-180'
          )}
        >
          {showDragHandle && (
            <div
              ref={setActivatorNodeRef}
              className={cn(
                'flex items-center justify-center cursor-grab active:cursor-grabbing',
                'h-5 w-5 rounded-sm hover:bg-accent'
              )}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              {...listeners}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
          )}
          <span className="flex-1 text-left flex items-center gap-2">
            {config.label}
            {isInline && (
              <span
                title={editorStrings.inlineSectionTooltip}
                className="inline-flex items-center rounded-sm border border-ring/30 bg-selection px-1.5 py-0 text-[10px] font-medium leading-4 text-selection-foreground"
              >
                {editorStrings.inlineBadge}
              </span>
            )}
          </span>
          <ChevronDownIcon className="chevron h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
        </AccordionPrimitive.Trigger>

        {showActions && (
          <div className="flex items-center gap-1 pr-3">
            {isConfirmingDelete ? (
              <>
                {isInline && (() => {
                  // For inline child sections in the config editor, the nested-field count
                  // comes from section.values.fields (the actual sub-fields the user defined),
                  // NOT from config.fields (which is the fixed child-section.yaml schema fields).
                  const nestedFields = Array.isArray(section.values?.fields)
                    ? (section.values.fields as unknown[]).length
                    : config.fields.length
                  return nestedFields > 0 ? (
                    <span className="text-[10px] text-destructive/80 mr-1 whitespace-nowrap">
                      {editorStrings.fieldsLostBadge(nestedFields)}
                    </span>
                  ) : null
                })()}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 bg-destructive/15 text-destructive hover:bg-destructive/30 hover:text-destructive"
                  onClick={() => {
                    handleRemove()
                    setIsConfirmingDelete(false)
                  }}
                  aria-label={editorStrings.confirmRemoveAria(config.label)}
                >
                  <Check className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 bg-muted/60 hover:bg-muted"
                  onClick={() => setIsConfirmingDelete(false)}
                  aria-label={editorStrings.cancelRemoveAria(config.label)}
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
                  onClick={handleDuplicate}
                  aria-label={editorStrings.duplicateAria(config.label)}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                {cmsContext && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={handleCopyToClipboard}
                    aria-label={editorStrings.copyToClipboardAria(config.label)}
                  >
                    <ClipboardCopy className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-destructive"
                  onClick={() => setIsConfirmingDelete(true)}
                  aria-label={editorStrings.removeAria(config.label)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        )}
      </AccordionPrimitive.Header>
      <AccordionContent>
        <ComponentBody config={config} section={section} basePath={basePath} />
      </AccordionContent>
    </AccordionItem>
  )
}
