import type { Field, Section } from '@/types/index'

type ValuesRecord = Record<string, Field>

/**
 * Type guard: checks if an array looks like Section[] by duck-typing the first element.
 * Sections always have a `handle` string property; no other array-typed field value does.
 */
export function isSectionArray(arr: unknown[]): arr is Section[] {
  return arr.length > 0 && typeof arr[0] === 'object' && arr[0] !== null && 'handle' in arr[0]
}

/**
 * Checks if a value is a plain object (compound value or tabs value) that
 * should be recursed into when searching for nested section arrays.
 */
function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
}

const MAX_WALK_DEPTH = 10

/**
 * Recursively walks a values record (or nested compound/tabs object) and
 * calls `visitor` for every section array found at any depth.
 *
 * A depth limit guards against unexpected circular or deeply-nested structures.
 */
export function walkSectionArrays(
  obj: Record<string, unknown>,
  visitor: (fieldHandle: string, sections: Section[]) => void,
  depth = 0,
): void {
  if (depth >= MAX_WALK_DEPTH) return
  for (const [key, val] of Object.entries(obj)) {
    if (key === '__kind') continue
    if (Array.isArray(val)) {
      if (isSectionArray(val)) {
        visitor(key, val)
      }
      // Non-section arrays (e.g. block-padding entries) don't contain sections
    } else if (isPlainObject(val)) {
      walkSectionArrays(val, visitor, depth + 1)
    }
  }
}

/**
 * Counts total sections across all section-type fields in a values record,
 * recursing into compound/tabs objects to find nested section arrays.
 */
export function countSections(values: ValuesRecord): number {
  let count = 0
  walkSectionArrays(values, (_handle, sections) => {
    count += sections.length
  })
  return count
}

/**
 * Extracts all sections from a values record into a flat array, recursing
 * into compound/tabs objects to find nested section arrays.
 */
export function extractSections(values: ValuesRecord): Section[] {
  const sections: Section[] = []
  walkSectionArrays(values, (_handle, found) => {
    sections.push(...found)
  })
  return sections
}
