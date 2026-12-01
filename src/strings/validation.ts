/**
 * Validation-layer strings.
 *
 * The four `validateRule()` default messages (overridable per-rule via
 * `rule.message ?? validationStrings.<x>`) plus the SaveValidator save-time
 * aggregate strings. See src/contexts/ValidationContext.tsx and
 * src/components/SaveValidator.tsx for the consumers.
 */
export const validationStrings = {
  // validateRule() defaults — FieldErrors.tsx renders these via ValidationError.message
  required: 'This field is required',
  email: 'Please enter a valid email address',
  minLength: (n: number) => `Minimum length is ${n} characters`,
  maxLength: (n: number) => `Maximum length is ${n} characters`,

  // SaveValidator save-time aggregate strings
  fieldMissingRequired: (fieldNum: number, what: string) => `Field #${fieldNum}: ${what} is required`,
  labelAndHandle: 'Label and Handle',
  label: 'Label',
  handle: 'Handle',
  // sba-7-2 TRUTHFULNESS PIN: this alert genuinely blocks the form submit
  // (see SaveValidator.tsx's event.preventDefault()) — do not write a
  // "safe to save half-finished" claim here (that is ddp-10's UI-field
  // register, which does not apply to this blocking surface). Register
  // applied honestly: claim first (what's missing), name why (a config
  // needs a label and a handle to work as one), equip (which fields, then
  // what to do).
  cannotSaveAlert: (details: string) =>
    'Cannot save: every section needs a label and a handle to work as a config.\n\n' +
    details +
    '\n\nAdd the missing values, then save again.',
} as const
