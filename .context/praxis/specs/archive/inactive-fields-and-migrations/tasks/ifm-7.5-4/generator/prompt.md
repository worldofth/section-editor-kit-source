# Generator — ifm-7.5-4: Clipboard primitive fix in InactiveFieldsPanel

You are a generator implementing the Phase 7.5 MT-2 UX fix: the InactiveFieldsPanel's copy-to-clipboard handler currently calls `JSON.stringify(value)` for all values, so a string value `hello` lands on the clipboard as `"hello"` (with literal double quotes). For primitive string values, the clipboard should receive the raw string; objects and arrays should still serialise as JSON.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## What you are fixing

The user reported, verbatim:

> Copy-to-clipboard in `InactiveFieldsPanel.tsx:30` calls `JSON.stringify(value)` so a string value `hello` lands on the clipboard as `"hello"` (with literal quote marks). For primitive string values, write the raw string; reserve `JSON.stringify` for objects/arrays. Update unit tests accordingly.

Current implementation at `src/components/InactiveFieldsPanel.tsx` around lines 28-35 (line numbers may have drifted slightly at HEAD; confirm at runtime):

```tsx
const handleCopy = async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(value))
    toast.success('Copied to clipboard')
  } catch {
    toast.error('Copy failed')
  }
}
```

## The clipboard contract (pre-pinned)

Branch the clipboard output by the value's runtime type:

```tsx
function serialiseForClipboard(value: Field): string {
  if (typeof value === 'string') return value                  // raw string
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)   // "42", "true"
  if (value === null) return 'null'                            // human-readable null
  if (value === undefined) return ''                           // empty (shouldn't happen for stored Field values)
  return JSON.stringify(value)                                 // objects + arrays serialise
}
```

Then `handleCopy` calls `serialiseForClipboard(value)`.

You may extract the helper to a module-level function (preferred — easier to unit-test independently) or inline as a function-expression inside `handleCopy`. Either is fine; document the choice.

`Field` is the type imported from `@/types/index` at the top of the file. The runtime shapes a `Field` can hold are: string, number, boolean, null, plain object (e.g., a Tabs `TaggedTabsValue`), or array (e.g., a sections array). Multi-value primitives store `string[]` — `Array.isArray(value)` returns true for those, so they fall through to `JSON.stringify` correctly.

## Read these files first

1. `predecessor-output.md` (this folder) — the current `handleCopy` slice + the existing test file's clipboard mock pattern.
2. `src/components/InactiveFieldsPanel.tsx` — read in full (148 lines). The component and its `EntryRow` subcomponent.
3. `src/components/InactiveFieldsPanel.test.tsx` — read in full. The existing test at ~line 96 asserts `JSON.stringify('Old Title Value')`; that assertion changes to the raw string after the fix.
4. `src/types/index.ts` — confirm the `Field` type definition. It's a discriminated union of string | number | boolean | null | object shapes plus arrays.

## What you must deliver

1. **The serialisation discrimination** in `InactiveFieldsPanel.tsx`. Either a module-level `serialiseForClipboard` helper or an inline function inside `handleCopy`. The new logic produces:
   - String → raw string.
   - Number / boolean → `String(value)` (yields `"42"`, `"true"`).
   - `null` → `'null'` (literal four-character string).
   - Object (including `TaggedTabsValue`-shaped objects and plain records) → `JSON.stringify(value)`.
   - Array → `JSON.stringify(value)` (arrays for sections, compound fields, etc.).

2. **Unit tests** in `InactiveFieldsPanel.test.tsx`. Update the existing test at ~line 96 ("copy button calls navigator.clipboard.writeText with JSON-serialised value") — rename or split it. Add tests covering each branch:
   - Copy a string value → clipboard receives the raw string (no quotes).
   - Copy a number value → clipboard receives `"42"` (or whatever the number is).
   - Copy a boolean value → clipboard receives `"true"` or `"false"`.
   - Copy a null value → clipboard receives `"null"`.
   - Copy an object value → clipboard receives the JSON string.
   - Copy an array value → clipboard receives the JSON string.

   The existing `applyClipboardMock()` helper handles the `userEvent.setup()` polyfill collision (lesson `userEvent-clipboard-polyfill-collision` weight 2). Use it in every new test that exercises the clipboard path.

3. **Generator-result handoff** + process reflection per the templates.

## What you do NOT do

- Do NOT change the `toast.success('Copied to clipboard')` / `toast.error('Copy failed')` calls. Those are correct.
- Do NOT change the `Field` type. The serialisation handles all current shapes.
- Do NOT touch the delete-entry action (`onDelete`). Out of scope.
- Do NOT touch the panel-rendering UI (collapsed accordion, count badge, etc.). Out of scope.
- Do NOT touch the `ComponentCard.tsx` section copy action — that's a different feature (copies a whole section via `clipboardApi.copy`, not a single inactive field value).
- Do NOT run `git commit`. Orchestrator owns commits.
- Do NOT pass a baseline test failure (lesson `test-failures-never-out-of-scope` weight 5).

## Validation gates

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test -- src/components/InactiveFieldsPanel.test.tsx
```

Plus a full `npm run test --` to confirm no regression elsewhere.

## Output format

Write `handoffs/generator-result.md` + `handoffs/process-reflection-generator.md` per the templates. Iteration number appended by orchestrator.
