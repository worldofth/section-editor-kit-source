# Implementation Plan: Field Refinements

**Spec**: `.claude/specs/field-refinements/spec.md`
**Created**: 2026-02-11
**Total Complexity**: ~20hr across 10 phases, 35 tasks

## Approach

This plan follows an incremental refinement strategy: audit first, then fix bugs, then upgrade primitives, then add new features. Each phase concludes with agent-browser screenshots saved to `.claude/specs/field-refinements/screenshots/` for human review before proceeding.

We're using this phased approach because the existing field system is stable (558 tests passing) and we want to avoid regressions. Browser audit first (Phase 1) establishes a visual baseline so bug fixes (Phase 2) are grounded in evidence rather than assumptions. Primitive upgrades (Phases 3-4) are independent and can be verified in isolation. The multi-select work (Phases 6-8) builds incrementally: chips first, then sortable, then transfer-list — each phase informs the next. Input adornments (Phase 9) are independent and come last to avoid conflicting with other field changes.

### Alternatives Considered

- **All-at-once refactor**: Rejected — too risky with 19 field types, high regression potential
- **Multi-select from scratch**: Rejected — shadcn-expansions Multiple Selector provides battle-tested search/filter via cmdk, saves significant development time
- **Per-field-type adornment options**: Rejected — adding `adornment` to `BaseFieldConfig` (src/types/index.ts:175-186) is simpler and allows future extension to more field types without type system changes

## Codebase Patterns Identified

**Field registry**: All 18 standard field types registered in `FIELD_COMPONENTS` map at src/components/fields/FieldRenderer.tsx:34-53. To add a new field type: import component, add one map entry.

**Shared prop interface**: All standard fields implement `TextFieldProps` (src/components/fields/types.ts:33-36) which narrows `value` to `string` and `onChange` to `(value: string) => void`.

**Dirty-state error gating**: Every field tracks `isDirty` state via `useState(false)`, sets it on blur/interaction, and only renders errors when dirty. Pattern visible in TextField.tsx:17-20, CheckboxField.tsx:17-20, RangeField.tsx:20-22.

**Comma-separated multi-values**: Multi-select fields (checkbox, button-group multiple, select multiple) store values as comma-separated strings. Parse with `value.split(',')`, serialize with `array.join(',')`. Pattern in CheckboxField.tsx:23, ButtonGroupField.tsx:34, SelectField.tsx:52.

**Type narrowing**: `SectionConfigField` is a discriminated union on `type` property (src/types/index.ts:199-218). Options interfaces are per-field-type. Config narrowing pattern: `config.type === 'range' ? config.options : undefined`.

**Test structure**: Each field has a colocated `.test.tsx` file with config fixtures as const objects, vi.fn() mocks for onChange/onBlur, testing-library render+screen assertions, and describe blocks by mode (single/dual, single/multiple). Mocks for hooks like useSvgSprite at file top.

**shadcn UI components**: 13 components already in src/components/ui/ (accordion, button, calendar, checkbox, dialog, input, label, popover, radio-group, select, switch, textarea, time-picker).

**Dev harness workflow**: `npm run dev:harness` opens dev.html, click "Load Sample" button in dark toolbar to populate with sample data, then expand "Field Showcase" accordion to see all field types. Showcase config at src/dev/configs/showcase.yaml with `category: examples`.

## Implementation Phases

### Phase 1: Browser Audit

**Goal**: Capture baseline screenshots of every field type in the Field Showcase before any code changes, confirming reported visual bugs and discovering any unreported issues.
**Complexity**: 1hr
**Dependencies**: None

**Tasks**:

1. **1.1**: Screenshot text-like fields, textarea, select, switch, radio
   - Open dev harness via `npm run dev:harness`, click "Load Sample", expand "Field Showcase" accordion
   - Capture screenshots of: Page Title (text), Contact Email (email), Website URL (url), API Key (password), Display Order (number), Description (textarea), Layout Style (select single), Visible Regions (select multi), Show Navigation (switch), Content Alignment (radio)
   - Save to `.claude/specs/field-refinements/screenshots/phase1-*.png`
   - Validation: Screenshots exist and show current state of each field

2. **1.2**: Screenshot checkbox, range, button-group, color fields
   - Scroll to: Features Enabled (checkbox), Content Width (range single), Price Range (range dual), Text Size (button-group text), Content Position (button-group icon), Social Platforms (button-group icon-text multi), Brand Color (color freeform), Background Color (color swatch-only), Accent Color (color swatch+freeform)
   - Save to `.claude/specs/field-refinements/screenshots/phase1-*.png`
   - Validation: Screenshots exist; confirm checkbox spacing bug (items stacked with no vertical gap)

3. **1.3**: Screenshot calendar, time, datetime, date-range, icon fields
   - Scroll to: Publish Date (calendar), Promotion Period (date-range), Daily Reminder (time), Event Start (datetime), Section Icon (icon searchable), Quick Action Icon (icon non-searchable)
   - Open calendar/datetime popovers to capture button sizing
   - Open icon picker to capture selection ring state
   - Save to `.claude/specs/field-refinements/screenshots/phase1-*.png`
   - Validation: Screenshots exist; confirm icon ring clipping and date picker layout issues

**Gotchas**:
- Must click "Load Sample" before screenshots — without it, Field Showcase accordion has no content
- Icon picker ring bug only visible when an icon is selected — sample data has `sectionIcon: 'star'` and `quickActionIcon: 'check'` pre-selected (src/dev/sampleData.ts:116-117)

---

### Phase 2: Visual Bug Fixes

**Goal**: Fix confirmed visual bugs in CheckboxField, IconField, and CalendarField/DatetimeField based on Phase 1 screenshots.
**Complexity**: 1hr
**Dependencies**: Phase 1

**Tasks**:

1. **2.1**: Fix CheckboxField vertical spacing
   - File: src/components/fields/CheckboxField.tsx:46
   - The group `<div>` wrapping checkbox items has no vertical spacing class. Add `space-y-2` to the div with `role="group"` at line 46:
     ```
     Before: <div role="group" aria-label={config.label} ...>
     After:  <div className="space-y-2" role="group" aria-label={config.label} ...>
     ```
   - Update test: src/components/fields/CheckboxField.test.tsx — verify the group container has `space-y-2` class
   - Validation: `npm run test -- src/components/fields/CheckboxField.test.tsx`

2. **2.2**: Fix IconField ring clipping
   - File: src/components/fields/IconField.tsx:106
   - The grid container `<div className="grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">` clips the `ring-2` on selected icons because ring extends outside the button bounds
   - Fix: Add `p-0.5` padding to the grid container so ring has space, or change from `ring-2` to `outline-2 outline-primary` which doesn't extend outside bounds (outline respects overflow, ring does not)
   - The simpler fix is changing the selected state at line 118 from `ring-2 ring-primary` to an inset shadow or border approach that doesn't overflow
   - Update test: src/components/fields/IconField.test.tsx — verify selected icon styling
   - Validation: `npm run test -- src/components/fields/IconField.test.tsx`

3. **2.3**: Fix Calendar/Datetime layout issues
   - Files: src/components/ui/calendar.tsx, src/components/fields/DatetimeField.tsx
   - Root cause to be confirmed by Phase 1 screenshots. Likely fixes:
     - Calendar: adjust `--cell-size` CSS variable from `2rem` to a more comfortable size, or add padding to PopoverContent
     - DatetimeField: ensure the time section `<div>` fills the popover width (may need `w-full` on the border-t container)
   - This task depends on Phase 1 findings — if screenshots reveal the layout is acceptable, skip this task and note as deviation
   - Validation: `npm run test -- src/components/fields/CalendarField.test.tsx src/components/fields/DatetimeField.test.tsx`

4. **2.4**: Browser verification of all bug fixes
   - Re-run agent-browser on checkbox, icon, calendar, datetime fields
   - Compare with Phase 1 screenshots to confirm fixes
   - Save to `.claude/specs/field-refinements/screenshots/phase2-*.png`
   - Validation: Visual comparison confirms all reported bugs resolved

**Gotchas**:
- IconField ring fix: prefer solutions that don't change the visual size/spacing of the grid (padding approach may shift layout). Test both approaches and pick the one that looks better.
- Calendar fixes are speculative until Phase 1 screenshots confirm the issue. Task 2.3 may become a deviation or be skipped.

---

### Phase 3: Slider Upgrade

**Goal**: Replace RangeField's native `<input type="range">` with shadcn Slider component, supporting single and dual-thumb modes.
**Complexity**: 2hr
**Dependencies**: None (can run in parallel with Phase 2 if Phase 1 is complete)

**Tasks**:

1. **3.1**: Install shadcn Slider component
   - Run: `npx shadcn@latest add slider`
   - Verify: src/components/ui/slider.tsx exists after install
   - Check: `@radix-ui/react-slider` added to package.json dependencies
   - Validation: `npm run type-check && npm run build`

2. **3.2**: Rewrite RangeField with shadcn Slider
   - File: src/components/fields/RangeField.tsx (full rewrite, currently 132 lines)
   - Import `Slider` from `@/components/ui/slider`
   - Remove all native `<input type="range">` elements and the pointer-events hack for dual mode
   - Options extraction stays the same (lines 25-29): `min`, `max`, `step`, `dual` from `config.options`
   - Single mode: `<Slider value={[parseFloat(value) || defaultValue]} onValueChange={([v]) => onChange(String(v))} min={min} max={max} step={step} />`
   - Dual mode: `<Slider value={parseDualValue(value)} onValueChange={(arr) => onChange(arr.join(','))} min={min} max={max} step={step} minStepsBetweenThumbs={1} />`
   - Helper: `parseDualValue(value: string): [number, number]` — split on comma, parse to numbers, fallback to `[defaultMin ?? min, defaultMax ?? max]`
   - Keep the value display text: single shows `"{value}"`, dual shows `"{low}–{high}"`
   - Keep dirty-state error gating pattern (isDirty, onBlur)
   - Preserve existing label, description, error display structure
   - Pattern reference: follow existing RangeField.tsx:14-22 for the component signature and dirty state setup
   - Validation: `npm run test -- src/components/fields/RangeField.test.tsx`

3. **3.3**: Update RangeField tests
   - File: src/components/fields/RangeField.test.tsx (currently 311 lines)
   - Update single mode tests (lines 37-189): change from `<input type="range">` assertions to Slider role assertions. Slider renders as `role="slider"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`
   - Update dual mode tests (lines 191-310): verify two slider thumbs rendered, clamping via `minStepsBetweenThumbs`, comma-separated value format
   - Keep all existing test scenarios (defaults, custom options, value display, onChange, dirty state, errors)
   - Add new test: verify `minStepsBetweenThumbs` prop is passed in dual mode
   - Validation: `npm run test -- src/components/fields/RangeField.test.tsx`

4. **3.4**: Browser screenshot verification
   - Screenshot Content Width (single range) and Price Range (dual range) in Field Showcase
   - Save to `.claude/specs/field-refinements/screenshots/phase3-*.png`
   - Validation: Visual comparison shows shadcn Slider rendering correctly

**Gotchas**:
- shadcn Slider's `onValueChange` receives `number[]` not `number` — always destructure even for single mode
- The existing test may need mock updates if Slider uses Radix internals that need mocking in jsdom
- Default value handling: current RangeField uses `defaultValue`, `defaultMin`, `defaultMax` from config.options (src/types/index.ts:101-112) — preserve this fallback behavior

---

### Phase 4: ToggleGroup Upgrade

**Goal**: Replace ButtonGroupField's custom `<button>` elements with shadcn ToggleGroup, preserving SVG sprite icon rendering.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **4.1**: Install shadcn ToggleGroup component
   - Run: `npx shadcn@latest add toggle-group`
   - Verify: src/components/ui/toggle-group.tsx exists after install
   - Check: `@radix-ui/react-toggle-group` added to package.json dependencies
   - Validation: `npm run type-check && npm run build`

2. **4.2**: Rewrite ButtonGroupField with ToggleGroup
   - File: src/components/fields/ButtonGroupField.tsx (full rewrite, currently 97 lines)
   - Import `ToggleGroup, ToggleGroupItem` from `@/components/ui/toggle-group`
   - Keep `useSvgSprite` import and usage (line 3, line 32): `const { renderIcon } = useSvgSprite(svgPath)`
   - Single mode: `<ToggleGroup type="single" value={value} onValueChange={(v) => onChange(v ?? '')} variant="outline">`
   - Multiple mode: `<ToggleGroup type="multiple" value={selected} onValueChange={(arr) => onChange(arr.join(','))} variant="outline">`
   - For each option, render `<ToggleGroupItem value={option.value}>` with children determined by display mode:
     - `'text'`: `<span>{option.label}</span>`
     - `'icon'`: `renderIcon(option.icon ?? option.value, { className: 'h-4 w-4', 'aria-hidden': true })`
     - `'icon-text'`: both icon and label
   - Key detail: ToggleGroup `type="single"` `onValueChange` passes `string` (empty string when deselected). `type="multiple"` passes `string[]`.
   - Icon symbol ID resolution: use `option.icon ?? option.value` (matching current pattern at line 71)
   - Keep dirty-state, label, description, error display structure
   - Pattern reference: existing ButtonGroupField.tsx:26-29 for options extraction
   - Validation: `npm run test -- src/components/fields/ButtonGroupField.test.tsx`

3. **4.3**: Update ButtonGroupField tests
   - File: src/components/fields/ButtonGroupField.test.tsx
   - Update assertions from custom `<button>` with `aria-pressed` to ToggleGroupItem with `data-state="on"/"off"`
   - ToggleGroup renders with `role="group"`, items render as toggle buttons
   - Keep all existing test scenarios: single select, multi select, text/icon/icon-text display modes, keyboard nav, useSvgSprite mock
   - The useSvgSprite mock at lines 5-15 should remain unchanged
   - Validation: `npm run test -- src/components/fields/ButtonGroupField.test.tsx`

4. **4.4**: Browser screenshot verification
   - Screenshot all three button group variants in Field Showcase: Text Size, Content Position, Social Platforms
   - Save to `.claude/specs/field-refinements/screenshots/phase4-*.png`
   - Validation: Visual comparison shows ToggleGroup rendering with correct display modes

**Gotchas**:
- ToggleGroup `type="single"` with `onValueChange`: when user clicks the already-selected item, Radix passes empty string `""` — this matches our existing deselect behavior (ButtonGroupField.tsx:37-39)
- ToggleGroup `type="multiple"` `onValueChange` passes the full array of selected values, not a toggle delta — different from our current manual toggle logic at ButtonGroupField.tsx:40-45
- SVG sprite icons inside ToggleGroupItem: Radix uses `Slot` internally, so children must be valid React elements. The `renderIcon` function returns an `<svg>` element which should work fine.

---

### Phase 5: Character Limit UX

**Goal**: Add graduated color feedback to textarea character count: muted (under limit), orange (at limit to 10% over), red (beyond 10% over).
**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **5.1**: Update TextareaField character count display
   - File: src/components/fields/TextareaField.tsx:46-50
   - Current code:
     ```tsx
     {maxLength != null && (
       <p className="text-xs text-muted-foreground text-right">
         {(value ?? '').length}/{maxLength}
       </p>
     )}
     ```
   - Replace with graduated color logic:
     ```tsx
     {maxLength != null && (() => {
       const len = (value ?? '').length
       const overPercent = (len - maxLength) / maxLength
       const colorClass = overPercent > 0.1
         ? 'text-destructive'
         : overPercent > 0
           ? 'text-orange-600 dark:text-orange-400'
           : 'text-muted-foreground'
       return (
         <p className={`text-xs text-right ${colorClass}`}>
           {len}/{maxLength}
         </p>
       )
     })()}
     ```
   - Three states: `overPercent <= 0` (muted), `0 < overPercent <= 0.1` (orange), `overPercent > 0.1` (red/destructive)
   - Validation: `npm run test -- src/components/fields/TextareaField.test.tsx`

2. **5.2**: Update TextareaField tests for graduated colors
   - File: src/components/fields/TextareaField.test.tsx
   - Existing character count tests are at lines 212-255
   - Add three test cases:
     - Under limit: verify `text-muted-foreground` class on the count element
     - Over limit by ≤10%: verify `text-orange-600` class (e.g., maxLength 100, value length 105)
     - Over limit by >10%: verify `text-destructive` class (e.g., maxLength 100, value length 115)
   - Validation: `npm run test -- src/components/fields/TextareaField.test.tsx`

**Gotchas**:
- Use `text-orange-600 dark:text-orange-400` for the warning state since Tailwind doesn't have a semantic `text-warning` class by default. The `text-destructive` class is already defined in the project's theme.
- The spec mentions orange background too — evaluate whether a background pill looks good or if text color alone is sufficient. Start with text color only; if human review wants background, add `bg-orange-100 dark:bg-orange-900/30 px-1.5 rounded` in a follow-up.

---

### Phase 6: Multi-Select Chips

**Goal**: Install cmdk, create a multi-select chip component, and replace the current multi-select dropdown in SelectField with removable Badge chips and a search/filter dropdown.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:

1. **6.1**: Install cmdk dependency
   - Run: `npm install cmdk`
   - Verify: `cmdk` appears in package.json dependencies
   - Validation: `npm run type-check && npm run build`

2. **6.2**: Create multi-select component
   - File: src/components/ui/multi-select.tsx (new file, ~300-500 lines)
   - Adapt the shadcn-expansions Multiple Selector pattern for our codebase
   - Core features: Badge chips with X remove button, search/filter input powered by cmdk Command component, dropdown option list, keyboard navigation (arrow keys in dropdown, backspace to remove last chip)
   - Props interface:
     ```typescript
     interface MultiSelectProps {
       options: Array<{ label: string; value: string }>
       value: string[]
       onChange: (value: string[]) => void
       placeholder?: string
       className?: string
     }
     ```
   - Uses existing Badge component pattern (or inline badge styling with `cn()` from src/lib/utils.ts)
   - Uses cmdk `Command`, `CommandInput`, `CommandList`, `CommandItem`, `CommandEmpty` for the search dropdown
   - Validation: `npm run type-check`

3. **6.3**: Update SelectFieldOptions type
   - File: src/types/index.ts:114-117
   - Current:
     ```typescript
     export interface SelectFieldOptions {
       options: FieldOption[]
       multiple?: boolean
     }
     ```
   - Add:
     ```typescript
     export interface SelectFieldOptions {
       options: FieldOption[]
       multiple?: boolean
       display?: 'dropdown' | 'transfer'
       searchable?: boolean
     }
     ```
   - No changes to `SectionConfigField` union at line 208 — it already references `SelectFieldOptions`
   - Validation: `npm run type-check`

4. **6.4**: Rewrite SelectField multi mode with chips
   - File: src/components/fields/SelectField.tsx
   - Replace the multi-mode section (lines 51-123) which currently renders a custom dropdown with checkbox list and comma-separated display text
   - Import `MultiSelect` from `@/components/ui/multi-select`
   - Multi mode now renders: `<MultiSelect options={fieldOptions} value={selected} onChange={(arr) => onChange(arr.join(','))} placeholder="Select options..." />`
   - Keep single mode unchanged (lines 126-163, uses Radix Select)
   - Keep dirty-state, label, description, error display structure
   - Remove the custom dropdown state management (isOpen, dropdownRef, click-outside handler at lines 36-47)
   - The `display` option defaults to `'dropdown'` — transfer mode will be handled in Phase 8
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx`

5. **6.5**: Update SelectField tests
   - File: src/components/fields/SelectField.test.tsx
   - Multi mode tests (lines 148-293) need updating:
     - Replace checkbox-based dropdown assertions with chip/badge assertions
     - Test: selected items render as Badge elements with X buttons
     - Test: clicking X removes item from value (onChange called with updated comma-separated string)
     - Test: search input filters available options
     - Test: selecting from dropdown adds chip
     - Test: value format remains comma-separated string
   - Keep single mode tests unchanged (lines 99-145)
   - Keep dirty-state and accessibility tests
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx`

6. **6.6**: Browser screenshot verification
   - Screenshot Visible Regions (multi-select) in Field Showcase — should show chips instead of comma text
   - Save to `.claude/specs/field-refinements/screenshots/phase6-*.png`
   - Validation: Visual comparison shows chip-based multi-select

**Gotchas**:
- z-index: The multi-select dropdown (cmdk CommandList) renders inside the editor's accordion structure. Previous basic-field-types work noted popover z-index issues inside accordions. If the dropdown appears behind accordion content, add `z-50` to the dropdown container.
- Badge component: The project doesn't currently have a shadcn Badge component. Either install it (`npx shadcn@latest add badge`) or inline the badge styling using Tailwind classes. Decide at implementation time based on what the multi-select component needs.
- The `selected` array must preserve order for Phase 7 sortable to work — ensure `onChange` receives the array in the order items appear in the chip list.

---

### Phase 7: Multi-Select Sortable

**Goal**: Add dnd-kit sortable wrapping to multi-select chips so users can drag to reorder, with the reordered sequence preserved in the comma-separated value string.
**Complexity**: 2hr
**Dependencies**: Phase 6

**Tasks**:

1. **7.1**: Add sortable wrapping to multi-select chips
   - File: src/components/ui/multi-select.tsx (modify from Phase 6)
   - Import from existing deps: `DndContext, closestCenter` from `@dnd-kit/core`, `SortableContext, horizontalListSortingStrategy, useSortable, arrayMove` from `@dnd-kit/sortable`
   - Wrap the chip/badge container with `<DndContext>` and `<SortableContext items={value} strategy={horizontalListSortingStrategy}>`
   - Create a `SortableChip` component that wraps each badge with `useSortable` hook:
     ```typescript
     function SortableChip({ id, label, onRemove }: { id: string; label: string; onRemove: () => void }) {
       const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
       // render badge with drag handle, X button, and transform styles
     }
     ```
   - On `DndContext.onDragEnd`: use `arrayMove` to reorder the value array, call `onChange` with new order
   - Reference for dnd-kit patterns: the project already uses dnd-kit for section/component reordering — check existing usage for DndContext setup patterns
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx`

2. **7.2**: Test sortable chip behavior
   - File: src/components/fields/SelectField.test.tsx (add to multi-mode section)
   - Test: chips render in the order of the comma-separated value
   - Test: after simulated drag reorder, onChange is called with reordered comma-separated value
   - Note: dnd-kit drag simulation in tests may require mocking pointer events. If direct drag testing is complex in jsdom, test the `arrayMove` logic and reorder callback separately.
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx`

3. **7.3**: Browser screenshot verification
   - Screenshot multi-select with chips in reorderable state
   - Save to `.claude/specs/field-refinements/screenshots/phase7-*.png`
   - Validation: Visual confirmation of drag handles/indicators on chips

**Gotchas**:
- dnd-kit in horizontal chip layout: `horizontalListSortingStrategy` works well for inline flex layouts. If chips wrap to multiple lines, may need `rectSortingStrategy` instead. Test with 4+ selected items.
- Touch vs mouse: dnd-kit handles both by default with `PointerSensor`. No extra config needed.
- The `arrayMove` utility is in `@dnd-kit/sortable` which is already installed (package.json: `@dnd-kit/sortable: ^10.0.0`).

---

### Phase 8: Transfer-List Variant

**Goal**: New dual-list display mode for multi-select: available items on left, selected on right, with drag between lists, shift-click multi-selection, keyboard transfer, and optional search.
**Complexity**: 4hr
**Dependencies**: Phase 7

**Tasks**:

1. **8.1**: Create TransferList component — basic layout and click-to-transfer
   - File: src/components/fields/TransferList.tsx (new file)
   - Props interface:
     ```typescript
     interface TransferListProps {
       options: Array<{ label: string; value: string }>
       value: string[]
       onChange: (value: string[]) => void
       searchable?: boolean
     }
     ```
   - Layout: two side-by-side scrollable panels (flex row, each panel with border, max-height, overflow-y-auto)
   - Left panel: "Available" items (options not in value array)
   - Right panel: "Selected" items (options in value array, ordered by value array order)
   - Click behavior: clicking item in left panel moves it to bottom of right panel, clicking item in right panel moves it back to left
   - Each item renders as a row with the option label, hover highlight
   - Between the panels: left/right arrow buttons for transferring highlighted items
   - Validation: `npm run type-check`

2. **8.2**: Add drag-to-transfer and reorder
   - File: src/components/fields/TransferList.tsx (modify from 8.1)
   - Use dnd-kit with multiple droppable containers (left list, right list)
   - `DndContext` with `onDragEnd` that handles:
     - Drag from left to right: add item to selected
     - Drag from right to left: remove item from selected
     - Drag within right list: reorder selected items
   - Use `SortableContext` on the right list for reorder within selected
   - Left list items are draggable but not sortable (order is fixed alphabetical or config order)
   - Validation: `npm run type-check`

3. **8.3**: Add shift-click multi-selection and keyboard transfer
   - File: src/components/fields/TransferList.tsx (modify from 8.2)
   - Track `highlightedItems: Set<string>` state for each panel
   - Click: select single item (clear previous highlights)
   - Shift-click: range-select from last clicked item to current item
   - Ctrl/Cmd-click: toggle individual item in highlights
   - Arrow buttons between panels: transfer all highlighted items
   - Keyboard: when panel is focused, Shift+ArrowRight transfers highlighted from left to right, Shift+ArrowLeft transfers from right to left
   - Validation: `npm run type-check`

4. **8.4**: Add optional search filtering
   - File: src/components/fields/TransferList.tsx (modify from 8.3)
   - When `searchable` prop is true, render an Input at the top of each panel
   - Filter items in each panel by label match (case-insensitive includes)
   - Search state is independent per panel
   - Validation: `npm run type-check`

5. **8.5**: Wire TransferList into SelectField
   - File: src/components/fields/SelectField.tsx
   - Import `TransferList` from `./TransferList`
   - In multi mode, check `config.options.display`:
     - `'transfer'`: render `<TransferList options={fieldOptions} value={selected} onChange={(arr) => onChange(arr.join(','))} searchable={config.options.searchable} />`
     - Default (`'dropdown'` or undefined): render multi-select chips (from Phase 6)
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx`

6. **8.6**: Tests for TransferList
   - File: src/components/fields/TransferList.test.tsx (new file)
   - Test structure: follow CheckboxField.test.tsx pattern for config fixtures and assertions
   - Test cases:
     - Renders two panels with correct items (available vs selected)
     - Click transfers item from left to right
     - Click transfers item from right to left
     - Selected items maintain order from value array
     - Drag reorder within selected list updates order
     - Shift-click selects range of items
     - Arrow buttons transfer highlighted items
     - Search filters items in each panel independently
     - Value output is comma-separated in selected order
     - Empty state: no selected items shows empty right panel
   - Validation: `npm run test -- src/components/fields/TransferList.test.tsx`

7. **8.7**: Update showcase YAML and browser screenshots
   - File: src/dev/configs/showcase.yaml — add a transfer-list example after the existing multi-select:
     ```yaml
     - label: Featured Sections
       handle: featuredSections
       type: select
       description: Transfer list — drag items between available and selected
       options:
         multiple: true
         display: transfer
         searchable: true
         options:
           - label: Hero Banner
             value: hero
           - label: Feature Grid
             value: features
           - label: Testimonials
             value: testimonials
           - label: Pricing Table
             value: pricing
           - label: FAQ Section
             value: faq
           - label: Contact Form
             value: contact
     ```
   - File: src/dev/sampleData.ts — add `featuredSections: 'hero,features,testimonials'` to showcase values
   - Screenshot the transfer-list in Field Showcase
   - Save to `.claude/specs/field-refinements/screenshots/phase8-*.png`
   - Validation: `npm run test -- src/components/fields/SelectField.test.tsx src/components/fields/TransferList.test.tsx`

**Gotchas**:
- dnd-kit across multiple containers: use `useDroppable` for each panel and check `over.id` in `onDragEnd` to determine target container. This is more complex than single-container sortable.
- Shift-click range selection: need to track the "anchor" index (last non-shift click) per panel. When shift-clicking, select all items between anchor and current index.
- Keyboard transfer: ensure the panel container is focusable (`tabIndex={0}`) and listens for keyboard events. Only handle Shift+Arrow when the panel is focused.
- This is the highest-risk phase. If keyboard interactions prove too complex, prioritize click-to-transfer and drag-to-transfer first, and defer shift-click/keyboard to a follow-up task (deviation).

---

### Phase 9: Input Adornments

**Goal**: Add pre/post adornment support (Lucide icons and text labels) to text-like fields, with smart defaults for email (Mail icon) and url (Link icon).
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **9.1**: Add adornment type to BaseFieldConfig
   - File: src/types/index.ts:175-186
   - Add to `BaseFieldConfig`:
     ```typescript
     export interface BaseFieldConfig {
       label: string
       handle: string
       description?: string
       validation?: ValidationRule[]
       adornment?: {
         pre?: { icon?: string; text?: string }
         post?: { icon?: string; text?: string }
       }
     }
     ```
   - This is additive — no existing configs break because the property is optional
   - Validation: `npm run type-check`

2. **9.2**: Create InputAdornment wrapper component
   - File: src/components/fields/InputAdornment.tsx (new file)
   - Props interface:
     ```typescript
     interface InputAdornmentProps {
       adornment?: BaseFieldConfig['adornment']
       hasErrors?: boolean
       children: React.ReactElement  // the Input element
     }
     ```
   - Renders a flex container with optional pre/post elements flanking the input:
     - Pre adornment: muted background container (`bg-muted border border-r-0 border-input rounded-l px-2.5 flex items-center`) with either a Lucide icon or text span
     - Input: middle element, rounded borders adjusted (no left radius if pre, no right radius if post)
     - Post adornment: same as pre but `border-l-0 rounded-r`
   - Icon rendering: import icons dynamically from lucide-react using the icon name string. Use a lookup map or dynamic import. Since the project has `lucide-react` installed (package.json: `^0.563.0`), can use `import * as Icons from 'lucide-react'` and look up by PascalCase conversion of the kebab-case name.
   - Alternative: use the existing icon registry at src/lib/iconRegistry.ts if it supports Lucide icon lookup
   - When no adornment prop provided, render children unchanged (no wrapper)
   - Validation: `npm run type-check`

3. **9.3**: Integrate adornments into text-like fields
   - Files to modify (5 files, same pattern each):
     - src/components/fields/TextField.tsx:35-44 — wrap Input with InputAdornment
     - src/components/fields/EmailField.tsx:35-44 — wrap Input, add default `{ pre: { icon: 'mail' } }` when no adornment configured
     - src/components/fields/NumberField.tsx — wrap Input with InputAdornment
     - src/components/fields/PasswordField.tsx — wrap Input with InputAdornment
     - src/components/fields/UrlField.tsx — wrap Input, add default `{ pre: { icon: 'link' } }` when no adornment configured
   - Each field: import `InputAdornment`, resolve adornment config (with defaults for email/url), wrap the `<Input>` element:
     ```tsx
     <InputAdornment adornment={resolvedAdornment} hasErrors={hasErrors}>
       <Input ... />
     </InputAdornment>
     ```
   - For email default: `const resolvedAdornment = config.adornment ?? { pre: { icon: 'mail' } }`
   - For url default: `const resolvedAdornment = config.adornment ?? { pre: { icon: 'link' } }`
   - For text/number/password: `const resolvedAdornment = config.adornment`
   - Validation: `npm run test -- src/components/fields/TextField.test.tsx src/components/fields/EmailField.test.tsx`

4. **9.4**: Tests for InputAdornment and updated fields
   - File: src/components/fields/InputAdornment.test.tsx (new file)
   - Test cases:
     - No adornment: renders children unchanged
     - Pre icon: renders icon element before input
     - Post text: renders text element after input
     - Both pre and post: renders both flanking the input
     - Error state: adornment container reflects error styling
   - File: src/components/fields/EmailField.test.tsx — add test: renders Mail icon by default
   - File: src/components/fields/UrlField.test.tsx — add test: renders Link icon by default
   - Validation: `npm run test -- src/components/fields/InputAdornment.test.tsx src/components/fields/EmailField.test.tsx src/components/fields/UrlField.test.tsx`

5. **9.5**: Update showcase YAML and browser screenshots
   - File: src/dev/configs/showcase.yaml — add adornment examples:
     - Update the number field (Display Order) with `adornment: { pre: { icon: hash } }`
     - Email and URL fields will show defaults automatically (no YAML change needed)
     - Add a new text field example:
       ```yaml
       - label: Price
         handle: price
         type: number
         description: Number field with currency adornment
         adornment:
           pre: { icon: pound-sterling }
           post: { text: GBP }
         options:
           min: 0
           max: 10000
           step: 0.01
       ```
   - File: src/dev/sampleData.ts — add `price: '29.99'` to showcase values
   - Screenshot email, url, and price fields showing adornments
   - Save to `.claude/specs/field-refinements/screenshots/phase9-*.png`
   - Validation: `npm run test -- src/components/fields/`

**Gotchas**:
- Lucide icon lookup: icon names in config are kebab-case (`'mail'`, `'pound-sterling'`), but lucide-react exports PascalCase (`Mail`, `PoundSterling`). Need a conversion function: `kebab-to-pascal('pound-sterling')` → `'PoundSterling'`. Then `Icons[pascalName]` to get the component.
- Input border radius: when InputAdornment wraps an Input, the Input's default `rounded` class (from src/components/ui/input.tsx:13) needs to be adjusted. Pass a className override to remove left/right radius as needed. The Input component accepts className prop which merges via `cn()`.
- If no adornment is configured and no default applies, InputAdornment should be a no-op — return children directly without any wrapper div. This avoids layout changes for fields that don't use adornments.

---

### Phase 10: Final Testing & Validation

**Goal**: Full test suite, type checking, linting, build, and complete browser audit comparing with Phase 1 baseline.
**Complexity**: 1hr
**Dependencies**: Phases 2-9

**Tasks**:

1. **10.1**: Full test suite run
   - Run: `npm run test -- --run` (all tests, single run)
   - All existing 558+ tests must pass, plus all new tests from Phases 2-9
   - Fix any failures before proceeding
   - Validation: Exit code 0, all tests passing

2. **10.2**: Type check, lint, build
   - Run: `npm run type-check && npm run lint && npm run build`
   - Fix any type errors, lint warnings, or build failures
   - Verify bundle size: check that the build output hasn't grown more than ~10KB gzipped (cmdk is the only new dependency at ~4.5KB)
   - Validation: All three commands exit code 0

3. **10.3**: Full browser audit — final screenshots
   - Re-run complete browser audit of all field types in Field Showcase (same scope as Phase 1)
   - Save to `.claude/specs/field-refinements/screenshots/phase10-*.png`
   - Compare side-by-side with Phase 1 screenshots to verify no regressions and all improvements visible
   - Specific checks: checkbox spacing, icon ring, slider thumbs, toggle group styling, character count colors, multi-select chips, transfer list, input adornments on email/url
   - Validation: Human review confirms all acceptance criteria met

---

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Field registry: src/components/fields/FieldRenderer.tsx:34-53
  - TextFieldProps: src/components/fields/types.ts:33-36
  - BaseFieldConfig: src/types/index.ts:175-186
  - SelectFieldOptions: src/types/index.ts:114-117
  - SectionConfigField union: src/types/index.ts:199-218
  - CheckboxField bug: src/components/fields/CheckboxField.tsx:46
  - IconField bug: src/components/fields/IconField.tsx:106,118
  - TextareaField count: src/components/fields/TextareaField.tsx:46-50
  - SelectField multi mode: src/components/fields/SelectField.tsx:51-123
  - RangeField dual mode: src/components/fields/RangeField.tsx:33-96
  - ButtonGroupField icons: src/components/fields/ButtonGroupField.tsx:32,71

- [x] No placeholders or TODOs in implementation steps
  - Every task has specific files, code patterns, and expected changes described

- [x] Every task has executable validation command
  - Unit tests: `npm run test -- src/components/fields/<Component>.test.tsx`
  - Type check: `npm run type-check`
  - Build: `npm run build`
  - Browser: agent-browser screenshots saved to spec screenshots dir

- [x] Integration points mapped to specific files
  - FieldRenderer registry: src/components/fields/FieldRenderer.tsx:34-53 (no changes needed — existing field types rewritten in place)
  - Type system: src/types/index.ts:114-117 (SelectFieldOptions), 175-186 (BaseFieldConfig)
  - Showcase config: src/dev/configs/showcase.yaml
  - Sample data: src/dev/sampleData.ts

- [x] Gotchas documented with mitigation strategies
  - Each phase has a Gotchas section with specific risks and mitigations

- [x] External dependencies have versions specified
  - cmdk: latest (only new runtime dep, ~4.5KB gzip)
  - @radix-ui/react-slider: installed via `npx shadcn@latest add slider`
  - @radix-ui/react-toggle-group: installed via `npx shadcn@latest add toggle-group`
  - @dnd-kit/core ^6.3.1, @dnd-kit/sortable ^10.0.0: already installed

- [x] Edge cases listed with test approaches
  - Empty value handling for all fields (null, undefined, empty string)
  - Dual range clamping (low ≤ high)
  - Multi-select with 0 items, 1 item, many items
  - Transfer list with all items selected, no items selected
  - Adornment with no config (no-op wrapper)
  - Character count at exact limit boundary (overPercent = 0)

## Dependencies & Integration Points

**External dependencies**:
- `cmdk` (new): search/filter dropdown for multi-select chips
- `@radix-ui/react-slider` (new, via shadcn): Slider primitive for RangeField
- `@radix-ui/react-toggle-group` (new, via shadcn): ToggleGroup primitive for ButtonGroupField
- `@dnd-kit/core` ^6.3.1 (existing): drag-and-drop for sortable chips and transfer list
- `@dnd-kit/sortable` ^10.0.0 (existing): sortable contexts for chip reorder and transfer list reorder
- `lucide-react` ^0.563.0 (existing): icons for input adornments

**Integration points**:
- src/types/index.ts:114-117 — SelectFieldOptions gains `display` and `searchable`
- src/types/index.ts:175-186 — BaseFieldConfig gains `adornment`
- src/components/fields/SelectField.tsx — multi mode branching on `display` option
- src/dev/configs/showcase.yaml — new examples for transfer-list and adornments
- src/dev/sampleData.ts — sample values for new showcase fields

## Risk Assessment

**High risk areas**:
- Phase 8 (Transfer List): Most complex new component. Drag between multiple containers, shift-click selection, and keyboard transfer are all non-trivial. Mitigation: implement incrementally (basic click-transfer first, then drag, then keyboard), and accept deviation if keyboard interactions need deferral.
- Phase 6 (Multi-select chips): The shadcn-expansions component is ~500 lines and may need significant adaptation. z-index issues inside accordions are a known risk. Mitigation: test inside accordion early, have fallback z-index fix ready.

**Medium risk areas**:
- Phase 3 (Slider): shadcn Slider should be drop-in, but test mocking in jsdom may need adjustment for Radix internals. Mitigation: if mocking is complex, test the value conversion logic separately.
- Phase 9 (Input Adornments): Lucide icon dynamic lookup by string name needs kebab-to-pascal conversion. Mitigation: verify the conversion works for all icon names used in showcase (mail, link, hash, pound-sterling).

**Low risk areas**:
- Phase 2 (Visual bug fixes): CheckboxField and IconField fixes are simple CSS class changes with high confidence.
- Phase 5 (Character limit): Three lines of conditional CSS logic.

## Deviation Budget

**Expected deviations**: 3-5 across 35 tasks
**Reasoning**: Phase 1 browser audit may reveal unexpected issues requiring new tasks. Phase 8 transfer-list keyboard interactions may need simplification. The cmdk integration (Phase 6) has medium uncertainty around accordion z-index. Phases 2-5 and 9 are low-deviation risk due to well-understood changes.

## Success Criteria

- [ ] Checkbox group has visible vertical spacing between items (AC 1)
- [ ] Icon picker selected ring is not clipped (AC 2)
- [ ] Date picker buttons have comfortable tap targets (AC 3)
- [ ] Single-handle range renders as shadcn Slider (AC 6)
- [ ] Dual-handle range renders with two thumbs, minStepsBetweenThumbs (AC 7-9)
- [ ] Button group renders as shadcn ToggleGroup with all display modes (AC 11-14)
- [ ] Character count shows graduated orange/red colors (AC 16-18)
- [ ] Multi-select displays removable Badge chips (AC 19-20)
- [ ] Chips searchable and reorderable via drag (AC 21-23)
- [ ] Transfer list: dual panels, click/drag transfer, shift-click, keyboard, search (AC 24-30)
- [ ] Email/URL fields show default icon adornments (AC 31-32)
- [ ] Adornments configurable via YAML (AC 33-35)
- [ ] All existing tests continue to pass (AC 36)
- [ ] No regressions in existing field types (AC 37)
- [ ] Bundle size increase under 10KB gzipped (AC 38)
- [ ] Agent-browser screenshots captured for every phase (AC 39)
