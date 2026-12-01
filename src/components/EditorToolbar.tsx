import { memo } from 'react'
import { Code, PenLine, RotateCcw, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HistoryPanel } from '@/components/HistoryPanel'
import { useHistory } from '@/contexts/HistoryContext'
import { editorStrings } from '@/strings/editor'

export interface EditorToolbarProps {
  /** Whether source view is currently active */
  isSourceView: boolean

  /** Called when the user toggles between visual and source view */
  onToggleSourceView: () => void
}

/**
 * EditorToolbar renders a horizontal bar with editing controls.
 * Currently provides a toggle between visual editor and source (JSON) view.
 */
export const EditorToolbar = memo(function EditorToolbar({ isSourceView, onToggleSourceView }: EditorToolbarProps) {
  const { undo, redo, canUndo, canRedo } = useHistory()

  return (
    <div className="flex items-center justify-between pb-3 mb-3">
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={undo}
          disabled={!canUndo}
          aria-label={editorStrings.undoAria}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={redo}
          disabled={!canRedo}
          aria-label={editorStrings.redoAria}
        >
          <RotateCw className="h-4 w-4" />
        </Button>
        <HistoryPanel />
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onToggleSourceView}
        aria-label={isSourceView ? editorStrings.switchToVisualEditorAria : editorStrings.switchToSourceViewAria}
      >
        {isSourceView ? (
          <>
            <PenLine className="h-4 w-4 mr-1" />
            {editorStrings.visualEditorLabel}
          </>
        ) : (
          <>
            <Code className="h-4 w-4 mr-1" />
            {editorStrings.sourceViewLabel}
          </>
        )}
      </Button>
    </div>
  )
})
