import { memo, useCallback, useMemo, useRef, useState } from 'react'
import type { Path, SectionConfig, Section, SectionConfigField, ValidationError } from '@/types'
import { FieldRenderer, COMMON_OPTION_HANDLES } from '@/components/fields/FieldRenderer'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useValidation } from '@/contexts/ValidationContext'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { InactiveFieldsPanel } from '@/components/InactiveFieldsPanel'
import { editorStrings } from '@/strings/editor'

export interface ComponentBodyProps {
  /** Section configuration defining the available fields */
  config: SectionConfig

  /** Runtime section data containing field values */
  section: Section

  /** Path to this section in the sections data structure (e.g., [0] for first root section) */
  basePath: Path
}

interface FieldRowProps {
  fieldConfig: SectionConfigField
  fieldValue: unknown
  basePath: Path
  errors: ValidationError[]
}

/**
 * FieldRow wraps a single FieldRenderer with stable callbacks.
 *
 * Each instance is memoized so it only re-renders when its own field value,
 * errors, or path actually changes — not when a sibling field is edited.
 * This prevents visually disruptive re-renders of expensive fields such as
 * OEmbedField (whose iframe would reload on every parent render otherwise).
 *
 * The fieldPath array is memoized using the serialized basePath + handle so
 * that new array references from parent renders don't break the memoization.
 * The onBlur callback reads the current value from a ref to avoid stale
 * closures while keeping the callback reference stable.
 */
const FieldRow = memo(
  function FieldRow({ fieldConfig, fieldValue, basePath, errors }: FieldRowProps) {
    const { updateField } = useEditorState()
    const { validateSingleField } = useValidation()

    // Memoize the path array using its serialized value as the dependency key.
    // ComponentCard recreates basePath as a new array on every render
    // ([...parentPath, index]), so a reference-based dep would bust the memo
    // on every sibling field change. Using the joined string ensures the memo
    // only recomputes when the path content actually changes.
    const fieldPathKey = [...basePath, fieldConfig.handle].join('\x00')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: stable by content, not reference
    const fieldPath = useMemo(() => [...basePath, fieldConfig.handle] as Path, [fieldPathKey])

    // Keep a ref to always capture the latest value for onBlur without
    // making onBlur depend on fieldValue (which would change the callback ref).
    const fieldValueRef = useRef(fieldValue)
    fieldValueRef.current = fieldValue

    const handleChange = useCallback(
      (value: unknown) => updateField(fieldPath, value),
      [fieldPath, updateField]
    )

    const handleBlur = useCallback(
      () => validateSingleField(fieldPath, fieldValueRef.current),
      [fieldPath, validateSingleField]
    )

    return (
      <FieldRenderer
        config={fieldConfig}
        path={fieldPath}
        value={fieldValue}
        errors={errors}
        onChange={handleChange}
        onBlur={handleBlur}
      />
    )
  },
  // Custom equality: only re-render when this field's own value, errors, config,
  // or path changes — not when a sibling field's value changes.
  (prev, next) =>
    prev.fieldConfig === next.fieldConfig &&
    prev.fieldValue === next.fieldValue &&
    prev.errors === next.errors &&
    prev.basePath.length === next.basePath.length &&
    prev.basePath.every((seg, i) => seg === next.basePath[i])
)

/**
 * ComponentBody renders all fields for a component card.
 *
 * Maps sectionConfig.fields to FieldRenderer components with proper path calculation:
 * - Field path = basePath + field handle (e.g., [0, 'heading'] for heading field in first section)
 * - Field value comes from section.values[field.handle]
 * - onChange calls updateField with the field path
 * - onBlur calls validateSingleField for on-blur validation
 *
 * When the field list includes common-option handles (showWhenField, showWhenValue,
 * validation, adornment, triggersPreviewRefresh), the fields are partitioned into
 * Content and Options tabs. Field-type configs that declare none of those handles
 * render as a flat list — no special-case code needed.
 */
export function ComponentBody({ config, section, basePath }: ComponentBodyProps) {
  const { getErrorsForPath } = useValidation()
  const { removeSectionLostValue } = useEditorState()
  const [activeTab, setActiveTab] = useState('content')

  const lostValues = section.lostValues ?? {}

  function handleDeleteLostValue(key: string) {
    removeSectionLostValue(basePath, key)
  }

  const fields = config.fields

  const commonSet = new Set<string>(COMMON_OPTION_HANDLES)
  const contentFields = fields.filter((f) => !commonSet.has(f.handle))
  const commonFields = fields.filter((f) => commonSet.has(f.handle))

  function renderFieldList(fieldList: typeof fields) {
    return fieldList.map((fieldConfig) => {
      const fieldValue = section.values?.[fieldConfig.handle]
      const fieldErrors = getErrorsForPath([...basePath, fieldConfig.handle])

      return (
        <FieldRow
          key={fieldConfig.handle}
          fieldConfig={fieldConfig}
          fieldValue={fieldValue}
          basePath={basePath}
          errors={fieldErrors}
        />
      )
    })
  }

  const panel = (
    <InactiveFieldsPanel entries={lostValues} onDelete={handleDeleteLostValue} />
  )

  if (commonFields.length === 0) {
    return (
      <div className="px-3 py-4">
        <div className="space-y-6">
          {renderFieldList(fields)}
        </div>
        {panel}
      </div>
    )
  }

  return (
    <div className="px-3 py-4">
      <div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="content">{editorStrings.contentTabLabel}</TabsTrigger>
            <TabsTrigger value="options">{editorStrings.optionsTabLabel}</TabsTrigger>
          </TabsList>
          <TabsContent value="content">
            <div className="space-y-6 py-4">
              {renderFieldList(contentFields)}
            </div>
          </TabsContent>
          <TabsContent value="options">
            <div className="space-y-6 py-4">
              {renderFieldList(commonFields)}
            </div>
          </TabsContent>
        </Tabs>
        {panel}
      </div>
    </div>
  )
}
