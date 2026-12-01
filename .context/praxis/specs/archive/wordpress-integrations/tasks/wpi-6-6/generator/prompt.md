# Generator — wpi-6-6: ShortcodeField React component + 5-touchpoint integration

You are a generator implementing a new compound React field type — `ShortcodeField` — with the full new-field-type integration discipline from `templates/generator/react-component.md`. The field stores `{tag, atts, content?}` (compound-object) and renders a tag picker (combobox), a dynamic key/value attribute editor, and an optional content textarea. Read `react-component.md` in full before starting — its new-field-type 5-touchpoint checklist (lines 111-117) and wrapper-component-bridging guidance directly apply.

Working directory: `/data/projects/wp-component-editor/`

## What to Build

### 1. New-Field-Type 5 Touchpoints

Per `react-component.md` lines 111-117, every new field type requires updates at FIVE places. Missing any one produces delayed-failure compile or runtime errors.

#### Touchpoint 1: `FieldType` union in `src/types/index.ts`

Read `src/types/index.ts` first (it's large; use Grep `^export type FieldType` to locate the union). Add `'shortcode'` to the literal union.

#### Touchpoint 2: `SectionConfigField` discriminated union variant

Find the `SectionConfigField` discriminated union (probably alongside `FieldType`). Add a `ShortcodeFieldConfig` interface and route the union's discriminator (`type: 'shortcode'`) to it:

```ts
export interface ShortcodeFieldConfig extends BaseFieldConfig {
  type: 'shortcode'
  // Optional v1 placeholder for type-specific options.
  placeholder?: string
}
```

Add `ShortcodeFieldConfig` to the union. Confirm the existing pattern by looking at how `PostObjectFieldConfig` or `MenuFieldConfig` is shaped.

#### Touchpoint 3: `LAZY_FIELD_COMPONENTS` entry in FieldRenderer.tsx

Read `src/components/fields/FieldRenderer.tsx` lines 62-128. Add a new entry AFTER the `__FEATURE_FIELD_GLOBAL_SECTION__` block (lines 124-127):

```ts
if (__FEATURE_FIELD_SHORTCODE__) {
  LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() =>
    import('./ShortcodeField').then((m) => ({ default: m.ShortcodeField }))
  )
}
```

**Per the `barrel-files` lesson (weight 3, prescribed):** the import must be direct (`'./ShortcodeField'`), NOT through any barrel re-export. The only approved barrel in this codebase is the lucide icon registry.

#### Touchpoint 4: `ALL_KNOWN_FIELD_TYPES` set entry

Read `src/components/fields/FieldRenderer.tsx` lines 141-155. Add `'shortcode'` to the set — alphabetised among the lazy fields, OR appended at the end, whichever convention the existing entries follow.

#### Touchpoint 5: Schema regeneration

After modifying the FieldType union, run:

```bash
cd /data/projects/wp-component-editor/ && npm run generate:schema
```

This regenerates `schemas/component.schema.json` and `schemas/post-type.schema.json` from `src/types/index.ts`. Without this step, YAML config validation rejects shortcode field declarations.

The generated schema diff will be large (potentially several hundred lines). Do not be alarmed; the regeneration is mechanical. Commit the regenerated schemas.

### 2. Bonus Touchpoint: `COMPOUND_FIELD_TYPES` set

Read `src/components/fields/FieldRenderer.tsx` lines 134-138. Add `'shortcode'` to the set:

```ts
const COMPOUND_FIELD_TYPES = new Set([
  ...COMPOUND_OBJECT_TYPES,
  ...COMPOUND_ARRAY_TYPES,
  'global-section', // Stores { unique_id: string }
  'shortcode',      // Stores { tag, atts, content? }
])
```

This ensures the FieldRenderer passes the compound `{tag, atts, content?}` value to ShortcodeField as-is, without string coercion. Without this, the FieldRenderer's `(value as string) ?? ''` fallback at line 345 destroys the compound shape.

### 3. TS Ambient Declaration: `vite-plugins/feature-flags.d.ts`

Add `__FEATURE_FIELD_SHORTCODE__` to the ambient global-const declarations in `vite-plugins/feature-flags.d.ts`. This is the deferred wpi-6-1 edit per the `feature-flag-constants-live-in-two-places` universal lesson — landing it here alongside the first source-code reference is the canonical timing.

Read the file first to see the existing declarations and match the pattern.

### 4. New file: `src/components/fields/ShortcodeField.tsx`

Take `CompoundFieldProps`, not `TextFieldProps`. Read `src/components/fields/GlobalSectionField.tsx` first to see the canonical compound-field shape (props interface, render structure, value handling).

Component structure:

```tsx
import { useRegisteredShortcodes } from '@/hooks/useRegisteredShortcodes'
import type { CompoundFieldProps } from './types'
// ... other imports for Combobox / Input / Textarea / Button primitives

export interface ShortcodeFieldValue {
  tag: string
  atts: Record<string, string>
  content?: string
}

export function ShortcodeField({ config, value, onChange, onBlur, errors, path }: CompoundFieldProps) {
  // value may be undefined / null on first render; provide defensive default
  const fieldValue: ShortcodeFieldValue = (value as ShortcodeFieldValue) ?? { tag: '', atts: {} }

  const { shortcodes, loading } = useRegisteredShortcodes()

  // ... render the three sub-controls (tag picker, attribute editor, content textarea)
  // ... onChange callbacks compose the full ShortcodeFieldValue and call props.onChange(newValue)
}
```

#### Sub-control 1: Tag picker (Combobox)

Check primitive availability per `react-component.md` Primitive-Availability-Check:

```bash
ls src/components/ui/combobox.tsx
```

If the file exists, use the Combobox primitive. If it does NOT exist, fall back to a Select primitive (`ls src/components/ui/select.tsx` — known to exist). Document the choice in the handoff.

Combobox populates from the `shortcodes` array (each entry has `tag`). Selected tag value updates `fieldValue.tag`. Loading state shows a skeleton or "Loading shortcodes…" placeholder.

#### Sub-control 2: Dynamic key/value attribute editor

Render the `fieldValue.atts` object as a list of rows. Each row has:
- A text input for the attribute key
- A text input for the attribute value
- A remove button (trashcan icon)

Below the list, an "Add attribute" button appends a new empty row.

**Per `react-component.md` re row keys:** "The freeform attribute editor needs unique row keys for React reconciliation; use a local id counter or random uuid per row (not the attribute name, which can change as the user types)." Maintain a parallel array of synthetic row IDs (e.g., `Date.now() + Math.random()` per row, or use `crypto.randomUUID()` if available) so React's reconciliation works correctly as the user edits keys.

When the user edits a row's key or value:
1. Update the local row-id-keyed state
2. Reconstruct the `atts` object from the rows (excluding any rows with empty keys to keep the saved value clean)
3. Call `onChange({...fieldValue, atts: newAtts})`

#### Sub-control 3: Content textarea

For v1, render unconditionally. Some shortcodes are enclosing (`[tag]content[/tag]`), some are self-closing (`[tag]`); the user decides per shortcode. The serialised `content` field is omitted from the value when empty.

```tsx
<Textarea
  value={fieldValue.content ?? ''}
  onChange={(e) => {
    const content = e.target.value
    const newValue = content === ''
      ? { tag: fieldValue.tag, atts: fieldValue.atts }  // omit content key
      : { tag: fieldValue.tag, atts: fieldValue.atts, content }
    onChange(newValue)
  }}
  placeholder="Optional inner content for enclosing shortcodes"
/>
```

#### PortalContainerProvider requirement

Per `react-component.md`: if your component mounts a Radix Dialog, Popover, DropdownMenu, Sheet, AlertDialog, or any portalled overlay, it must be wrapped in `PortalContainerProvider`. The Combobox primitive uses a popover under the hood. Wrap the field's render tree in `PortalContainerProvider` per the canonical pattern from `App.tsx` / `ContentTypeEditor.tsx`.

If you fall back to a Select primitive, the same applies — Radix Select uses a popover.

### 5. New file: `src/components/fields/ShortcodeField.test.tsx`

Vitest coverage required (7 named scenarios):

1. **Renders without crashing** — mount with minimal props, assert no throw.
2. **Tag picker populates from mocked `useRegisteredShortcodes`** — mock the hook to return `[{tag: 'contact-form-7'}, {tag: 'embed'}]`; open the picker; assert both options are visible.
3. **Selecting a tag updates `value.tag`** — mock onChange; select an option; assert onChange was called with `{tag: 'contact-form-7', atts: {}}`.
4. **Adding an attribute row updates `value.atts`** — click "Add attribute"; type "id" + "123"; assert onChange called with `{tag: '...', atts: {id: '123'}}`.
5. **Removing an attribute row removes the corresponding entry** — start with a row, click remove; assert onChange called with empty atts.
6. **Typing in the content textarea updates `value.content`** — type "inner"; assert onChange called with `{tag: '...', atts: {}, content: 'inner'}`.
7. **Empty content omits the content key** — clear content from a value that has it; assert the onChange value does NOT have a `content` key.

Use `vi.hoisted` for the `useRegisteredShortcodes` mock per `vi-hoisted-for-vi-mock-factory`:

```tsx
const { mockUseRegisteredShortcodes } = vi.hoisted(() => ({
  mockUseRegisteredShortcodes: vi.fn(),
}))
vi.mock('@/hooks/useRegisteredShortcodes', () => ({
  useRegisteredShortcodes: mockUseRegisteredShortcodes,
}))
```

Per `mock-referential-stability`: declare reusable mock return values as module-level constants, not inline closures inside `it` blocks.

### 6. Self-Verification Before Writing Handoff

After all five touchpoints + the component + tests are in place:

1. **5-touchpoint sweep**:
   - `rg -F "'shortcode'" src/types/index.ts` — at least 2 matches (FieldType union + ShortcodeFieldConfig variant).
   - `rg -F '__FEATURE_FIELD_SHORTCODE__' src/components/fields/FieldRenderer.tsx` — 1 match.
   - `rg -F "'shortcode'" src/components/fields/FieldRenderer.tsx` — at least 3 matches (LAZY_FIELD_COMPONENTS key, COMPOUND_FIELD_TYPES entry, ALL_KNOWN_FIELD_TYPES entry).
   - `rg -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts` — 1 match.
   - `rg -F '"shortcode"' schemas/component.schema.json` — at least 1 match (proves `npm run generate:schema` ran).

2. **Build tree-shake verification**:
   - Run `npm run build:free` and `rg -F 'ShortcodeField' site/web/app/plugins/wp-component-editor/dist/` — MUST return zero matches. ShortcodeField is gated by `__FEATURE_FIELD_SHORTCODE__` which is false in free; vite tree-shakes the entire `lazy(() => import('./ShortcodeField')...)` block.
   - Run `npm run build:premium` and the same grep against premium dist — MUST return at least one match.

3. **Lazy-import discipline**: `rg -F "import './ShortcodeField'" src/` should return ZERO direct/static imports of ShortcodeField. The only consumer is the `lazy(() => import(...))` call in FieldRenderer.tsx.

## Boundaries

- **No browser test.** wpi-6-7 owns end-to-end agent-browser verification.
- **No new REST routes.** wpi-6-2 shipped the only Phase 6 REST endpoint.
- **No new hooks.** wpi-6-5 shipped useRegisteredShortcodes.
- **No PHP modifications.** The component consumes wpi-6-4's helper indirectly via theme rendering; PHP scope was wpi-6-3 + wpi-6-4.
- **No shortcode.yaml edits.** wpi-6-4 authored that file.

## Predecessor Output

- **wpi-5-1** (passed): QueryClient mounted, apiFetch middleware registered, hooks consume apiFetch transparently.
- **wpi-6-1** (passed): `__FEATURE_FIELD_SHORTCODE__` define-map constant emitted (premium: true; free: false). NOT YET ambient-declared — this task ships the .d.ts declaration.
- **wpi-6-2** (passed): `GET /wce/v1/shortcodes/registered` returns `{shortcodes: [{tag}]}` sorted ASC.
- **wpi-6-3** (passed): AdminPages loader merges premium field-type YAMLs.
- **wpi-6-4** (passed): `shortcode.yaml` field-type config exists in premium plugin; `wce_text()` correctly passes through `<form>` markup at render time; `wce_compose_shortcode_value` composes the shortcode string from the compound `{tag, atts, content?}` value.
- **wpi-6-5** (passed): `useRegisteredShortcodes()` hook returns `{shortcodes, loading, error}` tuple.

## Lessons

The task's `lessons` array lists `[barrel-files]`. Apply:

- **`barrel-files` (weight 3)**: the ShortcodeField import in FieldRenderer.tsx must be `import('./ShortcodeField').then(m => ({default: m.ShortcodeField}))` — direct path, not via a barrel re-export. The only approved barrel in this codebase is the lucide icon registry. Verify with `rg -F "from './ShortcodeField'" src/components/fields/FieldRenderer.tsx` after the edit.

Universal lessons load-bearing:

- **`feature-flag-constants-live-in-two-places`** — `__FEATURE_FIELD_SHORTCODE__` is added to BOTH `vite.config.ts`'s define block (wpi-6-1 indirectly via the Vite plugin generating it from FIELD_GROUPS) AND `vite-plugins/feature-flags.d.ts` ambient declaration (this task). Without the .d.ts entry, type-check fails with `Cannot find name '__FEATURE_FIELD_SHORTCODE__'`.
- **`schema-generation-invariant`** (implicit in react-component.md's touchpoint 5) — `npm run generate:schema` regenerates the JSON schemas from `src/types/index.ts`. Skipping this step means YAML config validation rejects shortcode field declarations at runtime.
- **`vi-hoisted-for-vi-mock-factory`** — same discipline as wpi-6-5; the test's useRegisteredShortcodes mock must use `vi.hoisted`.
- **`mock-referential-stability`** — reusable mock return values declared as module-level constants.
- **`handoff-runtime-read`** — read FieldRenderer.tsx, GlobalSectionField.tsx, src/types/index.ts at runtime; line numbers in this prompt may drift.
- **`agent-git-discipline`** — do not stage or commit; the orchestrator handles commits.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md`:

1. **What was implemented** — the 5 touchpoints + bonus COMPOUND_FIELD_TYPES + .d.ts + component + tests; include the 5-touchpoint verification sweep results
2. **Files changed** — list each, including the auto-regenerated schemas
3. **Deviations** — primitive availability fallback (Combobox vs Select), any architectural choices on attribute-editor UX
4. **Lessons applied** — enumerate `barrel-files` + the universals

After all work, write `handoffs/process-reflection-generator.md`.
