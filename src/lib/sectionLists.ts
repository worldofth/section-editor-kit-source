import type { SectionConfig } from '@/types/index'

/**
 * A named map of section config lists.
 * Keys are reference names (e.g. "fieldTypes"); values are arrays of SectionConfig.
 * Used to resolve string references in field configs like `sections: "fieldTypes"`.
 */
export type SectionLists = Record<string, SectionConfig[]>

/**
 * The named list that holds every field type. The config editor emits it in
 * its `data-field-types` script tag, and a `sections` / `children` field whose
 * `sections` is this string lists field types rather than sections: the config
 * editor's root Fields list, and the nested Fields lists inside the repeater,
 * tabs and children field-type configs.
 */
export const FIELD_TYPES_LIST = 'fieldTypes'

/**
 * True when a field's `sections` value references the field-type list, so
 * the list's items are fields. ComponentList uses this to name them "field"
 * in its add button, insertion points and empty state.
 */
export function listsFieldTypes(sections: SectionConfig[] | string | undefined): boolean {
  return sections === FIELD_TYPES_LIST
}

/**
 * Type predicate for discriminating inline section config objects from
 * handle-reference strings within a `children.sections` array.
 *
 * Operates on the raw config entry, NOT on reconciled runtime Section objects.
 * Both inline objects and handle strings resolve to the same SectionConfig at
 * render time — but the visual distinction must reflect the source shape so
 * users know which entries carry their own nested field definitions.
 *
 * @example
 * // Inline section object → true
 * isInlineSection({ label: 'Meta Tag', handle: 'meta_tag', category: 'content', fields: [] })
 *
 * // Handle-reference string → false
 * isInlineSection('hero')
 */
export function isInlineSection(
  entry: SectionConfig | string | undefined
): entry is SectionConfig {
  return typeof entry === 'object' && entry !== null
}

/**
 * Resolves a sections value that may be a whole-string reference, an inline
 * array of SectionConfig objects, or a mixed array containing both inline
 * objects and handle-reference strings.
 *
 * Resolution precedence:
 * 1. String matching a named list key (e.g. "fieldTypes") → return that list
 * 2. String NOT matching a list key (e.g. "tab") → find config by handle across all named lists → return [config]
 * 3. Array → map each entry: inline objects kept as-is, strings resolved via handle lookup across all named lists
 * 4. undefined/null → return []
 *
 * Pure function — no React imports, safe to use in data layer (src/editor/bootstrap.tsx, sectionsDataLayer.ts).
 */
export function resolveSections(
  sections: SectionConfig[] | string | undefined,
  sectionLists: SectionLists
): SectionConfig[] {
  if (typeof sections === 'string') {
    if (sectionLists[sections]) {
      return sectionLists[sections]
    }
    return findByHandle(sections, sectionLists)
  }
  if (!sections) return []
  const resolved: SectionConfig[] = []
  for (const entry of sections) {
    if (typeof entry === 'string') {
      resolved.push(...findByHandle(entry, sectionLists))
    } else if (entry) {
      resolved.push(entry)
    }
  }
  return resolved
}

function findByHandle(handle: string, sectionLists: SectionLists): SectionConfig[] {
  for (const list of Object.values(sectionLists)) {
    const found = list.find(ft => ft.handle === handle)
    if (found) return [found]
  }
  return []
}
