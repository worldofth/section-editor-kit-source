import type { SectionConfig, PostTypeConfig, PageTypeConfig, Path } from '@/types'
import { pathToDotted } from '@/lib/migrations/path'

export type PathOption = {
  /** The dotted-string form, e.g. `tabs.seo.meta_title` — used as the option value. */
  value: string
  /** The same dotted string, used as the option label. */
  label: string
}

// Array-typed field types that are skipped entirely (never emitted as leaves or
// recursed into — their descendants must not appear as migration destinations).
const ARRAY_TYPES = new Set(['repeater', 'sections', 'children'])

// The only field type that triggers recursion (into its tab children).
const TABS_TYPE = 'tabs'

// `tab` entries appear inside a `tabs` field's `fields` array; they are the
// recursion vehicles, not leaves in their own right.
const TAB_TYPE = 'tab'

function walkFields(
  fields: { handle: string; type: string; fields?: unknown[] }[],
  currentPath: Path,
  result: PathOption[],
): void {
  for (const field of fields) {
    if (ARRAY_TYPES.has(field.type)) {
      // Skip entirely — array-typed fields are forbidden migration destinations.
      continue
    }

    if (field.type === TABS_TYPE) {
      // Recurse into each tab. The tabs field itself is not a leaf.
      const tabs = field.fields ?? []
      for (const tab of tabs) {
        const tabConfig = tab as { handle: string; type: string; fields?: unknown[] }
        if (tabConfig.type !== TAB_TYPE) continue
        const tabPath: Path = [...currentPath, field.handle, tabConfig.handle]
        walkFields(
          (tabConfig.fields ?? []) as { handle: string; type: string; fields?: unknown[] }[],
          tabPath,
          result,
        )
      }
      continue
    }

    // All other types are treated as leaf primitives.
    const leafPath: Path = [...currentPath, field.handle]
    const dotted = pathToDotted(leafPath)
    result.push({ value: dotted, label: dotted })
  }
}

export function getPathOptions(
  config: SectionConfig | PostTypeConfig | PageTypeConfig,
): PathOption[] {
  const fields = config.fields
  if (!fields || fields.length === 0) {
    return []
  }

  const result: PathOption[] = []
  walkFields(
    fields as { handle: string; type: string; fields?: unknown[] }[],
    [],
    result,
  )
  return result
}
