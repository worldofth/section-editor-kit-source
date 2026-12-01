// The handle-pattern constraint (^[a-zA-Z_][a-zA-Z0-9_-]*$) reserves '.' from
// handle names, so a segment never contains a literal dot and no escaping is needed.

import type { Path } from '../../types'

/**
 * Converts a Path array to a dotted string.
 * An empty path returns an empty string.
 * Numbers are serialised as their string form (e.g. 2 → "2").
 *
 * @throws {Error} if the path is null or undefined (caller error)
 */
export function pathToDotted(path: Path): string {
  return path.map(String).join('.')
}

/**
 * Parses a dotted string back to a Path array.
 * An empty string returns an empty path.
 * Segments matching /^(0|[1-9]\d*)$/ are coerced to numbers; all others remain strings.
 *
 * @throws {Error} if the string has a leading or trailing dot
 */
export function dottedToPath(s: string): Path {
  if (s.startsWith('.') || s.endsWith('.')) {
    throw new Error(`invalid dotted path: ${s}`)
  }

  if (s === '') {
    return []
  }

  const integerPattern = /^(0|[1-9]\d*)$/

  return s.split('.').map((segment) => {
    if (integerPattern.test(segment)) {
      return Number(segment)
    }
    return segment
  })
}
