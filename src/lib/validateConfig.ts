import type { SectionConfig, SectionConfigField } from '@/types/index'

/**
 * Validates a top-level field tree, rejecting `type: 'sections'` fields
 * nested inside `type: 'children'` fields. Sections fields use root-level UX
 * (full accordions, drag handles) that doesn't work inside nested children.
 *
 * Call this eagerly at config load time (ConfigProvider, loadDevConfigs)
 * for configs that use the fields-based root shape.
 */
export function validateFieldConfig(fields: SectionConfigField[]): void {
  validateFieldTree(fields, false)
}

/**
 * Internal recursive walker. Use `validateFieldConfig` or `validateConfig`
 * as the public entry points.
 */
function validateFieldTree(
  fields: SectionConfigField[],
  insideChildren: boolean,
): void {
  for (const field of fields) {
    if (field.type === 'sections') {
      if (insideChildren) {
        throw new Error(
          `Field 'sections' type cannot be nested inside a 'children' field. Found '${field.handle}' at invalid nesting level.`,
        )
      }
      // Recurse into the sections field's own sections to validate their fields.
      // String references are skipped here — they are resolved at consumption time.
      if (Array.isArray(field.sections)) {
        for (const section of field.sections) {
          if (typeof section === 'string') continue
          validateFieldTree(section.fields, false)
        }
      }
    } else if (field.type === 'children' && field.sections) {
      // String references are skipped — resolved at consumption time.
      if (Array.isArray(field.sections)) {
        for (const section of field.sections) {
          if (typeof section === 'string') continue
          validateFieldTree(section.fields, true)
        }
      }
    } else if (field.type === 'tabs' && 'fields' in field) {
      for (const tab of field.fields) {
        if (tab.type === 'tab' && 'fields' in tab) {
          validateFieldTree(tab.fields, insideChildren)
        }
      }
    }
  }
}

/**
 * Validates an entire config's section list. Convenience wrapper that
 * iterates top-level sections and calls `validateFieldTree` on each.
 */
export function validateConfig(sections: SectionConfig[]): void {
  for (const section of sections) {
    validateFieldTree(section.fields, false)
  }
}
