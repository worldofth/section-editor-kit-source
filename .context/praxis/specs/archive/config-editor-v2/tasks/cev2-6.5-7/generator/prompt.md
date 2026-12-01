# Generator: Replace injectChildrenSections with named section references

You are a generator replacing a broken recursive injection approach with a named reference pattern. The current `injectChildrenSections` method in `AdminPages.php` causes infinite recursion when field-type configs reference each other, hanging the PHP test suite. Previous iterations tried removing injection entirely but failed because `reconcileValues` needs resolved section configs in the config tree to match existing data on load.

## The Problem

In `AdminPages.php`, `loadFieldTypes()` calls `injectChildrenSections` on each config, passing `$results` by reference. Since `$results` is mutated during iteration, injected configs contain further `children` nodes that get walked and expanded, creating unbounded recursion.

The fundamental issue: trying to dynamically inject an infinitely nestable catalog into itself is wrong. But the React data layer (`reconcileValues` in `sectionsDataLayer.ts`) requires `field.sections` to be a populated `SectionConfig[]` to match and preserve existing section data on load. An empty `sections: []` causes `reconcileValues` to wipe existing data.

## The Solution: Named Section References

Instead of injecting the full catalog into the config tree OR leaving `sections: []` empty, use **string references** that get resolved at consumption time. Each field-type YAML declares exactly which sections it accepts via a string reference.

### Reference Resolution Logic

The `resolveSections` utility resolves a `sections` value using this precedence:

1. **`SectionConfig[]` array** → return as-is (existing inline behavior)
2. **String matching a named list key** (e.g. `"fieldTypes"`) → return that named list
3. **String NOT matching a named list key** (e.g. `"tab"`) → treat as a handle, find the config with that handle from the `fieldTypes` named list → return `[matchedConfig]`
4. **`string[]` array of strings** → resolve each string using rules 2-3, concat all results
5. **`undefined`/`null`** → return `[]`

This allows flexible declarations:
- `sections: "fieldTypes"` → full field-type catalog (for general-purpose pickers)
- `sections: "tab"` → just the `tab` config (for tabs containers that only accept tab entries)
- Future: `sections: ["tab", "repeater"]` → specific subset of configs

### Field-Type YAML Changes

- `tabs.yaml`: `sections: "tab"` — a tabs group only accepts tab entries
- `tab.yaml`: `sections: "fieldTypes"` — a tab accepts any field type as nested content
- Content-type meta-config `content` field: `sections: "fieldTypes"` — the top-level field picker

### Implementation Steps

#### 1. Update TypeScript types

In `src/types/index.ts`, change the `sections` type on both field types to accept strings:

```typescript
// Line ~1050 — children field
| BaseFieldConfig & { type: 'children'; sections?: SectionConfig[] | string | string[]; multiple?: boolean }

// Line ~1085 — sections field  
| BaseFieldConfig & { type: 'sections'; sections: SectionConfig[] | string | string[] }
```

#### 2. Update field-type YAMLs

- `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — change `sections: []` to `sections: "tab"`
- `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml` — change `sections: []` to `sections: "fieldTypes"`

These are the only field-type YAMLs with `sections` fields. The user has already made these changes — verify and preserve them.

#### 3. Create resolveSections utility

Create `src/lib/resolveSections.ts` — a **pure utility** with no React imports so it can be used in both the data layer (`sectionsDataLayer.ts`) and React components:

```typescript
import type { SectionConfig } from '@/types/index'

export type SectionLists = Record<string, SectionConfig[]>

/**
 * Resolves a sections value that may be a string reference, array of strings, or inline array.
 *
 * Resolution precedence:
 * 1. SectionConfig[] array → return as-is
 * 2. String matching a named list key → return that list
 * 3. String not matching a list key → find config by handle in "fieldTypes" list → return [config]
 * 4. string[] → resolve each entry via rules 2-3, concat results
 * 5. undefined/null → return []
 */
export function resolveSections(
  sections: SectionConfig[] | string | string[] | undefined,
  sectionLists: SectionLists
): SectionConfig[] {
  if (!sections) return []

  if (Array.isArray(sections)) {
    if (sections.length === 0) return []
    // If first element is a string, treat as string[] of references
    if (typeof sections[0] === 'string') {
      return (sections as string[]).flatMap(ref => resolveSingleRef(ref, sectionLists))
    }
    // Otherwise it's SectionConfig[]
    return sections as SectionConfig[]
  }

  if (typeof sections === 'string') {
    return resolveSingleRef(sections, sectionLists)
  }

  return []
}

function resolveSingleRef(ref: string, sectionLists: SectionLists): SectionConfig[] {
  // First check named lists
  if (sectionLists[ref]) {
    return sectionLists[ref]
  }
  // Fallback: treat as handle, search fieldTypes list
  const fieldTypes = sectionLists['fieldTypes'] ?? []
  const found = fieldTypes.find(ft => ft.handle === ref)
  return found ? [found] : []
}
```

#### 4. Create FieldTypesContext

Create `src/contexts/FieldTypesContext.tsx`:

```typescript
import { createContext, useContext, type ReactNode } from 'react'
import type { SectionLists } from '@/lib/resolveSections'

const FieldTypesContext = createContext<SectionLists>({})

export function FieldTypesProvider({ sectionLists, children }: { sectionLists: SectionLists; children: ReactNode }) {
  return <FieldTypesContext.Provider value={sectionLists}>{children}</FieldTypesContext.Provider>
}

export function useSectionLists(): SectionLists {
  return useContext(FieldTypesContext)
}
```

#### 5. Update PHP: AdminPages.php

**Delete `injectChildrenSections` method** entirely.

**Remove the pre-processing loop** from `loadFieldTypes()` (the `foreach ($results as &$config)` that calls `injectChildrenSections`).

**Update `renderEditorPage()`**:
- Change `'sections' => $fieldTypeConfigs` to `'sections' => 'fieldTypes'` on the `content` field in BOTH the content-type and section editor branches. This is a PHP string, not an array.
- Remove the `$this->injectChildrenSections(...)` calls (both branches).
- After emitting the `data-config` script tag, emit `data-field-types` as a **keyed object**:

```php
$fieldTypesJson = json_encode(['fieldTypes' => $fieldTypeConfigs], JSON_HEX_TAG | JSON_HEX_AMP);
echo '<script type="application/json" data-field-types>' . $fieldTypesJson . '</script>';
```

#### 6. Update main.tsx

Parse `data-field-types` as `SectionLists` (`Record<string, SectionConfig[]>`). Pass as `sectionLists` to `App`. Also pass to the `reconcileValues` call that happens before React mounts:

```typescript
const { values: initialValues } = reconcileValues(parsedValues, config.fields, true, sectionLists)
```

#### 7. Update App.tsx

Change the `fieldTypes` prop to `sectionLists` (type: `SectionLists`). Pass to `FieldTypesProvider` and `ConfigProvider`.

#### 8. Update reconcileValues in sectionsDataLayer.ts

This is the CRITICAL change. Add `sectionLists` as a parameter to `reconcileValues`, `reconcileFields`, and internal functions that check `field.sections`. Use `resolveSections()` before checking sections:

```typescript
import { resolveSections, type SectionLists } from '@/lib/resolveSections'

// In reconcileFields:
const resolvedSections = resolveSections(field.sections, sectionLists)

if (field.type === 'sections' && resolvedSections.length > 0) {
  values[field.handle] = reconcileSections(currentArray, resolvedSections, preserveLostValues)
} else if (field.type === 'sections') {
  values[field.handle] = []
} else if (field.type === 'children' && resolvedSections.length > 0) {
  // use resolvedSections instead of field.sections
}
```

Thread `sectionLists` through ALL internal functions that access `field.sections`:
- `reconcileValues`
- `reconcileFields`
- `reconcileSection`
- `reconcileSections`
- `createEmptyValuesForConfig`
- `resolveFieldConfig`
- `findTargetArray`
- Any other function that checks `field.sections`

Default `sectionLists` to `{}` so existing callers (like the MetaBox front-end editor) continue to work without changes.

#### 9. Update ChildrenField.tsx

Import and use `useSectionLists` and `resolveSections`:

```typescript
import { useSectionLists } from '@/contexts/FieldTypesContext'
import { resolveSections } from '@/lib/resolveSections'

// In both SingleChildrenField and MultipleChildrenField:
const sectionLists = useSectionLists()
const availableSectionConfigs = resolveSections(fieldConfig.sections, sectionLists)
```

Remove the old `getChildrenSections` helper — `resolveSections` replaces it.

#### 10. Update SectionsField.tsx

Same pattern:

```typescript
import { useSectionLists } from '@/contexts/FieldTypesContext'
import { resolveSections } from '@/lib/resolveSections'

export function SectionsField({ config, path, value }: SectionsFieldProps) {
  const sectionLists = useSectionLists()
  const sections = Array.isArray(value) ? value : []
  const availableSections = resolveSections(config.sections, sectionLists)

  return (
    <ComponentList
      sections={sections}
      availableSections={availableSections}
      path={path}
    />
  )
}
```

#### 11. Update ConfigContext.tsx

`getSectionConfig` and traversal functions check `field.sections`. Pass `sectionLists` into `ConfigProvider` and resolve references in search functions.

The `findSectionConfigByHandleInField` function accesses `field.sections` — resolve before searching. Same for `advanceIntoField` and `extractSectionConfigs`.

Keep the flat fallback search in `getSectionConfig`:

```typescript
const getSectionConfig = (handle: string): SectionConfig | undefined => {
  const fromConfig = findSectionConfigByHandleFromFields(config.fields, handle, sectionLists)
  if (fromConfig) return fromConfig
  // Flat fallback: search all named lists
  for (const list of Object.values(sectionLists)) {
    const found = list.find(ft => ft.handle === handle)
    if (found) return found
  }
  return undefined
}
```

#### 12. Update other consumers

Search for ALL code that accesses `field.sections` directly. Every access must go through `resolveSections`. Key places:
- `sectionsDataLayer.ts` — `resolveFieldConfig`, `findTargetArray`, `createEmptyValuesForConfig`
- `ConfigContext.tsx` — `extractSectionConfigs`, `findSectionConfigByHandleInField`, `advanceIntoField`
- Test files that construct field configs

#### 13. Update PHP tests (AdminPagesTest.php)

Tests checking `data-config` output need to expect `"sections":"fieldTypes"` (string). Tests for `data-field-types` need to expect `{"fieldTypes": [...]}` (keyed object).

#### 14. Update JS tests

- Tests for `reconcileValues` need `sectionLists` parameter (default `{}` for tests that don't use references)
- Tests for `ChildrenField` and `SectionsField` need `FieldTypesProvider` wrapper
- Tests that construct field configs with `sections: [...]` continue to work (inline arrays resolve as-is)

### What NOT to Change

- Do NOT restore `injectChildrenSections` — it stays deleted
- Do NOT modify `ConfigTransformer.php` or save/load logic
- Do NOT modify `MetaBox.php`
- Do NOT add section lists to the dev harness — it uses its own config loading

### Acceptance Criteria

- `injectChildrenSections` is completely removed from `AdminPages.php`
- `tabs.yaml` uses `sections: "tab"` (only accepts tab entries)
- `tab.yaml` uses `sections: "fieldTypes"` (accepts any field type)
- PHP meta-config uses `'sections' => 'fieldTypes'` (string)
- `data-field-types` emits `{"fieldTypes": [...]}` (keyed object)
- `resolveSections` correctly resolves: named list refs, single handle refs, inline arrays, undefined
- `reconcileValues` resolves references before checking sections — no data loss on load
- Content-type save round-trip preserves complete nested hierarchy (tabs → tab entries → nested fields)
- All PHP tests pass (`make test`) — no hanging
- TypeScript type-check passes (`npm run type-check`)
- All JS tests pass (`npm run test --`)
- Build succeeds (`npm run build`)
- Field-type YAML lint passes (`npm run lint:config:field-types`)

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
