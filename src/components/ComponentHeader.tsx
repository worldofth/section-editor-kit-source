import { useState } from 'react'
import { GripVertical, Copy, Trash2, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig } from '@/types'

export interface ComponentHeaderProps {
  /** Section config used to display the label and icon. */
  config: SectionConfig
  /** Show the grip handle for drag-and-drop reordering (default: true). */
  showDragHandle?: boolean
  /** Show duplicate/remove action buttons (default: true). */
  showActions?: boolean
  /** Called when the user clicks the duplicate button. */
  onDuplicate?: () => void
  /** Called after the user confirms deletion (two-step: click trash, then confirm). */
  onRemove?: () => void
  /** Spread onto the drag handle div. Typically contains dnd-kit listener props. */
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

/**
 * ComponentHeader renders the header row for a component card.
 *
 * Contains: drag handle (optional), icon, label, and action buttons (optional).
 * Used as the trigger content for accordion items in the component list.
 */
export function ComponentHeader({
  config,
  showDragHandle = true,
  showActions = true,
  onDuplicate,
  onRemove,
  dragHandleProps,
}: ComponentHeaderProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  return (
    <div className="flex items-center gap-2 w-full">
      {showDragHandle && (
        <div
          className={cn(
            'flex items-center justify-center cursor-grab active:cursor-grabbing',
            'h-6 w-6 rounded hover:bg-accent'
          )}
          {...dragHandleProps}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      <span className="flex-1 text-left font-medium">{config.label}</span>

      {showActions && (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {isConfirmingDelete ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => {
                  onRemove?.()
                  setIsConfirmingDelete(false)
                }}
                aria-label={editorStrings.confirmRemoveAria(config.label)}
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setIsConfirmingDelete(false)}
                aria-label={editorStrings.cancelRemoveAria(config.label)}
              >
                <X className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={onDuplicate}
                aria-label={editorStrings.duplicateAria(config.label)}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => setIsConfirmingDelete(true)}
                aria-label={editorStrings.removeAria(config.label)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
