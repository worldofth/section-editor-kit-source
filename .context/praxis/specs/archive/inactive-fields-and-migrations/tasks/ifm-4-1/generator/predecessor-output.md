# Predecessor Output — ifm-4-1 dependencies

This task depends on `ifm-1-1` (MigrationRule + handle pattern) and is co-located with the Phase 1 path utility from `ifm-1-2`. Both shipped without scope-counted deviation. The relevant API surface is quoted verbatim below; read this file before writing code, and read the named files directly to confirm anything that surprises you.

---

## ifm-1-1 — `MigrationRule` and `migrations?` config fields

**File**: `src/types/index.ts`

The `MigrationRule` discriminated union (verbatim from `src/types/index.ts:1105–1107`):

```typescript
export type MigrationRule =
  | { from: string; to: string }
  | { from: string; delete: true }
```

The `migrations?: MigrationRule[]` field exists on three config types — both `SectionConfig` and the two top-level fields-based content-type configs:

- `SectionConfig.migrations?` at `src/types/index.ts:1186`
- `PageTypeConfig.migrations?` at `src/types/index.ts:1207`
- `PostTypeConfig.migrations?` at `src/types/index.ts:1246`

All three are optional. A config with no migrations declared has `migrations: undefined`, not `migrations: []`. Your code must tolerate `undefined` — the existing runner (`migrateAfterReconcile` in `src/lib/migrations/runner.ts`) accepts `migrations: MigrationRule[]` directly, so the call site at `src/main.tsx` passes `config.migrations ?? []`. The same defensive shape applies here: when computing path options, do not assume `migrations` is the trigger for anything; the function walks the *config shape*, not the rules.

`MigrationRule` is NOT what your component renders — it is the value the editor produces. Your component renders one `to` cell at a time, so its input type is `string` (a dotted-path string) and its output type is `string`.

Handle-pattern reservation: handles match `^[a-zA-Z_][a-zA-Z0-9_-]*$`. The `.` character is reserved as the dotted-path delimiter. Validated against the entire repository in ifm-1-1 (zero violations across 50 files, 974 handles). You therefore do not need to escape or guard against handles that contain dots.

---

## ifm-1-2 — `pathToDotted` / `dottedToPath` utility

**File**: `src/lib/migrations/path.ts`

Public surface (verbatim from `src/lib/migrations/path.ts:13–41`):

```typescript
export function pathToDotted(path: Path): string {
  return path.map(String).join('.')
}

export function dottedToPath(s: string): Path {
  if (s.startsWith('.') || s.endsWith('.')) {
    throw new Error(`invalid dotted path: ${s}`)
  }

  if (s === '') {
    return []
  }

  const integerPattern = /^(0|[1-9]\d*)$/

  return s.split('.').map((segment) => {
    if (integerPattern.test(segment)) {
      return Number(segment)
    }
    return segment
  })
}
```

For Phase 4, `pathToDotted` is what your walk function calls to serialise each accumulated `Path` into a dotted-string option label.

**Import discipline**: `Path` is a type-only import. The codebase uses `verbatimModuleSyntax`, so types must be imported with `import type`:

```typescript
import type { Path } from '@/types'
import { pathToDotted } from '@/lib/migrations/path'
```

A mixed import (`import { pathToDotted, type Path }`) is permitted by the lint config but the conventional form in this project keeps types in a separate `import type` declaration.

`Path` itself is defined in `src/types/index.ts` as roughly `(string | number)[]`. The numeric segments occur when array indices are addressed; for migration destinations, segments are always handle strings (FR-5 forbids array-typed destinations). Your walk function builds `Path` arrays out of handle strings only.

---

## sectionLists.ts — tree-walk reference

**File**: `src/lib/sectionLists.ts`

This module is not a hard dependency of ifm-4-1, but it is the closest existing example of a pure config-tree walk in this codebase. Read it to align with the project's conventions for walking section trees. The two relevant exports:

- `isInlineSection(entry)` — type predicate distinguishing inline `SectionConfig` objects from handle-reference strings.
- `resolveSections(entries, lists)` — walks a mixed array, resolving each entry to a `SectionConfig`.

You may not need either function directly — your walk operates on a single config's `fields` array — but the file demonstrates how the project structures pure-walk functions: lowercase camelCase exports, type predicates with concrete return-type-as-narrowing, no caching, no side effects.

---

## What you do NOT do

- You do not modify `src/types/index.ts`. The types are settled.
- You do not modify `src/lib/migrations/path.ts`. The utility is settled.
- You do not modify any existing field component under `src/components/fields/`. Your new `PathPickerDropdown` is a sibling, not a replacement.
- You do not register `PathPickerDropdown` as a field type. That is ifm-4-2's deliverable — it requires changes at five touchpoints (FieldType union, SectionConfigField variant, EAGER/LAZY_FIELD_COMPONENTS map, ALL_KNOWN_FIELD_TYPES set, schema regeneration), all of which belong with the integration task.
- You do not integrate `PathPickerDropdown` into `AdminPages.php`'s `editorConfigData`. Same reasoning.

---

## Files you will touch

New files only:

- `src/lib/migrations/pathOptions.ts` — the pure walk function.
- `src/lib/migrations/pathOptions.test.ts` — Vitest coverage.
- `src/hooks/usePathOptions.ts` — the memoised hook wrapper.
- `src/hooks/usePathOptions.test.tsx` — React Testing Library coverage (the hook is consumed in a component; use `renderHook` from `@testing-library/react`).
- `src/components/PathPickerDropdown.tsx` — the React component.
- `src/components/PathPickerDropdown.test.tsx` — React Testing Library coverage.

No existing files are modified.
