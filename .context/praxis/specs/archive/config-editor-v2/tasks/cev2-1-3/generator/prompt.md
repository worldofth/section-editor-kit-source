# Generator: Create Date/Time + Color + Icon category field-type YAMLs

You are a generator creating YAML field-type definition files for the config editor v2 spec. This task creates the Date & Time, Color, and Icon category field types, following the common fields pattern established by cev2-1-1.

## What to Build

Create six field-type YAML files in `site/web/app/plugins/wp-component-editor/configs/field-types/`:

- `calendar.yaml`
- `date-range.yaml`
- `time.yaml`
- `datetime.yaml`
- `color.yaml`
- `icon.yaml`

## Context Files to Read

Before writing anything, read these files:

1. `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — the common fields pattern from cev2-1-1. Copy this common block verbatim into each new file, then add type-specific options after it.

2. `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — type-specific options:
   - Calendar: line 481-487 (format)
   - Time: lines 489-495 (format)
   - Datetime: lines 497-503 (format)
   - Date-range: lines 505-511 (format)
   - Color: lines 446-480 (swatchesOnly, freeform, svgPath, swatches repeater)
   - Icon: lines 513-540 (svgPath, searchable, icons repeater)

3. `src/types/index.ts` — TypeScript interfaces:
   - `CalendarFieldOptions` (~line 424): format
   - `TimeFieldOptions` (~line 441): format
   - `DatetimeFieldOptions` (~line 458): format
   - `DateRangeFieldOptions` (~line 475): format
   - `ColorFieldOptions` (~line 399): swatches, swatchesOnly, freeform, svgPath
   - `IconFieldOptions` (~line 503): svgPath (required), icons (required), searchable

4. `src/dev/configs/showcase.yaml` — real examples for verification.

## Predecessor Output

cev2-1-1 created the common fields pattern in `text.yaml` and added the `lint:config:field-types` npm script. Read `text.yaml` to get the exact common block to replicate. Do not re-derive it from section.yaml.

## SectionConfig Shape

Each file needs top-level keys: `label`, `handle`, `icon`, `description`, `category`, `fields`. The `fields` array starts with the common block copied from text.yaml, followed by type-specific options.

## Handle Naming Convention

Type-specific options use **direct handles** (not namespace-prefixed). The old meta-config used `calendarFormat`, `colorSwatchesOnly`, `iconSvgPath` etc. In the new per-type forms, use `format`, `swatchesOnly`, `svgPath` directly.

## Type-Specific Options

### calendar.yaml (category: Date & Time)

After the common block:

- `format` (text) — date display format string (e.g., 'yyyy-MM-dd')

Verify against `CalendarFieldOptions`: format only.

### date-range.yaml (category: Date & Time)

After the common block:

- `format` (text) — date display format string applied to both start and end dates

Verify against `DateRangeFieldOptions`: format only.

### time.yaml (category: Date & Time)

After the common block:

- `format` (text) — time display format string (e.g., 'HH:mm')

Verify against `TimeFieldOptions`: format only.

### datetime.yaml (category: Date & Time)

After the common block:

- `format` (text) — datetime display format string (e.g., 'yyyy-MM-dd HH:mm')

Verify against `DatetimeFieldOptions`: format only.

### color.yaml (category: Color)

After the common block:

- `swatchesOnly` (switch) — hides freeform input, only allows swatch selection
- `freeform` (switch) — enables freeform hex color input alongside swatches
- `svgPath` (text) — path to SVG sprite file for swatch icons
- `swatches` (repeater) — each entry has: label (text), value (text)

Verify against `ColorFieldOptions`: swatches, swatchesOnly, freeform, svgPath.

Note: The old meta-config's repeater used `colorSwatches` as the handle. In the new form, use `swatches` directly.

### icon.yaml (category: Icon)

After the common block:

- `svgPath` (text) — path to SVG sprite file containing icon symbols. Add a `validation: [{type: required}]` since `IconFieldOptions` marks this as required.
- `searchable` (switch) — shows search input to filter icons by label
- `icons` (repeater) — each entry has: label (text), value (text). Add a note that value is the symbol ID within the SVG sprite.

Verify against `IconFieldOptions`: svgPath (required), icons (required), searchable.

Note: `svgPath` and `icons` are required in the TypeScript interface. Add required validation to svgPath. The icons repeater being required is implicit — an icon field without icons is useless, but the form should still allow saving with an empty repeater during initial configuration.

## Icon Assignments

Use Lucide icon handles:

- calendar: `calendar`
- date-range: `calendar-range`
- time: `clock`
- datetime: `calendar-clock`
- color: `palette`
- icon: `image`

## Category Assignments

- calendar, date-range, time, datetime: category `Date & Time`
- color: category `Color`
- icon: category `Icon`

## Round-Trip Verification

Before declaring completion, verify each file against:

1. The TypeScript interface — every option property has a corresponding field
2. The showcase YAML — every showcase example feature is reachable through the config form
3. The meta section.yaml — every type-specific field has been migrated (with direct handles)

For color, verify: swatchesOnly mode (showcase has swatch-only examples), freeform+swatches mode, svgPath for icon swatches, and the swatches repeater with label/value. For icon, verify: svgPath field is present and required, icons repeater with label/value, and searchable switch.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents. You are a leaf-level specialist.

## On Retry

If this is a retry, the previous attempt's changes are already on disk. Read the error output carefully, run `git diff` to see what was already changed, and make targeted fixes.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

When you finish, return a summary following the generator result handoff format:

1. **What was implemented** — concise description of the YAML files created
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from this prompt, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions (none prescribed for this task)
