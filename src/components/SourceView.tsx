import { useEditorState } from '@/contexts/EditorStateContext'
import { editorStrings } from '@/strings/editor'

/**
 * SourceView renders the current editor state as pretty-printed JSON
 * in a readonly textarea. Used as an alternative to the visual editor
 * for inspecting or debugging the underlying data structure.
 */
export function SourceView() {
  const { values } = useEditorState()
  const json = JSON.stringify(values, null, 2)

  return (
    <textarea
      readOnly
      value={json}
      aria-label={editorStrings.sourceJsonAria}
      className="w-full min-h-[400px] font-mono text-sm border rounded p-4 bg-muted text-foreground resize-y"
    />
  )
}
