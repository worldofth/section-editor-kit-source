import { useState, useEffect, useMemo, useRef } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import type { Path } from '@/types/index'

/**
 * Returns whether a field should be visible based on its showWhen condition.
 *
 * When showWhen is undefined the field is always visible. When defined, the
 * hook subscribes to the sibling field identified by showWhen.field and
 * compares its value to showWhen.value.
 */
export function useFieldVisibility(
  showWhen: { field: string; value: string | boolean } | undefined,
  sectionPath: Path,
): boolean {
  const { subscribe, getFieldValue } = useEditorState()

  const watchField = showWhen?.field
  const watchValue = showWhen?.value
  const sectionKey = sectionPath.join('.')
  const watchValueRef = useRef(watchValue)
  watchValueRef.current = watchValue

  const watchPath = useMemo<Path>(
    () => (watchField ? [...sectionPath, watchField] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sectionKey, watchField],
  )

  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (!watchField || watchValue === undefined) return true
    return matchesCondition(getFieldValue(watchPath), watchValue)
  })

  useEffect(() => {
    if (!watchField || watchValue === undefined) {
      setIsVisible(true)
      return
    }

    setIsVisible(matchesCondition(getFieldValue(watchPath), watchValue))

    const unsubscribe = subscribe(watchPath, (newValue) => {
      const expected = watchValueRef.current
      if (expected !== undefined) {
        setIsVisible(matchesCondition(newValue, expected))
      }
    })
    return unsubscribe
  }, [watchPath, watchField, watchValue, subscribe, getFieldValue])

  return isVisible
}

/**
 * Compares a live field value against a showWhen expected value.
 *
 * - String expected values: strict equality.
 * - Boolean `true`: the field value must be strictly `true`.
 * - Boolean `false`: the field value must be either `false` or an uninitialised
 *   placeholder. Uninitialised here means `''` (the default RepeaterField.addEntry
 *   assigns to switch sub-fields), `undefined`, or `null`. Other falsy values
 *   such as `0` (a valid stored value for `range` or `number`-typed fields) do
 *   NOT match — the previous broad falsy match silently treated them as "off",
 *   which surprises non-switch sibling fields.
 *
 * Reference: ifm-4-review M1 finding.
 */
function matchesCondition(fieldValue: unknown, expectedValue: string | boolean): boolean {
  if (typeof expectedValue === 'boolean') {
    if (expectedValue === true) {
      return fieldValue === true
    }
    // expectedValue === false
    return (
      fieldValue === false ||
      fieldValue === '' ||
      fieldValue === undefined ||
      fieldValue === null
    )
  }
  return fieldValue === expectedValue
}
