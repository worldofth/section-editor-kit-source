# Generator Result — cef-6-1: Define COMMON_OPTION_HANDLES constant in FieldRenderer

## What was implemented

A single exported constant `COMMON_OPTION_HANDLES` was added to `src/components/fields/FieldRenderer.tsx`. The constant is a `as const` tuple of five string literals representing the field handles that appear in every standard field-type YAML and will serve as the Options tab partition list for cef-6-2.

The constant was placed after the `ALL_KNOWN_FIELD_TYPES` set and before the `export interface FieldRendererProps` declaration — consistent with the file's pattern of grouping field-layer configuration constants near the top before component-level interfaces.

Formatting matches the surrounding code: 2-space indent, single-quote strings, no trailing comma on the last array item (matching the style of `ALL_KNOWN_FIELD_TYPES`), and `as const` for literal-type inference.

## Files changed

- `/data/projects/wp-component-editor/src/components/fields/FieldRenderer.tsx` — Added the `export const COMMON_OPTION_HANDLES` constant with 5 handles verified against both reference YAML files

## Deviations

**Plan/YAML discrepancy resolved in favour of YAML**: The plan text informally describes "4 common options" conceptually. However, the YAML files (text.yaml and post-object.yaml) split `showWhen` into two separate handles — `showWhenField` and `showWhenValue` — making the actual count 5. Per the task's stated rule ("the YAML files use the EXACT handles, not the conceptual names"), the 5-handle list is correct. This is not a deviation from the task; it is the known plan/reality discrepancy that the task explicitly asked to acknowledge and resolve using YAML truth. Both reference YAMLs were read and confirmed identical handle spellings before writing any code.

## Lessons applied

No lessons were prescribed for this task. The `premature-abstraction` principle from the lessons index was relevant by negative application — the task explicitly instructed not to create a helper wrapper like `isCommonOption()`, which would violate that principle. The constant was kept as a plain array with no wrapping function.
