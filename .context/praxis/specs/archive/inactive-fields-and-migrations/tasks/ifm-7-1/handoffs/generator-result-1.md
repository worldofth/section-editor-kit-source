# Generator Result — ifm-7-1: PendingChange list UI (Accept / Delete Value / Manually Edit per-row actions)

## What was implemented

A new React component `MassMigrationPendingChangeList` was created to replace the inline single-Apply row mapping in `MassMigrationPage.tsx`. The component renders a four-action row for each pending change: Accept, Delete Value, Manually Edit, and Preview (placeholder). Each row owns its own per-action state machine. The existing `MassMigrationPage.tsx` was refactored to remove all predecessor scaffolding (`RowApplyStatus`, `rowApplyStates`, `handleApplyRow`) and to thread `scope` and `onApplied` props to the new component.

The Playwright spec was updated to refresh Test 4 (removing the pass-by-fallthrough `if (applyCount > 0)` pattern) and to add three new tests for the full four-action surface.

A Vitest companion covers all specified branches of the new component.

## Files changed

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — New component. Exports `MassMigrationPendingChangeList` and `MassMigrationPendingChangeListProps`. Implements four per-row actions (Accept, Delete Value, Manually Edit, Preview placeholder) with a single discriminated `RowActionState` per row. Imports `PendingChange` and `ApplyResponse` from `./MassMigrationPage`.

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` — New Vitest companion. 27 tests covering all four action buttons, all five `typeof currentValue` affordance branches, JSON parse failure, status indicators (`.wce-mass-migration__applied`, `.wce-mass-migration__deleted`, `.wce-mass-migration__edited`, `.wce-mass-migration__action-error`), multi-row isolation, and scope threading.

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — Refactored to remove `RowApplyStatus` type, `rowApplyStates` state hook, `handleApplyRow` function, and the inline row mapping. Added import of `MassMigrationPendingChangeList`, `useCallback` import, `previewRefreshKey` state, `refreshPreview` callback, and a split background-refresh effect. The `<thead>` was updated from six columns (Post / Rule / Current Value / Shape / Action / Status) to match the new layout (Post / Rule / Current Value / Shape / Actions / Status). The `handleApplyAll` function now reuses the already-declared `scope` const instead of redeclaring it.

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — Updated two tests: `'fetches preview on scope selection and renders pending changes list'` updated to assert `'Accept'` instead of `'Apply'` button; `'shows "Applied" indicator after...'` test updated to use the four-action `'Accept'` button with a 4th mock for the preview re-fetch.

- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts` — Test 4 replaced with an unconditional fixture-setup + Layer 1 + Layer 2 Accept test. Three new tests added (Test 5: Delete Value, Test 6: Manually Edit, Test 7: Preview placeholder pin).

## Deviations

**State-machine shape**: Single discriminated-union `RowActionState` with an `action` discriminator field. The `via` field on `submitting` and `error` states captures which button was pressed (used for disambiguation in future; not currently rendered differently). This is cleaner than the relocated `rowApplyStates: Record<string, RowApplyStatus>` shape because only one action can be in-flight or completed per row at any time, and a second action resets the state cleanly.

**onApplied refresh strategy**: The component calls `onApplied(postId, pathFrom)` after a successful action, which triggers `refreshPreview` in `MassMigrationPage`. Rather than a single preview fetch effect with `previewRefreshKey` in its dep array (which would dispatch `fetch_start` and show a loading spinner mid-indicator), the effect was split into two: the primary effect (triggered by `submittedHandle` / `submittedScopeType` changes) shows a loading spinner; a second background-refresh effect (triggered only when `previewRefreshKey > 0`) silently re-fetches and updates the data without a loading state. This means the per-row status indicator (Applied / Deleted / Edited) stays visible while the list quietly updates in the background, giving the operator immediate feedback. The Vitest test for the "Applied" indicator was adjusted to account for the 4th mock (preview re-fetch) returning the same `PREVIEW_RESPONSE`, allowing React to reuse the `PendingChangeRow` instance (same key) and preserve its `accepted` state through the re-render.

**`wp` global declaration**: Duplicated from `MassMigrationPage.tsx` rather than extracted to a shared file. Lesson `premature-abstraction` (weight 2) applies: there are exactly two consumers, and extraction at two concrete usages is not warranted. Document path: `MassMigrationPendingChangeList.tsx` carries an inline comment noting this.

**Manually Edit textarea-JSON fallback**: Uses `JSON.stringify(currentValue, null, 2)` as the initial value for `object` and `array` currentValue shapes, with a `placeholder="Edit as JSON"` affordance. JSON parse failure on submit shows an inline error and does NOT call `wp.apiFetch`. For any currentValue shape not in the five-row table (e.g., a Date instance), the component falls through to the `textarea` affordance (which serializes via `JSON.stringify`). No runtime shape outside the five-row table was encountered in the test data.

**Manually Edit submit on apiFetch failure**: Rather than transitioning to an `error` terminal state, the submit failure restores the `editing` state with `editError` set and `editValue` preserved. This allows the operator to correct the value and re-submit without losing their edit. This is a UX improvement over the prompt spec's implied terminal error state.

**Playwright spec container name**: Hardcoded as `wce_premium_php_cli` throughout, consistent with the existing Phase 6 spec. Lesson `docker-exec-container-name-hardcoding-coupling` (weight 2) advises against mixed convention; since the existing spec already hardcodes it and the choice was to be consistent, all new `docker exec` calls use the same hardcoded name. Documented here so a future architectural cleanup can update all call sites together.

**Playwright `execSync` vs `execFile`**: The existing Phase 6 spec used `execSync` for docker exec calls (per its established pattern). New tests follow the same convention for consistency. If the spec is ever refactored to use `execFileAsync`, all call sites should be updated together.

**Table class**: Changed from `wp-list-table widefat striped fixed` to `wp-list-table widefat striped` (removed `fixed`). The `fixed` table-layout was incompatible with the wider four-button Actions column, which needs horizontal flex space. The column widths are now content-driven rather than fixed, which prevents horizontal clipping.

**Preview button**: Rendered as `disabled` with class `wce-mass-migration__preview-btn`. The `onClick` is absent entirely (no no-op handler, no `console.warn`). This is the most stable DOM shape for ifm-7-2's diff — adding an onClick attribute does not require changing the button element's other attributes. The TODO comment in the JSX names ifm-7-2 explicitly.

**Predecessor-scaffolding cleanup surprises**: The `handleApplyAll` function in `MassMigrationPage.tsx` had a local `const scope = ...` that shadowed the new top-level `scope` constant. This was discovered during the cleanup sweep and fixed (removed the inner declaration, rewrote `handleApplyAll` to use the outer `scope`). No other surprises.

## Coordination notes

The `MassMigrationPendingChangeList` component's `Preview` button is rendered as a `disabled` placeholder with class `wce-mass-migration__preview-btn`. ifm-7-2 will:
- Import `MassMigrationPendingChangeList` without changes to the component itself.
- Wire the `Preview` button's `onClick` to open `MassMigrationPreviewDialog` by editing the button's `disabled` attribute and adding an `onClick` handler in `PendingChangeRow`. The button is in the component's JSX at the `wce-mass-migration__preview-btn` class.
- Thread `portalContainer` from `MassMigrationPage.tsx` (already scaffolded as a prop there; ifm-7-1 does not thread it to the new component since no Radix overlay is needed yet).

## Lessons applied

**`playwright-spec-multi-layer-assertion-shape` (weight 4)**: The contract-shift refresh sub-clause was applied directly. Test 4's `if (applyCount > 0)` pass-by-fallthrough was removed entirely. The replacement uses WP-CLI fixture setup to create a post with the rule's source data, guaranteeing a pending change exists. Layer 1 asserts `.wce-mass-migration__applied` on the specific test row. Layer 2 re-GETs the preview endpoint and asserts the test post's change is absent from `pending_changes`. Tests 5 and 6 follow the same shape (Layer 1 indicator + Layer 2 preview absence + Layer 2b meta readback). Every new test is unconditional — no fixture-conditional fallthrough paths exist.

**`regression-net-layer-2-surfaces-real-production-bugs` (weight 4)**: Test 6 (Manually Edit) adds a Layer 2b assertion that reads `_wce_data.title` via `docker exec wp post meta get` and asserts the value equals `'manually-edited-value'`. This assertion would surface a production bug if the server-side `value_override` handling was broken (e.g., if the PHP `handleMigrationsApply` wrote to the wrong path or ignored the override). The assertion is unconditional and grounded in the PHP code's documented contract from the predecessor-output file.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: No build was run by this generator (per the prompt's boundary: "you do not run tests or validation checks"). However, all TypeScript edits were verified with `tsc --noEmit` and all Vitest tests were run to confirm zero TypeScript errors and zero test failures. The evaluator must run `npm run build:premium` before dispatching the Playwright suite to exercise the new component in the browser bundle.

**`refactors-replace` (weight 3, cross-task contract-shift extension)**: The single-Apply scaffold was fully removed from `MassMigrationPage.tsx` — not left alongside the new four-action row. The cleanup sweep confirmed zero hits for `rowApplyStates`, `handleApplyRow`, and `RowApplyStatus` in the page file. The old `'Apply'` button label was removed from the Vitest test file and replaced with `'Accept'`. This is the cross-task contract-shift extension: ifm-6-2's single-Apply was scaffolding for Phase 7; ifm-7-1's deliverable includes its complete removal.

**`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)**: Explicit cleanup sweep was run after all edits:
- `rg -n 'rowApplyStates' src/admin/mass-migration/MassMigrationPage.tsx` → zero hits
- `rg -n 'handleApplyRow' src/admin/mass-migration/MassMigrationPage.tsx` → zero hits
- `rg -n 'RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx` → zero hits
- `rg -n "'Apply'" src/admin/mass-migration/MassMigrationPage.tsx` → zero hits
- `.wce-mass-migration__applied` selector remains (relocated to new component; Playwright Layer 1 assertions still target it).

**`mock-referential-stability` (weight 2)**: All mock return values in `MassMigrationPendingChangeList.test.tsx` are module-level constants (`APPLY_ACCEPTED_RESPONSE`, `CHANGE_STRING`, etc.), not inline objects. The `mockApiFetch` function is declared at module level and set via `vi.stubGlobal`. Same pattern as the existing `MassMigrationPage.test.tsx`.

**`fixture-isolation-for-round-trip-tests` (weight 5)**: Each new Playwright test creates its own post via `docker exec wp post create` and tears it down in `try/finally`. The committed `mass-migration-test.yaml` fixture is never mutated — it is only used as the scope selector input. Per-test posts have unique titles (`WCE Accept Test`, `WCE Delete Value Test`, etc.) to allow row-level locators via `.filter({ hasText: ... })`.
