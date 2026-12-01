# Implementation Plan: Basic Field Types

**Spec**: `.claude/specs/basic-field-types/spec.md`
**Created**: 2026-02-07
**Overall Complexity**: 16hr

## Approach

We're extending the existing field type architecture horizontally by adding 16 new field types across three tiers of complexity. The approach follows the proven pattern established by TextField and EmailField: each field type gets its own component file and a case in FieldRenderer's switch. The `createEmptyValues` function already handles all new types via its existing `""` default — no changes needed there.

We're using the discriminated union refactor for SectionConfigField because the current flat interface with optional properties doesn't scale to 19 field types with different option shapes. The refactor extracts a BaseFieldConfig and creates per-type option interfaces, giving TypeScript the ability to narrow options access by field type. This is a one-time structural change in Phase 1 that makes all subsequent phases cleaner.

We're keeping all values as strings because the existing data layer (sectionsDataLayer.ts), state management (EditorStateContext), hidden input serialization, and reconciliation logic all work with the `Field = string | Section[]` union. Changing the union would require touching every layer of the system. Instead, each field component handles parsing/serializing at its own boundary — a number field parses `"42"` to display in the input and serializes back to `"42"` on change. Multi-value fields use comma-separated format parsed to arrays in the component.

### Alternatives Considered

**Expanding the Field union** (e.g., `string | number | boolean | string[] | Section[]`): Rejected because it would require changes to sectionsDataLayer, EditorStateContext, HiddenInput, ValidationContext, and reconciliation. The string-only approach keeps changes contained to new files and targeted modifications to existing ones.

**Single flat SectionConfigField with all options**: Rejected because it doesn't scale — with 19 types, the interface would have dozens of optional properties with no TypeScript enforcement of which belong to which type. The discriminated union approach was explicitly requested and is the right design.

**Adding new shadcn/ui components via the CLI** (`npx shadcn add`): The project uses Radix primitives directly as devDependencies (see package.json). For new UI primitives (Select, RadioGroup, Switch, Checkbox, Popover, Calendar), we'll add the corresponding `@radix-ui/*` packages and create shadcn-style components in `src/components/ui/` following the existing patterns in `accordion.tsx`, `button.tsx`, `dialog.tsx`, `input.tsx`, and `label.tsx`.

## Pre-existing Test Failures

There are 12 pre-existing test failures in `ChildrenField.test.tsx` (6), `RecursiveNesting.integration.test.tsx` (5), and `FieldRenderer.test.tsx` (1), all related to the `multiple: false` children field rendering. These failures exist on the current main branch and are not caused by our changes. The baseline for this work is 297 tests passing, 12 failing.

## Implementation Phases

### Phase 1: Type System Expansion

**Goal**: Refactor `SectionConfigField` from a flat interface to a discriminated union, add all 16 new FieldType variants, add per-type option interfaces, and add new ValidationRuleType entries.

**Complexity**: 2hr

**Dependencies**: None

**Tasks**:

1. **1-1**: Refactor SectionConfigField to discriminated union with BaseFieldConfig
   - File: `src/types/index.ts:44-169`
   - Extract `BaseFieldConfig` from existing `SectionConfigField` (lines 143-169)
   - Add all per-type option interfaces: `NumberFieldOptions`, `TextareaFieldOptions`, `RangeFieldOptions`, `SelectFieldOptions`, `RadioFieldOptions`, `CheckboxFieldOptions`, `ButtonGroupFieldOptions`, `ColorFieldOptions`, `CalendarFieldOptions`, `TimeFieldOptions`, `DatetimeFieldOptions`, `DateRangeFieldOptions`, `IconFieldOptions`
   - Add `FieldOption` interface: `{ label: string; value: string; icon?: string }`
   - Expand `FieldType` union at line 44 to include all 19 types
   - Redefine `SectionConfigField` as discriminated union (see spec Architecture section)
   - Export all new interfaces
   - Validation: `npx vitest run src/lib/sectionsDataLayer.test.ts` and `npm run type-check`

2. **1-2**: Add new ValidationRuleType entries and update ValidationRule
   - File: `src/types/index.ts:56` — expand `ValidationRuleType` to `'required' | 'email' | 'minLength' | 'maxLength'`
   - File: `src/types/index.ts:69-75` — add `value?: number` to `ValidationRule` interface for thresholds
   - Validation: `npm run type-check`

3. **1-3**: Add minLength and maxLength validation logic
   - File: `src/contexts/ValidationContext.tsx:163-190` — add cases to the `validateRule` switch for `'minLength'` and `'maxLength'`
   - `minLength`: check `typeof value === 'string' && value.length < rule.value`, return error with `rule.message ?? 'Minimum length is ${rule.value} characters'`
   - `maxLength`: check `typeof value === 'string' && value.length > rule.value`, return error with `rule.message ?? 'Maximum length is ${rule.value} characters'`
   - Both should only validate when value is non-empty (same pattern as email rule at lines 176-185)
   - Validation: `npx vitest run src/contexts/ValidationContext.test.tsx`

4. ~~**1-4**: Update createEmptyValues for new field types~~ **REMOVED** — `createEmptyValues` already defaults all non-children fields to `""`. No changes needed. Each field component handles interpreting `""` as its own sensible default at render time.

5. **1-5**: Fix TypeScript compilation errors from discriminated union refactor
   - The refactor will break any code that accesses `config.sections` or `config.multiple` without first narrowing `config.type === 'children'`. Search for usages:
   - File: `src/components/fields/FieldRenderer.tsx:78` — already narrows via switch case, should work
   - File: `src/components/ComponentBody.tsx:32` — iterates `config.fields`, no type-specific access, should work
   - File: `src/contexts/ValidationContext.tsx:146` — accesses `fieldConfig.sections` after checking `fieldConfig.type === 'children'`, should work
   - File: `src/lib/sectionsDataLayer.ts:267` — accesses `field.sections` after checking `field.type === 'children'`, should work
   - Run `npm run type-check` and fix any remaining compilation errors
   - Validation: `npm run type-check` passes clean

**Gotchas**:
- The discriminated union changes how TypeScript narrows types. Code that currently accesses `config.multiple` without a type guard will break. Most existing code already does the right thing because the `switch` on `config.type` provides narrowing, but verify all usages.
- The `SectionConfigField` is used in test files for mock configs (`TextField.test.tsx:6`, `FieldRenderer.test.tsx:9`). These may need type annotations updated since the flat interface shape changes to a union member. Existing test configs like `{ handle: 'heading', label: 'Heading', type: 'text' }` should still type-check since `{ type: 'text' }` is a valid union member.

### Phase 2: Number, Password, URL Fields

**Goal**: Create three TextField-like components with different HTML input types.

**Complexity**: 1hr

**Dependencies**: Phase 1

**Tasks**:

1. **2-1**: Create NumberField component
   - Create: `src/components/fields/NumberField.tsx`
   - Follow pattern: `src/components/fields/TextField.tsx:1-49` exactly
   - Differences from TextField: `type="number"` on Input, read `min`/`max`/`step` from `config.options` (narrow type first with `config.type === 'number'` check or accept as prop), apply as HTML attributes on `<Input>`
   - Props: Use `TextFieldProps` from `src/components/fields/types.ts:33-36` (value is string, onChange takes string)
   - The component displays and edits string values — HTML number inputs with string values work natively
   - Validation: `npx vitest run src/components/fields/NumberField.test.tsx`

2. **2-2**: Create PasswordField component
   - Create: `src/components/fields/PasswordField.tsx`
   - Identical to TextField pattern (`src/components/fields/TextField.tsx:1-49`) but with `type="password"` on Input
   - Props: Use `TextFieldProps`
   - Validation: `npx vitest run src/components/fields/PasswordField.test.tsx`

3. **2-3**: Create UrlField component
   - Create: `src/components/fields/UrlField.tsx`
   - Identical to TextField pattern (`src/components/fields/TextField.tsx:1-49`) but with `type="url"` on Input
   - Props: Use `TextFieldProps`
   - Validation: `npx vitest run src/components/fields/UrlField.test.tsx`

4. **2-4**: Add cases to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add imports for NumberField, PasswordField, UrlField at top; add three cases before the `default` block following the text/email pattern at lines 44-66
   - Each case: cast `value as string ?? ''` and `onChange as (value: string) => void`, same as text case at lines 46-54
   - For number case, pass `config` (already narrowed by switch) so component can read options
   - Write tests: create `src/components/fields/NumberField.test.tsx`, `src/components/fields/PasswordField.test.tsx`, `src/components/fields/UrlField.test.tsx` following `src/components/fields/TextField.test.tsx:1-258` pattern
   - NumberField tests should include: renders with min/max/step attributes, value displays correctly, onChange fires, blur triggers validation
   - PasswordField tests should include: input type is "password", masks characters
   - UrlField tests should include: input type is "url"
   - Update `src/components/fields/FieldRenderer.test.tsx` with new type cases
   - Validation: `npx vitest run src/components/fields/`

**Gotchas**:
- HTML `<input type="number">` with a string value attribute works — the browser handles the conversion. But `onChange` fires with `e.target.value` as a string, which is exactly what we want.
- Password fields have no `role="textbox"` in the accessibility tree. Tests should use `getByLabelText` or `screen.getByDisplayValue` instead of `getByRole('textbox')`. Use `screen.getByLabelText('Password')` to locate the input.

### Phase 3: Textarea Field

**Goal**: Create textarea component with y-resize and minLength/maxLength validation.

**Complexity**: 1hr

**Dependencies**: Phase 1

**Tasks**:

1. **3-1**: Create TextareaField component
   - Create: `src/components/fields/TextareaField.tsx`
   - Follow pattern: `src/components/fields/TextField.tsx:1-49` but replace `<Input>` with a native `<textarea>` element (or create a shadcn-style Textarea component in `src/components/ui/textarea.tsx` following the Input pattern at `src/components/ui/input.tsx`)
   - Apply CSS: `resize-y` for y-direction resize, sensible default height (e.g., `min-h-[80px]`), match existing input styling from `src/components/ui/input.tsx` (border, rounded, bg, focus ring classes)
   - Read `minLength`/`maxLength` from `config.options` when `config.type === 'textarea'` — these drive validation, not HTML attributes (validation is non-blocking warnings, HTML attributes would block)
   - Props: Use `TextFieldProps` (value is string)
   - Optionally show character count near the field when maxLength is configured
   - Validation: `npx vitest run src/components/fields/TextareaField.test.tsx`

2. **3-2**: Add case to FieldRenderer
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'textarea'`, same casting pattern as text
   - Validation: `npx vitest run src/components/fields/FieldRenderer.test.tsx`

3. **3-3**: Write tests
   - Create: `src/components/fields/TextareaField.test.tsx` following `src/components/fields/TextField.test.tsx` pattern
   - Additional tests: textarea element renders (use `getByRole('textbox')` — textarea has textbox role), resize handle visible, minLength/maxLength validation warning appears after blur when configured
   - Validation: `npx vitest run src/components/fields/TextareaField.test.tsx`

**Gotchas**:
- `<textarea>` elements do have `role="textbox"` in the accessibility tree, so the existing test patterns work.
- Don't use HTML `minLength`/`maxLength` attributes — those create blocking browser validation. Our validation is non-blocking warnings only, handled by ValidationProvider.

### Phase 4: Range Field

**Goal**: Create range slider supporting single and dual handle modes.

**Complexity**: 2hr

**Dependencies**: Phase 1

**Tasks**:

1. **4-1**: Create RangeField component (single handle mode)
   - Create: `src/components/fields/RangeField.tsx`
   - Render `<input type="range">` with `min`, `max`, `step` from `config.options`
   - Display current value alongside the slider
   - Style with Tailwind (appearance-none + custom thumb/track styling for consistent cross-browser look)
   - Props: Use `TextFieldProps` (value is string like `"50"`)
   - `onChange`: convert `e.target.value` (already a string) and call `onChange(e.target.value)`
   - Apply label/description/errors chrome from TextField pattern (`src/components/fields/TextField.tsx:22-47`)
   - Validation: `npx vitest run src/components/fields/RangeField.test.tsx`

2. **4-2**: Add dual handle mode to RangeField
   - When `config.options?.dual === true`, render two range inputs or a custom dual-slider implementation
   - Approach option A: Two overlapping `<input type="range">` with CSS styling to create dual thumbs. First input controls min, second controls max. Prevent min from exceeding max and vice versa.
   - Approach option B: Custom implementation with two draggable thumbs on a track using mouse/touch events
   - Store as comma-separated string: `"min,max"` (e.g., `"10,50"`)
   - Parse on mount: `const [min, max] = value.split(',').map(Number)`
   - Serialize on change: `onChange(${newMin},${newMax})`
   - Read `defaultMin`/`defaultMax` from options for initial values when value is empty
   - Display both values alongside the slider
   - Validation: `npx vitest run src/components/fields/RangeField.test.tsx`

3. **4-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'range'`
   - Pass `config` through so component can read options (dual, min, max, step, defaults)
   - Write tests: `src/components/fields/RangeField.test.tsx`
   - Test single mode: slider renders, value displays, onChange fires string, min/max/step attributes applied
   - Test dual mode: two controls render, comma-separated value parsed, onChange fires comma-separated string, min cannot exceed max
   - Test defaults: when value is empty, uses defaultValue/defaultMin/defaultMax from config
   - Validation: `npx vitest run src/components/fields/RangeField.test.tsx`

**Gotchas**:
- Dual range sliders are not natively supported by HTML. The overlapping-inputs approach works but requires careful CSS (one input transparent track, both with visible thumbs, pointer-events management). If this proves too fragile, consider a simple custom implementation with two drag handles.
- `<input type="range">` doesn't have `role="textbox"` — it has `role="slider"`. Tests should use `getByRole('slider')`.
- Assumption A6 (dual-handle achievable without heavy library) is validated here. If implementation proves too complex, document deviation and consider a lightweight library.

### Phase 5: Select and Multi-Select

**Goal**: Create select dropdown with single and multiple selection modes.

**Complexity**: 1hr 30min

**Dependencies**: Phase 1

**Tasks**:

1. **5-1**: Install Radix Select primitive and create shadcn Select component
   - Install: `@radix-ui/react-select` (check latest version compatible with React 19.2)
   - Create: `src/components/ui/select.tsx` following the pattern in `src/components/ui/accordion.tsx` (Radix primitive + forwardRef + cn utility + Tailwind classes)
   - Include: SelectTrigger, SelectContent, SelectItem, SelectValue subcomponents
   - Validation: `npm run type-check`

2. **5-2**: Create SelectField component
   - Create: `src/components/fields/SelectField.tsx`
   - Apply label/description/errors chrome from TextField pattern (`src/components/fields/TextField.tsx:22-47`)
   - Single mode (`config.options.multiple !== true`): render Radix Select, `onChange(selectedValue)` on selection
   - Multiple mode (`config.options.multiple === true`): render a multi-select UI — either checkboxes in a dropdown or a listbox with multi-select. Parse value from comma-separated string on mount, serialize back on change
   - Read `config.options.options` (the FieldOption[] array) for rendering option items
   - Empty value: `""` for both modes
   - Validation: `npx vitest run src/components/fields/SelectField.test.tsx`

3. **5-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'select'`
   - Write tests: `src/components/fields/SelectField.test.tsx`
   - Test single: options render, selecting option updates value, deselecting clears
   - Test multiple: multiple options selectable, value is comma-separated, deselecting removes from string
   - Test empty options array edge case
   - Validation: `npx vitest run src/components/fields/SelectField.test.tsx`

**Gotchas**:
- Radix Select doesn't natively support multi-select. For multiple mode, consider either a custom dropdown with checkboxes (using Radix Popover + Checkbox), or a listbox pattern. The simpler approach is Radix Popover + a list of Checkbox items.
- Check `@radix-ui/react-select` compatibility with React 19.2 before installing.

### Phase 6: Radio Buttons

**Goal**: Create radio group component with options from config.

**Complexity**: 45min

**Dependencies**: Phase 1

**Tasks**:

1. **6-1**: Install Radix RadioGroup primitive and create shadcn component
   - Install: `@radix-ui/react-radio-group`
   - Create: `src/components/ui/radio-group.tsx` following existing shadcn pattern
   - Validation: `npm run type-check`

2. **6-2**: Create RadioField component
   - Create: `src/components/fields/RadioField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Render Radix RadioGroup with RadioGroupItem for each option in `config.options.options`
   - Each item shows the option label, value is the option value string
   - `onChange(selectedValue)` on selection
   - Validation: `npx vitest run src/components/fields/RadioField.test.tsx`

3. **6-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'radio'`
   - Write tests: `src/components/fields/RadioField.test.tsx`
   - Test: options render as radio buttons, selecting one updates value, selecting another replaces value, role="radiogroup" accessible
   - Validation: `npx vitest run src/components/fields/RadioField.test.tsx`

### Phase 7: Checkboxes

**Goal**: Create checkbox group storing comma-separated values.

**Complexity**: 45min

**Dependencies**: Phase 1

**Tasks**:

1. **7-1**: Install Radix Checkbox primitive and create shadcn component
   - Install: `@radix-ui/react-checkbox`
   - Create: `src/components/ui/checkbox.tsx` following existing shadcn pattern
   - Validation: `npm run type-check`

2. **7-2**: Create CheckboxField component
   - Create: `src/components/fields/CheckboxField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Render a Radix Checkbox for each option in `config.options.options`
   - Parse current value: `const selected = value ? value.split(',') : []`
   - On check/uncheck: add/remove value from array, serialize back: `onChange(newArray.join(','))` or `onChange('')` if empty
   - Each checkbox shows option label
   - Validation: `npx vitest run src/components/fields/CheckboxField.test.tsx`

3. **7-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'checkbox'`
   - Write tests: `src/components/fields/CheckboxField.test.tsx`
   - Test: checkboxes render for all options, checking adds to comma-separated value, unchecking removes, empty selection stores `""`
   - Validation: `npx vitest run src/components/fields/CheckboxField.test.tsx`

### Phase 8: Switch

**Goal**: Create toggle switch storing "true"/"false" strings.

**Complexity**: 30min

**Dependencies**: Phase 1

**Tasks**:

1. **8-1**: Install Radix Switch primitive and create shadcn component
   - Install: `@radix-ui/react-switch`
   - Create: `src/components/ui/switch.tsx` following existing shadcn pattern
   - Validation: `npm run type-check`

2. **8-2**: Create SwitchField component
   - Create: `src/components/fields/SwitchField.tsx`
   - Apply label/description chrome (typically label inline with switch, not above)
   - Render Radix Switch with `checked={value === 'true'}`
   - `onCheckedChange`: `onChange(checked ? 'true' : 'false')`
   - Validation: `npx vitest run src/components/fields/SwitchField.test.tsx`

3. **8-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'switch'`
   - Write tests: `src/components/fields/SwitchField.test.tsx`
   - Test: switch renders, toggling changes value between "true" and "false", default is "false", role="switch" accessible
   - Validation: `npx vitest run src/components/fields/SwitchField.test.tsx`

### Phase 9: Button Group

**Goal**: Create button group with icon/text/icon-text display, single and multi modes, SVG sprite icons.

**Complexity**: 2hr

**Dependencies**: Phase 1

**Tasks**:

1. **9-1**: Create SVG sprite utility hook
   - Create: `src/hooks/useSvgSprite.ts`
   - Fetches SVG sprite from a given path, caches the result
   - Returns a function to render an icon by symbol ID: `(symbolId: string) => <svg><use href="${svgPath}#${symbolId}" /></svg>`
   - Handle loading state and errors
   - This hook will be shared with IconField (Phase 15) and ColorField (Phase 10)
   - Validation: `npx vitest run src/hooks/useSvgSprite.test.ts`

2. **9-2**: Create ButtonGroupField component
   - Create: `src/components/fields/ButtonGroupField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Render a row of `<button>` elements, one per option in `config.options.options`
   - Display mode from `config.options.display` (default `'text'`):
     - `'text'`: button shows option label text
     - `'icon'`: button shows SVG icon from sprite (use `useSvgSprite` hook with `config.options.svgPath`)
     - `'icon-text'`: button shows icon + label text
   - Selection mode from `config.options.multiple`:
     - Single (false/omitted): clicking a button sets value to that option's value, clicking again deselects (empty string). Visually highlight selected button.
     - Multiple (true): clicking toggles selection. Parse/serialize comma-separated like CheckboxField.
   - Use Tailwind for button styling: `border`, `rounded`, active state with `bg-primary text-primary-foreground` or similar from existing theme
   - Validation: `npx vitest run src/components/fields/ButtonGroupField.test.tsx`

3. **9-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'button-group'`
   - Write tests: `src/components/fields/ButtonGroupField.test.tsx`
   - Test text mode: buttons render with labels, selection works
   - Test icon mode: SVG sprite loaded, icons render (mock fetch in tests)
   - Test icon-text mode: both icon and label visible
   - Test single vs multi selection
   - Test SVG sprite loading (mock fetch)
   - Validation: `npx vitest run src/components/fields/ButtonGroupField.test.tsx`

4. **9-4**: Create test SVG sprite for dev harness
   - Create: `public/icons/editor-icons.svg` — SVG sprite with symbol elements for align-left, align-center, align-right (and any other useful icons for testing)
   - Simple SVG symbols, small file for dev use
   - Validation: file exists and is valid SVG

**Gotchas**:
- SVG sprite loading via fetch requires the file to be served by Vite's dev server. Files in `public/` are served at root, so `/icons/editor-icons.svg` works in dev.
- In tests, mock `fetch` or `XMLHttpRequest` to return SVG content. Use `vi.fn()` for the mock.
- Button group with icons needs the `useSvgSprite` hook completed first (task 9-1).

### Phase 10: Color Picker

**Goal**: Integrate react-colorful with swatch mode (using FieldOption), freeform HSLA mode, or both.

**Complexity**: 2hr

**Dependencies**: Phase 1, Phase 9 (useSvgSprite hook for swatch icons)

**Tasks**:

1. **10-1**: Install react-colorful and Radix Popover
   - Install: `react-colorful` (production dependency, 2.8 KB gzipped, zero deps)
   - Install: `@radix-ui/react-popover` (devDependency, for Popover primitive)
   - Create: `src/components/ui/popover.tsx` following existing shadcn pattern (will be reused by Calendar, Icon picker)
   - Validation: `npm run type-check`

2. **10-2**: Create ColorField component
   - Create: `src/components/fields/ColorField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Trigger button: small square showing current color (or empty state), inside Radix Popover
   - Display current hex value as text next to the button
   - Popover content has two sections based on config:
     - **Swatch grid**: render `config.options.swatches` as clickable color tiles. Each tile shows the swatch color as background. If swatch has `icon` property, use `useSvgSprite` with `config.options.svgPath` to render the icon on the tile. Show label on hover/tooltip.
     - **Freeform picker**: render `HexColorPicker` from `react-colorful` with an `<Input>` for manual hex entry below it
   - Visibility logic: if `config.options?.swatchesOnly === true`, hide freeform. If `config.options?.freeform === false`, hide freeform. Otherwise show both (default).
   - Output: always hex string (e.g., `"#ff5733"`). The HexColorPicker outputs hex natively.
   - Clicking a swatch calls `onChange(swatch.value)` where `swatch.value` is the hex string
   - Validation: `npx vitest run src/components/fields/ColorField.test.tsx`

3. **10-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'color'`
   - Write tests: `src/components/fields/ColorField.test.tsx`
   - Test swatch mode: swatches render with correct colors, clicking swatch sets value, icons render when present
   - Test freeform mode: color picker renders, selecting color updates value
   - Test both modes: both sections visible
   - Test swatchesOnly: freeform hidden
   - Test hex output format
   - Validation: `npx vitest run src/components/fields/ColorField.test.tsx`

**Gotchas**:
- Assumption A5 (popovers inside accordions) is tested here. If z-index issues occur, add `z-50` or use Radix Portal to render popover outside the accordion DOM tree.
- react-colorful's HexColorPicker fires `onChange` on every drag movement. Debounce or throttle may be needed to avoid excessive state updates, but since all updates are string assignments to the same field, React's batching should handle this.

### Phase 11: Calendar Picker

**Goal**: Create date picker using shadcn Calendar in a Popover.

**Complexity**: 1hr 30min

**Dependencies**: Phase 1, Phase 10 (Popover component)

**Tasks**:

1. **11-1**: Install react-day-picker and create shadcn Calendar component
   - Install: `react-day-picker` (check latest v9 compatible with React 19.2) and `date-fns` (for date formatting)
   - Create: `src/components/ui/calendar.tsx` following shadcn/ui's Calendar pattern — wraps react-day-picker's `DayPicker` with Tailwind styling
   - Validation: `npm run type-check`

2. **11-2**: Create CalendarField component
   - Create: `src/components/fields/CalendarField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Trigger button inside Popover: shows formatted date (using `format` from `config.options`, default `'PPP'` from date-fns) or placeholder text when empty
   - Popover content: shadcn Calendar with `mode="single"`, `selected` as parsed Date, `onSelect` converts back to ISO string
   - Parse value: `value ? new Date(value) : undefined` (ISO strings parse natively)
   - Serialize: `onChange(date.toISOString().split('T')[0])` to get `"2026-02-07"` format
   - Format display: `import { format } from 'date-fns'` with the configured format string
   - Validation: `npx vitest run src/components/fields/CalendarField.test.tsx`

3. **11-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'calendar'`
   - Write tests: `src/components/fields/CalendarField.test.tsx`
   - Test: popover opens on click, selecting date updates value as ISO string, display shows formatted date, empty state shows placeholder
   - Validation: `npx vitest run src/components/fields/CalendarField.test.tsx`

**Gotchas**:
- `date-fns` format strings use different tokens than moment.js. Verify common formats work: `'PPP'` (long date), `'MM/dd/yyyy'`, `'MMM d, yyyy'`.
- ISO date parsing: `new Date('2026-02-07')` creates a UTC date. Be aware of timezone offset issues — for date-only values, always work with the date string directly and only create Date objects for display.

### Phase 12: Time Picker

**Goal**: Create time selection component storing ISO time strings.

**Complexity**: 1hr 30min

**Dependencies**: Phase 1

**Tasks**:

1. **12-1**: Create time picker UI component
   - Create: `src/components/ui/time-picker.tsx` — copy-paste style component (OpenStatus pattern or custom)
   - Implement as hour/minute inputs (two number inputs or selects) with AM/PM toggle for 12-hour format
   - Accept value as `{ hours: number; minutes: number }` and provide `onChange` callback
   - Support 12h/24h format based on prop
   - Style with Tailwind, matching existing input styles
   - Validation: `npm run type-check`

2. **12-2**: Create TimeField component
   - Create: `src/components/fields/TimeField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Parse value: `const [hours, minutes] = value.split(':').map(Number)` from ISO time string `"14:30"`
   - Serialize: `onChange(${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')})`
   - Read `format` from `config.options` to control display (12h vs 24h), stored value is always 24h format
   - Validation: `npx vitest run src/components/fields/TimeField.test.tsx`

3. **12-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'time'`
   - Write tests: `src/components/fields/TimeField.test.tsx`
   - Test: time displays correctly, changing hour/minute updates value, ISO format output, 12h/24h display
   - Validation: `npx vitest run src/components/fields/TimeField.test.tsx`

**Gotchas**:
- Assumption A2 (OpenStatus time-picker stability) is tested here. If the community component needs too much adaptation, build a simpler custom one with two number inputs.

### Phase 13: Datetime Picker

**Goal**: Compose calendar and time picker into a combined datetime field.

**Complexity**: 1hr

**Dependencies**: Phase 11, Phase 12

**Tasks**:

1. **13-1**: Create DatetimeField component
   - Create: `src/components/fields/DatetimeField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Compose CalendarField's popover with TimeField's inputs in a single Popover
   - Layout: Calendar on top/left, time picker below/right
   - Parse value: `new Date(value)` from ISO datetime `"2026-02-07T14:30:00"`
   - Serialize: `onChange(date.toISOString().split('.')[0])` to get `"2026-02-07T14:30:00"` (no milliseconds)
   - Read `format` from `config.options` for display
   - Validation: `npx vitest run src/components/fields/DatetimeField.test.tsx`

2. **13-2**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'datetime'`
   - Write tests: `src/components/fields/DatetimeField.test.tsx`
   - Test: calendar and time picker both render, selecting date+time produces ISO datetime string, display format works
   - Validation: `npx vitest run src/components/fields/DatetimeField.test.tsx`

### Phase 14: Date Range Picker

**Goal**: Create date range selection using Calendar mode="range".

**Complexity**: 1hr

**Dependencies**: Phase 11

**Tasks**:

1. **14-1**: Create DateRangeField component
   - Create: `src/components/fields/DateRangeField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Trigger button in Popover: shows formatted range (e.g., "Feb 7, 2026 - Feb 14, 2026") or placeholder
   - Popover content: shadcn Calendar with `mode="range"`, `numberOfMonths={2}` for side-by-side month display
   - Parse value: `const [from, to] = value.split(',')` then `new Date(from)`, `new Date(to)`
   - Serialize: `onChange(${fromDate.toISOString().split('T')[0]},${toDate.toISOString().split('T')[0]})`
   - Handle partial selection (from selected but not yet to): don't call onChange until both dates selected
   - Read `format` from `config.options` for display
   - Validation: `npx vitest run src/components/fields/DateRangeField.test.tsx`

2. **14-2**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'date-range'`
   - Write tests: `src/components/fields/DateRangeField.test.tsx`
   - Test: two-month calendar renders, selecting range updates value as comma-separated ISO dates, display shows formatted range
   - Validation: `npx vitest run src/components/fields/DateRangeField.test.tsx`

### Phase 15: Icon Picker

**Goal**: Create icon picker with SVG sprite loading, grid display, and search.

**Complexity**: 2hr

**Dependencies**: Phase 1, Phase 9 (useSvgSprite hook), Phase 10 (Popover component)

**Tasks**:

1. **15-1**: Create IconField component
   - Create: `src/components/fields/IconField.tsx`
   - Apply label/description/errors chrome from TextField pattern
   - Trigger button in Popover: shows currently selected icon (rendered via `useSvgSprite` hook from Phase 9) and label, or placeholder when empty
   - Popover content:
     - Search input at top (when `config.options.searchable !== false`, default true)
     - Grid of icons from `config.options.icons` array, filtered by search term matching against `icon.label`
     - Each grid item renders the SVG icon via `useSvgSprite(config.options.svgPath)` with the icon's `value` as symbol ID
     - Clicking an icon calls `onChange(icon.value)` and closes popover
   - Show icon label as tooltip or below icon in grid
   - Validation: `npx vitest run src/components/fields/IconField.test.tsx`

2. **15-2**: Create test SVG sprite for icon picker
   - Create: `public/icons/feature-icons.svg` — SVG sprite with ~10-15 symbol elements for testing (arrow-right, check-circle, star, heart, etc.)
   - Simple path-based SVG symbols
   - Validation: file exists and is valid SVG

3. **15-3**: Add case to FieldRenderer and write tests
   - File: `src/components/fields/FieldRenderer.tsx` — add import and case for `'icon'`
   - Write tests: `src/components/fields/IconField.test.tsx`
   - Test: popover opens, icon grid renders, search filters icons by label, clicking icon sets value, selected icon shows in trigger, searchable=false hides search input
   - Mock fetch for SVG sprite loading in tests
   - Validation: `npx vitest run src/components/fields/IconField.test.tsx`

**Gotchas**:
- Assumption A4 (performance with ~80 icons) is validated here, though test SVG has fewer. The grid rendering with 80 items should be fine — it's a simple SVG use element list with CSS grid.
- SVG sprite loading needs CORS headers in production. In dev (Vite serving from public/), this is automatic.

### Phase 16: Dev Configs and Harness

**Goal**: Create example YAML configs exercising all 16 new field types and update the dev config loader.

**Complexity**: 1hr

**Dependencies**: Phases 2-15

**Tasks**:

1. **16-1**: Create showcase YAML config
   - Create: `src/dev/configs/showcase.yaml` — a section config that includes one example of each new field type
   - Follow pattern: `src/dev/configs/hero.yaml:1-27`
   - Include: number, password, url, textarea, range (single and dual in separate fields), select, multi-select, radio, checkbox, switch, button-group (text mode and icon mode), color, calendar, time, datetime, date-range, icon
   - Provide realistic labels, descriptions, and options
   - Validation: `npm run dev:harness` and manually verify all fields render

2. **16-2**: Update dev config loader
   - File: `src/dev/loadConfigs.ts:1-21` — add import for showcase.yaml and include it in `rawConfigs` array
   - Pattern: follow existing imports at lines 4-6 (`import showcaseYaml from './configs/showcase.yaml?raw'`)
   - Add to `rawConfigs` array at line 8
   - Validation: `npm run dev:harness` loads without errors

3. **16-3**: Update dev sample data
   - Check `src/dev/` for any sample section data files that need updating to include examples of new field type values
   - Add sample data entries with realistic values for the showcase section
   - Validation: `npm run dev:harness` displays pre-populated data

**Gotchas**:
- YAML configs are loaded via Vite's `?raw` import. The config must be valid YAML parseable by js-yaml.
- Nested `options.options` (the FieldOption[] inside SelectFieldOptions) creates a YAML structure like `options:\n  options:\n    - label: ...` which looks odd but is correct.

### Phase 17: Testing

**Goal**: Comprehensive tests for all new field types, validation, and integration.

**Complexity**: 2hr

**Dependencies**: Phases 2-16

**Tasks**:

1. **17-1**: Unit tests for createEmptyValues with new types
   - File: `src/lib/sectionsDataLayer.test.ts` — add test cases for createEmptyValues (it's a private function, test via `addSection` which calls it internally, see existing patterns in the test file)
   - Test: all new field types (number, password, url, textarea, range, select, radio, checkbox, switch, button-group, color, calendar, time, datetime, date-range, icon) default to `""`
   - No field-specific defaults in the data layer — field components handle their own empty-value interpretation
   - Validation: `npx vitest run src/lib/sectionsDataLayer.test.ts`

2. **17-2**: Unit tests for minLength/maxLength validation
   - File: `src/contexts/ValidationContext.test.tsx` — add test cases following existing patterns (lines 74-112)
   - Test: minLength warning appears when value is shorter than threshold
   - Test: maxLength warning appears when value is longer than threshold
   - Test: no warning when value length is within bounds
   - Test: custom error messages from `rule.message`
   - Test: no validation when value is empty (consistent with email rule behavior)
   - Validation: `npx vitest run src/contexts/ValidationContext.test.tsx`

3. **17-3**: Integration test for new field types workflow
   - Create: `src/components/NewFieldTypes.integration.test.tsx`
   - Follow pattern: `src/components/RecursiveNesting.integration.test.tsx`
   - Test workflow: render app with showcase config, add showcase section, fill in fields of various types, verify hidden input contains all values as strings in correct format
   - Test comma-separated multi-value round-trip: select multiple options, verify hidden input value, clear and re-select
   - Test validation: textarea with maxLength configured, exceed length, verify warning appears but value still persists in hidden input
   - Validation: `npx vitest run src/components/NewFieldTypes.integration.test.tsx`

4. **17-4**: Update FieldRenderer tests for all new types
   - File: `src/components/fields/FieldRenderer.test.tsx` — add describe blocks for each new type following the existing pattern (lines 64-118)
   - Each block should verify: correct component renders, value passes through, onChange fires
   - Validation: `npx vitest run src/components/fields/FieldRenderer.test.tsx`

5. **17-5**: Final test run and coverage check
   - Run: `npx vitest run` — all new tests pass, no regressions beyond pre-existing 12 failures
   - Run: `npx vitest run --coverage` — verify new code has reasonable coverage
   - Run: `npm run type-check` — no TypeScript errors
   - Run: `npm run lint` — no lint errors
   - Validation: all commands pass

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - TextField pattern: `src/components/fields/TextField.tsx:1-49`
  - FieldRenderer switch: `src/components/fields/FieldRenderer.tsx:44-91`
  - Test pattern: `src/components/fields/TextField.test.tsx:1-258`
  - createEmptyValues: `src/lib/sectionsDataLayer.ts:263-288`
  - ValidationRule: `src/contexts/ValidationContext.tsx:163-190`
  - shadcn UI components: `src/components/ui/accordion.tsx`, `button.tsx`, `dialog.tsx`, `input.tsx`, `label.tsx`
  - Dev config loader: `src/dev/loadConfigs.ts:1-21`
  - Config YAML pattern: `src/dev/configs/hero.yaml:1-27`

- [x] No placeholders or TODOs in implementation steps
  - Every task specifies exactly what to create, modify, and how

- [x] Every task has executable validation command
  - Component tests: `npx vitest run src/components/fields/[FieldName].test.tsx`
  - Type checking: `npm run type-check`
  - Data layer tests: `npx vitest run src/lib/sectionsDataLayer.test.ts`
  - Validation tests: `npx vitest run src/contexts/ValidationContext.test.tsx`
  - Full suite: `npx vitest run`

- [x] Integration points mapped to specific files
  - FieldRenderer: `src/components/fields/FieldRenderer.tsx` (add import + case)
  - Types: `src/types/index.ts` (expand unions + add interfaces)
  - Validation: `src/contexts/ValidationContext.tsx:163-190` (add rule cases)
  - createEmptyValues: `src/lib/sectionsDataLayer.ts:263-288` (no changes needed)
  - Dev loader: `src/dev/loadConfigs.ts` (add config import)

- [x] Gotchas documented with mitigation strategies
  - Discriminated union breaking existing code: verify all usages
  - Password field role: use getByLabelText not getByRole('textbox')
  - Dual range slider: fallback to custom implementation if overlapping inputs fail
  - Popover z-index in accordions: use Radix Portal if needed
  - Date timezone: work with ISO strings directly, avoid Date object timezone issues
  - SVG sprite CORS: automatic in Vite dev server

- [x] External dependencies have versions specified
  - `react-colorful` (latest, zero deps, 2.8 KB gzipped)
  - `react-day-picker` v9 (latest compatible with React 19.2)
  - `date-fns` (latest, peer dep of react-day-picker v9)
  - `@radix-ui/react-select` (latest compatible with React 19.2)
  - `@radix-ui/react-radio-group` (latest compatible with React 19.2)
  - `@radix-ui/react-checkbox` (latest compatible with React 19.2)
  - `@radix-ui/react-switch` (latest compatible with React 19.2)
  - `@radix-ui/react-popover` (latest compatible with React 19.2)

- [x] Edge cases listed with test approaches
  - Empty values for all types: tested in createEmptyValues tests
  - Comma-separated round-trip: tested in integration test
  - Dual range min > max prevention: tested in RangeField tests
  - Null/undefined value handling: tested following existing pattern (TextField.test.tsx:244-257)
  - Multi-select empty state: tested as empty string

## Codebase Patterns Identified

- **Field Component Pattern**: Label + description + input + FieldErrors, isDirty state for deferred error display, TextFieldProps interface for string-value fields. Reference: `src/components/fields/TextField.tsx:1-49`

- **FieldRenderer Dispatch**: Switch on config.type, cast value and onChange to specific types, exhaustive `never` check in default. Reference: `src/components/fields/FieldRenderer.tsx:44-91`

- **Props Interface Hierarchy**: BaseFieldProps for generic fields, TextFieldProps for string-value fields (Omit + override pattern). Reference: `src/components/fields/types.ts:1-44`

- **Test Pattern**: vitest + testing-library, baseConfig/requiredConfig fixtures, render with props, fireEvent for interactions, screen queries for assertions. Reference: `src/components/fields/TextField.test.tsx:1-258`

- **shadcn UI Pattern**: Radix primitive + forwardRef + cn() utility + Tailwind classes + CVA variants. Reference: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`

- **Validation Pattern**: validateRule switch with per-rule-type logic, return null for pass or ValidationError for fail, non-empty guard for format rules. Reference: `src/contexts/ValidationContext.tsx:163-190`

- **Dev Config Pattern**: YAML files in `src/dev/configs/`, imported with `?raw` suffix, parsed by js-yaml, aggregated in loadConfigs.ts. Reference: `src/dev/loadConfigs.ts:1-21`

## Deviation Budget

**Expected deviations**: 3-5 per 17 phases

**Reasoning**: The Tier 1 and Tier 2 fields are mechanical extensions of proven patterns and should have minimal deviations. The Tier 3 widget fields (color picker, date/time pickers, icon picker) involve third-party library integration and custom UI that may reveal unexpected complexity. The dual-handle range slider (Phase 4) is the single highest-risk task — if native HTML approaches don't work, this could require a different approach. The discriminated union refactor (Phase 1) could surface unexpected TypeScript issues in existing code that needs fixing.

## Dependencies & Integration Points

**External dependencies**:
- `react-colorful` (latest): HSLA color picker, zero deps, 2.8 KB gzipped
- `react-day-picker` v9 (latest): Calendar foundation, used by shadcn Calendar
- `date-fns` (latest): Date formatting, peer dep of react-day-picker
- `@radix-ui/react-select`: Select primitive
- `@radix-ui/react-radio-group`: RadioGroup primitive
- `@radix-ui/react-checkbox`: Checkbox primitive
- `@radix-ui/react-switch`: Switch primitive
- `@radix-ui/react-popover`: Popover primitive (for color, calendar, icon pickers)

**Integration points**:
- `src/types/index.ts:44-169`: FieldType union, SectionConfigField, ValidationRuleType, ValidationRule
- `src/components/fields/FieldRenderer.tsx:1-92`: Import new components, add switch cases
- `src/components/fields/types.ts:1-44`: Add new props interfaces if needed
- `src/lib/sectionsDataLayer.ts:263-288`: createEmptyValues (no changes needed, existing `""` default covers all new types)
- `src/contexts/ValidationContext.tsx:163-190`: validateRule new rule types
- `src/dev/loadConfigs.ts:1-21`: Import new YAML configs

## Risk Assessment

**High risk areas**:
- Dual-handle range slider (Phase 4): No native HTML support. Overlapping inputs approach may be fragile. Mitigation: if approach A fails, try custom implementation with drag handles. If both fail, document as deviation and ship single-handle only in v1, defer dual to v2.
- Discriminated union refactor (Phase 1-5): Changing SectionConfigField's shape could break existing code in unexpected places. Mitigation: run full type-check after refactor, fix all errors before proceeding.

**Unknown complexity**:
- Popover-in-accordion z-index (Phases 10, 11, 15): May need Portal rendering. Will discover during Phase 10 (color picker, first popover field).
- Time picker UX (Phase 12): No established community component may survive our standards. May need custom build.

## Success Criteria

- [ ] All 16 new field types render correctly in the dev harness
- [ ] FieldRenderer has exhaustive switch cases for all 19 types (TypeScript enforced)
- [ ] All values store as strings — no Field union changes
- [ ] minLength/maxLength validation produces non-blocking warnings
- [ ] Multi-value fields (checkbox, multi-select, multi button-group, date-range) use comma-separated format
- [ ] All new component tests pass
- [ ] All new integration tests pass
- [ ] No regressions beyond pre-existing 12 failures
- [ ] `npm run type-check` passes clean
- [ ] `npm run lint` passes clean
- [ ] Dev harness showcases all new field types with realistic config
