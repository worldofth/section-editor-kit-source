import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FieldRenderer } from '@/components/fields/FieldRenderer'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useValidation } from '@/contexts/ValidationContext'
import type { FieldRendererProps } from '@/components/fields/FieldRenderer'
import type { TaggedTabsValue, TabFieldConfig } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

/**
 * TabsField renders a tabbed layout for organizing fields into groups.
 *
 * This is a structural field (like ChildrenField) that manages its own
 * sub-field iteration rather than being a simple value-in/value-out field.
 * It receives FieldRendererProps and reads TaggedTabsValue from the value prop.
 *
 * Tab configs come from config.fields (each with type: 'tab'), and field
 * values are stored as TaggedTabsValue: Record<tabHandle, Record<fieldHandle, Field>>
 * with a `__kind: 'tabs'` discriminator tag for positive type identification.
 *
 * Path computation: [sectionIndex, tabsFieldHandle, tabHandle, fieldHandle]
 * Since path already includes the tabs field handle as its last segment,
 * sub-field paths are computed as [...path_without_last, tabsFieldHandle, tabHandle, fieldHandle].
 * But since path already ends with the tabs field handle, this simplifies to
 * [...path, tabHandle, fieldHandle].
 */
export function TabsField({ config, path, value }: FieldRendererProps) {
  const showTitle = config.type === 'tabs' ? (config.options?.showTitle ?? true) : true
  const tabConfigs: TabFieldConfig[] = config.type === 'tabs' ? config.fields : []
  const firstTab = tabConfigs[0]
  const [activeTab, setActiveTab] = useState(firstTab?.handle ?? '')

  const tabsValue = (value as TaggedTabsValue | undefined) ?? ({} as TaggedTabsValue)
  const { updateField } = useEditorState()
  const { getErrorsForPath, validateSingleField } = useValidation()

  const fieldId = `field-${path.join('.')}`

  if (tabConfigs.length === 0) return null

  return (
    <div className="space-y-1.5">
      {showTitle && (
        <>
          <Label htmlFor={fieldId}>
            {config.label}
            {config.validation?.some((v) => v.type === 'required') && (
              <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
            )}
          </Label>

          {config.description && (
            <p className="text-xs text-muted-foreground">{config.description}</p>
          )}
        </>
      )}

      <Tabs id={fieldId} value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {tabConfigs.map((tab) => (
            <TabsTrigger key={tab.handle} value={tab.handle}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabConfigs.map((tab) => (
          <TabsContent key={tab.handle} value={tab.handle}>
            <div className="space-y-6 py-4">
              {tab.fields.map((fieldConfig) => {
                const fieldPath = [...path, tab.handle, fieldConfig.handle]
                const fieldValue = tabsValue[tab.handle]?.[fieldConfig.handle]
                const fieldErrors = getErrorsForPath(fieldPath)

                return (
                  <FieldRenderer
                    key={fieldConfig.handle}
                    config={fieldConfig}
                    path={fieldPath}
                    value={fieldValue}
                    errors={fieldErrors}
                    onChange={(val) => updateField(fieldPath, val)}
                    onBlur={() => validateSingleField(fieldPath, fieldValue)}
                  />
                )
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
