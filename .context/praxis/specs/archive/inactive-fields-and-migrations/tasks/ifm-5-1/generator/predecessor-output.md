# Predecessor Output — ifm-5-1

This file quotes the load-bearing output of completed dependencies. Read it before authoring the fixture file or extending the TS test suite. Treat the quotes as authoritative — do not paraphrase, do not infer alternative shapes.

## Dependency: ifm-3-1 — TS migration runner

### Public API surface

The TS runner produced by ifm-3-1 exposes a single public function with this exact signature, in `src/lib/migrations/runner.ts`:

```typescript
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

The runner does not return failures from the function — it appends them to a module-level buffer. The buffer is exposed via three accessors in `src/lib/migrations/failures.ts`:

```typescript
export type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}

export function appendFailure(failure: MigrationFailure): void
export function drainFailures(): MigrationFailure[]
export function peekFailures(): readonly MigrationFailure[]
```

The `drainFailures()` call uses `buffer.splice(0)` — atomic read-and-clear — and is the canonical mechanism for the fixture-driven tests to isolate failure observations between fixture cases.

### Algorithmic invariants the fixture must encode

Quoted verbatim from `src/lib/migrations/runner.ts`:

1. **ARRAY_FIELD_TYPES**: `const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])`. Destination paths whose resolved field config has `type` in this set fire a `target-is-array` failure, not a `target-missing` failure.

2. **Source lookup order**: `lostValues` first, then `values`. From the runner:
   ```typescript
   const lostResult = getAtPath(currentLostValues, fromPath)
   const valResult = lostResult.found ? { found: false as const } : getAtPath(currentValues, fromPath)
   ```
   If a key exists in both, the lostValues copy wins and the values copy is left untouched.

3. **Tabs traversal — destination only**: `resolveFieldConfig` traverses into `tabs` and `tab` typed field-configs only. All other types (including `repeater`/`sections`/`children`) stop at the matched config so the caller's `ARRAY_FIELD_TYPES` check fires correctly for paths like `'items.title'`.

4. **Source-missing is a no-op, not a failure**: when `lostResult.found === false && valResult.found === false`, the rule is skipped with `continue` and no failure is appended. The `source-missing` reason in `MigrationFailure` is reserved for explicit cases not produced by the standard `migrateAfterReconcile` path (it remains in the enum for future use).

5. **Immutable inputs**: `migrateAfterReconcile` returns a new `{values, lostValues}`; it does not mutate either argument. Deep-path writes use the immutable `setNestedAtPath` / `setAtPath` helpers, which copy parent objects rather than mutating in place.

### The canonical 15-case test enumeration

Quoted from `src/lib/migrations/runner.test.ts`. The fixture file MUST include a parameterised case for every entry in this enumeration; the TS test extension MUST consume the fixture for the same cases.

| Case  | Description                                                                                          |
|-------|------------------------------------------------------------------------------------------------------|
| 1     | Move from `lostValues` to a primitive field in `values`. `{from: 'heading', to: 'title'}`.            |
| 2     | Move from `values` to another field in `values`. `{from: 'old_name', to: 'new_name'}`.                |
| 3     | Delete from `lostValues`. `{from: 'stale', delete: true}`.                                            |
| 4     | Delete from `values`. `{from: 'remove_me', delete: true}`.                                            |
| 5     | Source missing from both `values` and `lostValues` → no-op, no failure.                               |
| 6     | Target-missing failure: destination is not in `fieldConfigs` (move rule).                             |
| 7a    | Target-is-array failure: destination is a `repeater` field.                                            |
| 7b    | Target-is-array failure: destination is a `sections` field.                                            |
| 7c    | Target-is-array failure: destination is a `children` field.                                            |
| 7d    | Target-is-array failure: destination is a path **through** a repeater (`items.title`). The runner stops at `items` and fires `target-is-array`, NOT descends into `repeater.fields`. |
| 8     | Multi-rule chain: a→b then b→c, in order. Both apply, end state is `{c: value}`.                       |
| 9     | Mixed: first rule succeeds, second rule fails for target-missing. Both observations land.             |
| 10    | Empty migrations array → inputs unchanged.                                                            |
| 11    | Dotted-path traversal into a tabs branch succeeds when destination resolves. Source is a top-level orphaned key in `lostValues`; destination is `tabs.seo.description` resolved via the tabs-config-traversal rule. |
| 11b   | Dotted-path source traversal from nested `lostValues` tabs structure. Both source and destination are multi-segment nested paths into a `tabs` shape. |

Cases 11 and 11b are both required — they are not interchangeable. Case 11 exercises `resolveFieldConfig`'s tab-config-traversal for the destination side. Case 11b exercises the runner's deep-path source-lookup AND deep-path destination-write helpers (`getNestedAtPath` / `setNestedAtPath`) on both sides.

Case 7d is the compound-path-into-typed-field case that was added in ifm-3-1's iter-2. Its expected failure has `reason: 'target-is-array'` and `rule: {from: 'heading', to: 'items.title'}`. The runner stops at `items` (type `repeater`, in ARRAY_FIELD_TYPES) and emits `target-is-array`; it does NOT descend into `items.fields` to find `title`. This contract is load-bearing — without case 7d, the fixture and the runner's iter-2 fix can drift silently.

### Minimal field-config fixtures (for fixture authoring reference)

Quoted from `src/lib/migrations/runner.test.ts`:

```typescript
const textField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'text' }) as SectionConfigField

const repeaterField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'repeater', fields: [] }) as SectionConfigField

const sectionsField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'sections', sections: [] }) as SectionConfigField

const childrenField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'children' }) as SectionConfigField

function tabsField(
  handle: string,
  tabHandle: string,
  leafFields: SectionConfigField[],
): SectionConfigField {
  return {
    handle,
    label: handle,
    type: 'tabs',
    fields: [
      {
        handle: tabHandle,
        label: tabHandle,
        type: 'tab',
        fields: leafFields,
      },
    ],
  } as SectionConfigField
}
```

The fixture file MUST inline the same minimal field-config shapes as JSON literals (`{handle, label, type}`; `{handle, label, type: 'repeater', fields: []}`; etc.). Do NOT invent new shapes — both TS and PHP must consume identical JSON.

### ifm-3-1 deviations (verbatim — load-bearing)

Quoted from ifm-3-1's generator-result handoff:

> "Multi-segment path traversal for source/destination values. The prompt described the runner's path operations with an implication of top-level single-segment key access. The test requirement 11 ('move from `tabs.seo.meta_desc` to `tabs.seo.description` succeeds') requires that both the source lookup and the destination write handle multi-segment dotted paths against `Record<string, Field>`. Implementing only single-segment access would have made test 11 a structural no-op (source always missing → always a no-op, not a success). The deep immutable traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`) were added as private functions. No exported API changed. The `resolveFieldConfig` function was not changed — its tabs-traversal logic is the same as specified.

> Test case 11 split into 11 + 11b. The canonical test 11 uses a top-level orphaned key (`meta_desc` in lostValues) with a tabs-destination path to exercise `resolveFieldConfig` tab-branch traversal. An additional test 11b exercises the full round-trip where both source and destination are multi-segment nested paths."

ifm-3-1 iter-2 fix (verbatim):

> "Changed the terminal case for non-traversable types with a remaining tail from `return null` to `return match`. Previously, when the path had remaining segments and the current match was not a `tabs`/`tab` type, the function returned `null`. Now it returns the matched field config (e.g., the repeater itself), so the caller's `ARRAY_FIELD_TYPES.has(destConfig.type)` check fires correctly as `target-is-array`."

The fixture's case 7d MUST encode the post-fix behaviour — a path through a repeater fires `target-is-array`, not `target-missing`.

## Dependency: ifm-1-2 — Path utility

### TypeScript signature

`src/lib/migrations/path.ts` exports two pure functions:

```typescript
export function pathToDotted(path: Path): string
export function dottedToPath(s: string): Path
```

where `Path = (string | number)[]` (from `src/types/index.ts`).

### Number coercion contract (load-bearing for the fixture)

Quoted from `path.ts`:

> "Segments matching `/^(0|[1-9]\d*)$/` are coerced to int; all others remain string."

This means a dotted string like `'fields.2.value'` parses to the path array `['fields', 2, 'value']` — note the integer `2`, not the string `"2"`. The fixture file MUST encode numeric path segments as JSON integers (e.g., `[0]`, `[1, "items", 2]`), not as quoted strings. If the fixture encodes path segments as strings where they should be numbers, the byte-identical assertion in PHP (ifm-5-2) will fail because PHP's `json_decode($json, true)` also lands integers as `int` types, and the array-equality check would diverge.

For the current 15-case enumeration, none of the cases use index-shaped paths (all source/destination paths in the migrations are dotted handle-strings), so the failure records' `sectionPath` is always `[]` (empty array). But the path-resolution contract is still load-bearing for any future case that exercises a numeric segment.

### Empty path / empty string

Quoted from `path.ts`:

> "Empty path ↔ empty string."

The fixture's failure records use `sectionPath: []` (empty array). This is the JSON shape that round-trips correctly through both TS (`Path = []`) and PHP (`array<int|string>` with `count() === 0`).
