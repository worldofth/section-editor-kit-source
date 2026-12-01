# Generator Result — ifm-2-1: InactiveFieldsPanel (per-section + top-level)

## What was implemented

Added the `InactiveFieldsPanel` React component and wired it into both render sites (top-level orphans in `TopLevelFields.tsx`, per-section orphans in `ComponentBody.tsx`). The panel is a shadcn `Accordion` (collapsible, default-collapsed) that returns `null` when `entries` is empty. Each entry row shows the field key, a truncated JSON preview, a Copy button (clipboard + sonner toast feedback), and a Delete button (inline Check/X confirm pattern — no AlertDialog, which is not installed).

The per-section delete path required a new data-layer recipe (`removeSectionLostValueWithPatches`) and a new context method (`removeSectionLostValue`) that flows through the patch/history pipeline so undo/redo observes the deletion. The top-level delete path uses `setLostValues` (plain state replace, not undo-observable — per the design documented in predecessor-output.md).

A Playwright spec (`tests/e2e/free/inactive-fields.spec.ts`) exercises the 3-test serial suite: seed a post with per-section lostValues, verify the panel appears, delete one entry, save, and assert via the `wce_data` hidden input that the deleted key is gone and the kept key remains.

The clipboard mock in `InactiveFieldsPanel.test.tsx` required a design correction from the initial approach: `@testing-library/user-event`'s `setup()` call installs its own `navigator.clipboard` polyfill, overwriting any beforeEach-level `Object.defineProperty`. The fix is to apply `Object.defineProperty(navigator, 'clipboard', ...)` **after** `userEvent.setup()` inside each test that exercises the clipboard path. A helper function `applyClipboardMock()` encapsulates this. This was a non-obvious jsdom/userEvent interaction; see Deviations.

## Files changed

- `/data/projects/wp-component-editor/src/components/InactiveFieldsPanel.tsx` — Created. Collapsible accordion panel for orphaned field values; `EntryRow` subcomponent with Copy (clipboard + sonner toast) and Delete (inline Check/X confirm) actions. Returns `null` when `entries` is empty.

- `/data/projects/wp-component-editor/src/components/InactiveFieldsPanel.test.tsx` — Created. 10 tests: empty-renders-null, collapsed-by-default, expand-shows-entries, show-all-keys, copy-calls-writeText, copy-success-toast, copy-failure-toast, delete-shows-confirm, confirm-delete-calls-onDelete, cancel-delete-not-called. Clipboard mock applied after `userEvent.setup()` per the jsdom/user-event interaction discovered during implementation.

- `/data/projects/wp-component-editor/src/components/TopLevelFields.tsx` — Modified. Added `InactiveFieldsPanel` integration for top-level lostValues. Both render branches (flat list and Content/Options tabs) were restructured to share an outer `<div>` wrapper so the panel renders at the bottom regardless of which branch is active. `handleDeleteLostValue` uses `Object.fromEntries`/`filter` to remove the key (avoids the `_removed` unused-variable lint issue with destructure-omit).

- `/data/projects/wp-component-editor/src/components/ComponentBody.tsx` — Modified. Added `InactiveFieldsPanel` for per-section lostValues. Wired `removeSectionLostValue(basePath, key)` as the delete handler. Panel placed at the bottom of both render branches (flat list and tabs).

- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.ts` — Modified. Added `removeSectionLostValueWithPatches(values, path, key)`. Returns `[values, [], []]` (same reference) for no-op cases (path doesn't resolve, lostValues absent, key missing). Uses `produceWithPatches` for the success path; deletes the `lostValues` property entirely when the last key is removed.

- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` — Modified. Added describe block `removeSectionLostValueWithPatches` with 5 tests covering: key removed (one remaining), last key removed (property deleted), missing section index (no-op), missing lostValues (no-op), missing key (no-op). Fixed `makeValues` parameter type from `Record<string, unknown>` to `Record<string, Field>` to match `Section.lostValues` typing.

- `/data/projects/wp-component-editor/src/contexts/EditorStateContext.tsx` — Modified. Added `removeSectionLostValue(path: Path, key: string): void` to the interface and implementation. Follows the `updateField` pattern: `setValuesInternal` → `removeSectionLostValueWithPatches` → patch-capture → `onMutationRef.current` notification with the same guard (`!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current`).

- `/data/projects/wp-component-editor/src/contexts/EditorStateContext.test.tsx` — Modified. Added describe block `removeSectionLostValue` with 2 tests: (1) onMutation fires when key exists; (2) lostValues property is deleted when last key is removed. Uses the existing `TestConsumer onRender` callback pattern to capture state without triggering `react-hooks/globals` lint errors.

- `/data/projects/wp-component-editor/tests/e2e/free/inactive-fields.spec.ts` — Created. 3 serial tests. IFM-1 seeds a post via REST + WP-CLI docker exec with a section containing two lostValues entries and verifies the panel accordion trigger is visible. IFM-2 expands the panel and verifies both keys appear. IFM-3 deletes one entry, saves via form submit, and reads the `input[name="wce_data"]` hidden input to assert the deleted key is absent and the kept key is present in `section.lostValues`.

## Deviations

**Integration sites mismatch (project-plan.md vs static context)**: The project plan's prose named `ComponentCard.tsx` and `App.tsx` as integration sites. The generator prompt's `integration-sites.md` already named the correct sites: `ComponentBody.tsx` and `TopLevelFields.tsx`. This is not a deviation from the static-context instruction; it is a deviation from project-plan.md. `pre_approved: true`, `budget_counted: false` — pre-decided by the static context.

**Scope expansion: `removeSectionLostValue` + `removeSectionLostValueWithPatches`**: The plan did not name these explicitly. The data-layer-context-flow constraint (weight 5) — every mutation must flow through the patch pipeline for undo/redo observability — made the expansion mandatory. Adding `setLostValues` for per-section delete would bypass history. `pre_approved: true`, `budget_counted: true`.

**No AlertDialog used**: The prompt mentioned mirroring RepeaterField's AlertDialog pattern. AlertDialog is not installed in the shadcn UI library. The inline Check/X confirm pattern (already used in `RepeaterField` and `ComponentCard`) was used instead. This matches the real component tree and is the correct approach.

**Clipboard mock requires post-`userEvent.setup()` application**: The prompt instructed module-level clipboard mock setup (per the `mock-referential-stability` lesson). However, `@testing-library/user-event`'s `setup()` call installs its own `navigator.clipboard` polyfill via `Object.defineProperty(window.navigator, 'clipboard', ...)`, overwriting any earlier assignment. The fix is a helper function `applyClipboardMock()` that re-applies the mock after `userEvent.setup()` in each clipboard test. The stable `vi.fn()` reference is still declared at module level; only the assignment to `navigator.clipboard` moves into each test. This preserves the referential-stability principle while accounting for the userEvent interaction.

**Playwright spec location**: The prompt named `tests/e2e/specs/inactive-fields.spec.ts`. The actual project uses `tests/e2e/free/` for free-build Playwright specs (matching the existing directory structure). The spec was placed at `tests/e2e/free/inactive-fields.spec.ts`.

## Coordination notes

None. This task is self-contained. The Playwright spec seeds its own fixture post and cleans it up in `afterAll`. No sibling task deliverables are touched.

## Lessons applied

- **data-layer-context-flow (weight 5)**: Drove the scope expansion to add `removeSectionLostValueWithPatches` and `removeSectionLostValue`. Per-section delete could not use `setLostValues` (which bypasses the patch pipeline); a dedicated recipe was required.

- **fixture-isolation-for-round-trip-tests (weight 5)**: The Playwright spec seeds `_wce_data` via WP-CLI docker exec (not REST API, which ignores `_wce_data` since it's registered with `show_in_rest => false`). Cleanup is via REST DELETE in `afterAll`.

- **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: Both `npm run build:free` and `npm run build:premium` were run after the final TypeScript edit. Both succeeded without errors.

- **handoff-runtime-read (weight 5)**: All predecessor line references were verified against the current file state. The `EditorStateContext` interface shape and the `updateField` patch-notification pattern were read from the current source rather than relying on predecessor prose.

- **mock-referential-stability**: Applied in spirit — the `vi.fn()` reference (`mockClipboardWrite`) is declared at module level and reused across tests. The assignment to `navigator.clipboard` is moved into per-test setup to account for `userEvent.setup()`'s polyfill installation.

- **playwright-spec-multi-layer-assertion-shape (weight 4)**: Layer 1 (UI accordion visibility, entry deletion disappears) + Layer 2 (hidden input readback asserts `section.lostValues` shape after save + reload).
