# Generator: cef-6-1 — Define COMMON_OPTION_HANDLES constant in FieldRenderer

You are a generator implementing the first task of Phase 6 (Two-tab field editor UX) for the config-editor-fixes spec. Your entire job is to add a single exported constant to `src/components/fields/FieldRenderer.tsx`. No other file should change.

This task's constant is the single source of truth that cef-6-2 will consume to partition a field's editor into Content and Options tabs. Getting the handle names exactly right is the only thing that matters for this task.

## Read These First (Runtime)

Before writing anything, read these files in this order:

1. **`src/components/fields/FieldRenderer.tsx`** — the file you will edit. Locate the registry area near the top of the file (`EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS`, `COMPOUND_FIELD_TYPES`, `ALL_KNOWN_FIELD_TYPES`). The new constant belongs in that neighbourhood.

2. **`site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml`** — the canonical minimal field-type YAML. It declares every common option. Use it to confirm the exact handle names.

3. **`site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml`** (lines ~26–102) — a second reference that declares the same common options. Cross-check handle spelling.

## Current File State

Phase 5 did not modify `FieldRenderer.tsx`. The file's shape (eager registry, lazy feature-flagged registry, compound set, known-types set, dispatch function) is unchanged since the React refactor recorded in session-021. Read the live file and work with what you find — no predecessor handoffs need to be consulted.

## Your Work

Add a single exported constant to `src/components/fields/FieldRenderer.tsx`:

```ts
export const COMMON_OPTION_HANDLES = [
  'showWhenField',
  'showWhenValue',
  'validation',
  'adornment',
  'triggersPreviewRefresh',
] as const
```

**Critical: verify every handle against the YAML files before writing it.** The plan text mentions "4 common options" but the YAMLs split `showWhen` into two handles (`showWhenField`, `showWhenValue`) and spell `adornment` in the singular. Read `text.yaml` and `post-object.yaml` and use the handle strings exactly as they appear there. If you find a discrepancy between the plan text and the YAML, the YAML wins — record that as a note in your handoff, but do not deviate from YAML truth.

### Placement

Put the constant next to the existing registries (after `ALL_KNOWN_FIELD_TYPES`, before the component props interface). It is a field-layer configuration like the sets above it, not an exported component helper. Match the formatting style of the surrounding code:

- 2-space indent
- Single-quote strings
- No trailing commas on the last array item if the surrounding code does not use them (check the existing sets to see the local convention)
- `as const` on the tuple so consumers get literal-type inference

### Import convention

The only thing exported is the constant itself. Do not:

- Create a separate file for it
- Re-export it via a barrel (the project has no barrels except `src/lib/iconRegistry.ts` per CLAUDE.md)
- Wrap it in a function or a `Set`

A consumer using this constant will import it directly as `import { COMMON_OPTION_HANDLES } from '@/components/fields/FieldRenderer'`.

## Boundaries

You do NOT:

- Modify `ComponentBody.tsx`, `TopLevelFields.tsx`, or any other consumer file — that is cef-6-2's work
- Edit any `configs/field-types/*.yaml` file — the common-options list is hardcoded per the spec's "implicit grouping" architecture
- Add tests — there is no branch logic to test; type-checking the `as const` tuple is sufficient
- Add runtime validation that every handle exists in every YAML — the list is the source of truth; field-type YAMLs that do not declare these handles (tab/tabs/sections) naturally fall through to single-view rendering once cef-6-2 lands
- Add a helper like `isCommonOption(handle: string)` — consumers can call `COMMON_OPTION_HANDLES.includes(handle as ...)` directly. Per the `premature-abstraction` principle, a one-liner used in one place does not merit a wrapper

## Validation Expectations

The evaluator will run `npm run type-check` and `npm run lint`. Your change must pass both cleanly. A missing or extra trailing comma, a stray import, or a misnamed handle will fail lint or will fail the qualitative review.

## Output Format

Follow the generator result handoff format (`.claude/templates/handoff/generator-result.md`). In the Deviations section, explicitly confirm whether the 5-handle list matched the plan text's informal "4 handles" wording (it does not — the spec's architecture mentions 4 "options" conceptually but YAML-level handles are 5 because showWhen is split). This is not a deviation from the task — it is resolving a known plan/reality discrepancy using the spec's stated rule ("the YAML files use the EXACT handles, not the conceptual names", per the plan's cef-6-1 gotcha).

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not what you implemented.
