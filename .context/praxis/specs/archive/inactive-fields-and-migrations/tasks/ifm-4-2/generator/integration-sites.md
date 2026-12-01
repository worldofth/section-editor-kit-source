# Integration Sites — ifm-4-2

This file maps the five new-field-type touchpoints, the two `AdminPages.php` integration points, and the new field-type YAML. Read this BEFORE writing any code. Every site here is real (file:line referenced); do not invent or guess.

This is the canonical example of the five-touchpoint discipline from `templates/generator/react-component.md` ("When introducing a new field type"). Missing any one of them produces a delayed-failure compile or runtime error.

---

## Touchpoint 1 — `FieldType` union in `src/types/index.ts`

The union enumerates every allowed `type` value for a `SectionConfigField`. Locate the existing union (grep for `FieldType` — it's typically a `type FieldType = 'text' | 'number' | ...` union somewhere near the field-config types). Add the new literal:

```typescript
type FieldType =
  | 'text' | 'email' | 'number' | 'password' | 'url' | 'textarea' | 'range'
  | 'select' | 'radio' | 'checkbox' | 'switch' | 'button-group' | 'time'
  | 'hidden' | 'auto-uuid' | 'tabs' | 'sections' | 'children' | 'repeater'
  // …other types
  | 'migration-path'   // ← the new literal (THIS task's addition)
```

**Naming**: use `'migration-path'`. The hyphenated kebab-case matches existing multi-word field types (`auto-uuid`, `button-group`, `date-range`, `post-object`). Do not invent variants (`migrationPath`, `migration_path`, `path-picker`); pick the kebab-case form and use it consistently.

Without this touchpoint: every other site referencing `'migration-path'` fails type-check with TS2322.

---

## Touchpoint 2 — `SectionConfigField` discriminated union in `src/types/index.ts`

The discriminated union has a variant per FieldType literal that narrows on `type`. Find the existing variants (grep for `type: 'select'` inside `src/types/index.ts` — they cluster together). Add a new variant for `'migration-path'`:

```typescript
// in SectionConfigField discriminated union:
| (BaseConfigField & {
    type: 'migration-path'
    // No type-specific options for v1 — the picker derives its options
    // from the parent config via usePathOptions at render time.
  })
```

The variant body is intentionally minimal — no `options`, no `multiple`, no `display`. The picker's options come from the parent config at render time, not from the field's own config block. If a future iteration wants per-field filtering of the option set, that adds fields here. v1 ships without.

Without this touchpoint: TypeScript narrowing in `FieldRenderer` fails, and apparently unrelated files surface TS2322.

---

## Touchpoint 3 — `EAGER_FIELD_COMPONENTS` map in `src/components/fields/FieldRenderer.tsx`

The eager map at `FieldRenderer.tsx:38–53` registers core fields that statically import into the main bundle. Add the new field:

```typescript
import { PathPickerDropdown } from '@/components/PathPickerDropdown'  // up top with the other imports

// inside EAGER_FIELD_COMPONENTS:
const EAGER_FIELD_COMPONENTS: Record<string, ComponentType<TextFieldProps>> = {
  text: TextField,
  // …existing entries
  'auto-uuid': AutoUuidField,
  'migration-path': PathPickerDropdown,   // ← new
}
```

**The component prop shape**: `EAGER_FIELD_COMPONENTS` is typed `Record<string, ComponentType<TextFieldProps>>`. `TextFieldProps` is the shared shape for single-string-value fields. Read `src/components/fields/types.ts` to confirm its shape — typically `{ value: string; onChange: (next: string) => void; config: SectionConfigField; path: Path; ... }`.

**A wrapper is required.** `PathPickerDropdown` from ifm-4-1 takes `value`, `onChange`, AND `options: PathOption[]` (not derivable from `TextFieldProps` alone — `options` comes from `usePathOptions(config)`). You cannot put `PathPickerDropdown` directly in the eager map because its prop shape does not match `TextFieldProps`.

**Solution**: create a thin wrapper component, e.g. `src/components/fields/MigrationPathField.tsx`, that:

1. Takes `TextFieldProps` props as its public shape.
2. Reads the relevant section/content-type config from React context (`useConfig()` / `useEditorState()` or whatever the editor exposes — read `src/contexts/EditorStateContext.tsx` to confirm the accessor).
3. Calls `usePathOptions(config)` to compute the path options.
4. Renders `<PathPickerDropdown value={value} onChange={onChange} options={options} ariaLabel="Migration destination path" />`.

Register `MigrationPathField` in the eager map, NOT `PathPickerDropdown` directly.

Without this touchpoint: the field type is in the union but the renderer hits the unknown-type branch at runtime.

---

## Touchpoint 4 — `ALL_KNOWN_FIELD_TYPES` set in `FieldRenderer.tsx`

At `FieldRenderer.tsx:139–`, the set enumerates every known field type literal. Add `'migration-path'`:

```typescript
const ALL_KNOWN_FIELD_TYPES = new Set([
  'text', 'email', 'number', 'password', 'url', 'textarea', 'range',
  'select', 'radio', 'checkbox', 'switch', 'button-group', 'time',
  'hidden', 'auto-uuid', 'tabs', 'sections', 'children', 'repeater',
  // …other types
  'migration-path',   // ← new
])
```

Without this touchpoint: the field renders an "unknown type" amber warning even though the eager map has the component.

---

## Touchpoint 5 — Schema regeneration

After modifying `src/types/index.ts` (touchpoints 1 + 2), run:

```bash
cd /data/projects/wp-component-editor/ && npm run generate:schema
```

This regenerates `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `…/post-type.schema.json` from the TypeScript types. The post-processor at `scripts/post-process-schema.js` adds the handle-pattern constraint and any other invariants; do not hand-edit the schemas.

The lesson `schema-generation-invariant` is load-bearing: types are the source of truth; schemas are derived. A hand-edit of the JSON schemas will drift from the types on the next regeneration and surface as a CI failure later.

After the regeneration, run `npm run check:schema` to verify the freshness test passes.

Without this touchpoint: YAML configs declaring `type: migration-path` fail JSON-schema validation at config-load time.

---

## New field-type YAML — `site/web/app/plugins/wp-component-editor/configs/field-types/migrations.yaml`

This is the YAML that declares the SHAPE authors fill in when editing a section's or content-type's migration rules. It is the editor-form schema for the `migrations` field as it appears INSIDE the config-editor (NOT to be confused with the runtime `migrations` field on the config itself).

Structurally, mirror `repeater.yaml` and `select.yaml` (both under the same directory). The migrations field is a `type: repeater` whose rows have `from`, `to`, and `delete` fields. Recommended shape (do not copy verbatim — adapt the fields list to match the rule shape exactly):

```yaml
label: Migrations
handle: migrations
icon: arrow-right-left
description: "Declarative migration rules — rename or delete orphaned field values at reconciliation time. Each rule moves a field's value from one dotted-path to another, or deletes the value entirely."
category: Schema
fields:
  # ── Base properties ───────────────────────────────────────────────
  - label: Label
    handle: label
    type: text

  - label: Handle
    handle: handle
    type: text

  # The migrations field itself is the repeater of rules.
  - label: Rules
    handle: rules
    type: repeater
    fields:
      - label: From
        handle: from
        type: text
        description: "Dotted path of the orphaned source value (e.g. heading, or tabs.seo.meta_desc)."
        validation:
          - type: required
            message: "Source path is required"

      - label: Delete
        handle: delete
        type: switch
        description: "When on, the source value is dropped without being moved."

      - label: To
        handle: to
        type: migration-path
        description: "Destination dotted-path. Only valid non-array primitive or tabs-leaf paths are listed."
        showWhen:
          field: delete
          value: false
```

**Important nuance** — the structure above is one possible shape. The actual integration depends on how `AdminPages.php`'s `editorConfigData` wires migrations into the editor. There are two equivalent shapes:

- **Shape A** (recommended): the migrations field is itself the repeater, declared inline in `editorConfigData` with `type: repeater` + the inline `fields` array (mirroring how `validation` is declared INLINE inside each field's YAML — see `repeater.yaml` lines 36–71, `select.yaml` lines 36–71). No new field-type YAML file needed; the new field type is just `migration-path` (the single picker cell).
- **Shape B**: introduce a new field-type YAML (`migrations.yaml`) that wraps the repeater. AdminPages.php's `editorConfigData` references `type: migrations` (the new field-type-as-YAML) rather than inlining the repeater shape.

**Read existing precedent and pick the simpler shape.** Read `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` to see how `validation` (a sibling array on field configs) is declared INLINE inside every field-type YAML, not as its own field-type YAML. Migrations is structurally equivalent to validation. **Shape A** (inline repeater in AdminPages.php's editorConfigData) is the natural mirror. The only new field-type YAML you may need is for the `to` picker cell — but since `migration-path` is registered at touchpoints 1–4 above, it is already a known field type by the time AdminPages.php emits the editorConfigData. No `migrations.yaml` file is needed in Shape A.

**Decision**: implement Shape A unless you discover at integration time that Shape A produces a worse UX (e.g., the inline repeater pattern is uglier than a top-level Migrations tab). Record the decision in the deviations section of the generator handoff with rationale.

---

## AdminPages.php — `editorConfigData` integration

**File**: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

Two arrays must each gain a `migrations` entry. The arrays live inside `renderEditorPage()`:

### Content-type editor (lines 311–328)

Current (verbatim from line 311):

```php
$editorConfigData = [
    'fields' => [
        ['label' => 'Enable Preview',        'handle' => 'preview',          'type' => 'switch'],
        ['label' => 'Preview Debounce (ms)', 'handle' => 'previewDebounce',  'type' => 'number'],
        [
            'label'       => 'File Path',
            'handle'      => '_filePath',
            'type'        => 'text',
            'description' => 'Path relative to the post-types directory (e.g. page.yaml)',
        ],
        [
            'label'    => 'Fields',
            'handle'   => 'content',
            'type'     => 'sections',
            'sections' => 'fieldTypes',
        ],
    ],
];
```

Add after the `'content'` entry (Shape A — inline repeater):

```php
[
    'label'       => 'Migrations',
    'handle'      => 'migrations',
    'type'        => 'repeater',
    'description' => 'Declarative migration rules — rename or delete orphaned field values at reconciliation time.',
    'fields'      => [
        ['label' => 'From',   'handle' => 'from',   'type' => 'text'],
        ['label' => 'Delete', 'handle' => 'delete', 'type' => 'switch'],
        [
            'label'    => 'To',
            'handle'   => 'to',
            'type'     => 'migration-path',
            'showWhen' => ['field' => 'delete', 'value' => false],
        ],
    ],
],
```

### Section editor (lines 333–353)

Current (verbatim from line 333):

```php
$editorConfigData = [
    'fields' => [
        ['label' => 'Label',         'handle' => 'label',        'type' => 'text'],
        ['label' => 'Handle',         'handle' => 'handle',       'type' => 'text'],
        ['label' => 'Template Path',  'handle' => 'templatePath', 'type' => 'text'],
        ['label' => 'Category',       'handle' => 'category',     'type' => 'text'],
        ['label' => 'Icon',           'handle' => 'icon',         'type' => 'text'],
        [
            'label'       => 'File Path',
            'handle'      => '_filePath',
            'type'        => 'text',
            'description' => 'Path relative to the sections directory (e.g. content-22.yaml)',
        ],
        [
            'label'    => 'Fields',
            'handle'   => 'content',
            'type'     => 'sections',
            'sections' => 'fieldTypes',
        ],
    ],
];
```

Add the same `'migrations'` entry after the `'content'` entry. The shape is identical to the content-type branch — the migration-rule schema does not vary between section and content-type configs.

**Both arrays must be updated.** Forgetting one means migrations are editable on one path but not the other. ifm-1-4 hit this exact issue in PHP and wired it explicitly as a deviation; do not repeat the same omission on the React side.

---

## Playwright spec — `tests/e2e/free/migrations-editor.spec.ts`

**Flavour**: spot-check. Per-project wall-clock budget 120 000 ms. Independent tests; each creates and tears down its own fixture in `try / finally`.

**Output directory**: `test-results/migrations-editor` (NEVER a top-level `test-results-migrations-editor/` at repo root — per project convention).

**Required test scenarios**:

1. **Round-trip happy path** (section editor):
   - Navigate to `admin.php?page=wce-config-edit&type=section&path=<a-test-section.yaml>`.
   - Add a migration rule: enter `from = "heading"`, leave `delete = false`, select `to = <some valid path>` from the PathPickerDropdown (the three-step Radix interaction pattern from `evaluator/prompt.md` if the picker uses Radix Select).
   - Save the form.
   - **Layer 2 readback**: read the saved YAML file from disk; assert the `migrations` key contains the rule with the correct `from` / `to` shape and that `_id` is NOT present in the saved file.
   - Reload the editor; assert the rule round-trips correctly back into the editor's repeater (the rule's `from` text and `to` selection both appear).

2. **Round-trip happy path** (content-type editor):
   - Same scenario, but starting from `admin.php?page=wce-config-edit&type=content-type&path=<a-test-content-type.yaml>`.
   - Assert migrations editing works on the content-type path too.

3. **Reorder and delete**:
   - Add three rules.
   - Drag the third row to the first position (use the dnd-kit interaction pattern from `RepeaterField`'s drag handle — `data-slot` attribute or `aria-controls` selector, NEVER `getByRole('button', { name })` on the whole row per `dnd-kit-accessible-name-scope-hazard`).
   - Delete the middle row (confirm-delete two-click pattern).
   - Save.
   - **Layer 2 readback**: assert the saved YAML has two rules in the new order.

4. **Delete-rule shape**:
   - Add a rule with `from = "old_field"`, toggle `delete = true`.
   - Verify the `to` picker disappears (`showWhen` clause).
   - Save.
   - **Layer 2 readback**: assert the saved YAML contains `{ from: 'old_field', delete: true }` with no `to` key.

**Use a cloned fixture** (lesson `fixture-isolation-for-round-trip-tests`, weight 5). DO NOT save through to a committed shipped fixture like `content-22.yaml`; clone to a throwaway path first. The spec's `beforeAll` / `beforeEach` should create the fixture at a fresh location (e.g., `migrations-test-${Date.now()}.yaml`) and `afterAll` / `afterEach` should remove it.

**Multi-layer assertion shape** (lesson `playwright-spec-multi-layer-assertion-shape`, weight 4) is non-negotiable: every save-path scenario MUST include the Layer 2 readback (read the YAML from disk via `fs.readFileSync`; parse via Symfony YAML or a JS YAML lib; assert structurally). A UI-only assertion that the form submitted is insufficient — the bug shape `playwright-spec-multi-layer-assertion-shape` codifies is the editor accepting the form and silently dropping or mangling the migrations key downstream.

**Open the editor and expand the migrations section if it lives inside an AccordionContent**. Check `App.tsx`'s composition: if the top-level fields render inside an accordion, the migrations rule rows are not in the DOM until the migrations accordion is expanded. Follow the `AccordionContent expand-before-assert checklist` from `templates/generator/react-component.md`.

---

## Pre-existing `PortalContainerProvider` boundary

The plugin's editor root (`src/App.tsx`) already mounts `PortalContainerProvider` around the entire field-renderer tree. Read `src/App.tsx` to confirm — search for `<PortalContainerProvider>` and verify the field-renderer subtree is inside it. PathPickerDropdown, when wrapped by `MigrationPathField` and registered in the eager map, renders inside this boundary automatically.

You do NOT add a new `PortalContainerProvider` inside `MigrationPathField` or `PathPickerDropdown`. Nesting a provider inside the existing one breaks portal scoping.

If you find that the field-renderer tree is NOT inside `PortalContainerProvider` in `App.tsx`, that is a structural fix outside this task's scope — escalate as a deviation rather than papering over with a nested provider.

---

## Validation commands (read from `.context/praxis/config/commands.json`)

| Validation | Command | Why |
| --- | --- | --- |
| type-check | `npm run type-check` | New TS types, new field-type registration |
| lint | `npm run lint` | New TS/PHP code, ESLint covers TS |
| test | `npm run test --` (Vitest, full suite) | The field-type wrapper has a unit test |
| build:free | `npm run build:free` | Bundle-rebuild precondition for Playwright (lesson weight 5) |
| php-test | `make test` | ConfigTransformer round-trip must remain green; new editor flow exercises it |
| browser | `npx playwright test tests/e2e/free/migrations-editor.spec.ts --output test-results/migrations-editor` | End-to-end round-trip |
| schema | `npm run generate:schema && npm run check:schema` | Touchpoint 5 invariant |

The evaluator runs every check in the task's validations array (`[type-check, lint, test, browser, php-test]`) plus the schema check and the build:free precondition. Run all of them locally before declaring done.

---

## What you do NOT do (recap)

- Do not modify ConfigTransformer.php's migrations round-trip (settled in ifm-1-4).
- Do not modify ConfigLoader.php's conflict validation (settled in ifm-1-4).
- Do not modify PathPickerDropdown.tsx or usePathOptions.ts (settled in ifm-4-1).
- Do not modify the existing FieldType union members or SectionConfigField variants beyond adding the new `'migration-path'` entries.
- Do not introduce a new shadcn primitive. PathPickerDropdown wraps whatever primitive ifm-4-1 chose; you reuse the wrapper.
- Do not author a new section-config-level architecture diagram. Use existing diagrams unchanged for this task; if a diagram needs updating, the documentation step flags it (does not perform the update).
- Do not register migrations editing in any premium plugin file. Premium is out of scope for ifm-4-2.
