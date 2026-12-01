import { useMemo } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import type { Section, Path, Field } from '@/types/index'

/**
 * Navigates the sections state using a path and returns the value at that location.
 *
 * The path follows the same convention as updateField and other sectionsDataLayer
 * functions: numbers index into arrays, strings access field handles within a
 * section's values object.
 *
 * Returns undefined if the path cannot be resolved (missing section, missing
 * values, or missing field at any level).
 */
function resolvePathValue(sections: Section[], path: Path): Field | undefined {
  if (path.length === 0) return undefined

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = sections

  for (const key of path) {
    if (current == null) return undefined

    if (typeof key === 'number') {
      if (!Array.isArray(current) || key < 0 || key >= current.length) {
        return undefined
      }
      current = current[key]
    } else {
      // String key: navigate through values property if present
      if (current.values !== undefined) {
        current = current.values[key]
      } else if (typeof current === 'object' && key in current) {
        current = current[key]
      } else {
        return undefined
      }
    }
  }

  return current as Field | undefined
}

/**
 * Hook that resolves a children field's value from the editor state.
 *
 * Given a path to a children field (e.g., ['content', 0, 'tabs']), navigates
 * the values record and returns the value at that location. The first path
 * segment is the field handle key (e.g. 'content') that accesses the Section[]
 * array from the values record; subsequent segments navigate within that array.
 *
 * This hook is used by ChildrenField to read its current value from state
 * without relying on the value prop passed through the component tree. It
 * provides a direct connection to the editor state for recursive rendering.
 */
export function useChildrenFieldValue(path: Path): {
  value: Field | undefined
  childSections: Section[]
} {
  const { values } = useEditorState()

  return useMemo(() => {
    if (path.length === 0) return { value: undefined, childSections: [] }
    const fieldHandle = path[0] as string
    const sections = values[fieldHandle] as Section[] | undefined
    if (!sections) return { value: undefined, childSections: [] }
    const innerPath = path.slice(1)
    if (innerPath.length === 0) {
      return { value: sections as Field, childSections: sections }
    }
    const value = resolvePathValue(sections, innerPath)
    const childSections: Section[] = Array.isArray(value) ? value as Section[] : []
    return { value, childSections }
  }, [values, path])
}

export { resolvePathValue }
