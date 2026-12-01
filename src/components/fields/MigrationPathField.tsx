// MigrationPathField wraps PathPickerDropdown for use inside the FieldRenderer
// eager map. Destination options are derived from the editor's *runtime* values
// of the `content` field (the user-defined fields the section / post-type
// currently has), NOT from the static editor schema in ConfigContext. Reading
// useConfig().config.fields here would give editor meta-fields like `label`,
// `handle`, `templatePath` — not the user's section fields.
//
// `values['content']` is an array of Section objects, each with:
//   { id: string; handle: string (= field type); values: { handle?: string, ... } }
// The `section.values.handle` is the user-defined field handle (e.g. 'heading').
// ARRAY_TYPES are skipped: they cannot be migration destinations.
//
// The canonical `getPathOptions(config)` at `src/lib/migrations/pathOptions.ts`
// walks a static SectionConfig / PostTypeConfig / PageTypeConfig and is tested
// independently for static-config consumers (e.g. the migration runner). The
// editor needs the runtime data source, so this wrapper inlines its own walk
// — a pre-approved deviation; see ifm-4-2 generator handoff for rationale.
import { useMemo } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import { PathPickerDropdown } from '@/components/PathPickerDropdown'
import type { PathOption } from '@/lib/migrations/pathOptions'
import type { TextFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

// Field types that are never valid migration destinations.
const ARRAY_TYPES = new Set(['repeater', 'sections', 'children'])

export function MigrationPathField({ value, onChange }: TextFieldProps) {
  const { values } = useEditorState()
  const content = values['content']

  const options = useMemo((): PathOption[] => {
    if (!Array.isArray(content)) return []

    return content.flatMap((section) => {
      if (
        typeof section !== 'object' ||
        section === null ||
        typeof (section as Record<string, unknown>)['handle'] !== 'string'
      ) {
        return []
      }

      const fieldType = (section as { handle: string }).handle
      if (ARRAY_TYPES.has(fieldType)) return []

      const fieldValues = (section as { values?: { handle?: string } }).values
      const fieldHandle = fieldValues?.handle
      if (typeof fieldHandle !== 'string' || fieldHandle === '') return []

      return [{ value: fieldHandle, label: fieldHandle }]
    })
  }, [content])

  return (
    <PathPickerDropdown
      value={value}
      onChange={onChange}
      options={options}
      ariaLabel={fieldsStrings.migrationDestinationPathAria}
    />
  )
}
