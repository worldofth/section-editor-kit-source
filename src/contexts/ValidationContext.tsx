/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import type { ValidationError, ValidationRule, Path, Section, SectionConfig, SectionConfigField, TaggedTabsValue } from '@/types/index'
import { isSectionArray } from '@/lib/valuesRecord'
import { validationStrings } from '@/strings/validation'
import { useConfig } from './ConfigContext'
import { useEditorState } from './EditorStateContext'
import { resolveSections, useSectionLists, type SectionLists } from './FieldTypesContext'

interface ValidationContextValue {
  errors: ValidationError[]
  errorCount: number
  getErrorsForPath: (path: Path) => ValidationError[]
  validateSingleField: (path: Path, value: unknown) => void
  validateAll: () => void
  clearErrors: () => void
}

const ValidationContext = createContext<ValidationContextValue | null>(null)

interface ValidationProviderProps {
  debounceMs?: number
  children: ReactNode
}

/** Serialize a path for use as a Map key. */
function pathKey(path: Path): string {
  return path.join('.')
}

/** Build a Map from serialized path -> errors for O(1) lookup. */
function buildErrorMap(errors: ValidationError[]): Map<string, ValidationError[]> {
  const map = new Map<string, ValidationError[]>()
  for (const error of errors) {
    const key = pathKey(error.fieldPath)
    const existing = map.get(key)
    if (existing) {
      existing.push(error)
    } else {
      map.set(key, [error])
    }
  }
  return map
}

const EMPTY_ERRORS: ValidationError[] = []

export function ValidationProvider({ debounceMs = 100, children }: ValidationProviderProps) {
  const { config, getFieldConfig } = useConfig()
  const { values } = useEditorState()
  const sectionLists = useSectionLists()
  const [errors, setErrors] = useState<ValidationError[]>([])
  const errorMap = useMemo(() => buildErrorMap(errors), [errors])

  const validateAll = useCallback(() => {
    const allErrors = validateTopLevelFields(config.fields, values, sectionLists)
    setErrors(allErrors)
  }, [config.fields, values, sectionLists])

  // Debounced validation on values change
  useEffect(() => {
    const timer = setTimeout(() => {
      validateAll()
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [values, debounceMs, validateAll])

  const validateSingleField = useCallback(
    (path: Path, value: unknown) => {
      // Find the field config to get validation rules
      const fieldConfig = getFieldConfig(path)
      if (!fieldConfig?.validation || fieldConfig.validation.length === 0) {
        // No validation rules, remove any existing errors for this path
        setErrors((current) =>
          current.filter((e) => !pathsEqual(e.fieldPath, path))
        )
        return
      }

      const fieldErrors = validateValue(value, fieldConfig.validation, path)

      setErrors((current) => {
        // Remove existing errors for this path
        const filtered = current.filter((e) => !pathsEqual(e.fieldPath, path))
        // Add new errors
        return [...filtered, ...fieldErrors]
      })
    },
    [getFieldConfig]
  )

  const getErrorsForPath = useCallback(
    (path: Path): ValidationError[] => {
      return errorMap.get(pathKey(path)) ?? EMPTY_ERRORS
    },
    [errorMap]
  )

  const clearErrors = useCallback(() => {
    setErrors([])
  }, [])

  const errorCount = errors.length

  const value = useMemo(
    () => ({
      errors,
      errorCount,
      getErrorsForPath,
      validateSingleField,
      validateAll,
      clearErrors,
    }),
    [errors, errorCount, getErrorsForPath, validateSingleField, validateAll, clearErrors]
  )

  return <ValidationContext.Provider value={value}>{children}</ValidationContext.Provider>
}

/** Returns validation state and operations. Must be called within a ValidationProvider. */
export function useValidation() {
  const context = useContext(ValidationContext)
  if (!context) {
    throw new Error('useValidation must be used within a ValidationProvider')
  }
  return context
}

/**
 * Validates a value against multiple rules
 */
function validateValue(value: unknown, rules: ValidationRule[], path: Path): ValidationError[] {
  const fieldErrors: ValidationError[] = []
  for (const rule of rules) {
    const error = validateRule(value, rule, path)
    if (error) {
      fieldErrors.push(error)
    }
  }
  return fieldErrors
}

/**
 * Recursively validates all sections and their nested children
 */
function validateSectionsRecursive(
  sections: Section[],
  availableSections: SectionConfig[],
  basePath: Path,
  sectionLists: SectionLists = {}
): ValidationError[] {
  const allErrors: ValidationError[] = []

  sections.forEach((section, index) => {
    const sectionConfig = availableSections.find((c) => c.handle === section.handle)
    if (!sectionConfig) return

    const sectionPath = [...basePath, index]

    for (const fieldConfig of sectionConfig.fields) {
      // showWhen: skip validation when the sibling condition is not met
      if (fieldConfig.showWhen) {
        const siblingValue = section.values?.[fieldConfig.showWhen.field]
        if (siblingValue !== fieldConfig.showWhen.value) continue
      }

      const fieldPath = [...sectionPath, fieldConfig.handle]
      const value = section.values?.[fieldConfig.handle]

      if (fieldConfig.validation && fieldConfig.validation.length > 0) {
        const fieldErrors = validateValue(value, fieldConfig.validation, fieldPath)
        allErrors.push(...fieldErrors)
      }

      // Recurse into children fields (always Section[] for both multiple: true and false)
      if (fieldConfig.type === 'children' && fieldConfig.sections && Array.isArray(value)) {
        const resolvedSections = resolveSections(fieldConfig.sections, sectionLists)
        const childErrors = validateSectionsRecursive(
          value as Section[],
          resolvedSections,
          fieldPath,
          sectionLists
        )
        allErrors.push(...childErrors)
      }

      // Recurse into tabs fields
      if (fieldConfig.type === 'tabs') {
        allErrors.push(...validateTabsField(fieldConfig, value, fieldPath, sectionLists))
      }
    }
  })

  return allErrors
}

/**
 * Validates all fields within a tabs-type field.
 */
function validateTabsField(
  fieldConfig: SectionConfigField,
  value: unknown,
  fieldPath: Path,
  sectionLists: SectionLists = {}
): ValidationError[] {
  const errors: ValidationError[] = []
  if (fieldConfig.type !== 'tabs' || !fieldConfig.fields) return errors

  const tabsValue = value as TaggedTabsValue | undefined
  for (const tabConfig of fieldConfig.fields) {
    if (tabConfig.type !== 'tab') continue
    const tabValues = tabsValue?.[tabConfig.handle] as Record<string, unknown> | undefined
    const tabPath = [...fieldPath, tabConfig.handle]

    for (const tabFieldConfig of tabConfig.fields) {
      if (tabFieldConfig.showWhen) {
        const siblingValue = tabValues?.[tabFieldConfig.showWhen.field]
        if (siblingValue !== tabFieldConfig.showWhen.value) continue
      }

      const tabFieldPath = [...tabPath, tabFieldConfig.handle]
      const tabFieldValue = tabValues?.[tabFieldConfig.handle]

      if (tabFieldConfig.validation && tabFieldConfig.validation.length > 0) {
        const fieldErrors = validateValue(tabFieldValue, tabFieldConfig.validation, tabFieldPath)
        errors.push(...fieldErrors)
      }

      // Recurse into children fields inside tabs
      if (tabFieldConfig.type === 'children' && tabFieldConfig.sections && Array.isArray(tabFieldValue)) {
        const resolvedSections = resolveSections(tabFieldConfig.sections, sectionLists)
        const childErrors = validateSectionsRecursive(
          tabFieldValue as Section[],
          resolvedSections,
          tabFieldPath,
          sectionLists
        )
        errors.push(...childErrors)
      }
    }
  }
  return errors
}

/**
 * Validates a single value against a single rule
 */
function validateRule(value: unknown, rule: ValidationRule, path: Path): ValidationError | null {
  switch (rule.type) {
    case 'required':
      if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
        return {
          fieldPath: path,
          message: rule.message ?? validationStrings.required,
          rule: 'required',
        }
      }
      break

    case 'email':
      if (value !== undefined && value !== null && value !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (typeof value !== 'string' || !emailRegex.test(value)) {
          return {
            fieldPath: path,
            message: rule.message ?? validationStrings.email,
            rule: 'email',
          }
        }
      }
      break

    case 'minLength':
      if (value !== undefined && value !== null && value !== '') {
        if (typeof value === 'string' && rule.value !== undefined && value.length < rule.value) {
          return {
            fieldPath: path,
            message: rule.message ?? validationStrings.minLength(rule.value),
            rule: 'minLength',
          }
        }
      }
      break

    case 'maxLength':
      if (value !== undefined && value !== null && value !== '') {
        if (typeof value === 'string' && rule.value !== undefined && value.length > rule.value) {
          return {
            fieldPath: path,
            message: rule.message ?? validationStrings.maxLength(rule.value),
            rule: 'maxLength',
          }
        }
      }
      break
  }

  return null
}

/**
 * Compares two paths for equality
 */
function pathsEqual(a: Path, b: Path): boolean {
  if (a.length !== b.length) return false
  return a.every((val, idx) => val === b[idx])
}

/**
 * Validates all top-level fields from config.fields against the root values record.
 * For sections-type fields, delegates to validateSectionsRecursive.
 * For tabs-type fields, recurses into tab fields.
 * For primitive fields, validates directly.
 */
function validateTopLevelFields(
  fields: SectionConfigField[],
  values: Record<string, unknown>,
  sectionLists: SectionLists = {}
): ValidationError[] {
  const allErrors: ValidationError[] = []

  for (const fieldConfig of fields) {
    // showWhen at top level: check sibling values in the root values record
    if (fieldConfig.showWhen) {
      const siblingValue = values[fieldConfig.showWhen.field]
      if (siblingValue !== fieldConfig.showWhen.value) continue
    }

    const fieldPath: Path = [fieldConfig.handle]
    const value = values[fieldConfig.handle]

    // Sections field: delegate to validateSectionsRecursive with field-specific sections
    if (fieldConfig.type === 'sections' && fieldConfig.sections) {
      const resolvedSections = resolveSections(fieldConfig.sections, sectionLists)
      if (Array.isArray(value) && isSectionArray(value)) {
        const errors = validateSectionsRecursive(value, resolvedSections, fieldPath, sectionLists)
        allErrors.push(...errors)
      }
      continue
    }

    // Tabs field: recurse into tab fields
    if (fieldConfig.type === 'tabs') {
      allErrors.push(...validateTabsField(fieldConfig, value, fieldPath, sectionLists))
      continue
    }

    // Children field at top level
    if (fieldConfig.type === 'children' && fieldConfig.sections && Array.isArray(value)) {
      const resolvedSections = resolveSections(fieldConfig.sections, sectionLists)
      const childErrors = validateSectionsRecursive(
        value as Section[],
        resolvedSections,
        fieldPath,
        sectionLists
      )
      allErrors.push(...childErrors)
      continue
    }

    // Primitive field: validate directly
    if (fieldConfig.validation && fieldConfig.validation.length > 0) {
      const fieldErrors = validateValue(value, fieldConfig.validation, fieldPath)
      allErrors.push(...fieldErrors)
    }
  }

  return allErrors
}
