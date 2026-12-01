import { useEffect, useRef } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useValidation } from '@/contexts/ValidationContext'
import { isSectionArray, countSections, walkSectionArrays } from '@/lib/valuesRecord'
import type { Field, Section } from '@/types/index'

type ValuesRecord = Record<string, Field>

interface HiddenInputProps {
  /**
   * External hidden input element to sync state to.
   * This input is provided by the page HTML, not created by React.
   */
  inputElement: HTMLInputElement
}

/**
 * Computes a human-readable summary of what changed between two values records.
 * Recurses into compound/tabs objects to find nested section arrays.
 * Returns an array of short description strings for console output.
 */
function computeDiff(prev: ValuesRecord, next: ValuesRecord): string[] {
  const changes: string[] = []

  // Top-level key changes
  const allKeys = new Set([...Object.keys(prev), ...Object.keys(next)])
  for (const key of allKeys) {
    if (!(key in prev)) {
      changes.push(`Added field: ${key}`)
    } else if (!(key in next)) {
      changes.push(`Removed field: ${key}`)
    } else {
      const pv = JSON.stringify(prev[key])
      const nv = JSON.stringify(next[key])
      if (pv !== nv) {
        changes.push(`${key} changed`)
      }
    }
  }

  // Structural diff for all section arrays (including nested ones)
  const prevSections = new Map<string, Section[]>()
  const nextSections = new Map<string, Section[]>()
  walkSectionArrays(prev, (handle, sections) => { prevSections.set(handle, sections) })
  walkSectionArrays(next, (handle, sections) => { nextSections.set(handle, sections) })

  const allHandles = new Set([...prevSections.keys(), ...nextSections.keys()])
  for (const handle of allHandles) {
    const p = prevSections.get(handle) ?? []
    const n = nextSections.get(handle) ?? []
    if (p.length > 0 || n.length > 0) {
      changes.push(...computeSectionsDiff(handle, p, n))
    }
  }

  return changes
}

/**
 * Computes structural diff for a sections array within a field.
 */
function computeSectionsDiff(fieldKey: string, prev: Section[], next: Section[]): string[] {
  const changes: string[] = []

  const prevIds = new Set(prev.map((s) => s.id))
  const nextIds = new Set(next.map((s) => s.id))

  const added = next.filter((s) => !prevIds.has(s.id))
  if (added.length > 0) {
    changes.push(`${fieldKey}: added section(s): ${added.map((s) => s.handle).join(', ')}`)
  }

  const removed = prev.filter((s) => !nextIds.has(s.id))
  if (removed.length > 0) {
    changes.push(`${fieldKey}: removed section(s): ${removed.map((s) => s.handle).join(', ')}`)
  }

  const prevOrder = prev.map((s) => s.id).join(',')
  const nextOrder = next.map((s) => s.id).join(',')
  if (added.length === 0 && removed.length === 0 && prevOrder !== nextOrder) {
    changes.push(`${fieldKey}: reordered`)
  }

  // Compare values of sections that exist in both, matched by ID.
  const prevById = new Map(prev.map((s) => [s.id, s]))
  for (let i = 0; i < next.length; i++) {
    const nextSection = next[i]
    const prevSection = prevById.get(nextSection.id)
    if (!prevSection) continue

    const prevValues = prevSection.values ?? {}
    const nextValues = nextSection.values ?? {}
    const allKeys = new Set([...Object.keys(prevValues), ...Object.keys(nextValues)])

    for (const key of allKeys) {
      const pv = JSON.stringify(prevValues[key])
      const nv = JSON.stringify(nextValues[key])
      if (pv !== nv) {
        changes.push(`${fieldKey}[${i}].${nextSection.handle}.${key} changed`)
      }
    }
  }

  return changes
}

/**
 * Counts sections that carry lostValues across all section arrays in a values
 * record, recursing into compound/tabs objects to find nested section arrays.
 */
function countLostValues(values: ValuesRecord): number {
  let count = 0
  walkSectionArrays(values, (_handle, sections) => {
    count += countLostValuesInSections(sections)
  })
  return count
}

function countLostValuesInSections(sections: Section[]): number {
  let count = 0
  for (const section of sections) {
    if (section.lostValues && Object.keys(section.lostValues).length > 0) {
      count++
    }
    if (section.values) {
      for (const value of Object.values(section.values)) {
        if (Array.isArray(value) && isSectionArray(value)) {
          count += countLostValuesInSections(value)
        }
      }
    }
  }
  return count
}

/**
 * HiddenInputSync synchronizes editor values state to an external hidden form field.
 *
 * This component:
 * - Syncs the JSON-serialized values record to the provided input element
 * - Updates the value on every state change
 * - In dev mode, logs changes with diff, validation error count,
 *   and lostValues summary for debugging
 *
 * The hidden input is owned by the page HTML (not React) to ensure WordPress
 * autosave captures it correctly regardless of React's render state.
 */
export function HiddenInput({ inputElement }: HiddenInputProps) {
  const { values, lostValues } = useEditorState()
  const { errorCount } = useValidation()
  const previousJsonRef = useRef<string>('')
  // Store in ref to satisfy linter (it thinks we're modifying a prop)
  const inputRef = useRef(inputElement)

  // Serialise to the wrapper shape { $sekWrapper, values, lostValues } when
  // top-level lostValues are present, or the flat values-only shape for legacy
  // compatibility when no orphans exist. The lostValues key is OMITTED
  // (not serialised as null or {}) when there are no top-level orphans so
  // that existing posts whose payload is still the old flat shape continue
  // to parse cleanly. initSectionEditors() (src/editor/bootstrap.tsx) detects the wrapper shape on load by checking
  // for the `$sekWrapper` sentinel sentinel-key.
  //
  // Sentinel rationale: a user-defined field handle could legally be named
  // `values` or `lostValues` (compound/object types like tabs/repeater/children),
  // which would cause a purely structural wrapper-detection to misclassify the
  // legacy flat payload as the wrapper. The handle-pattern constraint
  // (`^[a-zA-Z_][a-zA-Z0-9_-]*$`) forbids `$` in field handles, so a
  // `$`-prefixed sentinel key (`$sekWrapper: true`) is guaranteed never to
  // collide with a user field handle. The sentinel is positive identification;
  // when absent (e.g., posts saved before the sentinel landed), initSectionEditors() falls
  // back to the legacy structural discriminator for backward compatibility.
  const hasTopLevelLostValues = Object.keys(lostValues).length > 0
  const currentJson = hasTopLevelLostValues
    ? JSON.stringify({ $sekWrapper: true, values, lostValues })
    : JSON.stringify(values)

  // Update the hidden input value when values change
  useEffect(() => {
    inputRef.current.value = currentJson

    // Dev-mode logging with diff, validation, and reconciliation info
    if (import.meta.env.DEV && currentJson !== previousJsonRef.current) {
      const timestamp = new Date().toISOString()

      // Parse prev snapshot, handling both wrapper shape (sentinel-tagged
      // { $sekWrapper, values, lostValues } or legacy structural shape) and
      // legacy flat shape (values record directly). Uses the same discriminator
      // as initSectionEditors(): sentinel-key positive match, with structural fallback for
      // posts saved before the sentinel landed.
      let prevValues: ValuesRecord = {}
      if (previousJsonRef.current) {
        const prevParsed: unknown = JSON.parse(previousJsonRef.current)
        if (
          prevParsed !== null &&
          typeof prevParsed === 'object' &&
          !Array.isArray(prevParsed)
        ) {
          const prevObj = prevParsed as Record<string, unknown>
          const hasSentinel = prevObj.$sekWrapper === true
          // Structural fallback: same shape the wrapper produced before the
          // sentinel landed (legacy two-key { values, lostValues } both objects).
          const topLevelKeys = Object.keys(prevObj)
          const isLegacyWrapperShape =
            !hasSentinel &&
            topLevelKeys.length === 2 &&
            topLevelKeys.includes('values') &&
            topLevelKeys.includes('lostValues') &&
            prevObj.values !== null &&
            typeof prevObj.values === 'object' &&
            !Array.isArray(prevObj.values) &&
            prevObj.lostValues !== null &&
            typeof prevObj.lostValues === 'object' &&
            !Array.isArray(prevObj.lostValues)
          if (hasSentinel || isLegacyWrapperShape) {
            prevValues = prevObj.values as ValuesRecord
          } else {
            prevValues = prevObj as ValuesRecord
          }
        }
      }

      const sectionCount = countSections(values)

      console.group(`[HiddenInput] State updated at ${timestamp}`)
      console.log('Section count:', sectionCount)

      // Structural diff
      const diff = computeDiff(prevValues, values)
      if (diff.length > 0) {
        console.group('Changes')
        for (const line of diff) {
          console.log(line)
        }
        console.groupEnd()
      }

      // Validation errors
      console.log('Validation errors:', errorCount)

      // Lost values (reconciliation artifacts)
      const lostCount = countLostValues(values)
      if (lostCount > 0) {
        console.log('Sections with lostValues:', lostCount)
      }
      if (hasTopLevelLostValues) {
        console.log('Top-level lostValues:', lostValues)
      }

      console.log('Current:', values)
      console.groupEnd()

      previousJsonRef.current = currentJson
    }
  }, [currentJson, values, lostValues, hasTopLevelLostValues, errorCount])

  // This component doesn't render anything - it just syncs to the external input
  return null
}
