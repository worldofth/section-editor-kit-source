import { useEffect } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'

/**
 * Syncs the `_filePath` editor field to the `sekeditor_config_path` hidden input so
 * the PHP form handler receives the updated path and can detect renames.
 * Only active when the section editor includes a `_filePath` field in the config.
 */
export function FilePathSync() {
  const { values } = useEditorState()
  const filePath = values['_filePath']
  const filePathStr = typeof filePath === 'string' ? filePath : ''

  useEffect(() => {
    const pathInput = document.getElementById('sekeditor_config_path') as HTMLInputElement | null
    if (pathInput) {
      pathInput.value = filePathStr
    }
  }, [filePathStr])

  return null
}
