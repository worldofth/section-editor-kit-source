# Generator Result — ifm-7.5-3: Mass-migration handle dropdown
## Iteration 1

## Status
COMPLETE — all four validation gates pass.

## Validation Gate Results

| Gate | Result |
|------|--------|
| `npm run type-check` | PASS (clean, no errors) |
| `npm run lint` | PASS (clean, no warnings) |
| `npm run test --` | PASS (1955 tests, 123 test files, all green) |
| `npm run build:premium` | PASS (bundle emitted, massMigrationAdmin chunk rebuilt) |

Playwright dispatch: pending evaluator Phase 2. Bundle rebuilt as precondition (lesson `bundle-rebuild-precondition-for-typescript-regressions` weight 5). The `massMigrationAdmin-*.js` chunk hash changed from the pre-task hash, confirming the rebuild took effect.

## Deliverables

### 1. New file: `src/admin/mass-migration/SectionHandleSelect.tsx`

A standalone component that renders the Radix Select primitive populated from the sections-ranked catalogue. Accepts `value`, `onChange`, `sections`, `loading`, `error`, `disabled?` props.

States handled:
- **loading**: disabled trigger with "Loading sections…" placeholder
- **error**: free-text input fallback + error notice ("Could not load section list; using free-text input")
- **empty**: "No section handles available — rebuild the usage index first."
- **populated**: `SelectItem` per filtered section, `handle` as value, `label` as text

### 2. Modified: `src/admin/mass-migration/MassMigrationPage.tsx`

Changes:
- Added imports: `SectionHandleSelect`, `RankedSection` (from `SectionHandleSelect.tsx`), `PortalContainerProvider`
- Removed local `RankedSection` interface (now imported)
- Added three new state variables: `sections`, `sectionsLoading`, `sectionsError`
- Modified sections-ranked fetch effect (Approach A): single fetch populates both badge state and dropdown state
- Form: conditional rendering — section scope → `<PortalContainerProvider><SectionHandleSelect/></PortalContainerProvider>`; content-type scope → free-text input (unchanged)
- Submit button: disabled when section scope is loading or no handle selected (and not in error fallback)

### 3. Modified: `src/admin/mass-migration/MassMigrationPage.test.tsx`

Changes:
- Added `userEvent` import and `waitFor` import
- Extended `RANKED_RESPONSE_WITH_GLOBAL` fixture: 2 regular sections + 1 global section
- Updated `RANKED_RESPONSE` fixture to include `is_global: 0` field
- Updated `'renders scope selector on mount'`: checks for `role="combobox"` instead of label-linked input
- Updated `'switches scope type'`: renamed to clarify content-type scope uses free-text
- Updated preview-submission tests: use `userEvent.click(trigger)` + `userEvent.click(option)` for section scope dropdown interaction
- Updated failure-banner and error tests: switched to content-type scope (free-text input still applicable for those flows)
- Added 5 new tests:
  - `'renders dropdown with non-global sections in section scope'`
  - `'shows "No section handles available" when sections response is empty'`
  - `'falls back to free-text input and shows error notice when sections-ranked fetch fails'`
  - `'filters out sections with missing or empty handle before rendering dropdown options'`
  - `'selection in the dropdown sets scopeHandle and enables Preview submit'`

### 4. Modified: `tests/e2e/premium/mass-migration-admin.spec.ts`

Changes:
- Added `selectSectionHandle(page, label)` helper: clicks the combobox trigger, waits for the option by label, clicks it. Handles error-fallback mode gracefully.
- Updated all 5 existing tests that used `page.locator('#wce-mass-migration-handle').fill('mass-migration-test')` to use `await selectSectionHandle(page, 'Mass Migration Test')`
- Added new Test 8 (ifm-7.5-3): `'section-scope shows dropdown; selecting handle triggers preview fetch with correct query param (Layer 1 + Layer 2)'`
  - Layer 1a: confirms `role="combobox"` is present (not `role="textbox"`)
  - Layer 1b-c: opens dropdown, selects first option, confirms trigger text updates
  - Layer 1d: preview surface renders without error
  - Layer 2: intercepts the preview fetch via `page.on('request')` and confirms the URL contains `section=<selectedHandle>` — cross-verified via a sections-ranked REST readback to know what handle to expect

## Decisions

### Source-reuse decision: Approach A (shared state)

**Rationale**: The sections-ranked response is identical for both the badge (max updated_at derivation) and the dropdown (option list). Using shared state:
1. Single `wp.apiFetch` call on mount — no duplicate network traffic
2. Unit tests need only one `mockResolvedValueOnce(RANKED_RESPONSE)` per test (not two)
3. The `cancelled` guard prevents state updates after unmount, shared correctly across both consumers
4. Consistent with lesson `mock-referential-stability` (weight 2): single fetch, single mock queue position

Approach B (separate fetch) would add a second `useEffect`, a second `wp.apiFetch` call, and require tests to queue two `mockResolvedValueOnce` calls — more complexity with no benefit since the data source is the same.

### Component structure: separate file vs inline

`SectionHandleSelect` is in its own file (`src/admin/mass-migration/SectionHandleSelect.tsx`) rather than inlined in `MassMigrationPage.tsx` because:
1. The component has 4 distinct render states (loading / error / empty / populated) which adds ~80 lines
2. The `RankedSection` type is co-located with the component that uses it for rendering
3. `MassMigrationPage` imports the type back, which is the canonical import direction

### Portal-container threading

`SelectContent` in `src/components/ui/select.tsx` calls `usePortalContainer()` from context. Rather than threading `portalContainer` as an explicit prop through `SectionHandleSelect`, I wrap the `SectionHandleSelect` render site in `<PortalContainerProvider container={portalContainer}>` inside `MassMigrationPage.tsx`. This matches the `MassMigrationPendingChangeList` pattern (which also wraps `MassMigrationPreviewDialog` in `PortalContainerProvider` at the render site).

### Auto-submit on selection: NOT implemented

The prompt flagged auto-submit-on-select as optional. I chose NOT to implement it for consistency: the content-type scope has an explicit Preview click step; making section scope auto-submit creates an asymmetry. Operators familiar with the content-type flow would submit twice (once from auto-submit, once from clicking Preview). The explicit Preview button is preserved for both scopes.

### `is_global` filter placement

Filtering happens at the `MassMigrationPage` render site (the `sections.filter(...)` call in the conditional JSX), not inside `SectionHandleSelect`. This makes the filter decision explicit and testable at the page level, and keeps `SectionHandleSelect` a pure renderer that accepts pre-filtered data. The prompt's integration-sites.md shape `sections={sections.filter(s => s.is_global === 0)}` is exactly what's implemented.

## Deviations

### Deviation 1: `'renders scope selector on mount'` test updated

**Original**: checked `screen.getByLabelText('Section handle:')` which expected a text input linked via `htmlFor`/`id`.
**Updated**: checks `screen.findByRole('combobox', { name: 'Section handle' })` which matches the Radix Select trigger.
**Rationale**: the dropdown replaces the text input in section scope; the test must match the new DOM shape. The label is still `htmlFor="wce-mass-migration-handle"` and the trigger has `id="wce-mass-migration-handle"`, so both are linked — but the role changes from `textbox` to `combobox`.

### Deviation 2: Preview-flow tests switched to content-type scope

Tests that cover "failure banner", "error on fetch failure" behaviours were switched to content-type scope rather than requiring dropdown interaction. These tests don't care about section-vs-content-type scope semantics; they test the preview-result rendering. Keeping them in content-type scope (free-text input) avoids userEvent overhead in tests that don't need to exercise the dropdown.

### Deviation 3: `#wce-mass-migration-handle` ID moved to Select trigger in section scope

The existing Playwright tests used `page.locator('#wce-mass-migration-handle').fill(...)`. Since that ID now lives on the Radix Select trigger (a `button`), `fill()` doesn't apply. All existing Playwright tests updated to use `selectSectionHandle(page, 'Mass Migration Test')` helper.

## Cross-task dependency note

This task's UX value depends on ifm-7.5-2's PHP recursive-descent fix being in place. The dropdown lets operators pick the right handle; the corrected mass-migration endpoint (7.5-2) then correctly finds affected posts for nested sections. Without 7.5-2, the dropdown works but the preview may return empty results for sections nested inside tabs — that would look like "no migrations for this handle" which is the exact confusion the dropdown was meant to eliminate. Both fixes together close the MT-3 gap completely.
