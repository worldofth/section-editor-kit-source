# Integration Sites — ifm-7-1

Exact file paths, splice points, and component-tree relationships for ifm-7-1's deliverables. The generator should walk the actual component tree before threading props (per react-component.md's "Walk the actual component tree before threading props" discipline).

## New files to create

### `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`

The component file. Exports `MassMigrationPendingChangeList`. Receives:

- `changes: PendingChange[]` — from MassMigrationPage's preview-state.
- `scope: string` — the formatted scope string (`section:hero` or `content-type:page`) MassMigrationPage already constructs.
- `onApplied?: (postId: number, pathFrom: string) => void` — optional callback so MassMigrationPage can refresh the preview-list after an action. The actual refresh strategy (refetch preview vs. optimistic-remove the row) is the generator's choice; document in handoff.

Imports `PendingChange` and `ApplyResponse` interfaces from `./MassMigrationPage` (they are already exported — see predecessor-output.md). Do NOT re-declare these interfaces.

Per-row action wiring uses `wp.apiFetch` (already declared in MassMigrationPage.tsx — declare the same `wp` global in the new file or import the declaration; either is acceptable, document the choice).

### `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx`

Vitest companion. Mirror the existing `MassMigrationPage.test.tsx` pattern (read it first to understand mock setup, test runner, render helper). Cover at minimum:

- All four actions render their button (Accept, Delete Value, Manually Edit, Preview placeholder for ifm-7-2 — see "Preview button placeholder" below).
- Accept calls `wp.apiFetch` with the rule's default transform + `value_override: null` + the correct scope string.
- Delete Value calls `wp.apiFetch` with the rule rewritten to `{ from, delete: true }`.
- Manually Edit opens an inline editor on click; submitting calls `wp.apiFetch` with `value_override` populated.
- The four `typeof currentValue` branches in the manually-edit affordance each pick the correct input shape (string → text input, number → number input, boolean → checkbox, object/array → textarea-JSON).
- JSON parse failure on textarea-JSON submit shows the inline error and does NOT call `wp.apiFetch`.
- After a successful action, the row's status indicator renders with the correct class name.

Mock `wp.apiFetch` per the existing pattern in `MassMigrationPage.test.tsx`. Apply `mock-referential-stability` (lesson, weight 2) — mock return values are module-level constants, not inline objects.

## Files to modify

### `src/admin/mass-migration/MassMigrationPage.tsx`

Splice points (verify line numbers at edit time via `git diff HEAD` or `Read` — line numbers below are from the current HEAD; surgical edits may shift them):

1. **Around line 485-538** — the pending-changes table's `<tbody>` row mapping. Replace the inline row JSX with `<MassMigrationPendingChangeList changes={previewState.data.pending_changes} scope={scope} onApplied={...} />`. The `<thead>` columns shift from six (Post / Rule / Current Value / Shape / Action / Status) to five or four depending on the generator's chosen layout — pick a layout that accommodates four action buttons + a status column without horizontal scrolling at typical viewport widths. Document the chosen layout in the handoff.

2. **Lines 157-171** — `RowApplyStatus` and `ApplyAllStatus` type declarations. `RowApplyStatus` either moves into `MassMigrationPendingChangeList.tsx` (preferred — it's now an implementation detail of the new component) or stays at the page level if `ApplyAllStatus` reuses its shape. Generator's choice; document.

3. **Lines 193-196** — `rowApplyStates` state hook. Move into the new component (matched to choice in step 2).

4. **Lines 267-296** — `handleApplyRow` function. Move into the new component (or rename / reshape as the new component's internal action dispatcher).

5. **`previewState.data.pending_changes.length === 0`** check (line ~453) and the row-count summary (line ~461) remain in MassMigrationPage — they're not per-row state.

The "Apply All" button (lines 464-470) stays in MassMigrationPage — it operates across all changes, not per-row.

### `tests/e2e/premium/mass-migration-admin.spec.ts`

The existing spec uses `test.describe.configure({ mode: 'serial' })` (kitchen-sink flavour). Refresh Test 4 in lockstep with the new four-action surface (see predecessor-output.md "Playwright spec contract"); add three new tests after Test 4 for the remaining actions.

Tests 1, 2, 3 do NOT need changes — they assert against the page-level scaffolding (heading, scope tabs, preview submit, rebuild button, last-indexed badge) which stays in MassMigrationPage.

Helper to add (or inline): a fixture-setup helper that creates a test post with stored data on a given rule's source path. Use WP-CLI via `docker exec wce_premium_php_cli wp post create ...` + `wp post meta update _wce_data ...` — see the existing setup pattern in similar premium specs for shape reference. Teardown via `docker exec wce_premium_php_cli wp post delete ... --force` in a `try/finally` so cleanup runs even if assertions fail.

The container name is `wce_premium_php_cli` (premium site). If `docker exec` reports "no such container", run `make ps SITE=premium` to read the live container name — do not hardcode a guessed name. (Lesson `docker-exec-container-name-hardcoding-coupling` weight 2 advises against hardcoding; the existing Phase 6 spec hardcodes it though, so consistency with that file is fine — generator's call, document the choice.)

## Preview button placeholder (ifm-7-2 hand-off)

ifm-7-1 renders the Preview button (the fourth action) but does NOT wire it to a working dialog — that's ifm-7-2's deliverable. For ifm-7-1, the Preview button:

- Renders alongside Accept / Delete Value / Manually Edit.
- Is `disabled` OR `onClick` is a no-op (with a `console.warn` or a TODO comment is acceptable).
- Has the same DOM shape Phase 7-2 will hook into (so ifm-7-2 is a minimal edit, not a re-layout).

Document this in the generator handoff so ifm-7-2's author knows where to wire the click handler.

## Component-tree walk for prop threading

Before threading `changes` and `scope` into the new component, walk the tree:

- `src/admin/mass-migration/main.tsx` — mounts `<MassMigrationPage portalContainer={...} />`. No changes needed here.
- `MassMigrationPage.tsx` — owns `previewState`, `scopeType`, `submittedHandle`, `submittedScopeType`. Constructs the `scope` string (lines 271-273 and 302-304). Renders the pending-changes table. **This** is where the new component slots in.
- `MassMigrationPendingChangeList.tsx` (new) — leaf-level for the per-row UX. No further nesting.

The component tree is shallow — only two files on the prop chain. The integration is a straight slice, not a multi-layer threading exercise.

## Bundle entry confirmation

`vite.config.ts` line ~103-108 already declares the `massMigrationAdmin` entry inside the `!isFreeBuild()` gate:

```typescript
massMigrationAdmin: 'src/admin/mass-migration/main.tsx',
```

The new `MassMigrationPendingChangeList.tsx` is imported by `MassMigrationPage.tsx` which is imported by `main.tsx` — Vite tree-shakes / bundles it into the existing entry automatically. No `vite.config.ts` change required.

## CSS class name registry (for Playwright selector stability)

Reserve these class names for the post-action indicators (Layer 1 selectors in the Playwright spec):

- `.wce-mass-migration__applied` — Accept success (keep existing class for selector stability).
- `.wce-mass-migration__deleted` — Delete Value success.
- `.wce-mass-migration__edited` — Manually Edit success.
- `.wce-mass-migration__action-error` — any action failure (replaces the inline `<span style="color: #d63638">` rendering — keep error visibility but with a stable selector).

The Playwright spec's Layer 1 assertions use these. Add the classes to the rendered JSX even though they're styled inline (style attribute can coexist with className).

## What ifm-7-2 inherits

ifm-7-2 will:
- Import `MassMigrationPendingChangeList` (no changes to it from ifm-7-2's side).
- Wire the Preview button's onClick to open the `MassMigrationPreviewDialog`.
- Pass the `portalContainer` prop through from `MassMigrationPage.tsx` (already scaffolded; ifm-7-1 doesn't need to thread it).

ifm-7-1's deliverable is complete when the four-action row is functional (3 real, 1 placeholder) and the Playwright spec refresh passes Layer 1 + Layer 2 unconditionally.
