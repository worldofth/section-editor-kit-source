# Predecessor output — current state ifm-7.5-4 builds on

Codebase claims here are hypotheses per lesson `handoff-runtime-read` (weight 5). Read the cited source files at runtime to confirm.

## The bug — `InactiveFieldsPanel.tsx` lines 28-35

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

The `value` parameter is a `Field` from `@/types/index`. When `value` is a string `'hello'`, `JSON.stringify('hello')` returns `'"hello"'` (with literal double quotes). The clipboard then contains `"hello"` — six characters, not five. Pasting into a text editor shows the quote marks. The user's report:

> i have a migration for heading to header, [...] but copy-to-clipboard puts `"hello"` on the clipboard for a string value.

## The Field type (from `src/types/index.ts`)

`Field` is a recursive discriminated union covering:
- Primitives: `string`, `number`, `boolean`, `null`
- Object shapes: plain `Record<string, Field>` (e.g., compound field objects, `TaggedTabsValue`)
- Array shapes: `Field[]` (e.g., sections arrays, repeater children, multi-value string arrays)

For the clipboard fix:
- Strings → raw string (no JSON wrapping).
- Numbers / booleans / null → `String(value)` for human-readable output (`"42"`, `"true"`, `"null"`).
- Objects + arrays → `JSON.stringify(value)` (existing behaviour, preserved).

## The existing test file — `InactiveFieldsPanel.test.tsx`

Key patterns (around line 23-35):

```tsx
// userEvent.setup() installs its own navigator.clipboard polyfill, overwriting any
// beforeEach-level navigator mock. Use applyClipboardMock() AFTER userEvent.setup()
// in every test body that exercises clipboard.
const mockClipboardWrite = vi.fn()

function applyClipboardMock() {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockClipboardWrite },
    writable: true,
    configurable: true,
  })
}
```

Lesson `userEvent-clipboard-polyfill-collision` (weight 2) describes the polyfill-overwrite pattern. The helper is called inside each test body that interacts with the clipboard. Mirror this pattern for any new test you add.

### The existing assertion (line ~111)

```tsx
expect(mockClipboardWrite).toHaveBeenCalledWith(JSON.stringify('Old Title Value'))
```

`JSON.stringify('Old Title Value')` evaluates to `'"Old Title Value"'` — the bug being fixed. After the fix, this assertion becomes:

```tsx
expect(mockClipboardWrite).toHaveBeenCalledWith('Old Title Value')
```

(No `JSON.stringify` wrapper around the expected value because the test is asserting a string value's raw clipboard output.)

You can either update this single assertion in place AND add new tests for the other branches, OR rename / split the existing test into per-branch coverage. Generator's choice; keep the test file's structure clean.

## Vitest mock-reset discipline

The existing test file uses standard `vi.clearAllMocks()` or `vi.resetAllMocks()` in `beforeEach` (read to confirm which). For this task, the clipboard-mock fixture is a single `vi.fn()` reset at the top — the mockResolvedValueOnce queue concerns from ifm-7-1 do not apply because this isn't `wp.apiFetch` mocking; it's a plain function mock. Either `clearAllMocks` or `resetAllMocks` works.

## Related component — ComponentCard's section copy (NOT what's being fixed)

`src/components/ComponentCard.tsx` has a different copy action via `clipboardApi.copy` that copies a whole section (handle + values) to clipboard with a structured wire format. That is a separate feature, unrelated to MT-2. Do NOT touch it.

The bug being fixed is specifically the per-inactive-field copy in `InactiveFieldsPanel.tsx`'s `EntryRow.handleCopy`.

## No browser test needed

Clipboard contract is unit-testable. Lesson `userEvent-clipboard-polyfill-collision` (weight 2) exists precisely because the unit test layer is the right place to verify clipboard behaviour — `navigator.clipboard.writeText` is mockable, and the existing `applyClipboardMock` helper has all six prior tests passing reliably.

A Playwright browser test would add cost (docker preflight, bundle rebuild, wall-clock budget) for no additional signal. The task's `validations` array confirms: `[type-check, lint, test]` only.

## Cross-task awareness

Tasks run sequentially via `work-next`, one at a time. ifm-7.5-4 has no dependencies (per the task index: `dependencies: []`) so it runs as soon as `work-next` picks it up; execution order across the phase is determined by `work-next`'s priority logic.

### File-level overlap with ifm-7.5-5

ifm-7.5-5 (cosmetic + scope cleanup) also edits `src/components/InactiveFieldsPanel.tsx` for the MT-1 accordion border fix. The two edits target different lines (this task: `handleCopy` at ~line 28-35; 7.5-5: `<AccordionItem>` className at ~line 118), so they are semantically orthogonal. Whichever runs second simply works against the first's committed state — no special coordination required. Just be aware that when this task runs, 7.5-5 may have already landed in HEAD (or may still be pending).
