import { useEffect, useRef } from 'react'
import type { TextFieldProps } from './types'

/**
 * AutoUuidField generates a UUID on first mount when its value is empty,
 * calls onChange exactly once with the generated value, and is then immutable.
 *
 * This field renders nothing visible — it is a hidden ID-generation mechanism
 * for global sections (and any other field type that needs a client-side UUID).
 *
 * The generatedRef guard (useRef(false), flipped to true on first pass) survives
 * React StrictMode's mount-cleanup-remount cycle: the ref persists across the
 * remount, so the second mount finds current === true and short-circuits.
 * See lesson: strict-mode-mounted-ref.
 */
export function AutoUuidField({ value, onChange }: TextFieldProps) {
  const generatedRef = useRef(false)

  useEffect(() => {
    if (generatedRef.current) return
    if (value !== '') {
      // Value already exists (rehydration of a saved section) — pin the guard
      // so a future remount does not regenerate.
      generatedRef.current = true
      return
    }

    generatedRef.current = true
    onChange(crypto.randomUUID())
  }, [value, onChange])

  // Renders nothing — auto-uuid is a hidden field by convention.
  return null
}
