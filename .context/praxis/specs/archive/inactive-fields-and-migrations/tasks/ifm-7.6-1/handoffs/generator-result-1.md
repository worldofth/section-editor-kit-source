# Generator Result — ifm-7.6-1

## What was implemented

Three additive changes close the top-right cell of the coverage matrix: top-level post-type field migration via mass-migration REST.

**1. Fixture extension** — Added a new migration rule `ifm_mass_migrate_ok → newHandle` to `wce_e2e_test.yaml`. Using a task-scoped source key keeps this spec decoupled from `migrations-per-page.spec.ts` (which uses `ifm_migrate_ok`). The destination `newHandle` is already a declared text field in the fixture, so no new field declaration was needed.

**2. New Playwright spec** — Created `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` (spot-check flavour, no serial mode). A new file was chosen over extending `mass-migration-admin.spec.ts` (1074 lines, serial mode) because the new tests are per-test-throwaway-post pattern and are cleanest in isolation. The spec contains one test covering Layer 1 (REST response) + Layer 2 (post-meta readback):

- `beforeEach` seeds a throwaway `wce_e2e_test` post via `execFileSync docker` with `_wce_data = {"values":{},"lostValues":{"ifm_mass_migrate_ok":"migrate-me"}}`. The source key is placed in `lostValues` to mirror the reconcile-then-migrate real-world path (an undeclared field gets orphaned to `lostValues` by the React reconciler; the PHP handler's `extractValuesAndLostValues` reads both dicts).
- `afterEach` force-deletes the post via WP-CLI.
- The single test navigates to the mass-migration admin page, reads `wcpMassMigration.nonce` + `restRoot`, then:
  - Layer 1a: GET preview with `?content-type=wce_e2e_test` — asserts HTTP 200, `pending_changes` contains an entry for the seeded post with `rule.from === 'ifm_mass_migrate_ok'`, `rule.to === 'newHandle'`, `currentValue === 'migrate-me'`, `pathFrom/pathTo` match, `proposedShape === 'move'`.
  - Layer 1b: POST apply with the pending change's rule + `scope: content-type:wce_e2e_test` — asserts HTTP 200, `applied: true`, no failures.
  - Layer 2: `execFileSync docker exec wce_premium_php_cli wp post meta get` reads the raw `_wce_data`, applies `parseHiddenInputWrapper` (canonical shape discriminator, copied verbatim from `migrations-recursive-descent.spec.ts:55-75`), and asserts source key absent + destination key present with migrated value.

**3. PHPUnit extension** — Extended `RestEndpointsTest.php` with two new test methods in a new content-type-scope (ifm-7.6-1) section:

- `test_preview_content_type_scope_enumerates_top_level_field_migration` — seeds a `page` post with wrapper-shape `_wce_data` where the source key `heading` is in `lostValues`, dispatches the preview endpoint with `?content-type=page`, and asserts the full PendingChange shape (postId, pathFrom, pathTo, proposedShape, currentValue).
- `test_apply_content_type_scope_persists_top_level_field_migration` — same seed shape, dispatches the apply endpoint, and asserts Layer 1 (response envelope: `applied: true`) + Layer 2 (get_post_meta: source key absent from values + lostValues, destination key present with migrated value).

Both PHPUnit tests reuse the existing `makePublishedPost`, `makeWrapperData`, and `MIGRATION_MOVE_RULE` fixtures from the class.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Additive: appended `{from: ifm_mass_migrate_ok, to: newHandle}` migration rule. Existing `ifm_migrate_ok` and `ifm_migrate_fail` rules preserved unchanged.
- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-content-type-scope.spec.ts` — New Playwright spec file covering top-level content-type field migration via mass-migration REST (Layer 1 REST + Layer 2 post-meta).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Extended with `test_preview_content_type_scope_enumerates_top_level_field_migration` and `test_apply_content_type_scope_persists_top_level_field_migration` in a new ifm-7.6-1 section.

## Deviations

**apply handler is NOT preview_only — Layer 2 asserts on-disk state (not response envelope).**

The predecessor briefing (ifm-6-1 deviation #3) warned the apply handler might return `preview_only: true` and that Layer 2 might need to fall back to asserting `transformed.values` from the response. Runtime verification of `RestController.php` (content-type branch of `handleMigrationsApply`, lines 1810–1834) confirmed the live handler calls `Runner::migrateAfterReconcile`, writes back via `writePostData`, and returns `{ applied: bool, post_id, revision_id, failures }` — no `preview_only` key anywhere in the response. This matches the ifm-6-3 write-strategy contract. Layer 2 therefore asserts the on-disk post meta state directly, which is the stronger assertion. No finding needs to be surfaced to the phase reviewer on this point.

No other deviations. The fixture was extended additively as planned; no mu-plugin changes were needed (the `wce_e2e_test` post type was already registered and `get_posts(['post_type' => 'wce_e2e_test'])` works for an explicit post-type argument regardless of `exclude_from_search`).

## Coordination notes

The additive rule added to `wce_e2e_test.yaml` (`ifm_mass_migrate_ok → newHandle`) is the only cross-task file touch. ifm-7.6-2 (next task in this phase) also extends the same fixture. The additive-only discipline keeps the fixture stable: ifm-7.6-2's read of `wce_e2e_test.yaml` will see the original two rules plus the new `ifm_mass_migrate_ok` rule; neither of these affects ifm-7.6-2's work, which targets section-level fields.

## Lessons applied

**playwright-spec-multi-layer-assertion-shape (weight 4)**: Both layers are unconditional in the Playwright spec and the PHPUnit test. Layer 1 pins the REST contract (preview response shape and apply envelope). Layer 2 reads `_wce_data` via WP-CLI post meta get (Playwright) / get_post_meta (PHPUnit) and asserts the on-disk state independently. The `parseHiddenInputWrapper` discriminator is applied before keying into values — copied verbatim from `migrations-recursive-descent.spec.ts:55-75` per the lesson's wrapper-vs-flat shape-discrimination rule. The apply-side Layer 2 is the stronger assertion because it catches failures in `writePostData` that Layer 1 alone cannot see.

**wp-cross-plugin-hook-contract (weight 3)**: Verified the cross-plugin contract is intact before writing assertions that depend on it. `RestController.php` imports `use WCE\ConfigLoader;` (single import, correct direction: premium imports free). The `resolveScopeResources` content-type branch calls `$loader->getConfigForPostType($scopeHandle)` — the ConfigLoader comes from the premium RestController constructor (constructor-injection pattern confirmed from ifm-6-1). No `use WCEPro\` hits in the free plugin. Contract intact.

**bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: The new Playwright spec is pure test code — no `.tsx`/`.ts` source files in `src/` were modified. The spec itself is TypeScript and was type-checked (`tsc --noEmit` clean). No runtime bug was discovered that would require a source edit. The lesson's precondition (`npm run build:premium` must run before Playwright dispatch) is documented in the spec's file-header comment and is non-negotiable per the evaluator's pre-dispatch bundle-freshness check.
