import { produce, produceWithPatches, type Draft, type Patch } from 'immer'
import {
  type SectionConfig,
  type SectionConfigField,
  type Field,
  type Path,
  type Section,
  type TaggedTabsValue,
} from '@/types/index'
import { resolveSections, type SectionLists } from '@/lib/sectionLists'

/**
 * Compound field types that store single objects (or null when empty).
 * Shared between FieldRenderer (dispatch path) and data layer (defaults/reconciliation).
 */
export const COMPOUND_OBJECT_TYPES = new Set([
  'link', 'image', 'file', 'address', 'map', 'location',
  'post-object', 'taxonomy', 'user', 'menu',
])

/**
 * Compound field types that store arrays (or [] when empty).
 * Shared between FieldRenderer (dispatch path) and data layer (defaults/reconciliation).
 */
export const COMPOUND_ARRAY_TYPES = new Set([
  'repeater', 'block-padding', 'gallery', 'section-picker',
])

/**
 * Returns true when a field config represents a multi-value field that stores
 * a string[] (rather than a plain string). This includes:
 *  - checkbox (always multi-value)
 *  - select with options.multiple === true
 *  - button-group with options.multiple === true
 */
export function isMultiValueField(field: SectionConfigField): boolean {
  if (field.type === 'checkbox') return true
  if (field.type === 'select' && field.options?.multiple === true) return true
  if (field.type === 'button-group' && field.options?.multiple === true) return true
  return false
}

/**
 * Runtime discrimination: returns true when a Field value is a TaggedTabsValue
 * using the positive `__kind: 'tabs'` discriminator tag.
 */
export function isTabsValue(value: Field): value is TaggedTabsValue {
  return (
    typeof value === 'object' &&
    value !== null &&
    '__kind' in value &&
    (value as Record<string, unknown>).__kind === 'tabs'
  )
}

/**
 * Generates a unique ID for sections
 * Used for stable React keys during drag-and-drop reordering
 */
function generateId(): string {
  return crypto.randomUUID()
}

/**
 * Aligns stored runtime data with the current section config.
 *
 * Called once before React mounts (in src/editor/bootstrap.tsx) to handle config changes
 * that happened between page loads. For each stored section
 * whose handle matches a config entry, the function rebuilds `values` from
 * the config's field list: existing data is preserved, new fields get
 * defaults, and removed fields are moved to `lostValues` for recovery.
 * Children fields are reconciled recursively.
 *
 * Sections whose handle no longer exists in any config are either preserved
 * as lost-value-only stubs (when preserveLostValues is true) or dropped.
 */
export function reconcileSections(
  initialValue: Section[],
  sectionConfigs: SectionConfig[],
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): Section[] {
  const result: Section[] = []
  const processedHandles = new Set<string>()

  // Step 1: Process only sections that exist in initialValue AND match the config
  for (const initialSection of initialValue) {
    const sectionConfig = findInstanceSectionConfig(initialSection.handle, sectionConfigs, sectionLists)

    if (sectionConfig) {
      const reconciledSection = reconcileSection(initialSection, sectionConfig, preserveLostValues, sectionLists)
      result.push(reconciledSection)
      processedHandles.add(sectionConfig.handle)
    } else if (preserveLostValues && initialSection.handle) {
      // This is a "lost section" - section in initialValue but not in config
      const stub = lostSectionStub(initialSection)
      if (stub) {
        result.push(stub)
      }
    }
  }

  return result
}

/**
 * The config a stored section instance reconciles against, shared by
 * reconcileSections and reconcileFields' children branch.
 *
 * Primary lookup: the field's own resolved section configs. Fallback: every
 * named list in sectionLists, which includes the lists extensions register
 * (src/editor/registries.ts; e.g. an internal wrapper section type that no
 * field lists by handle). This mirrors ConfigContext.getSectionConfig's flat
 * fallback, so such an instance is reconciled on page reload rather than being
 * orphaned into a lost-value stub.
 */
function findInstanceSectionConfig(
  handle: string | undefined,
  sectionConfigs: SectionConfig[],
  sectionLists: SectionLists,
): SectionConfig | undefined {
  const primary = sectionConfigs.find((config) => config.handle === handle)
  if (primary || !handle) return primary
  for (const list of Object.values(sectionLists)) {
    const found = list.find((c) => c.handle === handle)
    if (found) return found
  }
  return undefined
}

/**
 * The lost-value stub kept for a stored section that matches no config: its
 * values and lost values flattened into `lostValues`, with no `values`.
 * Returns null when the section holds no value at all.
 *
 * In the config editor this is how a field whose type has no editor form
 * (auto-uuid, migration-path, section-picker, or an extension's field type
 * when the extension is absent) reaches the save, at every depth; ConfigTransformer reads a stub
 * as that field type with its lostValues as its values (pds-4.5-3).
 */
function lostSectionStub(section: Section): Section | null {
  const allLostValues = flattenSectionToLostValues(section)
  if (Object.keys(allLostValues).length === 0) {
    return null
  }
  return {
    id: section.id ?? generateId(),
    handle: section.handle,
    order: section.order,
    templatePath: section.templatePath,
    lostValues: allLostValues,
  }
}

/**
 * Whether a children item is a handle reference: the config editor loads a
 * children field's bare `sections: [hero]` entry as `{_id, sectionHandle}`
 * (ConfigTransformer, children shape (a)). It names a section rather than
 * holding one, so it has no `handle` to reconcile against.
 */
export function isHandleReference(item: Section): boolean {
  const record = item as unknown as Record<string, unknown>
  return typeof record.sectionHandle === 'string' && record.handle === undefined
}

/**
 * Reconciles a flat Record<string, Field> against a SectionConfigField[] array.
 *
 * This is the top-level entry point for the fields-based config model. It
 * treats the values record as a "virtual section" and delegates to
 * reconcileFields for all field types including sections, children, and tabs.
 *
 * Values in initialValues that don't match any field config handle are
 * collected into lostValues for potential recovery.
 *
 * @param sectionLists - Named section lists for resolving string references in field.sections
 */
export function reconcileValues(
  initialValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): { values: Record<string, Field>; lostValues: Record<string, Field> } {
  return reconcileFields(initialValues, undefined, fieldConfigs, preserveLostValues, sectionLists)
}

/**
 * Recursively flattens a section's values and lostValues into a single lostValues object
 */
function flattenSectionToLostValues(section: Section): Record<string, Field> {
  const result: Record<string, Field> = {}

  // Process current values
  if (section.values) {
    for (const [key, value] of Object.entries(section.values)) {
      // Check if this is a children field (array of sections)
      if (Array.isArray(value)) {
        // Array of sections - preserve as-is in lost values
        if (value.length > 0) {
          result[key] = value
        }
      } else if (isTabsValue(value)) {
        // TabsValue — preserve the entire two-level record as-is
        result[key] = value
      } else {
        result[key] = value
      }
    }
  }

  // Merge in existing lost values
  if (section.lostValues) {
    for (const [key, value] of Object.entries(section.lostValues)) {
      // If key already exists in result, it came from values and should take precedence
      if (!(key in result)) {
        result[key] = value
      }
    }
  }

  return result
}

/**
 * Reconciles a single section with its config
 */
function reconcileSection(
  initialSectionValues: Section | undefined,
  sectionConfig: SectionConfig,
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): Section {
  const { values, lostValues } = reconcileFields(
    initialSectionValues?.values,
    initialSectionValues?.lostValues,
    sectionConfig.fields,
    preserveLostValues,
    sectionLists
  )

  const result: Section = {
    id: initialSectionValues?.id ?? generateId(),
    handle: sectionConfig.handle,
    templatePath: sectionConfig.templatePath,
    values,
  }

  if (preserveLostValues && Object.keys(lostValues).length > 0) {
    result.lostValues = lostValues
  }

  return result
}

/**
 * Reconciles fields at the current level
 *
 * This function handles ONE level of the hierarchy:
 * 1. Creates values for all fields in the config
 * 2. For nested sections, recursively calls itself
 * 3. Tries to reapply lost values for empty fields
 * 4. Tracks values that don't match the config as lost
 */
function reconcileFields(
  currentValues: Record<string, Field> | undefined,
  currentLostValues: Record<string, Field> | undefined,
  configFields: SectionConfigField[],
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): { values: Record<string, Field>; lostValues: Record<string, Field> } {
  const values: Record<string, Field> = {}
  const lostValues: Record<string, Field> = {}
  // Tracks dotted-prefix lost-value keys consumed by tab recursive calls
  const consumedLostKeys = new Set<string>()

  // Create a map for quick lookup
  const configFieldsByHandle = new Map(configFields.map((f) => [f.handle, f]))

  // Step 1: Build values from config
  for (const field of configFields) {
    const currentValue = currentValues?.[field.handle]

    if (field.type === 'sections') {
      // Resolve string reference before checking length
      const resolvedSections = resolveSections(field.sections, sectionLists)
      if (resolvedSections.length > 0) {
        // Sections field: value is Section[], delegate to reconcileSections
        const currentArray = Array.isArray(currentValue) ? currentValue as Section[] : []
        values[field.handle] = reconcileSections(currentArray, resolvedSections, preserveLostValues, sectionLists)
      } else {
        // Sections field with no section configs defined — preserve loaded data as-is
        // rather than discarding it. This safety net prevents data loss when the
        // sections list resolves to empty (e.g. misconfigured field config, unknown
        // handle on the edit page, or global.yaml not yet wired up). The field UI
        // cannot display a picker, but the stored content is not destroyed.
        values[field.handle] = Array.isArray(currentValue) ? currentValue : []
      }
    } else if (field.type === 'children') {
      // Resolve string reference before checking length
      const resolvedSections = resolveSections(field.sections, sectionLists)
      if (resolvedSections.length > 0) {
        const currentArray: Section[] = Array.isArray(currentValue) ? currentValue as Section[] : []

        // Reconcile each section in the array against its matching config (by
        // handle), keeping the item order. An item that matches no config is
        // kept rather than dropped (pds-4.5-re-review M1): a mounted config
        // editor's save used to delete a children field's handle references
        // and every nested field whose type has no editor form.
        //  - A handle reference is kept verbatim in every mode: it is part of
        //    the field's value, not a lost value, and only the config editor
        //    produces one (content sections always carry a handle).
        //  - Any other unmatched item becomes a lost-value stub, as
        //    reconcileSections() keeps an unmatched section; with
        //    preserveLostValues false it is dropped, as there.
        const reconciledArray: Section[] = []
        for (const item of currentArray) {
          if (isHandleReference(item)) {
            reconciledArray.push(item)
            continue
          }
          const matchingConfig = findInstanceSectionConfig(item.handle, resolvedSections, sectionLists)
          if (matchingConfig) {
            reconciledArray.push(
              reconcileSection(item, matchingConfig, preserveLostValues, sectionLists)
            )
          } else if (preserveLostValues && item.handle) {
            const stub = lostSectionStub(item)
            if (stub) {
              reconciledArray.push(stub)
            }
          }
        }

        values[field.handle] = reconciledArray
      } else {
        // Children field with no sections declared (sections: [] or empty array).
        // Preserve loaded data as-is rather than discarding it. This branch is
        // a safety fallback for misconfigured or transitional field configs that
        // resolve to an empty section list — data is not lost, but the field
        // cannot be authored through the picker UI.
        values[field.handle] = Array.isArray(currentValue) ? currentValue : []
      }
    } else if (field.type === 'tabs' && field.fields && field.fields.length > 0) {
      // Tabs field: stored value is a TaggedTabsValue (Record<string, Record<string, Field>> + __kind)
      const storedTabs = (currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue))
        ? currentValue as Record<string, Record<string, Field>>
        : undefined

      const tabsResult = {} as TaggedTabsValue;
      (tabsResult as Record<string, unknown>).__kind = 'tabs'
      for (const tabConfig of field.fields) {
        const storedTabFields = storedTabs?.[tabConfig.handle]

        // Extract matching dotted-prefix lost values for this tab
        // e.g. keys like "my_tabs.content.heading" -> strip to "heading"
        let tabLostValues: Record<string, Field> | undefined
        if (preserveLostValues && currentLostValues) {
          const prefix = `${field.handle}.${tabConfig.handle}.`
          for (const [key, val] of Object.entries(currentLostValues)) {
            if (key.startsWith(prefix)) {
              if (!tabLostValues) tabLostValues = {}
              tabLostValues[key.slice(prefix.length)] = val
              consumedLostKeys.add(key)
            }
          }
        }

        const { values: reconciledTabValues, lostValues: reconciledTabLostValues } = reconcileFields(
          storedTabFields,
          tabLostValues,
          tabConfig.fields,
          preserveLostValues,
          sectionLists
        )
        tabsResult[tabConfig.handle] = reconciledTabValues

        // Track lost values from within tabs at this level, prefixed by tab handle
        if (preserveLostValues && Object.keys(reconciledTabLostValues).length > 0) {
          for (const [lostKey, lostVal] of Object.entries(reconciledTabLostValues)) {
            lostValues[`${field.handle}.${tabConfig.handle}.${lostKey}`] = lostVal
          }
        }
      }

      // Track lost tab handles (tabs in stored data but not in config)
      if (preserveLostValues && storedTabs) {
        const configTabHandles = new Set(field.fields.map((t) => t.handle))
        for (const [tabHandle, tabFields] of Object.entries(storedTabs)) {
          if (tabHandle === '__kind') continue
          if (!configTabHandles.has(tabHandle)) {
            // Entire tab is lost - preserve all its field values
            for (const [fieldKey, fieldVal] of Object.entries(tabFields)) {
              lostValues[`${field.handle}.${tabHandle}.${fieldKey}`] = fieldVal
            }
          }
        }
      }

      values[field.handle] = tabsResult
    } else if (COMPOUND_OBJECT_TYPES.has(field.type)) {
      values[field.handle] = currentValue ?? null
    } else if (COMPOUND_ARRAY_TYPES.has(field.type)) {
      values[field.handle] = currentValue ?? []
    } else if (isMultiValueField(field)) {
      // Multi-value fields store string[]. Migrate any legacy comma-separated
      // string values to arrays on load (backward-compat for pre-cef-7-5 data).
      if (Array.isArray(currentValue)) {
        values[field.handle] = currentValue
      } else if (typeof currentValue === 'string' && currentValue !== '') {
        // Legacy: split comma-separated string to array
        values[field.handle] = currentValue.split(',')
      } else {
        values[field.handle] = []
      }
    } else if (field.type === 'hidden') {
      // Hidden fields carry a config-side `value:` property that seeds the
      // stored value. Preserve any non-empty stored value (user may override),
      // but migrate pre-fix empty strings to the config value on load.
      if (currentValue !== undefined && currentValue !== '' && currentValue !== null) {
        values[field.handle] = currentValue
      } else {
        values[field.handle] = field.value ?? ''
      }
    } else {
      values[field.handle] = currentValue ?? ''
    }
  }

  // Step 2: Try to reapply lost values for empty PRIMITIVE fields
  // (Nested sections already handled their own reapplication in Step 1)
  const reappliedKeys = new Set<string>()
  if (preserveLostValues && currentLostValues) {
    for (const [lostKey, lostValue] of Object.entries(currentLostValues)) {
      // Only try to reapply if this field exists in the config
      const fieldConfig = configFieldsByHandle.get(lostKey)
      if (!fieldConfig) continue

      // Skip sections, children, and tabs - they already handled reapplication in Step 1
      if (fieldConfig.type === 'sections' || fieldConfig.type === 'children' || fieldConfig.type === 'tabs') {
        continue
      }

      // Only use lost value if current value is an empty default
      const currentValue = values[lostKey]
      const isEmpty = currentValue === '' || currentValue === undefined || currentValue === null
        || (Array.isArray(currentValue) && currentValue.length === 0)

      if (isEmpty) {
        values[lostKey] = lostValue
        reappliedKeys.add(lostKey)
      }
    }
  }

  // Step 3: Track lost values at this level
  if (preserveLostValues && currentValues) {
    // Find values that don't exist in the config
    for (const [key, value] of Object.entries(currentValues)) {
      if (!configFieldsByHandle.has(key)) {
        // This value doesn't match any field in the config - preserve it as lost
        if (Array.isArray(value)) {
          // Array of sections - preserve as-is
          if (value.length > 0) {
            lostValues[key] = value
          }
        } else {
          lostValues[key] = value
        }
      }
    }

    // Preserve lost values that weren't reapplied
    if (currentLostValues) {
      for (const [key, value] of Object.entries(currentLostValues)) {
        // Don't add to lostValues if it was reapplied
        if (reappliedKeys.has(key)) {
          continue
        }

        // Don't re-add dotted-prefix keys consumed by tab extraction
        if (consumedLostKeys.has(key)) {
          continue
        }

        // Check if this key exists in currentValues (currentValues wins)
        if (currentValues && key in currentValues) {
          continue
        }

        // This lost value should remain lost
        lostValues[key] = value
      }
    }
  }

  return { values, lostValues }
}

/**
 * Creates empty values recursively based on field configs
 */
function createEmptyValues(fields: SectionConfigField[], sectionLists: SectionLists = {}): Record<string, Field> {
  const values: Record<string, Field> = {}

  for (const field of fields) {
    if (field.type === 'children') {
      const resolvedSections = resolveSections(field.sections, sectionLists)
      if (resolvedSections.length > 0 && !field.multiple) {
        // Single mode: pre-populate with one section
        const nestedSectionConfig = resolvedSections[0]
        values[field.handle] = [{
          id: generateId(),
          handle: nestedSectionConfig.handle,
          values: createEmptyValues(nestedSectionConfig.fields, sectionLists),
        }]
      } else {
        values[field.handle] = []
      }
    } else if (field.type === 'sections') {
      values[field.handle] = []
    } else if (field.type === 'tabs' && field.fields && field.fields.length > 0) {
      // Tabs field: build a TaggedTabsValue with empty values for each tab
      const tabsValue = {} as TaggedTabsValue;
      (tabsValue as Record<string, unknown>).__kind = 'tabs'
      for (const tabConfig of field.fields) {
        tabsValue[tabConfig.handle] = createEmptyValues(tabConfig.fields)
      }
      values[field.handle] = tabsValue
    } else if (field.type === 'block-padding') {
      const defaults = field.options.defaults
      values[field.handle] = defaults?.length ? defaults.map(d => ({ ...d }) as Record<string, unknown>) : []
    } else if (field.type === 'repeater' || field.type === 'gallery') {
      values[field.handle] = []
    } else if (COMPOUND_OBJECT_TYPES.has(field.type)) {
      values[field.handle] = null
    } else if (isMultiValueField(field)) {
      values[field.handle] = []
    } else if (field.type === 'hidden') {
      // Hidden fields carry a config-side `value:` that seeds new sections.
      values[field.handle] = field.value ?? ''
    } else {
      values[field.handle] = ''
    }
  }

  return values
}

/**
 * Creates an empty section based on the section config
 */
function createEmptySection(sectionConfig: SectionConfig, order?: number, sectionLists: SectionLists = {}): Section {
  const section: Section = {
    id: generateId(),
    handle: sectionConfig.handle,
    templatePath: sectionConfig.templatePath,
    values: createEmptyValues(sectionConfig.fields, sectionLists),
  }

  if (order !== undefined) {
    section.order = order
  }

  return section
}

/**
 * Creates an empty nested section based on a section config
 * Used when adding sections within children fields
 */
function createEmptyNestedSection(sectionConfig: SectionConfig, order?: number, sectionLists: SectionLists = {}): Section {
  const section: Section = {
    id: generateId(),
    handle: sectionConfig.handle,
    values: createEmptyValues(sectionConfig.fields, sectionLists),
  }

  if (order !== undefined) {
    section.order = order
  }

  return section
}

/**
 * Finds a section config by navigating field configs along the given path.
 *
 * Navigates the field-config tree using only config metadata (no runtime data).
 * Numeric path segments (section indices) are skipped — they don't affect
 * config navigation. String segments are resolved through the current field
 * context, which may be top-level fields, section fields, or tab fields.
 *
 * The last path segment determines where the new section will be added:
 * - If it points to a `sections`-type field, the result is non-nested (has templatePath).
 * - If it points to a `children`-type field, the result is nested (no templatePath).
 *
 * @param fieldConfigs - Top-level field configs (from PageTypeConfig.fields)
 * @param sectionHandle - The handle of the section to find
 * @param path - Full path to where the section should be added
 * @returns Object containing the config and whether it's a nested section
 */
type ValuesRoot = Record<string, Field>

function findSectionConfigByPath(
  fieldConfigs: SectionConfigField[],
  sectionHandle: string,
  path: (string | number)[],
  sectionLists: SectionLists = {},
  rootValues?: ValuesRoot
): { config: SectionConfig; isNested: boolean } | undefined {
  if (path.length === 0) {
    throw new Error('findSectionConfigByPath called with empty path')
  }

  // Navigate through path using both config metadata and (when provided)
  // runtime values so numeric indices can resolve to the specific SectionConfig
  // at that position rather than flat-mapping every sibling's fields.
  //
  // When rootValues is provided (the mutation recipes pass it): at each numeric
  // index we look up the section's handle in the values tree and narrow
  // currentFields to that one SectionConfig's fields.
  //
  // When rootValues is absent (legacy callers): fall back to the original
  // flat-map behaviour. This can cause handle collisions across sibling
  // SectionConfigs but preserves prior semantics for callers that don't have
  // runtime data to disambiguate.
  let currentFields: SectionConfigField[] = fieldConfigs
  let currentSections: SectionConfig[] | undefined
  // Walk the values tree in parallel so numeric indices resolve the actual
  // Section at that position.
  let currentValueNode: unknown = rootValues

  for (let i = 0; i < path.length; i++) {
    const key = path[i]

    if (typeof key === 'number') {
      // Numeric index: advance the values walk into the Section at this index.
      // Section field values live under `section.values`, so we step into that
      // map — not the Section object itself — so that the next string segment
      // can resolve via `map[key]` uniformly at every depth.
      if (rootValues !== undefined && Array.isArray(currentValueNode)) {
        const section = (currentValueNode as Section[])[key]
        currentValueNode = (section?.values ?? undefined) as Record<string, unknown> | undefined
        if (section && currentSections) {
          // Narrow currentFields to the specific SectionConfig matching this
          // section's handle, so the next string segment only searches that
          // SectionConfig's fields.
          const matchingConfig = currentSections.find((c) => c.handle === section.handle)
          if (matchingConfig) {
            currentFields = matchingConfig.fields
            currentSections = undefined
          }
        }
      }
      continue
    }

    // String key — find the field config in the current field set
    const fieldConfig = currentFields.find((f) => f.handle === key)
    if (!fieldConfig) {
      throw new Error(`Field config not found for handle: ${key}`)
    }

    // Advance the values walk into this field's stored value.
    if (rootValues !== undefined) {
      if (currentValueNode && typeof currentValueNode === 'object') {
        if (Array.isArray(currentValueNode)) {
          // currentValueNode should have been narrowed by a preceding numeric
          // index; if we're here with an array, the path is malformed.
          currentValueNode = undefined
        } else {
          currentValueNode = (currentValueNode as Record<string, unknown>)[key]
        }
      }
    }

    // If this is the last segment, this is the target field
    if (i === path.length - 1) {
      if (fieldConfig.type === 'sections') {
        const resolved = resolveSections(fieldConfig.sections, sectionLists)
        const config = resolved.find((c) => c.handle === sectionHandle)
        return config ? { config, isNested: false } : undefined
      }
      if (fieldConfig.type === 'children') {
        const resolved = resolveSections(fieldConfig.sections, sectionLists)
        const config = resolved.find((c) => c.handle === sectionHandle)
        return config ? { config, isNested: true } : undefined
      }
      throw new Error(`Field '${key}' is not a sections or children type`)
    }

    // Not the last segment — advance into the field
    if (fieldConfig.type === 'sections') {
      // Sections field: remember resolved sections so the next numeric index
      // can pick one. Keep currentFields as a flat-map fallback for callers
      // that don't pass rootValues.
      const resolved = resolveSections(fieldConfig.sections, sectionLists)
      currentSections = resolved
      currentFields = resolved.flatMap((s) => s.fields)
    } else if (fieldConfig.type === 'children') {
      // Children field: same as sections for lookup purposes.
      const resolved = resolveSections(fieldConfig.sections, sectionLists)
      currentSections = resolved
      currentFields = resolved.flatMap((s) => s.fields)
    } else if (fieldConfig.type === 'tabs' && 'fields' in fieldConfig) {
      // Tabs field: next path segment is a tab handle.
      // Set currentFields to the tab configs so the tab handle can be matched.
      currentFields = fieldConfig.fields
      currentSections = undefined
    } else if (fieldConfig.type === 'tab' && 'fields' in fieldConfig) {
      // Tab handle — advance into this tab's fields
      currentFields = fieldConfig.fields
      currentSections = undefined
    } else {
      throw new Error(`Field '${key}' cannot contain nested fields`)
    }
  }

  // Shouldn't reach here, but return undefined as fallback
  return undefined
}

/**
 * Resolves a path starting from a Record<string, Field> root (the new
 * fields-based model) to the target Section[] array for CRUD operations.
 *
 * The first path segment must be a string (field handle) that resolves
 * to a value in the root record. From there:
 * - If the value is a Section[], the remaining path (if any) is delegated
 *   to navigateToPath for standard alternating navigation.
 * - If the value is a TaggedTabsValue, the next segment selects the tab,
 *   and navigation continues within that tab's fields.
 * - If the path is a single segment, the value must be a Section[].
 */
function navigateFromValues(
  values: Record<string, Field>,
  path: (string | number)[]
): { targetArray: Section[]; parentSection?: Section } {
  if (path.length === 0) {
    throw new Error('Invalid path: navigateFromValues requires at least one segment (field handle)')
  }

  const firstKey = path[0]
  if (typeof firstKey !== 'number') {
    // String key — look up in the root values record
    const fieldValue = values[firstKey]
    if (fieldValue === undefined) {
      throw new Error(`Invalid path: field '${firstKey}' not found in values`)
    }

    const remainingPath = path.slice(1)

    if (Array.isArray(fieldValue)) {
      // Section[] — delegate remaining path to navigateToPath
      if (remainingPath.length === 0) {
        return { targetArray: fieldValue as Section[] }
      }
      return navigateToPath(fieldValue as Section[], remainingPath)
    }

    if (isTabsValue(fieldValue)) {
      // TaggedTabsValue — next segment must be a tab handle (string)
      if (remainingPath.length === 0) {
        throw new Error(`Invalid path: tabs field '${firstKey}' cannot be a target array`)
      }
      const tabHandle = remainingPath[0]
      if (typeof tabHandle !== 'string') {
        throw new Error(`Invalid path: expected tab handle (string) after tabs field '${firstKey}', got number`)
      }
      const tabFields = fieldValue[tabHandle]
      if (!tabFields) {
        throw new Error(`Invalid path: tab '${tabHandle}' not found in tabs field '${firstKey}'`)
      }
      // Continue navigating within the tab's fields
      const tabRemainingPath = remainingPath.slice(1)
      if (tabRemainingPath.length === 0) {
        throw new Error(`Invalid path: must navigate to a Section[] within tab '${tabHandle}'`)
      }
      // Tab fields are Record<string, Field>, recurse via navigateFromValues
      return navigateFromValues(tabFields as Record<string, Field>, tabRemainingPath)
    }

    throw new Error(`Invalid path: field '${firstKey}' is not a Section[] or TaggedTabsValue`)
  }

  throw new Error(`Invalid path: first segment must be a string (field handle), got number`)
}

/**
 * Resolves a path to the target Section[] array for CRUD operations.
 *
 * Navigation alternates between two modes based on the path segment type:
 * - Numeric index: access `current[n]` to enter a section, then move
 *   into its `values` object for the next iteration.
 * - String handle: access `values[handle]` to reach a children field's
 *   `Section[]` array, which becomes the new `current` for the next
 *   numeric index.
 *
 * The path must end with a string handle (pointing to a Section[] field).
 * Returns both the target array and the parent section for context.
 */
function navigateToPath(
  sections: Section[],
  path: (string | number)[]
): { targetArray: Section[]; parentSection?: Section } {
  if (path.length === 0) {
    return { targetArray: sections }
  }

  type CurrentType = Section[] | Record<string, Field>
  let current: CurrentType = sections
  let parentSection: Section | undefined

  for (let i = 0; i < path.length; i++) {
    const key = path[i]

    if (typeof key === 'number') {
      // Array index - navigate to section
      if (!Array.isArray(current)) {
        throw new Error(`Invalid path: expected array at index ${i}, got object`)
      }

      const section = current[key] as Section | undefined
      if (!section || typeof section !== 'object' || !('values' in section)) {
        throw new Error(`Invalid path: section at index ${key} not found`)
      }

      parentSection = section

      // If this is the last key in the path, we've found our target
      if (i === path.length - 1) {
        throw new Error('Invalid path: path must end with a field handle, not an index')
      }

      // Move into the section's values for the next iteration
      current = (section as Section).values ?? {}
    } else {
      // String key - field handle, look in current values object
      if (Array.isArray(current)) {
        throw new Error(`Invalid path: expected object at index ${i}, got array`)
      }

      const valuesObj = current as Record<string, Field>
      const field: Field = valuesObj[key]

      if (field === undefined) {
        throw new Error(`Invalid path: field '${key}' not found`)
      }

      // If this is the last key, current[key] should be an array of sections
      if (i === path.length - 1) {
        if (!Array.isArray(field)) {
          throw new Error(`Invalid path: expected array at field '${key}', got ${typeof field}`)
        }
        return { targetArray: field as Section[], parentSection }
      }

      // Otherwise, this should be an array (children field)
      if (Array.isArray(field)) {
        // Children field is an array - next path element should be a numeric index
        current = field as Section[]
      } else if (isTabsValue(field)) {
        // TabsValue — CRUD operations (add/remove/duplicate/move) target Section[]
        // arrays, not tab field records. Use updateField for tab field mutations.
        throw new Error(
          `Invalid path: field '${key}' is a tabs value and cannot contain Section[] arrays`
        )
      } else {
        throw new Error(`Invalid path: expected array or section at field '${key}'`)
      }
    }
  }

  throw new Error('Invalid path: did not resolve to an array')
}

// Re-export Patch type for downstream consumers
export type { Patch }

// ---------------------------------------------------------------------------
// Values-rooted CRUD operations — all operations take Record<string, Field>
// as root.  The path's first segment is always a string (field handle) that
// resolves to a value within the root record.
// ---------------------------------------------------------------------------

function addSectionRecipe(
  path: (string | number)[],
  fieldConfigs: SectionConfigField[],
  sectionHandle: string,
  afterIndex?: number,
  sectionLists: SectionLists = {},
  initialValues?: Record<string, unknown>,
  syntheticConfig?: SectionConfig
) {
  return (draft: Draft<ValuesRoot>) => {
    if (path.length === 0) {
      throw new Error('Invalid path: addSection requires at least one path segment')
    }

    const { targetArray: rawTargetArray } = navigateFromValues(draft as ValuesRoot, path)
    const targetArray = rawTargetArray as Draft<Section[]>

    // When a synthetic config is provided (a config from a registered section
    // list, which the YAML-derived config does not contain), use it directly
    // rather than looking it up via findSectionConfigByPath.
    const configResult = syntheticConfig
      ? { config: syntheticConfig, isNested: false }
      : findSectionConfigByPath(fieldConfigs, sectionHandle, path, sectionLists, draft as ValuesRoot)

    if (!configResult) {
      throw new Error(`Section config not found for handle: ${sectionHandle}`)
    }

    let newOrder: number
    if (afterIndex !== undefined) {
      newOrder = afterIndex >= 0
        ? (targetArray[afterIndex]?.order ?? afterIndex) + 1
        : 0
    } else {
      newOrder = targetArray.length
    }

    const newSection = configResult.isNested
      ? createEmptyNestedSection(configResult.config, newOrder, sectionLists)
      : createEmptySection(configResult.config, newOrder, sectionLists)

    // If initialValues are provided, overlay them on top of the empty section's
    // values. This is the clipboard paste path: we want byte-for-byte fidelity
    // of the copied section_data without discarding empty-default fields.
    if (initialValues && newSection.values) {
      for (const [key, value] of Object.entries(initialValues)) {
        if (key in newSection.values) {
          newSection.values[key] = value as Field
        }
      }
    }

    if (afterIndex !== undefined) {
      targetArray.splice(afterIndex + 1, 0, newSection as Draft<Section>)
    } else {
      targetArray.push(newSection as Draft<Section>)
    }
  }
}

/** Adds a new section at the given path within a values record.
 *  When initialValues is provided, it is overlaid on top of the section's
 *  empty-default values — enabling the clipboard paste path.
 *  When syntheticConfig is provided (a config from a registered section list,
 *  see isRegisteredSectionConfig), it bypasses the YAML-config lookup so that
 *  internal section handles not registered in the theme config can be added. */
export function addSection(
  values: ValuesRoot,
  path: (string | number)[],
  fieldConfigs: SectionConfigField[],
  sectionHandle: string,
  afterIndex?: number,
  sectionLists: SectionLists = {},
  initialValues?: Record<string, unknown>,
  syntheticConfig?: SectionConfig
): ValuesRoot {
  return produce(values, addSectionRecipe(path, fieldConfigs, sectionHandle, afterIndex, sectionLists, initialValues, syntheticConfig))
}

function removeSectionRecipe(path: (string | number)[], index: number) {
  return (draft: Draft<ValuesRoot>) => {
    const targetArray = navigateFromValues(
      draft as ValuesRoot, path
    ).targetArray as Draft<Section[]>

    if (index < 0 || index >= targetArray.length) {
      throw new Error(`Invalid index: ${index} is out of bounds`)
    }

    targetArray.splice(index, 1)
  }
}

/** Removes the section at the given index from the target Section[] within a values record. */
export function removeSection(
  values: ValuesRoot,
  path: (string | number)[],
  index: number
): ValuesRoot {
  return produce(values, removeSectionRecipe(path, index))
}

function duplicateSectionRecipe(path: (string | number)[], index: number) {
  return (draft: Draft<ValuesRoot>) => {
    const targetArray = navigateFromValues(
      draft as ValuesRoot, path
    ).targetArray as Draft<Section[]>

    if (index < 0 || index >= targetArray.length) {
      throw new Error(`Invalid index: ${index} is out of bounds`)
    }

    const original = targetArray[index]
    const duplicate = JSON.parse(JSON.stringify(original)) as Draft<Section>

    duplicate.id = generateId()

    if (original.order !== undefined) {
      duplicate.order = original.order + 1
    }

    targetArray.splice(index + 1, 0, duplicate)
  }
}

/** Duplicates the section at the given index, inserting the copy immediately after. */
export function duplicateSection(
  values: ValuesRoot,
  path: (string | number)[],
  index: number
): ValuesRoot {
  return produce(values, duplicateSectionRecipe(path, index))
}

function moveSectionRecipe(path: (string | number)[], fromIndex: number, toIndex: number) {
  return (draft: Draft<ValuesRoot>) => {
    const targetArray = navigateFromValues(
      draft as ValuesRoot, path
    ).targetArray as Draft<Section[]>

    if (fromIndex < 0 || fromIndex >= targetArray.length) {
      throw new Error(`Invalid fromIndex: ${fromIndex} is out of bounds`)
    }
    if (toIndex < 0 || toIndex >= targetArray.length) {
      throw new Error(`Invalid toIndex: ${toIndex} is out of bounds`)
    }
    if (fromIndex === toIndex) {
      return
    }

    const [sectionToMove] = targetArray.splice(fromIndex, 1)

    targetArray.splice(toIndex, 0, sectionToMove)

    targetArray.forEach((section, idx) => {
      section.order = idx
    })
  }
}

/** Moves a section from one index to another, reordering all sections in the target array. */
export function moveSection(
  values: ValuesRoot,
  path: (string | number)[],
  fromIndex: number,
  toIndex: number
): ValuesRoot {
  return produce(values, moveSectionRecipe(path, fromIndex, toIndex))
}

function updateFieldRecipe(path: (string | number)[], value: unknown) {
  return (draft: Draft<ValuesRoot>) => {
    if (path.length === 0) {
      throw new Error('Invalid path: updateField requires at least one path segment')
    }

    // For a single-segment path, set the value directly on the root
    if (path.length === 1) {
      const key = path[0]
      if (typeof key !== 'string') {
        throw new Error('Invalid path: first segment must be a string (field handle)')
      }
      draft[key] = value as Draft<Field>
      return
    }

    // Multi-segment path: first segment is the field handle in the root,
    // remaining segments navigate within the value at that key.
    const firstKey = path[0] as string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let current: any = draft[firstKey]

    for (let index = 1; index < path.length - 1; index++) {
      const key = path[index]

      if (typeof key === 'number') {
        current = current[key]
      } else {
        current = current.values?.[key] ?? current[key]
      }
    }

    const lastKey = path[path.length - 1]
    if (typeof lastKey === 'number') {
      current[lastKey] = value
    } else {
      if (current.values) {
        current.values[lastKey] = value
      } else {
        current[lastKey] = value
      }
    }
  }
}

/** Updates a single field value at the given path within a values record. */
export function updateField(
  values: ValuesRoot,
  path: (string | number)[],
  value: unknown
): ValuesRoot {
  return produce(values, updateFieldRecipe(path, value))
}

// ---------------------------------------------------------------------------
// WithPatches variants — same recipes, wrapped in produceWithPatches
// so callers receive [nextState, patches, inversePatches].
// ---------------------------------------------------------------------------

export function addSectionWithPatches(
  values: ValuesRoot,
  path: (string | number)[],
  fieldConfigs: SectionConfigField[],
  sectionHandle: string,
  afterIndex?: number,
  sectionLists: SectionLists = {},
  initialValues?: Record<string, unknown>,
  syntheticConfig?: SectionConfig
): readonly [ValuesRoot, Patch[], Patch[]] {
  return produceWithPatches(values, addSectionRecipe(path, fieldConfigs, sectionHandle, afterIndex, sectionLists, initialValues, syntheticConfig))
}

export function removeSectionWithPatches(
  values: ValuesRoot,
  path: (string | number)[],
  index: number
): readonly [ValuesRoot, Patch[], Patch[]] {
  return produceWithPatches(values, removeSectionRecipe(path, index))
}

export function duplicateSectionWithPatches(
  values: ValuesRoot,
  path: (string | number)[],
  index: number
): readonly [ValuesRoot, Patch[], Patch[]] {
  return produceWithPatches(values, duplicateSectionRecipe(path, index))
}

export function moveSectionWithPatches(
  values: ValuesRoot,
  path: (string | number)[],
  fromIndex: number,
  toIndex: number
): readonly [ValuesRoot, Patch[], Patch[]] {
  return produceWithPatches(values, moveSectionRecipe(path, fromIndex, toIndex))
}

export function updateFieldWithPatches(
  values: ValuesRoot,
  path: (string | number)[],
  value: unknown
): readonly [ValuesRoot, Patch[], Patch[]] {
  return produceWithPatches(values, updateFieldRecipe(path, value))
}

/**
 * Removes a single key from a section's lostValues map at the given path.
 *
 * The path walks through Section[] arrays (numeric segments address Section
 * objects via .values indirection, matching the same convention used by
 * updateFieldWithPatches). The terminal element is the Section whose
 * lostValues map is mutated.
 *
 * Returns [originalValues, [], []] unchanged (no-op) when:
 * - The path does not resolve to a Section
 * - The section has no lostValues property
 * - The key is not present in lostValues
 *
 * On successful removal, if lostValues becomes empty the property is deleted
 * entirely so the section is byte-identical to one that never had orphans.
 */
export function removeSectionLostValueWithPatches(
  values: ValuesRoot,
  path: Path,
  key: string
): readonly [ValuesRoot, Patch[], Patch[]] {
  // Walk the path to reach the target Section.
  // Path convention: the path passed in from ComponentBody is basePath, which
  // ends with a numeric index. We walk string segments through values and
  // numeric segments as Section[] indices, then descend into .values for the
  // next string segment. The last numeric segment IS the section we target.
  //
  // Example: basePath = ['content', 0]
  //   → values['content'] = Section[]
  //   → Section[] [0] = the target Section

  let current: unknown = values

  for (let i = 0; i < path.length - 1; i++) {
    if (current == null) return [values, [], []]
    const seg = path[i]
    if (typeof seg === 'string') {
      current = (current as Record<string, unknown>)[seg]
    } else {
      // numeric: address Section[] element, then descend into .values
      const arr = current as Section[]
      const section = arr[seg]
      if (!section || typeof section !== 'object' || !('id' in section) || !('handle' in section)) {
        return [values, [], []]
      }
      current = (section as Section).values ?? {}
    }
  }

  // Last path segment: either a numeric index (into a Section[]) or
  // a string key (into a values record). For ComponentBody's basePath the
  // last segment is a numeric index pointing to the target Section.
  const lastSeg = path[path.length - 1]
  let targetSection: Section | undefined

  if (typeof lastSeg === 'number') {
    if (!Array.isArray(current)) return [values, [], []]
    targetSection = (current as Section[])[lastSeg]
  } else {
    // String last segment: current should be a Record containing a Section
    // (unusual for basePath but handle gracefully)
    const record = current as Record<string, unknown>
    const candidate = record[lastSeg]
    if (candidate && typeof candidate === 'object' && 'id' in candidate && 'handle' in candidate) {
      targetSection = candidate as Section
    }
  }

  if (!targetSection || typeof targetSection !== 'object') return [values, [], []]
  if (!('lostValues' in targetSection) || !targetSection.lostValues) return [values, [], []]
  if (!(key in targetSection.lostValues)) return [values, [], []]

  // Key present — produce the mutation with Immer patches
  return produceWithPatches(values, (draft: Draft<ValuesRoot>) => {
    // Re-walk to reach the draft section
    let draftCurrent: unknown = draft

    for (let i = 0; i < path.length - 1; i++) {
      if (draftCurrent == null) return
      const seg = path[i]
      if (typeof seg === 'string') {
        draftCurrent = (draftCurrent as Record<string, unknown>)[seg]
      } else {
        const arr = draftCurrent as Section[]
        const section = arr[seg]
        if (!section) return
        draftCurrent = (section as Section).values ?? {}
      }
    }

    let draftSection: Section | undefined
    if (typeof lastSeg === 'number') {
      if (!Array.isArray(draftCurrent)) return
      draftSection = (draftCurrent as Section[])[lastSeg]
    } else {
      draftSection = (draftCurrent as Record<string, unknown>)[lastSeg] as Section
    }

    if (!draftSection || !draftSection.lostValues) return

    delete (draftSection.lostValues as Record<string, unknown>)[key]

    if (Object.keys(draftSection.lostValues).length === 0) {
      delete draftSection.lostValues
    }
  })
}

