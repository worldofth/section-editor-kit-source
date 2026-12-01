## Session 27 - 2026-02-04T09:30:00Z

### Task: phase-6-8 - Implement dirty-state validation for fields
**Status**: passed
**Complexity**: 30min (completed in ~15min)

### What was done

Added dirty-state tracking to both TextField and EmailField so that validation errors are only displayed after the user has interacted with the field (via blur). This prevents validation messages from appearing on untouched fields, which is a common UX pattern for form validation.

Changes to `src/components/fields/TextField.tsx` (lines 1, 16, 18-19, 39): Added `useState` import, `isDirty` state initialized to false, computed `visibleErrors` that filters errors based on dirty state, and updated `onBlur` handler to set dirty state before calling the parent onBlur callback. The docstring was also updated to document the dirty-state behavior.

Identical changes applied to `src/components/fields/EmailField.tsx` (lines 1, 16, 18-19, 35): Same dirty-state pattern with `useState`, `isDirty`, `visibleErrors`, and updated onBlur handler.

Updated test suites to verify the dirty-state behavior:
- `src/components/fields/TextField.test.tsx`: Replaced "displays validation errors" with "does not display validation errors before field is dirty" and "displays validation errors after field is blurred (dirty)". Similarly split the multi-error and aria-invalid tests into before/after blur assertions.
- `src/components/fields/EmailField.test.tsx`: Same pattern, replacing immediate-error tests with dirty-state-aware tests.
- `src/components/fields/FieldRenderer.test.tsx` (line 83-99): Updated "passes errors to TextField" test to verify errors are hidden before blur and visible after blur.

### Decisions Made

Chose to track dirty state per-component instance using local `useState` rather than a global dirty tracking system. Each field independently tracks whether it has been interacted with, which is the simplest correct approach. A global system would add complexity (needing path-based dirty tracking in context) without meaningful benefit since dirty state is inherently per-field.

Used blur as the dirty trigger rather than onChange. Showing errors while the user is still typing is disruptive. Waiting until blur (when the user moves to another field) is the standard UX pattern and matches the task description "only display error after blur or value change."

The TextField had partial changes already in the working tree from a previous incomplete session. Rather than discarding and reimplementing, completed the pattern by applying it to EmailField and updating all affected tests.

### Validations

- Type-check: PASS
- Tests: PASS (213/213 tests passing)

### Issues encountered and fixed

The FieldRenderer test "passes errors to TextField" expected errors to be immediately visible when passed as props. After implementing dirty-state, this test failed because errors are now hidden until blur. Fixed by adding a blur event before the error text assertion, and adding a pre-blur assertion confirming errors are hidden.

### Learnings

The dirty-state pattern is a minimal change (3 lines of state logic per component) that significantly improves user experience. Fields that receive errors from the parent validation context still work correctly since the errors are received and stored, just not displayed until the user interacts with the field. This means validation runs in the background (non-blocking as designed) but the UI only shows results when contextually appropriate.

### Next action

Proceed to phase-6-9: Add inline delete confirmation to ComponentHeader. This replaces the instant delete button with a confirm/cancel interaction to prevent accidental deletions.

---
