# Generator Result — ifm-7.6-3

## What was implemented

Five changes close the canonical Phase 7.6 coverage gap: content-type field migration whose path traverses into a tabs branch, across both runners and all three assertion surfaces.

**Outcome categorisation: B — Both runners fail, fix landed on both sides.**

Writing the fixture cases against FR-5 (before inspecting runner source) immediately produced failures in both Vitest and PHPUnit. The shared root cause: both runners' lostValues lookup used nested object traversal (`getAtPath`) against the flat-dotted-key format that `reconcileFields` actually emits when a tabs-nested field is orphaned (`"tabs.seo.meta_desc": "value"` as a verbatim key, not `{tabs: {seo: {meta_desc: "value"}}}`). Both runners were fixed symmetrically.

**1. Parity fixture extension** — Added two new cases to `tests/fixtures/migrations/parity-cases.json`:

- **Case 13** (the canonical FR-5 gap): `lostValues: {"tabs.seo.meta_desc": "flat-key orphan"}`, rule `{from: "tabs.seo.meta_desc", to: "tabs.seo.description"}`. Expected: `values.tabs.seo.description = "flat-key orphan"`, empty lostValues. This exercises the real-world reconcileFields output format where orphaned tabs-nested fields are stored as flat dotted string keys.
- **Case 14** (asymmetric cross-tab): `values: {tabs: {seo: {meta_desc: "seo-content"}}}`, rule `{from: "tabs.seo.meta_desc", to: "summary"}`. Expected: `values.summary = "seo-content"`, `values.tabs.seo` has no `meta_desc` key.

Both cases declare `fieldConfigs` with the tabs shape: `{type: "tabs", handle: "tabs", fields: [{type: "tab", handle: "seo", fields: [{handle: "meta_desc", type: "text"}, {handle: "description", type: "text"}]}]}`. Case 14 additionally includes `{handle: "summary", type: "text"}` at top level for the asymmetric destination.

**2. TS runner fix** — Added `getAtPathFromLostValues` (dual-strategy lookup: flat dotted key first for multi-segment paths, nested traversal fallback) and `deleteAtPathFromLostValues` (same dual-strategy for deletion) to `src/lib/migrations/runner.ts`. Updated `migrateAfterReconcile` to use these helpers for all lostValues operations. The flat-key-first strategy is required because `sectionsDataLayer.ts` line ~342 produces:
```
lostValues[`${field.handle}.${tabConfig.handle}.${lostKey}`] = lostVal
```
This is a verbatim flat string key, not a nested object — the existing `getAtPath` traversal failed silently on these.

**3. PHP runner fix** — Added three private methods to `Runner.php` mirroring the TS dual-strategy: `pathExistsInLostValues`, `getAtPathFromLostValues`, `deleteAtPathFromLostValues`. Updated `migrateAfterReconcile` to call these for all lostValues operations.

**4. New post type and fixture** — Created `tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` with a tabs field (`handle: tabs`) containing an seo tab (meta_desc, description, meta_title) and content tab (headline); top-level summary field; one migration rule: `tabs.seo.meta_desc → tabs.seo.description`. Registered `wce_e2e_test_tabs` post type in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` with `exclude_from_search: false` (same rationale as `wce_descent_test`: required so `get_posts(['post_type' => 'any'])` in `GlobalSectionsRepository::findAffectedPagesByHandle` returns posts of this type).

**5. Playwright spec** — Created `tests/e2e/premium/migrations-content-type-tabs.spec.ts` with two tests under a single premium spec (consolidation decision — both paths exercise the same runner contract, co-locating the finding is cleaner):

- **Test A (React reconcile)**: Seeds a post with `lostValues: {"tabs.seo.meta_desc": "seo-content-to-migrate"}` (flat-dotted-key format, the real-world reconciler output). Navigates to the post-edit screen. Waits for `.cf-section-editor` to attach, then `[role="tablist"]` to be visible. Clicks the SEO Tab trigger. Layer 1: asserts `getByLabel('Description', { exact: true })` has value `SOURCE_VALUE`. Layer 2: reads `input[name="wce_data"][type="hidden"]` value, applies `parseHiddenInputWrapper` (updated to handle all three payload shapes including the `$wceWrapper` sentinel), asserts `values.tabs.seo.description === SOURCE_VALUE` and `values.tabs.seo.meta_desc !== SOURCE_VALUE`.
- **Test B (mass-migration REST)**: Seeds a post with `values: {tabs: {seo: {meta_desc: "seo-content-to-migrate"}}}` (nested format). Layer 1a: GET preview — asserts `pendingEntry.pathFrom === "tabs.seo.meta_desc"`, `pathTo === "tabs.seo.description"`, `currentValue === SOURCE_VALUE`, `proposedShape === "move"`. Layer 1b: POST apply — asserts `applied: true`, empty `failures`. Layer 2: WP-CLI meta readback — asserts `seoStored.description === SOURCE_VALUE`, `seoStored.meta_desc !== SOURCE_VALUE`.

## Files changed

- `/data/projects/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — Added cases 13 and 14.
- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — Added `getAtPathFromLostValues` + `deleteAtPathFromLostValues`; updated `migrateAfterReconcile`.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — Added `pathExistsInLostValues`, `getAtPathFromLostValues`, `deleteAtPathFromLostValues`; updated `migrateAfterReconcile`.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` — New fixture file for the wce_e2e_test_tabs post type.
- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Added `wce_e2e_test_tabs` post type registration.
- `/data/projects/wp-component-editor/tests/e2e/premium/migrations-content-type-tabs.spec.ts` — New Playwright spec.

## Deviations

**Outcome B: both runners shared the same latent bug — flat-dotted-key lostValues format was never tested.**

FR-5 claims the dotted-path contract covers tabs traversal. Writing parity case 13 with `lostValues: {"tabs.seo.meta_desc": "flat-key orphan"}` immediately failed both Vitest and PHPUnit. The root cause: `reconcileFields` in `sectionsDataLayer.ts` produces lostValues with flat dotted string keys for orphaned tabs-nested fields. Neither runner had ever been tested against this format — all 16 prior cases used either flat single-segment keys (`{"meta_desc": "value"}`) or nested objects (`{tabs: {seo: {meta_desc: "value"}}}`). The flat multi-segment key format is unique to the tabs reconciler output.

Fix rationale: the dual-strategy lookup (flat key first, nested fallback) preserves backward compatibility with all 16 existing cases while adding the missing flat-key support. The failing assertions (cases 13 and 14) remain as regression coverage after the fix — they are the regression net for the FR-5 contract.

**Test A Layer 1: label selector must be exact to avoid matching "Meta Description".**

`getByLabel(/description/i)` matched the `meta_desc` field (whose label is "Meta Description") before the "Description" field because the regex matched the substring. Fixed with `getByLabel('Description', { exact: true })`.

**Test A Layer 2: `meta_desc` is present in values after migration (not absent).**

The initial assertion checked for absence of `meta_desc` from `values.tabs.seo`. This is incorrect: `reconcileValues` initialises all declared fields (including `meta_desc`) with empty values during page load. After migration, `meta_desc` is present but empty in `values.tabs.seo` — only the source value has moved to `description`. The assertion was changed to: `values.tabs.seo.meta_desc !== SOURCE_VALUE`.

**`parseHiddenInputWrapper` updated to handle `$wceWrapper` 3-key sentinel shape.**

The existing implementation only detected the legacy 2-key wrapper. `HiddenInput.tsx` emits `{ $wceWrapper: true, values, lostValues }` (3 keys) when lostValues are non-empty. Added a sentinel shape case (detect `$wceWrapper === true`, extract `values`) before the legacy structural check.

## Validation results

All six gates pass:

- **type-check**: `npx tsc --noEmit` — clean
- **lint**: `npx eslint src tests --ext .ts,.tsx` — clean
- **test**: 1961/1961 Vitest tests pass (cases 13 and 14 green; all 16 prior cases unchanged)
- **php-test**: 227/227 PHPUnit assertions pass (cases 13 and 14 green via `@dataProvider fixtureCases()`)
- **browser**: Both Test A and Test B pass
- **build**: `npm run build:premium` — clean (2.70s)

## Lessons applied

**bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: `npm run build:premium` was run before Playwright dispatch.

**test-failures-never-out-of-scope (weight 5)**: Both runner failures (cases 13 and 14) were fixed rather than bypassed. The failing assertions remain as regression coverage.

**playwright-spec-multi-layer-assertion-shape (weight 4)**: Both layers are asserted unconditionally where the hidden input is present. Layer 1 pins the UI state (Description field value). Layer 2 reads the hidden input or WP-CLI meta and asserts on-disk state independently.
