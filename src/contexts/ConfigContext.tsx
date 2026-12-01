/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { PageTypeConfig, SectionConfig, SectionConfigField, Path } from '@/types/index'
import { validateFieldConfig } from '@/lib/validateConfig'
import { resolveSections, type SectionLists } from '@/lib/sectionLists'

interface ConfigContextValue {
  /** The full page type configuration (read-only after mount). */
  config: PageTypeConfig
  /** Named section lists used to resolve string references in field.sections.
   *  Includes the lists extensions register (getSectionLists, src/editor/registries.ts). */
  sectionLists: SectionLists
  /** Finds a SectionConfig anywhere in the config tree by handle.
   *  Searches recursively through children fields' nested sections. */
  getSectionConfig: (handle: string) => SectionConfig | undefined
  /** Resolves a field's config metadata given its runtime path.
   *  Used by components to look up labels, validation rules, etc. */
  getFieldConfig: (path: Path) => SectionConfigField | undefined
}

const ConfigContext = createContext<ConfigContextValue | null>(null)

interface ConfigProviderProps {
  config: PageTypeConfig
  children: ReactNode
  sectionLists?: SectionLists
}

/**
 * Provides read-only access to the page type configuration.
 *
 * Sits at the top of the provider hierarchy. The config value is memoized
 * so that downstream consumers only re-render if the config object identity
 * changes (which should only happen on full reinitialization).
 */
export function ConfigProvider({ config, children, sectionLists = {} }: ConfigProviderProps) {
  const value = useMemo(() => {
    validateFieldConfig(config.fields)

    const getSectionConfig = (handle: string): SectionConfig | undefined => {
      const fromConfig = findSectionConfigByHandleFromFields(config.fields, handle, sectionLists, new Set())
      if (fromConfig) return fromConfig
      // Flat fallback: search all named lists
      for (const list of Object.values(sectionLists)) {
        const found = list.find(ft => ft.handle === handle)
        if (found) return found
      }
      return undefined
    }

    const getFieldConfig = (path: Path): SectionConfigField | undefined => {
      return findFieldConfigByPathFromFields(config.fields, path, sectionLists)
    }

    return {
      config,
      sectionLists,
      getSectionConfig,
      getFieldConfig,
    }
  }, [config, sectionLists])

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}

/** Returns the config context. Must be called within a ConfigProvider. */
export function useConfig() {
  const context = useContext(ConfigContext)
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider')
  }
  return context
}

/** Extracts all SectionConfig[] from fields, recursing into tabs and nested sections. */
export function extractSectionConfigs(fields: SectionConfigField[], sectionLists: SectionLists = {}): SectionConfig[] {
  const result: SectionConfig[] = []
  for (const field of fields) {
    if ((field.type === 'sections' || field.type === 'children') && field.sections) {
      const resolved = resolveSections(field.sections, sectionLists)
      result.push(...resolved)
      for (const section of resolved) {
        result.push(...extractSectionConfigs(section.fields, sectionLists))
      }
    } else if (field.type === 'tabs' && field.fields) {
      // Only recurse into tab-typed children; non-tab children are skipped
      // since the config schema only allows tab fields inside a tabs container.
      for (const tab of field.fields) {
        if (tab.type === 'tab' && tab.fields) {
          result.push(...extractSectionConfigs(tab.fields, sectionLists))
        }
      }
    }
  }
  return result
}

/**
 * Recursively searches for a SectionConfig by handle in the config tree.
 * Searches both top-level sections and nested sections within children fields.
 *
 * Breadth-first at each level: all sections in the current array are checked
 * for a direct handle match before recursing into any of their nested fields.
 * This ensures the canonical depth-1 definition is found before any injected
 * copies that exist at deeper levels (e.g. the full field-type catalog injected
 * into tabs.fields.sections and repeater.fields.sections share the same handles).
 *
 * `visited` tracks SectionConfig references whose subtrees have already been
 * descended. Named lists like `"fieldTypes"` can cycle — e.g. repeater's inner
 * `Fields` resolves to the same 37-section catalog that contains repeater itself.
 * The guard lets us skip the second descent while still iterating to unvisited
 * sibling sections (e.g. `tabs`) whose inline `fields.sections` holds the target.
 */
function findSectionConfigByHandle(
  sections: SectionConfig[],
  handle: string,
  sectionLists: SectionLists,
  visited: Set<SectionConfig>
): SectionConfig | undefined {
  // Pass 1: direct handle match at this level (no recursion yet)
  for (const section of sections) {
    if (section.handle === handle) {
      return section
    }
  }

  // Pass 2: recurse into each section's nested fields
  for (const section of sections) {
    if (visited.has(section)) continue
    visited.add(section)
    for (const field of section.fields) {
      const found = findSectionConfigByHandleInField(field, handle, sectionLists, visited)
      if (found) {
        return found
      }
    }
  }

  return undefined
}

/**
 * Searches for a SectionConfig by handle starting from top-level fields.
 * Used when config.fields is present (fields-based root).
 */
function findSectionConfigByHandleFromFields(
  fields: SectionConfigField[],
  handle: string,
  sectionLists: SectionLists,
  visited: Set<SectionConfig>
): SectionConfig | undefined {
  for (const field of fields) {
    const found = findSectionConfigByHandleInField(field, handle, sectionLists, visited)
    if (found) {
      return found
    }
  }
  return undefined
}

/**
 * Searches for a SectionConfig by handle within a single field config.
 * Handles children, sections, and tabs field types.
 */
function findSectionConfigByHandleInField(
  field: SectionConfigField,
  handle: string,
  sectionLists: SectionLists,
  visited: Set<SectionConfig>
): SectionConfig | undefined {
  if (field.type === 'children' && field.sections) {
    const resolved = resolveSections(field.sections, sectionLists)
    return findSectionConfigByHandle(resolved, handle, sectionLists, visited)
  }
  if (field.type === 'sections') {
    const resolved = resolveSections(field.sections, sectionLists)
    return findSectionConfigByHandle(resolved, handle, sectionLists, visited)
  }
  if (field.type === 'tabs' && field.fields) {
    for (const tab of field.fields) {
      for (const tabField of tab.fields) {
        const found = findSectionConfigByHandleInField(tabField, handle, sectionLists, visited)
        if (found) {
          return found
        }
      }
    }
  }
  return undefined
}

/**
 * Given a matched field that contains nested structure (children, sections, or tabs),
 * advances the traversal state to point at those nested sections/fields.
 * Returns undefined if the field type doesn't contain nested structure.
 */
function advanceIntoField(field: SectionConfigField, sectionLists: SectionLists): {
  sections: SectionConfig[]
  fields: SectionConfigField[] | undefined
} | undefined {
  if (field.type === 'children' && field.sections) {
    const resolved = resolveSections(field.sections, sectionLists)
    return { sections: resolved, fields: resolved.flatMap(s => s.fields) }
  }
  if (field.type === 'sections') {
    const resolved = resolveSections(field.sections, sectionLists)
    return { sections: resolved, fields: resolved.flatMap(s => s.fields) }
  }
  if (field.type === 'tabs' && 'fields' in field) {
    const tabFields = field.fields.flatMap((tab: SectionConfigField) =>
      tab.type === 'tab' && 'fields' in tab ? tab.fields : []
    )
    return { sections: [], fields: tabFields }
  }
  return undefined
}

/**
 * Finds a field config by navigating the path starting from top-level fields.
 *
 * The first string segment in the path is a field handle in config.fields.
 * Subsequent segments navigate into nested sections within that field.
 */
function findFieldConfigByPathFromFields(
  fields: SectionConfigField[],
  path: Path,
  sectionLists: SectionLists
): SectionConfigField | undefined {
  if (path.length === 0) {
    return undefined
  }

  // Start by searching in top-level fields
  let currentSections: SectionConfig[] = []
  let currentFields: SectionConfigField[] | undefined = fields

  for (let i = 0; i < path.length; i++) {
    const key = path[i]

    if (typeof key === 'number') {
      continue
    } else {
      if (currentFields) {
        const field = currentFields.find(f => f.handle === key)
        if (field) {
          if (i === path.length - 1) {
            return field
          }
          const next = advanceIntoField(field, sectionLists)
          if (next) {
            currentSections = next.sections
            currentFields = next.fields
          }
        }
      } else if (currentSections.length > 0) {
        for (const section of currentSections) {
          const field = section.fields.find(f => f.handle === key)
          if (field) {
            if (i === path.length - 1) {
              return field
            }
            const next = advanceIntoField(field, sectionLists)
            if (next) {
              currentSections = next.sections
              currentFields = next.fields
            }
            break
          }
        }
      }
    }
  }

  return undefined
}

/**
 * Gets a section config for a specific path, using runtime section data
 * to resolve which section is at each numeric index.
 *
 * This is a more advanced lookup that requires both config and runtime data.
 */
export function getSectionConfigAtPath(
  config: PageTypeConfig,
  path: Path,
  sectionHandle: string,
  sectionLists: SectionLists = {}
): SectionConfig | undefined {
  return getSectionConfigAtPathFromFields(config.fields, path, sectionHandle, sectionLists)
}

/**
 * Gets a section config for a specific path starting from top-level fields.
 * Used when config.fields is present (fields-based root).
 */
function getSectionConfigAtPathFromFields(
  fields: SectionConfigField[],
  path: Path,
  sectionHandle: string,
  sectionLists: SectionLists
): SectionConfig | undefined {
  // Start from top-level fields
  let currentSections: SectionConfig[] = []
  let currentFields: SectionConfigField[] | undefined = fields

  for (let i = 0; i < path.length; i++) {
    const key = path[i]

    if (typeof key === 'number') {
      continue
    } else {
      let foundField: SectionConfigField | undefined

      if (currentFields) {
        foundField = currentFields.find(f => f.handle === key)
      } else {
        for (const section of currentSections) {
          foundField = section.fields.find(f => f.handle === key)
          if (foundField) break
        }
      }

      if (foundField) {
        const next = advanceIntoField(foundField, sectionLists)
        if (next) {
          currentSections = next.sections
          currentFields = next.fields
        }
      }
    }
  }

  return currentSections.find(s => s.handle === sectionHandle)
}

