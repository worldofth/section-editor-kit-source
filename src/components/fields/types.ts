import type { Path, SectionConfigField, ValidationError } from '@/types/index'

/**
 * Base props shared by all field components.
 *
 * Field components receive their configuration from the parent ComponentCard,
 * the current field path for state updates, and validation errors for display.
 */
export interface BaseFieldProps {
  /** Field configuration from section config */
  config: SectionConfigField

  /** Path to this field in the sections data structure */
  path: Path

  /** Current field value */
  value: unknown

  /** Validation errors for this field */
  errors: ValidationError[]

  /** Called when field value changes */
  onChange: (value: unknown) => void

  /** Called when field loses focus (triggers validation) */
  onBlur: () => void
}

/**
 * Props for text-based field components (TextField, EmailField)
 * Uses Omit to override the generic value and onChange types with string-specific versions.
 */
export interface TextFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange'> {
  value: string
  onChange: (value: string) => void
}

/**
 * Props for compound field components that store object/array values.
 * Unlike TextFieldProps which narrows to string, compound fields use the
 * base unknown types since their values are objects or arrays.
 */
export type CompoundFieldProps = BaseFieldProps

/**
 * Props for multi-value field components (checkbox, select multi, button-group multi).
 *
 * These fields store their value as a string[] rather than a plain string, so
 * that downstream consumers (Blade templates, PHP) receive a proper JSON array.
 */
export interface MultiValueFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange'> {
  value: string[]
  onChange: (value: string[]) => void
}

/**
 * Props for children field component
 */
export interface ChildrenFieldProps extends BaseFieldProps {
  /** Whether this children field allows multiple sections (array) or single section */
  multiple: boolean
}
