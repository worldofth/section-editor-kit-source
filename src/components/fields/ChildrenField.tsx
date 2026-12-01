import { useEffect, useMemo } from 'react'
import { Label } from '@/components/ui/label'
import { ComponentBody } from '@/components/ComponentBody'
import { ComponentList } from '@/components/ComponentList'
import { useChildrenFieldValue } from '@/hooks/useChildrenFieldValue'
import { useConfig } from '@/contexts/ConfigContext'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useSectionLists, resolveSections, type SectionLists } from '@/contexts/FieldTypesContext'
import { isInlineSection, listsFieldTypes } from '@/lib/sectionLists'
import { isHandleReference } from '@/lib/sectionsDataLayer'
import type { ChildrenFieldProps } from './types'
import type { Section, SectionConfig, SectionConfigField, Field } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

/** Narrowed config type — ChildrenField is only rendered for type: 'children' fields. */
type ChildrenFieldConfig = Extract<SectionConfigField, { type: 'children' }>

/**
 * ChildrenField renders nested section content in two modes:
 *
 * - multiple:false -> renders a single ComponentCard without drag handle or
 *   action buttons. Auto-creates an empty section if the value is missing.
 * - multiple:true  -> renders a nested ComponentList with full DnD, add/remove
 *   capability.
 *
 * The recursion path is:
 *   ChildrenField -> ComponentBody -> FieldRenderer -> ChildrenField
 *
 * Each nested ComponentList (for multiple:true) creates an independent DndContext,
 * so drag operations cannot escape their containing list.
 */
export function ChildrenField({ config, path, multiple }: ChildrenFieldProps) {
  const fieldId = `field-${path.join('.')}`

  return (
    <div className="space-y-1.5">
      <Label htmlFor={fieldId}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {!multiple ? (
        <SingleChildrenField config={config as ChildrenFieldConfig} path={path} />
      ) : (
        <div id={fieldId} className="relative mt-1 rounded rounded-tr-none border border-border/50 bg-surface-1 p-2">
          <MultipleChildrenField config={config as ChildrenFieldConfig} path={path} />
        </div>
      )}
    </div>
  )
}

/**
 * Renders a single nested section (multiple: false).
 * Auto-creates an empty section from the first available config if no value exists.
 * Renders ComponentBody directly — no accordion header, always expanded.
 */
function SingleChildrenField({
  config: fieldConfig,
  path,
}: {
  config: ChildrenFieldConfig
  path: ChildrenFieldProps['path']
}) {
  const { childSections } = useChildrenFieldValue(path)
  const { updateField } = useEditorState()
  const { getSectionConfig } = useConfig()
  const sectionLists = useSectionLists()

  const availableSectionConfigs = resolveSections(fieldConfig.sections, sectionLists)
  const firstSectionConfig = availableSectionConfigs[0]
  const singleSection = childSections[0]

  // Auto-create empty section if value is missing
  useEffect(() => {
    if (singleSection || !firstSectionConfig) return

    const emptySection: Section = {
      id: crypto.randomUUID(),
      handle: firstSectionConfig.handle,
      values: createEmptyValues(firstSectionConfig, sectionLists),
    }
    updateField(path, [emptySection])
  }, [singleSection, firstSectionConfig, updateField, path, sectionLists])

  if (!singleSection || !firstSectionConfig) {
    return null
  }

  const config = getSectionConfig(singleSection.handle)
  if (!config) return null

  const basePath = [...path, 0]

  return (
    <div className="rounded border border-border/50 shadow-sm overflow-hidden">
      <ComponentBody config={config} section={singleSection} basePath={basePath} />
    </div>
  )
}

/**
 * Renders a list of nested sections (multiple: true).
 * Delegates to ComponentList which provides DnD reordering, add/remove,
 * and accordion rendering. Each nested ComponentList creates its own
 * DndContext so drag operations are scoped to this level.
 */
function MultipleChildrenField({
  config: fieldConfig,
  path,
}: {
  config: ChildrenFieldConfig
  path: ChildrenFieldProps['path']
}) {
  const { childSections: storedSections } = useChildrenFieldValue(path)
  const sectionLists = useSectionLists()
  const availableSectionConfigs = resolveSections(fieldConfig.sections, sectionLists)

  // A handle reference ({_id, sectionHandle}: a children field's bare
  // `sections: [hero]` entry in the config editor) is kept by reconcile but
  // has no `id`, which the list's React keys and drag ids need. Give the
  // displayed copy its `_id`; the stored item is left as it is, so the save
  // writes the reference back unchanged (pds-4.5-3).
  const childSections = useMemo(
    () => storedSections.map((s, index) => {
      if (!isHandleReference(s) || s.id !== undefined) return s
      const storedId = (s as unknown as { _id?: unknown })._id
      return { ...s, id: typeof storedId === 'string' ? storedId : `section-reference-${index}` }
    }),
    [storedSections]
  )

  // Build a Set of section IDs whose source was an inline section object (not a
  // handle-reference string). Two detection paths unified into one ID-based set:
  //
  // Path 1 — field config has an inline array (e.g. sections: [{...}, {...}]):
  //   Check fieldConfig.sections to identify which handles are inline-sourced,
  //   then match against childSections by handle to collect section IDs.
  //   Active when ChildrenField renders a children field whose YAML has
  //   sections defined inline (e.g. sections: [{label, handle, fields}, 'hero']).
  //
  // Path 2 — PHP transformer mark (via lostValues._inline):
  //   When the PHP configToEditor transformer loads a children field with inline
  //   section objects, it wraps them as child-section instances and sets
  //   values._inline = true. React reconciliation moves this to lostValues since
  //   _inline is not in child-section.yaml's schema. Identified by lostValues.
  //   Active when the config editor loads a YAML file with inline child sections.
  //
  // Using IDs (not handles) so the set is unambiguous when all child-section
  // instances share the same "child-section" handle (Path 2 scenario).
  const inlineSectionIds: ReadonlySet<string> = (() => {
    if (Array.isArray(fieldConfig.sections)) {
      // Path 1: inline handles from field config → match to section IDs
      const inlineHandles = new Set(
        (fieldConfig.sections as Array<SectionConfig | string>)
          .filter(isInlineSection)
          .map((s) => s.handle)
      )
      return new Set(
        childSections
          .filter((s) => inlineHandles.has(s.handle))
          .map((s) => s.id)
      )
    } else {
      // Path 2: _inline marker in lostValues (set by PHP transformer for config-editor loads)
      return new Set(
        childSections
          .filter((s) => (s.lostValues as Record<string, unknown> | undefined)?._inline === true)
          .map((s) => s.id)
      )
    }
  })()

  // When no section configs are available (depth 2+ nesting), show an
  // informative message instead of an empty ComponentList with no Add button.
  if (availableSectionConfigs.length === 0) {
    return (
      <div
        className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded"
        role="status"
      >
        {fieldsStrings.furtherNestingUnavailable}
      </div>
    )
  }

  return (
    <ComponentList
      sections={childSections}
      availableSections={availableSectionConfigs}
      path={path}
      inlineSectionHandles={inlineSectionIds}
      itemKind={listsFieldTypes(fieldConfig.sections) ? 'field' : 'section'}
    />
  )
}

/**
 * Creates empty values for a section config's fields.
 * sectionLists is passed to resolve any string references in children field sections.
 */
function createEmptyValues(sectionConfig: SectionConfig, sectionLists: SectionLists = {}): Record<string, Field> {
  const values: Record<string, Field> = {}
  for (const field of sectionConfig.fields) {
    if (field.type === 'children') {
      const resolvedSections = resolveSections(field.sections, sectionLists)
      if (!field.multiple && resolvedSections[0]) {
        // Single mode: pre-populate with one section in an array
        values[field.handle] = [{
          id: crypto.randomUUID(),
          handle: resolvedSections[0].handle,
          values: createEmptyValues(resolvedSections[0], sectionLists),
        }]
      } else {
        values[field.handle] = []
      }
    } else if (field.type === 'hidden') {
      // Hidden fields carry a config-side `value:` that seeds new sections.
      values[field.handle] = field.value ?? ''
    } else {
      values[field.handle] = ''
    }
  }
  return values
}
