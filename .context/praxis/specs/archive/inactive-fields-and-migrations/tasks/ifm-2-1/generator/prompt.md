# Generator — ifm-2-1: InactiveFieldsPanel (per-section + top-level)

You are a generator implementing the InactiveFieldsPanel React component for the inactive-fields-and-migrations spec, Phase 2. You build the component, integrate it into two existing render sites, add a new context-method to support per-section delete with undo/redo observability, and author a Playwright spec that exercises the round-trip.

Working directory: `/data/projects/wp-component-editor/`. All commands and file references below assume `cd /data/projects/wp-component-editor/` before running.

## Scope

Build a single `InactiveFieldsPanel` component used in two places — once at the top level for the fields-based content-type orphans, and once per-section for the per-section orphans. The panel is collapsible, hidden when empty, and exposes per-entry **copy** and **delete** actions. Vocabulary: "Inactive Fields"; tone informational, not error.

Wire delete actions correctly:
- Top-level delete: `setLostValues` from `EditorStateContext` (already exists; ifm-1-3 added it).
- Per-section delete: a new `removeSectionLostValue(path, key)` context method that flows through the patch / history pipeline so undo/redo observes the deletion. You will add this method (data-layer recipe + context wiring + test). This is in scope and expected — see `generator/integration-sites.md` for the architectural reasoning.

Author one Playwright spec under `tests/e2e/specs/inactive-fields.spec.ts` covering the multi-layer assertion shape (UI redirect-and-notice + on-disk artefact via hidden-input readback) for the copy + delete round-trip.

## Step 1 — Read context

Read these files in full before writing any code:

1. `generator/integration-sites.md` — the architectural-decision-context overriding two wrong references in the project plan (ComponentCard → ComponentBody, App → TopLevelFields). Read this first.
2. `generator/predecessor-output.md` — verbatim API surface from ifm-1-3 (lostValues, setLostValues, HiddenInput auto-serialise, App.tsx provider tree). Includes the `setLostValues` "does NOT flow through history" caveat that drives the new context method.
3. `src/contexts/EditorStateContext.tsx` — read in full. Pay attention to:
   - The `EditorStateContextValue` interface (lines 51–103 region) — your new method goes here.
   - The existing `updateField` implementation — your new `removeSectionLostValue` follows its patch-capture + `onMutationRef.current` notification pattern.
   - The `useMemo` value object at the end — the new method must be included in both the object and the dep array, and the existing `react-hooks/preserve-manual-memoization` eslint-disable comment guides how to handle the disable for the new method.
4. `src/lib/sectionsDataLayer.ts` — read the existing "WithPatches" recipe shape (e.g., `updateFieldWithPatches`, `addSectionWithPatches`) so the new `removeSectionLostValueWithPatches` mirrors it.
5. `src/components/TopLevelFields.tsx` and `src/components/ComponentBody.tsx` — read both in full. Confirm the two render branches (flat list vs Content/Options tabs). The panel renders at the bottom of the outer wrapper, outside the tabs.
6. `src/components/ComponentCard.tsx` — read enough to confirm it mounts `ComponentBody` (it does, but verify the mounting prop shape so your `ComponentBody` change does not need props it does not already receive).
7. `src/components/fields/RepeaterField.tsx` — read the confirm-delete pattern using the existing Radix `AlertDialog` integration. Mirror this for the inactive-fields delete confirmation.
8. `src/components/ui/` — list the directory. Pick the shadcn primitive for the collapsible surface (`accordion`, `collapsible`, or whatever is present). Read another component that uses the same primitive to confirm the import path and prop shape.
9. `tests/e2e/specs/` — list the directory. Read one existing spec end-to-end (preferably one that uses the multi-layer assertion shape — open a post, edit, save, reload, assert via hidden input). Mirror its structure for `inactive-fields.spec.ts`.
10. `src/lib/sectionsDataLayer.test.ts` — read the orphan-values block (around lines 3120–3153) so the new recipe's unit tests slot in alongside it.

If anything in `predecessor-output.md` or `integration-sites.md` no longer matches the current file state, trust the current state. `handoff-runtime-read` (weight 5): predecessor line references go stale; the current file is authoritative.

## Step 2 — Identify all files to touch

The walk-the-actual-component-tree directive applies. Before writing, list every file you will create or modify, justifying each. Expected set (from `generator/integration-sites.md`):

- **Create**: `src/components/InactiveFieldsPanel.tsx`, `src/components/InactiveFieldsPanel.test.tsx`, `tests/e2e/specs/inactive-fields.spec.ts`
- **Modify**: `src/components/TopLevelFields.tsx`, `src/components/ComponentBody.tsx`, `src/lib/sectionsDataLayer.ts`, `src/lib/sectionsDataLayer.test.ts`, `src/contexts/EditorStateContext.tsx`, plus the closest existing test file for the context provider (find via `rg -l "EditorStateProvider"` over `src/`).

If the real tree diverges from the expected set, follow what you find — and record the divergence under Deviations.

## Step 3 — Add the data-layer recipe

Add `removeSectionLostValueWithPatches(values, path, key)` to `src/lib/sectionsDataLayer.ts`. The function:

- Takes `(values: ValuesRecord, path: Path, key: string)`.
- Returns `[ValuesRecord, Patch[], Patch[]]` — new values, forward patches, inverse patches — matching the existing `WithPatches` recipe shape.
- Uses `produceWithPatches` from immer.
- Walks `path` through sections-arrays the same way the existing `updateFieldWithPatches` does (numeric segments addressing `Section[]`, descending through `.values`). The terminal element is the `Section` whose `lostValues` map you mutate.
- Removes `lostValues[key]`. If `lostValues` becomes empty after removal, delete the `lostValues` property entirely (so the section is byte-identical to a section that never had orphans, preserving the JSON serialisation invariant).
- Returns the original values (no patches) if the path doesn't resolve to a Section, or if `lostValues` is absent, or if `key` is not present in `lostValues`. Mirror the "no-op returns original" pattern from the existing recipes — do not throw on missing input. The no-op return is literally `return [values, [], []]` (same `values` reference, empty forward patches, empty inverse patches); do NOT re-run `produceWithPatches` on a no-op input, because it produces a new identity-equal-but-reference-distinct values object that will defeat the downstream `lastNotifiedPatchesRef` dedup guard.

Add unit tests for the recipe in `src/lib/sectionsDataLayer.test.ts`, slotted alongside the existing orphan-values block:

- Removes a key from a section's lostValues (one-key remaining case).
- Removes the last key (lostValues property deleted from the section).
- No-op for missing section (path doesn't resolve).
- No-op for missing lostValues (section has no lostValues property).
- No-op for missing key (key not in lostValues).
- Patches array is non-empty for the successful cases; empty for no-ops.

## Step 4 — Add the context method

Add `removeSectionLostValue(path, key)` to `EditorStateContextValue` and implement it in `EditorStateProvider`. Mirror the existing `updateField` shape (read it first):

```typescript
const removeSectionLostValue = useCallback(
  (path: Path, key: string) => {
    setValuesInternal((current) => {
      const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(current, path, key)
      if (!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current) {
        lastNotifiedPatchesRef.current = patches
        onMutationRef.current?.({ patches, inversePatches, /* anchor as needed */ })
      }
      return nextValues
    })
  },
  []
)
```

Verify the exact `onMutationRef` payload shape by reading `updateField`'s call — the field names matter. Add the new method to the `useMemo` value object and dependency array. The existing `react-hooks/preserve-manual-memoization` eslint-disable comment already covers the memoization; add the new callback to the dep array.

Add a test that exercises the new method through the provider (uses the existing provider test harness if there is one; otherwise add the simplest renderHook-based test that asserts the post-mutation state shape).

## Step 5 — Author the component

`src/components/InactiveFieldsPanel.tsx`:

```typescript
interface InactiveFieldsPanelProps {
  entries: Record<string, Field>
  onDelete: (key: string) => void
}
```

Behaviour:

- Returns `null` when `Object.keys(entries).length === 0`. The panel is hidden, not just collapsed.
- When non-empty, renders a collapsible surface using the shadcn primitive you identified in Step 1. Default state: collapsed (the user opts in to view; this is informational chrome, not a primary surface). Title: "Inactive Fields".
- Inside the collapsed content, list each `[key, value]` pair. Display the key prominently and the value as a stringified preview (JSON.stringify with a sensible truncation — e.g., 80 chars — so a large object doesn't blow out the layout).
- Each row has two actions:
  - **Copy** button — `await navigator.clipboard.writeText(JSON.stringify(value))` inside try/catch. On success: `toast.success('Copied to clipboard')`. On failure: `toast.error('Copy failed')`. Use sonner via `import { toast } from 'sonner'` (the existing import location — read `App.tsx`'s import for `Toaster` to confirm).
  - **Delete** button — opens an `AlertDialog` (mirror `RepeaterField`'s confirm pattern). On confirm: call `props.onDelete(key)`. On cancel: close dialog. Vocabulary: "Remove inactive field" or similar — informational, not destructive-red.
- Styling: neutral, not error-coloured. A small `<Info />` lucide icon next to the title is appropriate; check `src/lib/iconRegistry.ts` for the registered import.
- The panel must work under Radix portal scoping. The component renders **inside** `PortalContainerProvider` already (it is inside `<AppContent>`), so confirm-dialogs you mount work without extra wrapping.

Tests in `src/components/InactiveFieldsPanel.test.tsx`:

- Renders nothing when `entries` is empty.
- Renders the panel collapsed when `entries` is non-empty.
- Expands on click and shows entries.
- Copy button copies the JSON-serialised value (mock `navigator.clipboard.writeText` — module-level mock for referential stability, per the `mock-referential-stability` lesson).
- Copy success toast fires.
- Copy failure (mock rejects) emits the error toast.
- Delete button opens the confirm dialog.
- Confirming delete calls `onDelete` with the correct key.
- Cancelling delete does NOT call `onDelete`.

Use `@testing-library/react`'s `render` + `screen` + `userEvent`. Read another component test in the same directory to confirm the imports and patterns.

## Step 6 — Integrate at the two render sites

**`src/components/TopLevelFields.tsx`**: Add the panel after the existing return content but inside the outer wrapper. The panel renders in both branches (flat list AND tabs split) — the cleanest shape is to render it once at the bottom of the outer wrapper, after the existing render branch returns its content. Read the current function to determine the cleanest insertion site (you may need to restructure slightly so both branches share an outer wrapper). Wire:

```typescript
const { lostValues, setLostValues } = useEditorState()
function handleDelete(key: string) {
  const { [key]: _removed, ...rest } = lostValues
  setLostValues(rest)
}
// …
<InactiveFieldsPanel entries={lostValues} onDelete={handleDelete} />
```

**`src/components/ComponentBody.tsx`**: Add the panel after the existing render branches. Wire:

```typescript
const { removeSectionLostValue } = useEditorState()
const lostValues = section.lostValues ?? {}
function handleDelete(key: string) {
  removeSectionLostValue(basePath, key)
}
// …
<InactiveFieldsPanel entries={lostValues} onDelete={handleDelete} />
```

`basePath` is already in scope (`ComponentBody`'s prop). `section` is also in scope.

## Step 7 — Author the Playwright spec

`tests/e2e/specs/inactive-fields.spec.ts`. Multi-layer assertion shape (`playwright-spec-multi-layer-assertion-shape`, weight 4):

- **Layer 1 (UI)**: Open a post with known orphaned data (use the existing test-fixtures pattern; check what's available under `tests/e2e/` for fixture setup). Verify the Inactive Fields surface appears with the expected entries. Click Copy on one entry — verify the success toast. Click Delete + confirm — verify the entry disappears from the panel.
- **Layer 2 (on-disk / readback)**: After save + reload, read the hidden input's `value` attribute via `page.locator('input[name="..."]').inputValue()` and parse the JSON. Assert the deleted key is NOT in `lostValues`. Assert the kept key IS still in `lostValues`. The hidden-input shape is the wrapper `{ values, lostValues }` when `lostValues` is non-empty, else flat `values`. Discriminate on parse with a structural check, like so:

  ```typescript
  const raw = await page.locator('input[name="..."]').inputValue()
  const parsed = JSON.parse(raw)
  const lostValues = ('values' in parsed && 'lostValues' in parsed)
    ? parsed.lostValues
    : {}
  expect(lostValues).not.toHaveProperty(deletedKey)
  expect(lostValues).toHaveProperty(keptKey)
  ```

  Discriminate by the presence of BOTH `values` and `lostValues` top-level keys, not by `'lostValues' in parsed` alone — the flat shape may legitimately contain a field named `lostValues` (it's a user-authored handle) and that would false-positive on the looser check.

Read one of the existing multi-layer specs first to mirror the auth flow, page-load shape, and assertion conventions.

**Bundle rebuild precondition** (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5): The Playwright dispatch reads the compiled JS bundle from `dist/assets/`, NOT the TypeScript source. After your last TypeScript edit and before the Playwright dispatch, run `npm run build:free && npm run build:premium`. If your iteration cycle ends with TypeScript source modified but the bundle un-rebuilt, the browser dispatches against stale JS — Layer 1 and Layer 2 will both report a phantom "no regression" because the new component is never mounted. Build the bundle as part of your final acceptance loop; the evaluator's Playwright-Dispatch Variant audits for this.

## Step 8 — Validate

Run all validations in this order:

```bash
cd /data/projects/wp-component-editor/
npm run type-check
npm run lint
npm run test
npm run build:free && npm run build:premium
# Then the Playwright spec — read evaluator's Playwright-Dispatch Variant for the
# canonical invocation (--output=test-results/<name>, sequential dispatch artefact
# preservation, pre-dispatch permalink_structure / env-var checks).
```

A failed mechanical gate is **never** out-of-scope, even when classified as "baseline" pre-existing (`test-failures-never-out-of-scope`, weight 5). If you encounter a failure caused by another part of the codebase, fix it within scope or escalate as a blocker — do not pass with `baseline: true` claims. Green is green; red is red.

If lint surfaces "unused directive" warnings for existing eslint-disable comments adjacent to your changes, verify by removing the directive and re-running lint (`eslint-directive-verification`, weight 2) — false positives exist.

## Step 9 — Output

Write `handoffs/generator-result-1.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include in the **Deviations** section, at minimum:

- The plan named `ComponentCard.tsx` and `App.tsx` as integration sites; you corrected to `ComponentBody.tsx` and `TopLevelFields.tsx` per `integration-sites.md`. State this is **not** a deviation from the static-context instruction (which already named the correct sites); it **is** a deviation from project-plan.md's prose. Mark as `pre_approved: true` and `budget_counted: false` — the corrections are pre-decided by the static context.
- The new `removeSectionLostValue` context method and the `removeSectionLostValueWithPatches` data-layer recipe — these are a scope expansion the plan did not name. Mark as `pre_approved: true` and `budget_counted: true` (the data-layer-context-flow constraint forced the expansion; record it for the deviation meta-counter per `discovery-first-scope-expansion-vs-phase-boundary-deferral`).
- Any other deviations you find at runtime.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Include any predecessor handoff assumptions that turned out wrong, any plan prose that diverged from current code state, and any prompt section that you wished were clearer.

## What you do NOT do

- Do not commit. The orchestrator owns all git operations (`agent-git-discipline`).
- Do not run any migration-runner code — that is Phase 3, not your scope.
- Do not modify `EditorStateContext`'s existing methods (`setValues`, `updateField`, `setLostValues`, etc.). The new `removeSectionLostValue` is additive.
- Do not surface a toast for delete (the entry visibly disappearing is the feedback; over-toasting is noise). Copy gets a toast; delete does not.
- Do not change `HiddenInput.tsx` or `main.tsx` — both are settled. The hidden input automatically re-serialises when `lostValues` changes.
- Do not introduce new dependencies. Sonner, shadcn primitives, Radix `AlertDialog`, and lucide-react icons are all already installed.
- Do not mock the database, the file system, or any third-party API beyond `navigator.clipboard` in unit tests. The Playwright spec hits real WordPress.
- Do not skip a failing validation gate or pass it with caveats (`out-of-scope-validation` weight 5, `test-failures-never-out-of-scope` weight 5).
