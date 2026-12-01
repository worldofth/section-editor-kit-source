/**
 * Recursive migration walker for section instances at arbitrary depth.
 *
 * Mirrors `reconcileFields`' discriminator-driven descent (sections / children /
 * tabs) and invokes `migrateAfterReconcile` at each section-instance boundary
 * where the section config carries a non-empty `migrations` array.
 *
 * Called from `initSectionEditors()` (`src/editor/bootstrap.tsx`) AFTER the top-level `migrateAfterReconcile` call
 * (which handles `PostTypeConfig.migrations`). This walker handles
 * `SectionConfig.migrations` on every section instance, at any nesting depth.
 *
 * Design choice (Option B — sibling walker):
 * Keeps the "reconcile-then-migrate as external wrapper" separation that Phase 3
 * established. The walker is independently unit-testable and does not couple the
 * reconciler to migration concerns.
 *
 * sectionPath shape: [sectionHandle, sectionId]
 * Chosen over a full config-path shape because it uniquely identifies the
 * section instance for operator diagnostics (handle for human readability,
 * id for uniqueness when multiple instances of the same section type exist
 * on a page). A full config path would require threading the path through
 * every recursive call and is harder to read in a toast.
 */

import type { Field, Section, SectionConfig, SectionConfigField, SectionFailurePath } from '@/types/index'
import { resolveSections, type SectionLists } from '@/lib/sectionLists'
import { migrateAfterReconcile } from '@/lib/migrations/runner'

/**
 * Walk the top-level values/lostValues against the field config tree and invoke
 * `migrateAfterReconcile` at each section-instance boundary where the section
 * config has a non-empty `migrations` array. Mutates nothing — returns a new
 * values/lostValues pair with all section-level migrations applied.
 *
 * The descent mirrors `reconcileFields` exactly:
 *   - `field.type === 'sections'` → resolve section configs, iterate the
 *     stored Section[] array, process each via `migrateSectionInstance`.
 *   - `field.type === 'children'` → same as sections.
 *   - `field.type === 'tabs'` → iterate tab configs, recurse into each tab's
 *     fields via `migrateFieldsLevel`.
 *   - all other types → leaf, no recursion.
 *
 * **Depth-guard discipline (ifm-7.5-review M1).** This walker does NOT enforce
 * an explicit max-depth guard. The descent depth is bounded by the
 * human-authored page-type config tree depth — in practice four levels (tabs
 * → tab → sections → instance) for every real page type in the project. The
 * absence of a constant cap is intentional and symmetric with reconcileFields,
 * which also does not enforce a max-depth guard. Two structural properties
 * make an infinite loop impossible here:
 *   1. The descent driver is the static configFields array, not the post's
 *      stored data — the recursion terminates when the config tree's leaves
 *      are reached, independent of how deeply the stored data nests.
 *   2. There are no shared references in the config tree (each section config
 *      is a distinct object); section configs cannot transitively reference
 *      themselves. A misconfigured config can only nest finitely deep before
 *      a human author hits a write limit in YAML.
 * If reconcileFields ever adopts a max-depth guard, mirror it here.
 */
export function migrateFieldsLevel(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  configFields: SectionConfigField[],
  sectionLists: SectionLists = {},
): { values: Record<string, Field>; lostValues: Record<string, Field> } {
  let currentValues = values
  let currentLostValues = lostValues

  for (const field of configFields) {
    if (field.type === 'sections' || field.type === 'children') {
      const resolvedSections = resolveSections(field.sections, sectionLists)
      if (resolvedSections.length === 0) continue

      const storedValue = currentValues[field.handle]
      if (!Array.isArray(storedValue)) continue

      const sections = storedValue as Section[]
      let anyChanged = false
      const migratedSections = sections.map((sectionInstance) => {
        const matchingConfig = resolvedSections.find(
          (c) => c.handle === sectionInstance.handle,
        )
        // ifm-7.5-review M5: intentional — orphaned section instances (handle not
        // present in resolved config) are left untouched on the migration walk.
        // The reconciliation path (`reconcileFields` / `reconcileSections` in
        // `sectionsDataLayer.ts`) handles their reconciliation separately (the
        // reconciler is responsible for shape repair; this walker is responsible
        // only for applying section-level migrations on configured instances).
        // The two responsibilities are split rather than merged so the migration
        // walker stays a pure transform over recognised instances.
        if (!matchingConfig) return sectionInstance
        const migrated = migrateSectionInstance(sectionInstance, matchingConfig, sectionLists)
        if (migrated !== sectionInstance) anyChanged = true
        return migrated
      })

      if (anyChanged) {
        currentValues = { ...currentValues, [field.handle]: migratedSections }
      }
    } else if (field.type === 'tabs' && field.fields && field.fields.length > 0) {
      const currentTabsValue = currentValues[field.handle]
      if (
        !currentTabsValue ||
        typeof currentTabsValue !== 'object' ||
        Array.isArray(currentTabsValue)
      ) {
        continue
      }

      const storedTabs = currentTabsValue as Record<string, Record<string, Field>>
      let tabsChanged = false
      const updatedTabs = { ...storedTabs }

      for (const tabConfig of field.fields) {
        const storedTabFields = storedTabs[tabConfig.handle]
        if (!storedTabFields || typeof storedTabFields !== 'object') continue

        // Extract dotted-prefix lost values for this tab (mirrors reconcileFields' tabs branch)
        const prefix = `${field.handle}.${tabConfig.handle}.`
        const tabLostValues: Record<string, Field> = {}
        for (const [key, val] of Object.entries(currentLostValues)) {
          if (key.startsWith(prefix)) {
            tabLostValues[key.slice(prefix.length)] = val
          }
        }

        const { values: newTabValues, lostValues: newTabLostValues } = migrateFieldsLevel(
          storedTabFields as Record<string, Field>,
          tabLostValues,
          tabConfig.fields,
          sectionLists,
        )

        // Propagate updated tab lost values back to the top-level lostValues
        // with the same prefix scheme reconcileFields uses.
        // First, remove all existing keys for this tab prefix.
        const updatedLostValues = { ...currentLostValues }
        for (const key of Object.keys(updatedLostValues)) {
          if (key.startsWith(prefix)) {
            delete updatedLostValues[key]
          }
        }
        // Then re-add any remaining lost values from the recursive call.
        for (const [lostKey, lostVal] of Object.entries(newTabLostValues)) {
          updatedLostValues[`${field.handle}.${tabConfig.handle}.${lostKey}`] = lostVal
        }
        currentLostValues = updatedLostValues

        if (newTabValues !== storedTabFields) {
          updatedTabs[tabConfig.handle] = newTabValues
          tabsChanged = true
        }
      }

      if (tabsChanged) {
        currentValues = { ...currentValues, [field.handle]: updatedTabs }
      }
    }
    // All other field types are leaf-level: no section instances inside them.
  }

  return { values: currentValues, lostValues: currentLostValues }
}

/**
 * Apply a single section instance's own migrations, then recurse into its
 * fields for nested section instances (e.g., children fields inside a section).
 *
 * Returns a new Section object if any changes were made; returns the original
 * reference if the section was not modified (allows the caller to skip a
 * spread-copy for unchanged instances).
 */
function migrateSectionInstance(
  sectionInstance: Section,
  sectionConfig: SectionConfig,
  sectionLists: SectionLists,
): Section {
  const sectionMigrations = sectionConfig.migrations ?? []
  const instanceValues = sectionInstance.values ?? {}
  const instanceLostValues = sectionInstance.lostValues ?? {}

  // Build the sectionPath for the failures buffer: [handle, id].
  // This lets operators distinguish between two instances of the same section type.
  const sectionPath: SectionFailurePath = [sectionInstance.handle, sectionInstance.id]

  // Apply this section's own migrations (with the instance-level sectionPath).
  const { values: migratedValues, lostValues: migratedLostValues } =
    sectionMigrations.length > 0
      ? migrateAfterReconcile(
          instanceValues,
          instanceLostValues,
          sectionConfig.fields,
          sectionMigrations,
          sectionPath,
        )
      : { values: instanceValues, lostValues: instanceLostValues }

  // Recurse into this section's own fields for any nested section instances
  // (e.g. a section that contains a 'children' or nested 'sections' field).
  const { values: recursedValues, lostValues: recursedLostValues } = migrateFieldsLevel(
    migratedValues,
    migratedLostValues,
    sectionConfig.fields,
    sectionLists,
  )

  // Check if anything actually changed to avoid unnecessary object allocation.
  const valuesChanged = recursedValues !== instanceValues
  const lostValuesChanged = recursedLostValues !== instanceLostValues

  if (!valuesChanged && !lostValuesChanged) {
    return sectionInstance
  }

  const result: Section = {
    ...sectionInstance,
    values: recursedValues,
  }

  if (Object.keys(recursedLostValues).length > 0) {
    result.lostValues = recursedLostValues
  } else {
    delete result.lostValues
  }

  return result
}
