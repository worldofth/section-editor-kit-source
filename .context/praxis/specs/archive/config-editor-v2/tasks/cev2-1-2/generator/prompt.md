# Generator: Create Selection + Input category field-type YAMLs

You are a generator creating YAML field-type definition files for the config editor v2 spec. This task creates the Selection and Input category field types, following the common fields pattern established by cev2-1-1.

## What to Build

Create six field-type YAML files in `site/web/app/plugins/wp-component-editor/configs/field-types/`:

- `select.yaml`
- `radio.yaml`
- `checkbox.yaml`
- `switch.yaml`
- `button-group.yaml`
- `range.yaml`

## Context Files to Read

Before writing anything, read these files:

1. `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — the common fields pattern established by cev2-1-1. Copy this common block verbatim into each new file, then add type-specific options after it.

2. `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the current meta-config showing type-specific options:
   - Select: lines 318-366 (multiple, display, searchable, options repeater)
   - Radio: lines 367-381 (options repeater)
   - Checkbox: lines 382-396 (options repeater)
   - Button-group: lines 397-444 (display, multiple, svgPath, options repeater)
   - Range: lines 268-316 (min, max, step, dual, defaultValue, defaultMin, defaultMax)

3. `src/types/index.ts` — TypeScript interfaces defining per-type option shapes:
   - `RangeFieldOptions` (~line 201): min, max, step, dual, defaultValue, defaultMin, defaultMax
   - `SelectFieldOptions` (~line 250): options, multiple, display, searchable
   - `RadioFieldOptions` (~line 281): options
   - `CheckboxFieldOptions` (~line 307): options
   - `ButtonGroupFieldOptions` (~line 353): options, multiple, display, svgPath

4. `src/dev/configs/showcase.yaml` — real examples for verification. Check range examples (~line 178), button-group examples (~line 201), select examples (~line 67), radio (~line 147), checkbox (~line 161), switch (~line 139).

## Predecessor Output

cev2-1-1 created the common fields pattern in `text.yaml`. That file contains the full common block: label (text, required), handle (text, required), description (textarea), showWhenField/showWhenValue (two text fields), validation (repeater with type select, message, conditional minLengthValue/maxLengthValue), adornment (tabs with pre/post icon/text), and triggersPreviewRefresh (switch).

Read `text.yaml` to get the exact common block to replicate. Do not re-derive it from section.yaml — use text.yaml as the canonical source.

cev2-1-1 also added the `lint:config:field-types` npm script and `lint-config-field-types` entry in `commands.json`. These are already in place.

## SectionConfig Shape

Each file needs top-level keys: `label`, `handle`, `icon`, `description`, `category`, `fields`. The `fields` array starts with the common block copied from text.yaml, followed by type-specific options.

## Handle Naming Convention

Type-specific options use **direct handles** (not namespace-prefixed). The old meta-config used `selectMultiple`, `rangeMin`, `buttonGroupDisplay` etc. because all types shared one form. In the new per-type forms, use `multiple`, `min`, `display` directly since the type is implicit.

The common fields block retains its handles as-is from text.yaml (including `adornmentPreIcon`, `minLengthValue` etc.).

## Type-Specific Options

### select.yaml (category: Selection)

The most complex field type. After the common block, add:

- `multiple` (switch) — allows selecting more than one option
- `display` (select, dropdown display) — options: Dropdown/dropdown, Transfer/transfer, Combobox/combobox
- `searchable` (switch) — enables search/filter input. Add description: "Only meaningful for display=transfer or combobox."
- `options` (repeater) — each entry has: label (text), value (text), icon (text)

Verify against `SelectFieldOptions` interface: options, multiple, display, searchable.

### radio.yaml (category: Selection)

After the common block:

- `options` (repeater) — each entry has: label (text), value (text)

Verify against `RadioFieldOptions`: options only.

### checkbox.yaml (category: Selection)

After the common block:

- `options` (repeater) — each entry has: label (text), value (text)

Verify against `CheckboxFieldOptions`: options only.

### switch.yaml (category: Selection)

No type-specific options. Common block only.

Switch has no TypeScript options interface — it's a simple boolean toggle with no configurable options.

### button-group.yaml (category: Selection)

After the common block:

- `display` (select, dropdown display) — options: Text/text, Icon/icon, Icon and Text/icon-text
- `multiple` (switch) — allows selecting more than one button
- `svgPath` (text) — path to SVG sprite file
- `options` (repeater) — each entry has: label (text), value (text), icon (text)

Verify against `ButtonGroupFieldOptions`: options, multiple, display, svgPath.

### range.yaml (category: Range)

After the common block:

- `min` (number) — lower bound of slider
- `max` (number) — upper bound of slider
- `step` (number) — snap increment
- `dual` (switch) — enables dual-handle mode
- `defaultValue` (number) — default for single mode
- `defaultMin` (number) — default lower bound for dual mode
- `defaultMax` (number) — default upper bound for dual mode

Verify against `RangeFieldOptions`: min, max, step, dual, defaultValue, defaultMin, defaultMax.

## Icon Assignments

Use Lucide icon handles:

- select: `chevron-down`
- radio: `circle-dot`
- checkbox: `check-square`
- switch: `toggle-left`
- button-group: `panel-top`
- range: `sliders-horizontal`

## Category Assignments

- select, radio, checkbox, switch, button-group: category `Selection`
- range: category `Range`

## Round-Trip Verification

Before declaring completion, verify each file against:

1. The TypeScript interface — every option property has a corresponding field
2. The showcase YAML — every showcase example feature is reachable through the config form
3. The meta section.yaml — every type-specific field has been migrated (with direct handles)

Walk the showcase examples for each type top-to-bottom. For select, verify all three display variants (dropdown, transfer, combobox) are selectable, that `multiple` and `searchable` switches exist, and that the options repeater has label/value/icon. For button-group, verify all three display modes, multiple toggle, svgPath text field, and options with icon. For range, verify dual mode and all seven option fields.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents. You are a leaf-level specialist.

## On Retry

If this is a retry, the previous attempt's changes are already on disk. Read the error output carefully, run `git diff` to see what was already changed, and make targeted fixes. Fix all validation errors, even pre-existing ones.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

When you finish, return a summary following the generator result handoff format:

1. **What was implemented** — concise description of the YAML files created
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from this prompt, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions (none prescribed for this task)
