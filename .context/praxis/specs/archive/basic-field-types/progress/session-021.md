---
task_id: bft-5-3
task_title: "Refactor FieldRenderer from switch/case to component registry map"
status: passed
type: deviation
---

### What was done
Refactored FieldRenderer.tsx from a verbose switch/case dispatcher (8 identical cases + 1 special case) to a `FIELD_COMPONENTS` registry map pattern.

**Before**: Each field type had ~15 lines of identical JSX in a switch case, all passing the same props with the same `(value as string) ?? ''` cast.

**After**: A `Record<string, ComponentType<TextFieldProps>>` map holds all standard field components. FieldRenderer does a single lookup + render. ChildrenField remains a special case (different prop interface) handled before the map lookup.

To add a new field type, future tasks now just need:
1. Import the component
2. Add one line to FIELD_COMPONENTS

### Deviation reason
8 switch cases were identical boilerplate. The pattern would grow to 18+ cases. A registry map eliminates the repetition while keeping the same runtime behavior.

### Impact on future tasks
Updated notes on 11 future FieldRenderer wiring tasks (bft-6-3, bft-7-3, bft-8-3, bft-9-4, bft-10-3, bft-11-3, bft-12-3, bft-13-2, bft-14-2, bft-15-3, bft-17-4) to reference the FIELD_COMPONENTS registry pattern instead of switch/case.

### Validations
- Type-check: passed (0 errors)
- Tests: 142/142 passed (10 test files, 0 regressions)

### Files modified
- src/components/fields/FieldRenderer.tsx: Replaced switch/case with FIELD_COMPONENTS registry map
