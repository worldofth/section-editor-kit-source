# Generator Result — ifm-7-2: Preview popup via existing fragment endpoint + iframe-in-dialog rendering

## What was implemented

Six deliverable groups were completed:

**1. `MassMigrationPreviewDialog` React component** (`src/admin/mass-migration/MassMigrationPreviewDialog.tsx`). A Radix Dialog component that opens when a row's Preview button is clicked. On open it POSTs to `/wce-preview/{postId}/fragments` using raw `fetch` with `X-WP-Nonce` header (decision point 3 — `wp.apiFetch` cannot route to the `/wce-preview/` custom rewrite namespace). The fragment HTML is rendered in an iframe via `srcdoc` (Approach 1) with the theme stylesheet injected as a `<link>` tag at the top of the srcdoc document for visual fidelity. For delete rules (Option A), a blue info banner names the removed field above the iframe. If the response HTML contains `wce-preview-error`, a red "Preview unavailable" banner is added (the iframe still renders the server's styled error message). Pre-flight validation: if `sectionId` or `templatePath` are empty, an error banner renders and no fetch is made.

**2. `MassMigrationPreviewDialog` Vitest test** (`src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`). Covers the closed state (null change), happy-path POST body shape, iframe srcdoc rendering, error-fragment banner, delete-rule banner (Option A), empty sectionId guard, network failure banner, and onClose callback. `fetch` is mocked at module level (mock-referential-stability lesson). `PortalContainerContext` is mocked to passthrough so Radix Dialog portals render into `document.body` (queryable by testing-library).

**3. Preview button wiring in `MassMigrationPendingChangeList`** (`src/admin/mass-migration/MassMigrationPendingChangeList.tsx`). The disabled placeholder is replaced with an enabled button that calls `onPreview?.(change)`. The component gains a `portalContainer` prop and manages `previewChange` state (null = closed). `MassMigrationPreviewDialog` is rendered once at the bottom of the list, wrapped in `PortalContainerProvider container={portalContainer}` (portal-container-radix lesson). `MassMigrationPreviewDialog` and `PortalContainerProvider` are also mocked in the existing list test to prevent fetch calls from leaking into the accept/delete/edit tests.

**4. `PendingChange` interface extension in TypeScript** (`src/admin/mass-migration/MassMigrationPage.tsx`). Three new required fields added: `sectionId: string`, `templatePath: string`, `proposedValues: Record<string, unknown>`. The `portalContainer` prop is now passed through to `MassMigrationPendingChangeList` (the `_portalContainer` rename is removed). Existing test fixtures in `MassMigrationPendingChangeList.test.tsx` and `MassMigrationPage.test.tsx` updated with the three new fields.

**5. Server-side PendingChange extension** (`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`). Three changes:
- `resolveScopeResources` now returns `templatePath: string` (from `$config['templatePath']` for section scope; `''` for content-type scope).
- `collectPreviewEntriesForPost` gains `$sectionId = ''` and `$templatePath = ''` parameters, threaded from `handleMigrationsPreview`.
- `buildPendingChange` gains `$sectionId`, `$templatePath`, and `$sectionValues` parameters. It computes `proposedValues` by composing the existing private path helpers: for move rules, `setValueAtPath` at `rule.to` then `removeValueAtPath` at `rule.from`; for delete rules, `removeValueAtPath` at `rule.from`. The three new fields are appended to every returned PendingChange entry.
- `handleMigrationsPreview` threads `$scopeTemplatePath` from resources and `$sectionInstanceId` from `$sectionEntry['id']` for section-scope calls; content-type scope uses default empty strings.

**6. `enqueueMassMigrationAssets` extension** (`site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`). `themeStylesheetUrl => wp_get_theme()->get_stylesheet_uri()` added to the `wcpMassMigration` JS global so the dialog can inject the stylesheet into the iframe srcdoc.

**7. PHPUnit coverage** (`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`). Two new test methods added before the existing `test_apply_all_handles_per_post_failure`:
- `test_preview_extension_carries_section_id_template_path_proposed_values_for_move_rule`: builds a stub ConfigLoader with `templatePath: 'blocks.hero'`, creates a post with a section with a known UUID id, dispatches the preview endpoint, and asserts `sectionId === uuid`, `templatePath === 'blocks.hero'`, `proposedValues` has the destination key with the moved value and does not have the source key.
- `test_preview_extension_carries_proposed_values_for_delete_rule`: same pattern with the delete rule; asserts `proposedValues` does not contain the deleted source key and preserves other keys.

**8. Playwright spec update** (`tests/e2e/premium/mass-migration-admin.spec.ts`). The ifm-7-1 placeholder-pin test (Test 7) is replaced with a real preview dialog test (predecessor-scaffolding-cleanup-at-contract-shift lesson). Two new tests:
- **Test 7 (happy path)**: creates a fixture post with known sectionId, submits the preview scope, clicks the Preview button (now enabled), asserts the Radix Dialog opens and an iframe is present (Layer 1), then POSTs directly to `/wce-preview/{postId}/fragments` and asserts status 200, fragments keyed by sectionId, HTML non-empty and no `wce-preview-error` (Layer 2).
- **Test 8 (error-fragment)**: verifies the fragment endpoint always returns HTTP 200 even for a bad templatePath (status 200 + wce-preview-error class in the response HTML). Layer 1 error-banner assertion is documented as skipped because the fixture section's real templatePath is valid and would require modifying the fixture to trigger the error path end-to-end; the Layer 2 contract assertion is unconditional.

## Files changed

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — New component: Radix Dialog + raw fetch + srcdoc iframe rendering
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — New Vitest companion: 8 test cases covering all branches
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — Preview button wired; `portalContainer` prop added; `MassMigrationPreviewDialog` rendered at bottom of list
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` — Fixture `PendingChange` objects updated with three new required fields; Preview button test updated (enabled, not disabled); `MassMigrationPreviewDialog` and `PortalContainerContext` mocked
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — `PendingChange` interface extended with `sectionId`, `templatePath`, `proposedValues`; `portalContainer` prop now passed to `MassMigrationPendingChangeList`
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — `PREVIEW_RESPONSE` fixture updated with three new required fields
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — `resolveScopeResources` returns `templatePath`; `collectPreviewEntriesForPost` signature extended; `buildPendingChange` extended with three new fields + proposedValues computation
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — `themeStylesheetUrl` added to `wcpMassMigration` JS global
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Two new test methods for the PendingChange extension (move rule + delete rule)
- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts` — Test 7 replaced (placeholder → real dialog test); Test 8 added (error-fragment Layer 2 contract assertion)

## Deviations

**Decision point 1 — Iframe rendering strategy: Approach 1 (srcdoc) chosen.** The fragment HTML is set as `iframe.srcdoc` with a `<link rel="stylesheet" href="{themeStylesheetUrl}">` injected at the top. Simple, encapsulated, no blob URL cleanup needed, no document.write React StrictMode awkwardness. `themeStylesheetUrl` is surfaced via the `wcpMassMigration` global (new `AdminPages.php` line).

**Decision point 2 — Delete-rule preview behaviour: Option A chosen.** The Preview button is always enabled for delete rules. A blue info banner above the iframe reads "Preview shows the section with `<pathFrom>` removed." The evaluator can verify the render is meaningful (section renders without the field); the operator can confirm.

**Decision point 3 — `wp.apiFetch` vs raw `fetch`: raw `fetch` chosen.** The fragment endpoint is at `/wce-preview/` — a custom WordPress rewrite rule, not under `/wp-json/`. `wp.apiFetch` routes through the `/wp-json/` prefix and cannot reach this endpoint. Raw `fetch` with `X-WP-Nonce` header (using the same `wcpMassMigration.nonce` — a `wp_rest` nonce per the predecessor-output verbatim contract) is the correct approach. This is documented in the component's file-level comment.

**Decision point 4 — Theme stylesheet URL: added to `wcpMassMigration` global.** One line added to `AdminPages.php`. The srcdoc strategy requires the URL for visual fidelity.

**Decision point 5 — `portalContainer` prop threading: added to `MassMigrationPendingChangeList`.** ifm-7-1 did not thread `portalContainer` — confirmed by reading the file. Added to the props interface and passed through from `MassMigrationPage`. The dialog is wrapped in `PortalContainerProvider container={portalContainer}` at the list level per the portal-container-radix lesson; the dialog component itself does not need to explicitly pass `container` to the Radix Dialog Portal because `DialogPortal` reads from context via `usePortalContainer()`.

**Decision point 6 — PHPUnit test split: two separate methods.** One for move rules, one for delete rules. Each uses a fresh server registration with a stub ConfigLoader that carries `templatePath: 'blocks.hero'`. Separate methods are cleaner because the two cases have fundamentally different assertions on `proposedValues` shape.

**Playwright Test 8 Layer 1 partial skip (documented deviation).** The "Preview unavailable" banner (Layer 1 in the error-fragment test) requires the dialog to open with a section whose `templatePath` in the server-side PendingChange is disallowed. The `mass-migration-test` fixture has a valid templatePath (`blocks.mass-migration-test`) and the fixture theme allows it. Triggering the error-banner path end-to-end would require either modifying the fixture YAML's templatePath to an invalid path (breaking the happy-path test) or creating a second fixture section with a bad path. Neither is in scope without a fixture change. The Layer 2 assertion (direct POST with bad templatePath → HTTP 200 + wce-preview-error) is unconditional and documents the server's error-fragment contract. The Layer 1 assertion is omitted per the "skip if fixture is intractable; document" guidance in integration-sites.md.

**`PendingChange` interface fields made required (not optional).** The predecessor-output defined the three new fields as additions to the existing interface but did not specify optional vs required. Since they are always populated by the server (empty string for content-type scope, actual values for section scope), they are typed as required. This prevents accidental access without null-checking in consumers.

## Coordination notes

The PHPUnit test methods (`test_preview_extension_carries_section_id_template_path_proposed_values_for_move_rule` and `test_preview_extension_carries_proposed_values_for_delete_rule`) reset the global REST server (`$GLOBALS['wp_rest_server'] = null; remove_all_actions('rest_api_init')`) to register a stub ConfigLoader that carries `templatePath`. This is the same pattern as the existing test methods but is done inside the test method body (not in `setUp`) because the `templatePath` stub is specific to these two tests. The existing `setUp` stub does not carry `templatePath`. This is intentional — existing tests are unaffected.

The Playwright spec's Test 7 uses `sectionInstanceId = 'e2e-preview-test-' + postId` (a stable, non-UUID string) as the section id stored in `_wce_data`. This deviates from the `wp_generate_uuid4()` shape used by production code but is intentional for Playwright: the id must be predictable at test-author time (before the post is created) so the Layer 2 assertion can key into `fragments[sectionInstanceId]`. Production code always generates UUIDs; the test fixture bypasses UUID generation for predictability.

## Lessons applied

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: The TypeScript PendingChange interface is extended with three new required fields. Until `npm run build:premium` runs, the browser sees the old bundle and any Playwright assertion against the new fields will fail. The Playwright tests depend on the server returning the new fields (PHP change) and the React component rendering them (TS change compiled to bundle). Documented in the component file header.

**`portal-container-radix` (weight 2)**: `PortalContainerProvider container={portalContainer}` wraps `MassMigrationPreviewDialog` in `MassMigrationPendingChangeList`. The Radix Dialog's `DialogPortal` reads the container from `PortalContainerContext` via `usePortalContainer()` (already wired in `dialog.tsx`) — no explicit `container` prop needed on the Dialog itself. The provider is placed at the list level (single location) rather than inside the dialog component (which would require threading the container prop down and would duplicate the provider for every open call).

**`playwright-spec-multi-layer-assertion-shape` (weight 4)**: Test 7 applies Layer 1 (dialog opens, iframe visible) + Layer 2 (`page.request.post` against the fragment endpoint, asserts status 200 + fragments keyed + HTML non-empty + no wce-preview-error). Test 8 applies Layer 2 only (error-fragment contract) with Layer 1 skipped per fixture-intractability rationale documented in Deviations. No `if (count > 0)` fallthrough in either test.

**`wp-cross-plugin-hook-contract` (weight 3)**: The fragment endpoint lives in the FREE plugin (`PreviewController.php`). The dialog component (premium) calls it via raw fetch. This is the premium-imports-free direction (acceptable per the lesson and per assumption A4 in spec.md). No free-plugin code was modified. The free-build leak audit (evaluator responsibility) should confirm `MassMigrationPreviewDialog` does not appear in any free build chunk — the import chain (`MassMigrationPendingChangeList` → `MassMigrationPreviewDialog`) is premium-only (gated by `!isFreeBuild()` in vite.config.ts via the `massMigrationAdmin` entry).

**`handoff-runtime-read` (weight 5)**: The RestController.php method locations were verified by reading the file directly (Grep for function signatures) rather than using the line numbers named in predecessor-output.md. The actual line numbers were confirmed: `buildPendingChange` at line 1198, `collectPreviewEntriesForPost` at line 1393. These differ from "around line 1700+" as named in the integration-sites briefing — the handoff-runtime-read lesson's advisory-not-authoritative guidance prevented an off-by-500-lines splice error.

**`test-failures-never-out-of-scope` (weight 5)**: The three new required fields on `PendingChange` would cause TypeScript compilation failures in existing test files (`MassMigrationPendingChangeList.test.tsx` and `MassMigrationPage.test.tsx`) whose fixture objects don't carry the new fields. Both test files were updated with the new fields in their fixture constants. The existing `MassMigrationPendingChangeList.test.tsx` Preview button test (asserting `disabled`) was updated to match the new enabled behavior.

**`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)**: The ifm-7-1 placeholder-pin test (Test 7) asserted the button was disabled and no dialog opened. This scaffolding is now invalid — the button is enabled and opens a dialog. The test was replaced in-place (not preserved alongside the new test) to avoid a permanently failing test in the suite.

**`mock-referential-stability` (weight 2)**: All mock return values in `MassMigrationPreviewDialog.test.tsx` are module-level constants (`FRAGMENT_RESPONSE_HAPPY`, `FRAGMENT_RESPONSE_ERROR`, `MOVE_CHANGE`, `DELETE_CHANGE`, `WCP_GLOBAL`). The `global.fetch` mock is stubbed at module level. No inline objects are passed as mock return values.

**`out-of-scope-validation` (weight 5)**: No changes were made outside the six deliverable areas. PHP path helpers (`setValueAtPath`, `removeValueAtPath`) were reused rather than duplicated. No new PHP utility classes were created.

**`agent-git-discipline` (weight 3)**: No git commands were run. All work is source-file edits only.
