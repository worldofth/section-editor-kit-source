import type { Field, MigrationRule, SectionConfigField } from '@/types'
import type { Path, SectionFailurePath } from '@/types'
import { dottedToPath } from '@/lib/migrations/path'
import {
  appendFailure,
  REASON_TARGET_MISSING,
  REASON_TARGET_IS_ARRAY,
} from '@/lib/migrations/failures'

// Field types whose stored value is or contains an array at runtime.
// Migrations may not target these as a destination.
const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])

function resolveFieldConfig(
  path: Path,
  fieldConfigs: SectionConfigField[],
): SectionConfigField | null {
  if (path.length === 0) return null

  const [head, ...tail] = path

  if (typeof head !== 'string') return null

  const match = fieldConfigs.find((f) => f.handle === head)
  if (!match) return null

  if (tail.length === 0) return match

  // Only tabs and tab are traversable. For all other types (including
  // repeater/sections/children), stop here and return the match so the caller
  // can apply ARRAY_FIELD_TYPES checks correctly for paths like 'items.title'.
  if ((match.type === 'tabs' || match.type === 'tab') && 'fields' in match) {
    return resolveFieldConfig(tail, match.fields as SectionConfigField[])
  }

  return match
}

/** Returns true if a value is a plain object (not null, array, or primitive). */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Gets the value at a Path from a Record<string, Field>, supporting multi-segment
 * traversal into nested objects.
 * Returns { found: false } if any segment cannot be resolved.
 */
function getAtPath(
  record: Record<string, Field>,
  path: Path,
): { found: false } | { found: true; value: Field } {
  if (path.length === 0) return { found: false }

  const [head, ...tail] = path
  if (typeof head !== 'string') return { found: false }
  if (!(head in record)) return { found: false }

  const topValue = record[head]
  if (tail.length === 0) return { found: true, value: topValue }

  // Traverse nested object for multi-segment paths
  if (!isPlainObject(topValue)) return { found: false }
  return getNestedAtPath(topValue, tail)
}

/**
 * Source lookup for lostValues: tries the flat dotted-string key first (which is
 * what reconcileFields produces for orphaned tabs-nested fields, e.g. the key
 * "tabs.seo.meta_desc" stored verbatim in lostValues), then falls back to nested
 * object traversal (for legacy or explicitly-nested lostValues structures).
 *
 * This dual-strategy lookup is required because lostValues is flat by design
 * (dotted keys to preserve path location) while values is always a nested object.
 * The FR-5 path-traversal contract requires that `from` paths work against both.
 * Single-segment paths go through the regular getAtPath (flat key == nested key).
 */
function getAtPathFromLostValues(
  lostValues: Record<string, Field>,
  fromDotted: string,
  fromPath: Path,
): { found: false } | { found: true; value: Field } {
  // For multi-segment paths, try the flat dotted-string key first (the reconciler format).
  if (fromPath.length > 1 && fromDotted in lostValues) {
    return { found: true, value: lostValues[fromDotted] }
  }
  // Fall back to nested traversal (handles legacy nested lostValues structures
  // and single-segment paths).
  return getAtPath(lostValues, fromPath)
}

function getNestedAtPath(
  obj: Record<string, unknown>,
  path: Path,
): { found: false } | { found: true; value: Field } {
  if (path.length === 0) return { found: false }
  const [head, ...tail] = path
  if (typeof head !== 'string') return { found: false }
  if (!(head in obj)) return { found: false }

  const val = obj[head]
  if (tail.length === 0) return { found: true, value: val as Field }
  if (!isPlainObject(val)) return { found: false }
  return getNestedAtPath(val, tail)
}

/**
 * Deletes the source key from lostValues, mirroring the dual-strategy used in
 * getAtPathFromLostValues: if the multi-segment path's flat dotted key exists as
 * a verbatim key in lostValues (reconciler format), remove it by that key.
 * Otherwise fall back to nested-path deletion.
 */
function deleteAtPathFromLostValues(
  lostValues: Record<string, Field>,
  fromDotted: string,
  fromPath: Path,
): Record<string, Field> {
  if (fromPath.length > 1 && fromDotted in lostValues) {
    const copy = { ...lostValues }
    delete copy[fromDotted]
    return copy
  }
  return deleteAtPath(lostValues, fromPath)
}

/**
 * Returns a new record with the key at the given Path removed.
 * Supports multi-segment paths by copying nested objects immutably.
 */
function deleteAtPath(
  record: Record<string, Field>,
  path: Path,
): Record<string, Field> {
  if (path.length === 0) return record
  const [head, ...tail] = path
  if (typeof head !== 'string') return record

  if (!(head in record)) return record

  if (tail.length === 0) {
    const copy = { ...record }
    delete copy[head]
    return copy
  }

  // Multi-segment: copy the nested object
  const topValue = record[head]
  if (!isPlainObject(topValue)) return record
  const updatedNested = deleteNestedAtPath(topValue, tail)
  return { ...record, [head]: updatedNested as Field }
}

function deleteNestedAtPath(
  obj: Record<string, unknown>,
  path: Path,
): Record<string, unknown> {
  if (path.length === 0) return obj
  const [head, ...tail] = path
  if (typeof head !== 'string') return obj
  if (!(head in obj)) return obj

  if (tail.length === 0) {
    const copy = { ...obj }
    delete copy[head]
    return copy
  }

  const child = obj[head]
  if (!isPlainObject(child)) return obj
  const updatedChild = deleteNestedAtPath(child, tail)
  return { ...obj, [head]: updatedChild }
}

/**
 * Returns a new record with the given value set at the Path.
 * Supports multi-segment paths by copying nested objects immutably.
 */
function setAtPath(
  record: Record<string, Field>,
  path: Path,
  value: Field,
): Record<string, Field> {
  if (path.length === 0) return record
  const [head, ...tail] = path
  if (typeof head !== 'string') return record

  if (tail.length === 0) {
    return { ...record, [head]: value }
  }

  // Multi-segment: merge into nested object
  const topValue = record[head]
  const nested: Record<string, unknown> = isPlainObject(topValue) ? { ...topValue } : {}
  const updatedNested = setNestedAtPath(nested, tail, value)
  return { ...record, [head]: updatedNested as Field }
}

function setNestedAtPath(
  obj: Record<string, unknown>,
  path: Path,
  value: Field,
): Record<string, unknown> {
  if (path.length === 0) return obj
  const [head, ...tail] = path
  if (typeof head !== 'string') return obj

  if (tail.length === 0) {
    return { ...obj, [head]: value }
  }

  const child = obj[head]
  const nested: Record<string, unknown> = isPlainObject(child) ? { ...child } : {}
  const updatedChild = setNestedAtPath(nested, tail, value)
  return { ...obj, [head]: updatedChild }
}

export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
  /** Optional context path identifying the section instance whose migrations
   *  are being applied. Threaded into `appendFailure` so operators can tell
   *  which section produced a failure. Shape: [sectionHandle, sectionId].
   *  Defaults to [] for the top-level (PostTypeConfig) call where no section
   *  context exists. Typed as `SectionFailurePath` (operator-readable
   *  identification), NOT the field-address `Path` used by this file's
   *  path-traversal helpers. */
  sectionPath: SectionFailurePath = [],
): { values: Record<string, Field>; lostValues: Record<string, Field> } {
  let currentValues = { ...values }
  let currentLostValues = { ...lostValues }

  for (const rule of migrations) {
    const fromPath = dottedToPath(rule.from)

    // Source lookup: lostValues first (using dual-strategy: flat dotted key OR nested
    // traversal), then values (always nested). See getAtPathFromLostValues for the
    // flat-key rationale — reconcileFields orphans tabs-nested fields as dotted-string
    // keys ("tabs.seo.meta_desc") rather than nested objects.
    const lostResult = getAtPathFromLostValues(currentLostValues, rule.from, fromPath)
    const valResult = lostResult.found ? { found: false as const } : getAtPath(currentValues, fromPath)

    if (!lostResult.found && !valResult.found) {
      // Source missing — common case after a successful migration; not a failure.
      continue
    }

    const sourceValue = lostResult.found ? lostResult.value : (valResult as { found: true; value: Field }).value
    const inLost = lostResult.found

    if ('to' in rule) {
      // Move rule — validate destination.
      const toPath = dottedToPath(rule.to)
      const destConfig = resolveFieldConfig(toPath, fieldConfigs)

      if (!destConfig) {
        appendFailure({ sectionPath, rule, reason: REASON_TARGET_MISSING })
        continue
      }

      if (ARRAY_FIELD_TYPES.has(destConfig.type)) {
        appendFailure({ sectionPath, rule, reason: REASON_TARGET_IS_ARRAY })
        continue
      }

      // Apply: write to destination, remove from source.
      currentValues = setAtPath(currentValues, toPath, sourceValue)
      if (inLost) {
        currentLostValues = deleteAtPathFromLostValues(currentLostValues, rule.from, fromPath)
      } else {
        currentValues = deleteAtPath(currentValues, fromPath)
      }
    } else {
      // Delete rule — remove source, no destination validation needed.
      if (inLost) {
        currentLostValues = deleteAtPathFromLostValues(currentLostValues, rule.from, fromPath)
      } else {
        currentValues = deleteAtPath(currentValues, fromPath)
      }
    }
  }

  return { values: currentValues, lostValues: currentLostValues }
}
