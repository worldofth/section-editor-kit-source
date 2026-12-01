## Session 39 - 2026-02-10

### Task: bft-11-2 - Create CalendarField component
**Status**: passed
**Complexity**: 30min

### What was done
Created the `CalendarField` component at `src/components/fields/CalendarField.tsx`, implementing a date picker that renders inside a Radix Popover. The component follows the same structural pattern established by `ColorField`: a trigger button opens a popover containing the interactive picker, with dirty-state error gating, required indicators, description text, and full ARIA accessibility attributes.

The trigger button displays a `CalendarIcon` from lucide-react alongside either the formatted date or a "Pick a date" placeholder. Date formatting uses date-fns `format()` with a configurable format string that defaults to `'PPP'` (locale-aware long date). The format is read from `config.options.format` when the field type is `calendar`. The Calendar component from bft-11-1 operates in `mode="single"`, receiving the current value parsed as a `Date` object and serializing selections back to ISO date format (`YYYY-MM-DD`) via `date.toISOString().split('T')[0]`.

The popover's `onOpenChange` handler marks the field dirty and calls `onBlur` when the popover closes, ensuring validation fires after interaction. The `handleSelect` function also marks dirty immediately upon date selection and closes the popover. Error display uses the standard `FieldErrors` component with `aria-invalid` and `aria-describedby` wired to the trigger button, and the border switches to `border-destructive` when errors are visible.

The component was registered in the `FIELD_COMPONENTS` map in `src/components/fields/FieldRenderer.tsx` with one import and one map entry for the `calendar` key, continuing the established registry pattern.

### Decisions Made
The component uses `TextFieldProps` as its prop interface, consistent with all other standard field types in the registry. The date serialization format (`YYYY-MM-DD`) is hardcoded as the storage format while the display format is configurable, cleanly separating presentation from data persistence. The popover closes automatically after selection, matching the ColorField's swatch-click behavior and providing a natural interaction flow.

### Validations
Type-check passed with 0 errors. No test suite was required for this task; tests will be covered in a subsequent task.

### Issues encountered and fixed
None. The task completed cleanly on the first attempt.

### Learnings
The CalendarField follows the same Popover-based pattern as ColorField, confirming that this pattern generalizes well for fields that need a picker overlay. The FIELD_COMPONENTS registry continues to require exactly two lines per new field type in FieldRenderer.tsx. The separation of storage format (ISO date string) from display format (configurable via date-fns format tokens) is a clean pattern that could be documented as a convention for future date-related fields.

### Next action
Proceed to bft-11-3 to add the calendar case to FieldRenderer and write tests for CalendarField.
