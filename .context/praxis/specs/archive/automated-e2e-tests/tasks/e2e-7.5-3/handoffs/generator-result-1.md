# Generator Result — e2e-7.5-3 (Iteration 1): Globals Fixture + Chain 5.1 CMS-Mode Round-Trip

## What was implemented

Three deliverables were authored atomically to close C1:

**Fixture authored**: `tests/e2e/fixtures/post-types/global.yaml` was created with the exact structural shape required by `getGlobalContentTypeConfig()`: a single `sections`-type field with `handle: content`, using the kitchen-sink section handles already present in the fixture tree. The absence of a `preview:` key matches the production global.yaml exactly — Globals don't preview.

**PHPUnit verified**: Both free and premium PHPUnit suites were run post-fixture with `make test`. The fixture file is invisible to the PHPUnit suites by design (the mu-plugin's `WCE_E2E_FIXTURES` gate is not set during PHPUnit runs; suites continue reading the production `site/web/app/themes/sage/config/post-types/global.yaml`). Both suites remained green at the Phase 7 baseline count.

**Chain 5.1 body authored**: The premium kitchen-sink spec's Chain 5 placeholder block was replaced with a real three-layer save round-trip test. A significant deviation from the static context file's canonical shape was required — see Deviations below.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/global.yaml` — New file. Single sections-type field with `handle: content`, `label: Section Content`, `sections: [kitchen-sink-free, kitchen-sink-premium]`. No `preview:` key. Structural shape matches production global.yaml byte-for-byte (only the sections list differs).

- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — Chain 5 block replaced. The placeholder `test.describe` body (single scope-skip test) was replaced with: `let createdUniqueId` + `let nonce` declarations, `const uniqueId`/`globalName`/`sectionData` constants with timestamp-suffix isolation, `beforeAll` reading nonce from admin page, `afterAll` with best-effort `DELETE ?confirm=true`, and `test('5.1 create-and-save single-section global (CMS-mode round-trip)')` with POST→GET→PATCH→GET layers. The comment block header was updated to document the REST route slug and the pa-8.5-2 regression-net rationale.

## Sweep Table

Per the coordinated-fix discipline:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/fixtures/post-types/global.yaml` | e2e-7.5-3 (this task) | author | Required by `getGlobalContentTypeConfig()` to register Globals admin pages and REST routes during fixture-mode runs |
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 5 block | e2e-7.5-3 (this task) | rewrite | Replace placeholder scope-skip with real Chain 5.1 save round-trip body |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 5 block | e2e-7-1 | skip | Globals is premium-only by build-time gating; scope-skip is correct and untouched |
| Production `site/web/app/themes/sage/config/post-types/global.yaml` | n/a | skip | Out of scope; PHPUnit must continue reading this file unchanged |

## Cross-Source Schema Parity Audit

Per the prescribed `cross-source-schema-parity` lesson (weight 5):

| Source | `fields[0].handle` | `fields[0].type` | `fields[0].sections` |
|---|---|---|---|
| `site/web/app/themes/sage/config/post-types/global.yaml` (production) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| `tests/e2e/fixtures/post-types/global.yaml` (this task's deliverable) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

Parity check: `handle` and `type` are identical across sources. The `sections` list differs intentionally (production section handles vs fixture section handles). The `diff -u ... | rg "^[-+]\s+(handle|type)"` probe returns zero hits, confirming `PARITY_OK_FOR_HANDLE_AND_TYPE`.

## Deviations

**Critical: REST route and data model differ from static context file's canonical body.**

The static context file's "Chain 5.1 Premium body — required shape" assumed:
- REST route: `/wp-json/wp/v2/wce_global` (standard WP post-type REST API)
- Data shape: `{ meta: { _wce_data: { content: [{ section_handle, section_data }] } } }`
- ID type: integer (WP post ID)
- Cleanup: DELETE `?force=true`

The actual premium plugin architecture is entirely different:
- The premium plugin does NOT register a `wce_global` WordPress post type.
- It stores global sections in the `wp_wce_global_sections` custom table.
- REST API: `/wce/v1/global-sections` under the `WCEPro\RestController` `wce/v1` namespace.
- Data shape: `{ unique_id: string, section_data: object, name: string, category?: string }` where `section_data` is an arbitrary JSON object (flat field values, not an array of section instances).
- ID type: string UUID (`unique_id`), validated as `/^[a-zA-Z0-9\-]{8,64}$/`.
- Cleanup: DELETE `/wce/v1/global-sections/{unique_id}?confirm=true` (confirm bypasses usage-block guard).

Confirmed at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — `NAMESPACE = 'wce/v1'`, routes registered as `/global-sections` and `/global-sections/(?P<id>[a-zA-Z0-9-]+)`. No `register_post_type` call exists anywhere in the premium plugin.

The authored Chain 5.1 body uses PATCH (not re-POST) for the Layer 2b re-save, because the actual API uses `PATCH /wce/v1/global-sections/{id}` for updates. The WP REST Server maps `WP_REST_Server::EDITABLE` to PUT, PATCH, POST at a single route — `page.request.patch()` sends the HTTP PATCH verb which the endpoint accepts.

The `page.request` fixture (not the worker-scoped `request` fixture) is used within the test body, because all REST calls in this spec use `page.request` for consistency with Chain 4 and Chain 6. The worker-scoped `request` fixture is used only in `afterAll` (as in Chain 4), which is the correct pattern for cleanup outside the test context.

The Layer 2b re-save specifically verifies the pa-8.5-2 regression class at the data-layer level: POST → GET → PATCH (re-posting the same section_data) → GET → verify data preserved. This exercises the `GlobalSectionsRepository::update()` JSON encode/decode path and the REST controller's response serialization — the exact path where a regression (bad JSON encoding or wp_slash double-encoding) would silently corrupt data.

## Coordination Notes

**REST route slug used**: `/wp-json/wce/v1/global-sections` for CREATE/LIST, `/wp-json/wce/v1/global-sections/{unique_id}` for GET/PATCH/DELETE. Confirmed at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `NAMESPACE = 'wce/v1'` (line 32), routes defined at lines 225, 244, 302, 324, 338, 384, 406. No `rest_base` or `rest_namespace` customization — routes use `wce/v1` prefix directly.

**Globals admin pages registration verification**: The premium plugin's `Bootstrap::register()` reads `ConfigLoader::getGlobalContentTypeConfig()` and passes `$globalConfig` to `AdminPages` and `RestController`. When `global.yaml` is absent, `$globalConfig = null`, and both the admin pages and the CRUD REST routes are not registered. When the fixture `global.yaml` is present (via the mu-plugin's `wpce/theme_directory` filter), `getGlobalContentTypeConfig()` returns non-null and all routes register. The WP-CLI probe cannot verify this in the non-fixture PHP-CLI context (the Docker bind-mount at `/var/www/e2e-fixtures` is only established by Playwright's globalSetup). The production container was verified to return non-null for the production global.yaml: `docker exec wce_premium_php_cli wp eval '... getGlobalContentTypeConfig() ...'` returned `global-config-non-null`. The structural equivalence of the fixture (`handle: content`, `type: sections`) to the production shape is the load-bearing invariant — `getGlobalContentTypeConfig()` applies the same validation to both.

**PHPUnit suite outcomes**:
- Pre-task baseline (from Phase 7 review): 377 free + 166 premium = 543 total
- Post-fixture outcome: `OK (377 tests, 1278 assertions)` + `OK (166 tests, 612 assertions)` = 543 total
- No drift. Both suites green.

**Downstream signal**: Chain 5.1 is now a working CMS-mode regression-net surface for the pa-8.5-2 bug class. The POST→GET→PATCH→GET chain exercises the `GlobalSectionsRepository` update path end-to-end. e2e-7.5-4 (Chain 4.3) covers the React-reconciliation surface; e2e-7.5-6 (audit re-run) inherits both as the surfaces against which pa-8.5-2 regression should be caught.

**Predecessor signal confirmed**: e2e-7.5-2's handoff confirms the singleton fix landed (`app('view')->addLocation()`). Chain 4.2 Layer 3 is now structurally reachable. Chain 5.1's REST-only body does not depend on the view-finder fix (no fragment rendering involved), so this task is independent of that specific fix.

## Lessons Applied

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The `uniqueId` constant uses `Date.now()` suffix (`chain5-ks-${Date.now()}`), ensuring that a failed cleanup leaves a uniquely-identifiable orphan in `wp_wce_global_sections`. The `afterAll` REST DELETE with `confirm=true` provides best-effort cleanup. The `git diff tests/e2e/fixtures/` empty-diff invariant was verified — no fixture YAML files were mutated by the test authoring. The new fixture file is a committed static file, not a round-trip write target.

**`cross-source-schema-parity` (weight 5)**: The parity audit table above documents the exact match between production and fixture global.yaml for `handle` and `type`. The `diff -u ... | rg "^[-+]\s+(handle|type)"` probe returned zero hits (`PARITY_OK_FOR_HANDLE_AND_TYPE`). The deliberate divergence (sections list) is documented. A future regression where the production shape evolves (e.g., adding a second field, changing the type) would be caught by the same audit at the next phase boundary.

**`data-layer-context-flow` (weight 5)**: The Layer 2b re-save (POST→GET→PATCH→GET) directly targets the pa-8.5-2 bug class. The lesson states "context must flow through the data layer at every entry point — reconciliation at load, mutation wiring in providers, and compound-field transparency are three expressions of the same invariant." For the global-sections path, the data layer is the `GlobalSectionsRepository` JSON encode/decode pipeline. Layer 2b's PATCH→GET shape simulates the React editor's "load + save without edits" pattern: GET fetches the current `section_data`, PATCH re-posts it verbatim, GET verifies the data survived the round-trip. A regression where `wp_json_encode` + `wp_slash` + `wp_unslash` + `json_decode` corrupts the data (e.g., double-escaping, truncation) would fail the final `expect(verifyBody.section_data).toMatchObject(sectionData)` assertion.
