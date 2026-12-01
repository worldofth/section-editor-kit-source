## Session 19

### Task: bft-5-2 - Create SelectField component
**Status**: passed
**Complexity**: 45min (actual: 5min)

### What was done
Created `src/components/fields/SelectField.tsx` with two operating modes. Single mode uses the Radix Select component from `src/components/ui/select.tsx` (installed in bft-5-1), rendering a standard dropdown with SelectTrigger, SelectContent, and SelectItem for each option from `config.options.options`. Multiple mode renders a custom dropdown with native checkbox inputs since Radix Select does not natively support multi-select. The multiple mode uses a button trigger that toggles a positioned dropdown div with `role="listbox"` and `aria-multiselectable="true"`, where each option is a label wrapping a checkbox input.

The component follows the established field pattern from TextField: dirty-state error visibility, Label with required indicator, optional description, FieldErrors display, and uses TextFieldProps. Options are read from `config.options.options` (FieldOption[]) after narrowing via `config.type === 'select'`. Empty value is `""`. Multiple mode parses and serializes comma-separated strings, with the display showing resolved option labels joined by commas. The multi-select dropdown closes on outside click via a mousedown event listener managed in a useEffect, which also triggers the dirty state and onBlur callback.

### Validations
Type-check: passed (0 errors).

### Next action
Proceed to bft-5-3 to add the select case to FieldRenderer and write SelectField tests.
