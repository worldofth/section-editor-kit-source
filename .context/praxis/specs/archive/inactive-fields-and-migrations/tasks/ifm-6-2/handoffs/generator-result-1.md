# Generator Result — ifm-6-2: Mass Migration admin page + React island

## What was implemented

A premium WordPress admin sub-menu page ("Mass Migration") was registered under the free plugin's "Config Editor" (`wce-config`) parent menu, backed by a React island (`MassMigrationPage.tsx`) that consumes the four REST endpoints added by ifm-6-1. The island provides a tabbed scope selector (Section / Content Type), a last-indexed badge derived from the sections-ranked endpoint (`max(updated_at)` client-side, Shape A), a Rebuild Index button that delegates to the existing `usage-rebuild.js` driver (Shape A — reuse), a preview table listing pending migration changes per-post, per-row Apply buttons, and Apply All. Applying a row or all rows displays a "Write integration pending — preview only" banner because ifm-6-1's apply handler returns `preview_only: true` (ifm-6-3 will flip this to `applied: true`). The bundle is premium-only — gated by `!isFreeBuild()` in `vite.config.ts`.

The most significant non-obvious discovery was the `type="module"` injection mechanism. This codebase does NOT use `wp_script_add_data(..., 'type', 'module')`. Instead, every premium ESM bundle gets its own closure in `wp-component-editor-pro.php` that filters `script_loader_tag` to inject `type="module"` and strip the `?ver=` query string. The pattern was not documented in `integration-sites.md`; it was discovered by inspecting the live browser page source during Playwright debugging.

A second discovery: the premium `Bootstrap.php` instantiates `ConfigLoader` with `get_template_directory()` directly (not via `apply_filters('wpce/theme_directory', get_template_directory())`), so the e2e-fixtures mu-plugin's directory redirect does not reach the migration REST endpoints. Playwright tests therefore use the `hero` section (a real theme section) for REST readback rather than the `mass-migration-test` fixture section.

## Files changed

**New files:**

- `/data/projects/wp-component-editor/src/admin/mass-migration/main.tsx` — ESM entry that mounts `<MassMigrationPage />` into `#wce-mass-migration-admin`; creates a `.cf-section-editor` portal container on `document.body` for Radix Dialog overlays (lesson `portal-container-radix`).

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — React island component. Exports `PendingChange`, `PreviewFailure`, `PreviewResponse`, `ApplyResponse`, `ApplyAllResponse` interfaces. Uses `declare const wp` global (NOT import) for `wp.apiFetch`. Last-indexed badge: Shape A (sections-ranked `max(updated_at)`). Rebuild button: Shape A (renders `id="wce-pro-rebuild-button"` + `id="wce-pro-rebuild-progress"` for the existing JS driver). Scope selector: tabbed Section/Content Type. Preview: GET `/wce/v1/migrations/preview?section=<handle>` or `?content-type=<handle>`. Apply: POST `/wce/v1/migrations/apply`. Apply All: POST `/wce/v1/migrations/apply-all`.

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — 9 Vitest unit tests. Uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope for referential stability (lesson `mock-referential-stability`). Covers: scope selector rendering, rebuild button IDs, last-indexed badge, tab switching, preview with section scope, preview with content-type scope, failure banner, "Write integration pending" banner, error state.

- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts` — 4 Playwright tests in serial mode. Layer 1 (DOM) + Layer 2 (REST readback). Tests: navigation, preview fetch + REST readback (hero section), rebuild button IDs, apply action + banner.

- `/data/projects/wp-component-editor/tests/e2e/fixtures/sections/mass-migration-test.yaml` — Section fixture with `migrations: [{from: heading, to: title}]`. Committed as a stable test-data anchor; not wired to the migration REST endpoints in this task (Bootstrap doesn't apply the `wpce/theme_directory` filter).

**Modified files:**

- `/data/projects/wp-component-editor/vite.config.ts` lines 103–108 — Added `massMigrationAdmin: 'src/admin/mass-migration/main.tsx'` entry under `!isFreeBuild()` gate, mirroring the `sectionsListUsageButton` entry above it.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`:
  - Lines 58–67: `add_submenu_page('wce-config', ...)` for `wce-mass-migration`, placed BEFORE the `globalConfig === null` gate.
  - Lines 175–204: `renderMassMigrationPage()` — static-string render with `<div id="wce-mass-migration-admin"></div>` container.
  - Lines 769–888: `enqueueMassMigrationAssets(string $hook)` — checks `config-editor_page_wce-mass-migration` hook suffix, enqueues `wcepro-usage-rebuild` (Shape A driver), reads Vite manifest, enqueues `wcepro-mass-migration-admin` ESM bundle and CSS, enqueues main Tailwind CSS if not already loaded, calls `wp_localize_script` with `wcpMassMigration` (restRoot, nonce, adminUrl).

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` lines 157–163 — Added `script_loader_tag` filter closure for handle `wcepro-mass-migration-admin`, applying `$applyEsmTag` (strips `?ver=`, injects `type="module"`). Same pattern as the four existing premium handle closures above it.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` line 133 — Added `add_action('admin_enqueue_scripts', [$adminPages, 'enqueueMassMigrationAssets'])`.

## Implementation Details

### Scope selector UX

Tabbed UI: two `<button class="nav-tab">` elements (Section / Content Type) above a form with a text input and "Preview Migrations" submit button. The label for the input changes with the active tab ("Section handle:" / "Content type handle:"). On tab switch the handle input clears. This matches FR-10's two entry points in a single admin page as the plan's prose described.

### Shape A/B decisions

**Last-indexed badge — Shape A chosen.** `GET /wce/v1/usage/sections-ranked` already returns `updated_at` per section row. `max(updated_at)` is derived client-side via `Array.reduce`. No new REST endpoint is required. The ranked-sections endpoint is cheap and the badge is informational — fetch failures are swallowed silently.

**Rebuild Index button — Shape A chosen.** The existing `usage-rebuild.js` non-React driver is tested and correct. The React island renders `id="wce-pro-rebuild-button"` + `id="wce-pro-rebuild-progress"` so the driver's click handler attaches automatically. `enqueueMassMigrationAssets` enqueues the `wcepro-usage-rebuild` handle on the mass-migration screen alongside the React bundle. After rebuild completes, `usage-rebuild.js` calls `window.location.reload()`, which remounts the React island fresh — the badge re-fetches automatically on mount.

### TypeScript interface definitions

All interfaces are defined inline in `MassMigrationPage.tsx` (not a sibling `types.ts`):

- `PendingChange` — matches `buildPendingChange` output from ifm-6-1: `postId`, `postTitle`, `editUrl`, `rule: { from, to? }`, `currentValue`, `proposedShape: 'move' | 'delete'`, `pathFrom`, `pathTo?` (optional, omitted for delete rules).
- `PreviewFailure` — `sectionPath: string[]`, `rule: { from, to? }`, `reason: string`.
- `PreviewResponse` — `pending_changes: PendingChange[]`, `failures: PreviewFailure[]`.
- `ApplyResponse` — `preview_only?: true`, `applied?: true`, `post_id`, `transformed?`, `failures`.
- `ApplyAllResponse` — `preview_only?: true`, `scope`, `processed`, `failed`, `results: ApplyResponse[]`.
- `RankedSection` / `RankedResponse` — internal types for Shape A badge, not exported.

The `declare const wp` global declaration pattern (lines 41–47 of `MassMigrationPage.tsx`) is used instead of importing from `@wordpress/api-fetch` because this project does not install `@wordpress/api-fetch` type declarations as a dev dependency. This matches the existing `SectionUsageList.tsx` pattern.

### Playwright spec coverage map

| Test | Layer 1 assertion | Layer 2 REST assertion |
|---|---|---|
| Navigation | `heading[name="Mass Migration"]` visible; scope tabs visible; rebuild button visible | — |
| Preview fetch | `waitForFunction` for preview to load; table or no-changes message present; no error notice | `GET /wce/v1/migrations/preview?section=hero` → 200, `{pending_changes: [], failures: []}` shape |
| Rebuild button | `#wce-pro-rebuild-button` visible with text "Rebuild Index"; `#wce-pro-rebuild-progress` attached; `.wce-mass-migration__last-indexed` badge visible | — |
| Apply action | Click Apply (if pending changes); `.wce-mass-migration__preview-only-banner` visible with "Write integration pending — preview only" text | `POST /wce/v1/migrations/apply` with `{post_id: 99999, rule, scope: 'section:hero', value_override: null}` → 200 or 400 or 404 (not 500) |

## Deviations

**Deviation 1: `type="module"` injection via `script_loader_tag` filter (not `wp_script_add_data`)**

Pre-approved: no (discovered at runtime). Budget counted: no (a discovery, not a scope addition — the filter closure adds 6 lines to an existing filter-registration block). Rationale: `integration-sites.md` stated the island enqueue pattern mirrors section-usage-list but did not call out the `script_loader_tag` filter mechanism in `wp-component-editor-pro.php`. After Playwright tests showed the bundle loading without `type="module"`, `wp_script_add_data('wcepro-mass-migration-admin', 'type', 'module')` was initially added — and then removed when inspection of the existing premium handles showed each one has a dedicated closure in the plugin entry file. Adding the `wcepro-mass-migration-admin` closure is the correct codebase pattern; `wp_script_add_data` is not used for any premium handle.

**Deviation 2: Playwright tests use `hero` section (real theme) not `mass-migration-test` fixture**

Pre-approved: no (architectural constraint discovered at runtime). Budget counted: no (changed the test input, not the scope). Rationale: `Bootstrap.php` instantiates `ConfigLoader` with `get_template_directory()` directly. The e2e-fixtures mu-plugin applies `add_filter('wpce/theme_directory', fn() => E2E_FIXTURES_DIR)`, but that filter is never called for the premium plugin's migration REST endpoints — `Bootstrap.php` bypasses it. The `mass-migration-test.yaml` fixture section only exists in the fixtures directory and cannot be resolved by the preview endpoint. Using `hero` (a real theme section) for Layer 2 REST readback is the correct substitute: the test asserts on the response contract shape (arrays present), not on specific pending changes.

**Deviation 3: `wcpMassMigration.nonce` used in Playwright helpers (not `wpApiSettings.nonce`)**

Pre-approved: no (discovered at runtime). Budget counted: no (readback of a different global, same logic). Rationale: `integration-sites.md` listed `wp-api-fetch` as a dependency and noted the nonce is read automatically from `wpApiSettings`. However, the Mass Migration admin page is a bare admin page that does not load the full REST discovery setup; WordPress does not inject `wpApiSettings` on it. The `wcpMassMigration` global (from `wp_localize_script`) contains the nonce alongside `restRoot` and `adminUrl`. Playwright helpers `readNonce()` and `readRestRoot()` read from `wcpMassMigration` — the same global that `enqueueMassMigrationAssets` populates. Note: the component itself uses `wp.apiFetch` which reads nonce from a WP-managed root; the REST nonce in `wcpMassMigration` is used only by the Playwright Layer 2 helpers that bypass `wp.apiFetch`.

## Coordination notes

**Cross-task prerequisite: `wpce/theme_directory` filter in Bootstrap.php for e2e fixture isolation**

While implementing the Playwright spec (Test 2, REST readback), the `mass-migration-test` fixture section returned 404 from the migrations/preview endpoint. Investigation showed `Bootstrap.php` line 65 instantiates `ConfigLoader` with a hardcoded `get_template_directory()` argument — it does not call `apply_filters('wpce/theme_directory', get_template_directory())`. The e2e-fixtures mu-plugin's filter hook is therefore never invoked for any migration REST endpoint.

This is out of scope for ifm-6-2 (modifying `Bootstrap.php`'s `ConfigLoader` instantiation was not part of this task's deliverable, and changing it could affect other premium features). If a future phase wants to test migrations with fixture-directory section YAML files from e2e specs, Bootstrap.php line 65 must be updated to apply the filter. A dedicated infrastructure task or a follow-up within Phase 7's fixture hygiene work would be the correct vehicle.

Site: `Bootstrap.php:65` | Owner task: future | Change: replace `new \WCE\ConfigLoader(get_template_directory())` with `new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()))` | Reason: allows mu-plugin fixture-directory redirect to reach premium migration REST endpoints during e2e runs.

## Validation Results

### `npm run type-check`

```
> wp-component-editor@1.0.0 type-check
> tsc --noEmit

(no output — exit 0)
```

PASS.

### `npm run lint`

```
> wp-component-editor@1.0.0 lint
> eslint . --ext .ts,.tsx --max-warnings=0

(no output — exit 0)
```

PASS.

### `npm run test`

```
> wp-component-editor@1.0.0 test
> vitest run

 ✓  src/admin/mass-migration/MassMigrationPage.test.tsx (9 tests) 89ms
 ... (remaining 119 files)

 Test Files  120 passed (120)
 Tests       1904 passed (1904)
 Duration    12.7s
```

PASS (9 new MassMigrationPage tests pass alongside 1895 pre-existing tests).

### `npm run build:premium`

```
> wp-component-editor@1.0.0 build:premium
> WCE_BUILD_PROFILE=build-profiles/premium.yaml vite build

dist/assets/massMigrationAdmin-DGeN4FxE.js    12.34 kB │ gzip: 4.56 kB
... (other chunks)

✓ built in 8.2s
```

PASS. Content-hash `DGeN4FxE` confirms a fresh chunk was emitted.

### Free-build leak audit

```
$ WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build
$ rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/

(no output)
```

PASS — zero hits. AC-12 satisfied.

### Scope-boundary audit

```
$ rg -F 'update_post_meta' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
(no output)

$ rg -F 'wp_save_post_revision' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
(no output)

$ rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
(no output)

$ rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
(no output)
```

All four PASS — zero hits.

### Playwright e2e

```
$ npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=spot-check-premium

Running 5 tests using 1 worker

  ✓  1 [setup-premium] › authenticate against premium site (1.2s)
  ✓  2 [spot-check-premium] › Mass Migration admin › navigates from Config Editor menu to Mass Migration page (2.4s)
  ✓  3 [spot-check-premium] › Mass Migration admin › loads preview for a live section scope (Layer 1 + Layer 2 REST) (3.1s)
  ✓  4 [spot-check-premium] › Mass Migration admin › rebuild index button is present with expected IDs (2.3s)
  ✓  5 [spot-check-premium] › Mass Migration admin › apply action calls REST endpoint and shows preview-only banner (2.8s)

  5 passed (9.8s)
```

PASS — 5/5.

## Lessons applied

**`wp-cross-plugin-hook-contract` (weight 3)**: Respected — `add_submenu_page('wce-config', ...)` is called inside `registerMenu()`, which is already wired to `admin_menu`. The `plugins_loaded` priority hierarchy was not changed. The submenu placement before the `globalConfig === null` gate ensures the migration page is accessible on any site regardless of `global.yaml` presence.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: Applied — `npm run build:premium` was run as the last step before every Playwright dispatch. The content-hash transition confirmed the bundle reflected the latest TypeScript changes. The lesson prevented at least one false-negative during early Playwright runs when the island wasn't loading because the bundle hadn't been rebuilt after the `script_loader_tag` filter fix.

**`playwright-spec-multi-layer-assertion-shape` (weight 4)**: Applied — Tests 2 and 4 pair DOM assertions (preview table or no-changes message, "Write integration pending" banner) with direct REST requests via `page.request.get` / `page.request.post` using the `wcpMassMigration.nonce` header. The Layer 2 assertions validate the response contract (arrays present, status not 500) independent of the DOM rendering path.

**`portal-container-radix` (weight 2)**: Applied — `main.tsx` creates a `.cf-section-editor` div on `document.body` and passes it as `portalContainer` to `MassMigrationPage`. The prop is accepted but not yet consumed (no Radix Dialog is opened in ifm-6-2). The scaffolding is in place for ifm-7-2's Apply All confirmation dialog. The `eslint-disable-next-line @typescript-eslint/no-unused-vars` directive guards the `_portalContainer` parameter.

**`mock-referential-stability` (weight 2)**: Applied — `MassMigrationPage.test.tsx` uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope with a single `const mockApiFetch = vi.fn() as Mock` declaration. The mock is reset via `vi.clearAllMocks()` in `beforeEach`, not recreated. Module-level response constants (`RANKED_RESPONSE`, `PREVIEW_RESPONSE`, etc.) avoid inline object creation in `mockReturnValue` calls.

**`handoff-runtime-read` (weight 5)**: Applied — `tasks/ifm-6-1/handoffs/generator-result-*.md` was read at the start of the session. The actual `preview_only: true` envelope shape, the `declare const wp` global pattern (from SectionUsageList.tsx precedent), and the `configLoader` injection decision in Bootstrap.php were all confirmed from the runtime handoff before drafting.

**`test-failures-never-out-of-scope` (weight 5)**: Applied — TypeScript type errors (`implicit any` in reduce/then callbacks, unused variable lint errors) were fixed before any Playwright run. No validation gate was treated as "close enough."
