import { useState } from 'react'
import type { Path } from '@/types'
import { FieldRenderer, COMMON_OPTION_HANDLES } from '@/components/fields/FieldRenderer'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useConfig } from '@/contexts/ConfigContext'
import { useValidation } from '@/contexts/ValidationContext'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { InactiveFieldsPanel } from '@/components/InactiveFieldsPanel'
import { editorStrings } from '@/strings/editor'

/**
 * TopLevelFields iterates config.fields and renders each through FieldRenderer.
 *
 * This replaces the former RootComponentList. Where RootComponentList extracted
 * sections from the values record and passed them to ComponentList directly,
 * TopLevelFields renders all top-level fields generically. A `type: 'sections'`
 * field is dispatched to SectionsField by FieldRenderer, which in turn wraps
 * ComponentList. Other field types (text, select, tabs, etc.) render normally.
 *
 * Path construction: each top-level field path is [fieldConfig.handle].
 * Value lookup: values[fieldConfig.handle].
 * onChange: updateField([fieldConfig.handle], newValue).
 *
 * When the field list includes common-option handles (showWhenField, showWhenValue,
 * validation, adornment, triggersPreviewRefresh), the fields are partitioned into
 * Content and Options tabs. Field-type configs that declare none of those handles
 * (e.g. tab, tabs, sections) render as a flat list — no special-case code needed.
 */
export function TopLevelFields() {
  const { config } = useConfig()
  const { values, lostValues, updateField, setLostValues } = useEditorState()
  const { getErrorsForPath, validateSingleField } = useValidation()
  const [activeTab, setActiveTab] = useState('content')

  function handleDeleteLostValue(key: string) {
    setLostValues(Object.fromEntries(Object.entries(lostValues).filter(([k]) => k !== key)))
  }

  const fields = config.fields ?? []

  const commonSet = new Set<string>(COMMON_OPTION_HANDLES)
  const contentFields = fields.filter((f) => !commonSet.has(f.handle))
  const commonFields = fields.filter((f) => commonSet.has(f.handle))

  function renderFieldList(fieldList: typeof fields) {
    return fieldList.map((fieldConfig) => {
      const fieldPath: Path = [fieldConfig.handle]
      const fieldValue = values[fieldConfig.handle]
      const fieldErrors = getErrorsForPath(fieldPath)

      return (
        <FieldRenderer
          key={fieldConfig.handle}
          config={fieldConfig}
          path={fieldPath}
          value={fieldValue}
          errors={fieldErrors}
          onChange={(value) => updateField(fieldPath, value)}
          onBlur={() => validateSingleField(fieldPath, fieldValue)}
        />
      )
    })
  }

  const panel = (
    <InactiveFieldsPanel entries={lostValues} onDelete={handleDeleteLostValue} />
  )

  if (commonFields.length === 0) {
    return (
      <div>
        <div className="space-y-6">
          {renderFieldList(fields)}
        </div>
        {panel}
      </div>
    )
  }

  return (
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
  )
}
