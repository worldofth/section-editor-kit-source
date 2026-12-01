# Generator — ifm-4-1: `usePathOptions` hook + `PathPickerDropdown` component

You are a generator implementing a reusable hook + component pair that surfaces a flat list of valid destination paths for an editor authoring migration rules. There is no editor integration in this task. There is no PHP. There is no browser test. Three new TypeScript/React modules + three sibling test files; that is the entire deliverable.

Working directory: `/data/projects/wp-component-editor/`

Read `generator/predecessor-output.md` before writing any code. It quotes the verbatim API surface of the types and utility this task depends on, including the load-bearing `import type` convention.

## What you produce

Six new files, no existing files modified:

1. `src/lib/migrations/pathOptions.ts` — the pure walk function `getPathOptions(config)`.
2. `src/lib/migrations/pathOptions.test.ts` — Vitest coverage of the walk's rules.
3. `src/hooks/usePathOptions.ts` — the React hook that memoises the walk result against config identity.
4. `src/hooks/usePathOptions.test.tsx` — `renderHook` coverage proving memoisation and re-walk-on-change.
5. `src/components/PathPickerDropdown.tsx` — the React component that renders the path options as a single-select dropdown.
6. `src/components/PathPickerDropdown.test.tsx` — React Testing Library coverage of the component's render + interaction.

## Spec references

The behavioural contract is **FR-7** (migrations editor UI — the path picker is the `to` cell of each rule row) and the **"Path picker shape"** section of the architecture overview, both in `.context/praxis/specs/inactive-fields-and-migrations/spec.md`. Read both before authoring.

The walk-rule contract restates **FR-5** (TS migration runner) — destination paths must resolve to a non-array primitive or a `tabs` branch in the target config; array-typed fields (`repeater`, `sections`, `children`) are forbidden destinations. The walk's job is to surface exactly the destinations the runner accepts.

## Required behaviour

### `pathOptions.ts` — the pure walk

```typescript
import type { SectionConfig, PostTypeConfig, PageTypeConfig, Path } from '@/types'
import { pathToDotted } from '@/lib/migrations/path'

export type PathOption = {
  /** The dotted-string form, e.g. `tabs.seo.meta_title` — used as the option value. */
  value: string
  /** The same dotted string, used as the option label. */
  label: string
}

export function getPathOptions(
  config: SectionConfig | PostTypeConfig | PageTypeConfig
): PathOption[]
```

Walk rules:

1. **Read the config's `fields` array.** Both `SectionConfig` and the content-type configs expose their top-level fields under `fields` (read the type definitions to confirm; if a content-type variant uses a different key the type system will tell you).
2. **For each field**, decide whether to include it as a leaf, recurse into it, or skip it:
   - **Include as leaf** — any field whose `type` is a primitive (e.g., `'text'`, `'number'`, `'select'`, `'switch'`, `'checkbox'`, `'date'`, `'datetime'`, `'date-range'`, `'email'`, `'password'`, `'color'`, `'icon'`, `'image'`, `'file'`, `'gallery'`, `'link'`, `'menu'`, `'location'`, `'oembed'`, `'post-object'`, `'radio'`, `'range'`, `'address'`, `'block-padding'`, `'button-group'`, `'calendar'`, `'map'`, `'hidden'`, `'auto-uuid'`) emits one `PathOption` whose dotted path is `[currentPath..., field.handle]`.
   - **Recurse** — `type: 'tabs'`. Each tab's `fields` are walked under the path `[currentPath..., field.handle, tabHandle]`. The tab itself is NOT emitted as a leaf — only its leaf descendants are. (The spec calls this "destination paths may address nested addresses inside `fieldConfigs` via the same tabs traversal".)
   - **Skip entirely** — `type: 'repeater'`, `type: 'sections'`, `type: 'children'`. These are array-typed fields per FR-5; their destinations are emitted neither as leaves nor as recursion points. Compound paths like `repeater.subfield` must not appear in the output.
3. **Read the actual field-type union to confirm the partition.** The list of primitives above is illustrative; the authoritative source is `FieldType` in `src/types/index.ts`. Read it before writing your switch / map. If a field type appears in the union that you don't recognise from the spec, default to **include as leaf** — the spec's array exclusion list is closed (`repeater`, `sections`, `children`), and `tabs` is the only recursion case.
4. **Path-to-string conversion** — use `pathToDotted` from `src/lib/migrations/path` to render each accumulated `Path` as a dotted string. Do not hand-roll a `path.join('.')` call.
5. **Ordering** — the output array preserves the depth-first walk order. Tabs descend into their `fields` array in declared order; siblings appear in declared order. Do not sort alphabetically — declaration order is what authors expect.
6. **Empty config** — `getPathOptions({ fields: [] } as SectionConfig)` returns `[]`.

Purity discipline:
- The function MUST NOT mutate `config` or any nested object.
- No `console.log`, no I/O, no `Date.now()`. Deterministic in / deterministic out.
- Helpers are private (not exported) unless a test cannot reach them via the public function.

### `pathOptions.test.ts` — Vitest coverage

Test cases (minimum — add more if a corner emerges):

1. **Empty fields** — returns `[]`.
2. **Single primitive field** — `[{ label: 'X', handle: 'x', type: 'text' }]` returns `[{ value: 'x', label: 'x' }]`.
3. **Multiple primitive fields** — preserves declaration order.
4. **One tabs field with two tabs each holding one primitive** — emits two leaves under `tabs.tabA.fieldA` and `tabs.tabB.fieldB` (whatever the handles are). The `tabs` field itself does NOT appear.
5. **Nested tabs (tabs inside tabs)** — recursion depth 2 emits leaves under `outer.tabOuter.inner.tabInner.leaf` (if the type system permits — read the FieldType union; if nested tabs are not in the union, skip this case and note in the handoff).
6. **Repeater field is skipped** — `[{ label: 'R', handle: 'r', type: 'repeater', fields: [...] }]` returns `[]`. No `r.subfield` paths.
7. **Sections field is skipped** — same, for `type: 'sections'`.
8. **Children field is skipped** — same, for `type: 'children'`.
9. **Mixed leaf + skipped array** — `[{ handle: 'a', type: 'text' }, { handle: 'b', type: 'repeater', fields: [...] }, { handle: 'c', type: 'number' }]` returns options for `a` and `c`, in that order.
10. **Mixed leaf + tabs + skipped repeater** — declaration order preserved across the three.

Use minimal config fixtures — typed as `SectionConfig` (the simplest variant) — with `handle`, `templatePath`, `label`, and `fields` populated; other required fields filled with empty / default values just enough to satisfy the type. Do not construct large fixture objects when a two- or three-field config suffices.

### `usePathOptions.ts` — the hook

```typescript
import { useMemo } from 'react'
import type { SectionConfig, PostTypeConfig, PageTypeConfig } from '@/types'
import { getPathOptions, type PathOption } from '@/lib/migrations/pathOptions'

export function usePathOptions(
  config: SectionConfig | PostTypeConfig | PageTypeConfig
): PathOption[] {
  return useMemo(() => getPathOptions(config), [config])
}
```

That is literally the entire hook. The memoisation key is the config object identity — when the editor re-renders without changing the config reference, the walk does not re-run. When the config reference changes (e.g., an editor edit mutates the config), the walk re-runs.

**Why not a deeper memoisation key (e.g., `config.fields`)?** Identity on the config object is sufficient and matches how React state typically rebuilds: editor state propagates a fresh config object whenever any field changes. A finer-grained key risks staleness if the walk depends on something other than `fields` (e.g., a hypothetical `migrations`-shape variation — though today it does not).

### `usePathOptions.test.tsx` — Vitest + React Testing Library

Test cases:

1. **Returns options for a given config** — call `renderHook(() => usePathOptions(config))`, assert `result.current` matches the expected `PathOption[]`.
2. **Memoises across renders with same config identity** — `rerender()` with the same config reference; assert `result.current === firstResult` (referential equality).
3. **Recomputes when config reference changes** — `rerender(() => usePathOptions(newConfig))`; assert `result.current !== firstResult` AND that the new options reflect `newConfig`'s fields.

`renderHook` is exported from `@testing-library/react`. The test file uses the `.tsx` extension because React Testing Library imports JSX-bearing helpers, but the hook itself returns plain data.

### `PathPickerDropdown.tsx` — the component

Public surface:

```typescript
import type { PathOption } from '@/lib/migrations/pathOptions'

type PathPickerDropdownProps = {
  value: string                            // current selected dotted-path value
  onChange: (next: string) => void         // emit on selection
  options: PathOption[]                    // produced by usePathOptions
  placeholder?: string                     // default: 'Select a path…'
  disabled?: boolean                       // default: false
  ariaLabel?: string                       // default: 'Path picker'
}

export function PathPickerDropdown(props: PathPickerDropdownProps): JSX.Element
```

**Primitive selection — read `src/components/ui/` first.** Before importing any shadcn primitive, run `ls src/components/ui/` (or read the directory via Glob) and confirm what is installed. The plan brief lists `cmdk` / Combobox; this codebase may have a `combobox-select.tsx` already (recommended) OR only the basic `select.tsx`. Pick the primitive that fits, in priority order:

- **Plan A — `combobox-select.tsx` exists**: use it. The combobox supports type-to-filter, which is the better UX for long path lists (typical content-type configs have 10–40 destination paths).
- **Plan B — only `select.tsx` exists**: use it. The plain shadcn `Select` (Radix-backed) is acceptable for v1; the spec calls out the dropdown explicitly as the v1 picker shape, with iteration to a searchable tree picker deferred to a later review trigger.
- **Plan C — neither primitive is installed**: fall back to a native `<select>` element with the same shape. **Plan C is acceptable**, not a workaround failure — the contract (controlled value, options list, onChange) is the same shape. Record the choice as a deviation in the generator handoff with rationale so ifm-4-2's evaluator and the phase reviewer can decide whether to install a primitive in a follow-up. Do NOT install a new shadcn primitive in this task; primitive installation is a separate architectural decision warranting its own task.

Whatever primitive you pick, the component:

- Renders the options as `<option>`-equivalent rows showing the dotted-string label.
- Calls `onChange(option.value)` when the user picks an option.
- Renders the `placeholder` when `value === ''`.
- Renders no options gracefully when `options.length === 0` — show a disabled placeholder or "No destinations available" hint; do NOT crash.
- Honours `disabled` by passing it through to the underlying primitive.
- Has `aria-label` set to `ariaLabel` (or its default) on the root trigger so Playwright role-and-name queries can find it deterministically.

**PortalContainerProvider — only if Radix primitives are used.** Radix `Select` / `Popover` (used by combobox) portal their content to `document.body` by default. The plugin's Tailwind CSS is scoped to the plugin container, so portalled content needs `PortalContainerProvider` to render correctly. Look for the existing usage in `src/App.tsx` and `src/components/ContentTypeEditor.tsx`. **In this task, your component does NOT need to mount its own provider** — it will eventually render inside `App.tsx`'s provider boundary at integration time. Do NOT mount a `PortalContainerProvider` inside `PathPickerDropdown` itself; do NOT export one alongside the component. Note any portal concerns in the handoff so ifm-4-2 can verify the integration site is inside the provider.

**No `_id` stamping in this component.** The path picker is a stateless display surface — no UUID stamping, no internal state beyond what the controlled `value` prop provides. `_id` stamping for migration rules belongs at the **repeater-row level**, owned by ifm-4-2 (the editor surface that hosts the migrations repeater wires `_id` onto each rule row via the existing RepeaterField pattern). The `PathPickerDropdown` renders ONE `to` cell at a time; it never sees a row's `_id` and never produces one.

### `PathPickerDropdown.test.tsx` — React Testing Library

Test cases:

1. **Renders the placeholder when value is empty** — given `value=""`, `options=[{value:'a',label:'a'}]`, the trigger shows the placeholder text.
2. **Renders the selected option's label when value matches an option** — given `value="a"`, the trigger shows `"a"`.
3. **Calls onChange when an option is selected** — open the dropdown, click an option, assert `onChange` received the option's `value` string.
4. **Empty options array renders without crashing** — given `options=[]`, the component renders the disabled / hint state.
5. **Honours disabled prop** — given `disabled={true}`, the trigger is non-interactive.

For Radix-based dropdowns (Select, Combobox), the test must click the trigger to open the dropdown before clicking an option. The three-step pattern (click trigger → wait for options → click option) is the React idiom; `userEvent.setup()` handles the timing. Do NOT use `fireEvent.change` on a Radix `Select` — it does not respond to native change events.

If you fall back to a native `<select>`, use `userEvent.selectOptions(triggerElement, 'a')` to drive the selection.

---

## Style / conventions

- **Imports** — `import type { ... }` for type-only imports per `verbatimModuleSyntax`. Module aliases `@/types`, `@/lib/migrations/path`, `@/lib/migrations/pathOptions`. No barrel imports (per project CLAUDE.md). Lucide icons (if any) come from `@/lib/iconRegistry` only.
- **File naming** — `PathPickerDropdown.tsx` is `PascalCase.tsx` to match the project convention (every component file in `src/components/` is PascalCase).
- **Hook naming** — `usePathOptions.ts` starts with `use` per React convention. Lives under `src/hooks/` alongside `useGlobalSectionOrphanReconciliation.ts` and friends.
- **Comments** — default to none. One short line is fine when the WHY is non-obvious (e.g., a brief note on why nested tabs recursion stops at the FieldType union's depth). Do NOT add multi-paragraph docstrings.
- **No `console.log`, no debug prints, no TODO markers.**
- **Test files** — Vitest (`describe`, `it`, `expect`) + React Testing Library (`render`, `renderHook`, `screen`, `userEvent`). Use `expect.toEqual` for structural equality, `expect.toBe` for identity assertions in the memoisation test.

## Component-file export hygiene

ESLint's `react-refresh/only-export-components` rule prohibits a component file from exporting non-component values. If your component needs to export the `PathOption` type, re-export it from `pathOptions.ts`, not from `PathPickerDropdown.tsx`. The component file exports only the component. The hook file exports only the hook. The walk module exports the walk function and the `PathOption` type.

## What you do NOT do

- You do not modify `src/types/index.ts`. No new FieldType union member, no new SectionConfigField variant. The component is not yet a field type.
- You do not modify `FieldRenderer.tsx`. No `EAGER_FIELD_COMPONENTS` / `LAZY_FIELD_COMPONENTS` entry. No `ALL_KNOWN_FIELD_TYPES` addition. That registration is ifm-4-2's deliverable.
- You do not run `npm run generate:schema`. No type changes, no schema delta.
- You do not modify `AdminPages.php`'s `editorConfigData`. No integration.
- You do not author a Playwright spec. The deliverable is unit-tested only.
- You do not write a new `usePathOptions` variant that takes a deeper memoisation key — `[config]` is the contract.
- You do not pre-emptively extract a "common config-tree walker" helper for sectionLists.ts to consume later. The walk lives in this one module; if a future task needs to share the walk, that task does the extraction.

## Validation loop

Run the three mechanical checks in order, fix everything that fails, and re-run until clean. Treat any failure — including ones that name files outside your diff — as in-scope. The `test-failures-never-out-of-scope` lesson is load-bearing here.

```
cd /data/projects/wp-component-editor/
npm run type-check
npm run lint
npm run test -- src/lib/migrations/pathOptions src/hooks/usePathOptions src/components/PathPickerDropdown
```

The final `npm run test` filter targets your new modules. If the project-wide test run subsequently reveals a regression, fix it before declaring the task complete.

## Output format

After completing implementation:

1. Write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
2. Write the generator result handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The Deviations section is required; if no deviation occurred, write "None" explicitly. If you fell back to a native `<select>` because the shadcn primitives in `src/components/ui/` did not include a suitable combobox/select, record that as a deviation with rationale and flag it for ifm-4-2 to address.
