import { ComponentList } from '@/components/ComponentList'
import { useSectionLists, resolveSections } from '@/contexts/FieldTypesContext'
import { listsFieldTypes } from '@/lib/sectionLists'
import type { BaseFieldProps } from './types'
import type { BaseFieldConfig, Section, SectionConfig } from '@/types/index'

/** Narrowed config type — FieldRenderer only renders SectionsField for type: 'sections'. */
type SectionsConfig = BaseFieldConfig & { type: 'sections'; sections: SectionConfig[] | string }

interface SectionsFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange' | 'config'> {
  config: SectionsConfig
  value: Section[]
  onChange: (value: Section[]) => void
}

/**
 * SectionsField renders the root-section-style UI (sortable accordions, add component,
 * section actions) as a field type. It wraps ComponentList with the appropriate path
 * derived from the field's position in the values record.
 *
 * Mutations (addSection, removeSection, etc.) go through EditorStateContext, not the
 * field-level onChange/onBlur callbacks. The errors prop is also unused here because
 * nested field validation is resolved independently via ValidationContext within each
 * ComponentBody. These props are accepted to satisfy the field interface contract but
 * intentionally not forwarded.
 *
 * This component is the field-system equivalent of RootComponentList but receives
 * its config and value through the field props rather than reading from context directly.
 */
export function SectionsField({ config, path, value }: SectionsFieldProps) {
  const sections = Array.isArray(value) ? value : []
  const sectionLists = useSectionLists()
  const availableSections = resolveSections(config.sections, sectionLists)

  return (
    <ComponentList
      sections={sections}
      availableSections={availableSections}
      path={path}
      itemKind={listsFieldTypes(config.sections) ? 'field' : 'section'}
    />
  )
}
