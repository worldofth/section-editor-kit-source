import { useEffect } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import { validationStrings } from '@/strings/validation'
import type { Section } from '@/types/index'

/**
 * SaveValidator guards the config-editor PHP form submit against saving fields
 * with empty label or handle.
 *
 * The config-editor's Save button is a native PHP form submit (`<input type="submit">`),
 * not a React button. This component attaches a `submit` event listener to the
 * enclosing form element and reads the current editor values from context to
 * validate that every section (field entry) in the `content` sections field has
 * a non-empty `label` and `handle` before allowing the form to proceed.
 *
 * Only active in the section editor context (where `content` is a Section[] of
 * field configs). Does not affect content-edit forms.
 *
 * Pattern mirrors FilePathSync: a null-rendering component that synchronises
 * React state with DOM behaviour outside React's render tree.
 */
export function SaveValidator() {
  const { values } = useEditorState()

  useEffect(() => {
    // Find the config editor form. The editor is mounted inside a .sek-editor
    // container which is inside the PHP-rendered <form>.
    const editorRoot = document.querySelector('.sek-editor__root')
    const form = editorRoot?.closest('form')
    if (!form) return

    function handleSubmit(event: Event) {
      // Read the content sections — these are the field entries the user has added.
      const contentField = values['content']
      if (!Array.isArray(contentField)) return

      const sections = contentField as Section[]
      const invalid: string[] = []

      for (let i = 0; i < sections.length; i++) {
        const section = sections[i]
        // A field whose type has no editor form (auto-uuid, migration-path,
        // section-picker) is a lost-value stub with no `values`: its label and
        // handle are in its lostValues, and the save writes them back. Reading
        // only `values` blocked every save of a config holding one (pds-4.5-3).
        const fieldValues = section.values ?? section.lostValues
        const label = fieldValues?.['label']
        const handle = fieldValues?.['handle']

        const labelEmpty = typeof label !== 'string' || label.trim() === ''
        const handleEmpty = typeof handle !== 'string' || handle.trim() === ''

        if (labelEmpty || handleEmpty) {
          const fieldNum = i + 1
          const what = labelEmpty && handleEmpty
            ? validationStrings.labelAndHandle
            : labelEmpty
              ? validationStrings.label
              : validationStrings.handle
          invalid.push(validationStrings.fieldMissingRequired(fieldNum, what))
        }
      }

      if (invalid.length > 0) {
        event.preventDefault()
        window.alert(validationStrings.cannotSaveAlert(invalid.join('\n')))
      }
    }

    form.addEventListener('submit', handleSubmit)
    return () => {
      form.removeEventListener('submit', handleSubmit)
    }
  // Re-register the listener whenever values change so the closure captures
  // the latest values. The listener is cheap to re-attach on each render.
  }, [values])

  return null
}
