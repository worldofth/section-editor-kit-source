## Session 19 - 2026-04-17T17:15:00Z

### Task: cef-6-1 - Define COMMON_OPTION_HANDLES constant in FieldRenderer
**Status**: passed
**Complexity**: 15min

### What was done

A single exported constant `COMMON_OPTION_HANDLES` was added to `src/components/fields/FieldRenderer.tsx` at line 135, immediately after the `ALL_KNOWN_FIELD_TYPES` set and before the `FieldRendererProps` interface declaration. The constant is a `as const` tuple of five string handles that appear in every standard field-type YAML: `showWhenField`, `showWhenValue`, `validation`, `adornment`, and `triggersPreviewRefresh`. This serves as the single source of truth for the field-partition rules that cef-6-2 will use to split the field editor into Content and Options tabs.

### Decisions Made

- Placed the constant co-located with other field-layer configuration constants (`ALL_KNOWN_FIELD_TYPES`) to signal that it is a field-registry configuration, not component-level logic.
- Used `as const` to ensure the tuple type is narrowed to literal strings rather than a union of `string`, which matters for downstream type safety in cef-6-2 when checking field names.
- Verified the five handles directly against both `text.yaml` and `post-object.yaml` reference files before writing code, resolving the plan/YAML discrepancy (plan text said "4 common options" conceptually, but YAML splits `showWhen` into `showWhenField` and `showWhenValue`, yielding 5 actual handles). The task's instruction was to trust YAML as truth, so 5 is correct.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: not-applicable
- Build: not-applicable

### Issues encountered and fixed

None. The constant was added correctly on the first attempt. The evaluator confirmed handle accuracy by grep-searching the reference YAML, placement against surrounding code style, export shape, scope containment, and import conventions.

### Learnings

- The distinction between conceptual grouping ("options") and actual YAML handle naming is important: a field has both showWhenField and showWhenValue, but the UI conceptually refers to these as a single "showWhen" option pair. The code must respect the YAML granularity, not collapse them back to the conceptual form.
- Placing a constant that is conceptually part of field-layer configuration alongside the registries makes it discoverable and signals its role. This is preferable to hiding it in a helper or a separate module.

### Next action

- cef-6-2 will consume this constant to partition field-editor tabs.

---
