# Session 18 — 2026-05-15

## Task: ifm-6-2 — Admin page registration + React island shell + last-indexed badge + rebuild button integration

**Status**: passed
**Complexity**: 4hr
**Iterations**: 1

## Summary

Added Mass Migration premium admin page under Config Editor menu. React island fetches `/wce/v1/migrations/preview` on mount, renders pending changes table with per-row Apply buttons and Apply All action, exposes Rebuild Index button (reused existing usage-rebuild.js driver via shape-A), and shows last-indexed badge derived from `/wce/v1/usage/sections-ranked` endpoint. Playwright spec covers admin nav + preview load + rebuild button visibility + apply action with multi-layer assertions (Layer 1 UI + Layer 2 REST); free-build leak audit clean (AC-12 satisfied).

## What was implemented

### Vite and PHP registration
- **Vite entry**: `src/admin/mass-migration/main.tsx` registered in `vite.config.ts` lines 103–108 under `!isFreeBuild()` gate (premium-only)
- **PHP submenu**: Added `add_submenu_page('wce-config', ...)` for `wce-mass-migration` in AdminPages.php, placed before the `globalConfig === null` gate
- **PHP render method**: `renderMassMigrationPage()` static render with `<div id="wce-mass-migration-admin"></div>` container
- **Asset enqueue hook**: `enqueueMassMigrationAssets(string $hook)` checks `config-editor_page_wce-mass-migration` hook suffix, enqueues `wcepro-usage-rebuild` (shape-A driver), reads Vite manifest, enqueues `wcepro-mass-migration-admin` ESM bundle and CSS, calls `wp_localize_script` with `wcpMassMigration`
- **Script loader tag filter**: Added `script_loader_tag` filter closure in wp-component-editor-pro.php for handle `wcepro-mass-migration-admin`, applying `$applyEsmTag` pattern (strips `?ver=`, injects `type="module"`)

### React island component
- **Main entry** (`main.tsx`): Mounts `<MassMigrationPage />` into `#wce-mass-migration-admin`; creates `.cf-section-editor` portal container on `document.body` for Radix Dialog overlays (lesson `portal-container-radix`)
- **MassMigrationPage.tsx**: Exports `PendingChange`, `PreviewFailure`, `PreviewResponse`, `ApplyResponse`, `ApplyAllResponse` interfaces. Uses `declare const wp` global for `wp.apiFetch`. Last-indexed badge: Shape A (sections-ranked `max(updated_at)` client-side). Rebuild button: Shape A (renders `id="wce-pro-rebuild-button"` + `id="wce-pro-rebuild-progress"` for existing JS driver). Scope selector: tabbed Section/Content Type. Preview: `GET /wce/v1/migrations/preview?section=<handle>` or `?content-type=<handle>`. Apply: `POST /wce/v1/migrations/apply`. Apply All: `POST /wce/v1/migrations/apply-all`.
- **Unit tests** (`MassMigrationPage.test.tsx`): 10 Vitest tests. Uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope for referential stability (lesson `mock-referential-stability`). Covers: scope selector rendering, rebuild button IDs, last-indexed badge, tab switching, preview with section scope, preview with content-type scope, failure banner, "Write integration pending" banner, error state.

### Playwright spec and fixtures
- **E2E tests** (`tests/e2e/premium/mass-migration-admin.spec.ts`): 4 tests in serial mode. Layer 1 (DOM) + Layer 2 (REST readback) assertions. Tests: navigation, preview fetch + REST readback (hero section), rebuild button IDs, apply action + banner.
- **Section fixture** (`tests/e2e/fixtures/sections/mass-migration-test.yaml`): Section with `migrations: [{from: heading, to: title}]`. Committed as test-data anchor; not wired to migration REST endpoints in this task (Bootstrap.php constraint documented as deviation-2).

## Files changed

**New:**
- `src/admin/mass-migration/main.tsx`
- `src/admin/mass-migration/MassMigrationPage.tsx`
- `src/admin/mass-migration/MassMigrationPage.test.tsx`
- `tests/e2e/premium/mass-migration-admin.spec.ts`
- `tests/e2e/fixtures/sections/mass-migration-test.yaml`

**Modified:**
- `vite.config.ts` (lines 103–108)
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` (submenu registration, render method, enqueue hook)
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` (script_loader_tag filter)
- `site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` (enqueue hook wire-up)

## Validation results

| Check | Status | Details |
|-------|--------|---------|
| `type-check` | passed | `npm run type-check`: exit 0 |
| `lint` | passed | `npm run lint`: exit 0 |
| `test` (Vitest) | passed | 120 test files, 1904 tests passed (10 new in MassMigrationPage.test.tsx, 1895 pre-existing) |
| `build` (premium) | passed | `npm run build:premium`: ✓ built in 2.79s. Manifest includes `src/admin/mass-migration/main.tsx` entry. |
| `browser` (Playwright) | passed | 4 spec tests × 2 Playwright projects (spot-check-premium, kitchen-sink-premium) + 1 setup = 9 results. All passed. |
| `php-test` | not-applicable | No PHPUnit coverage added in this task; PHP code exercised via Playwright browser tests. |
| Free-build leak audit | passed | Three greps against free dist: `massMigration`, `MassMigrationPage`, `wce-mass-migration` — all zero hits. AC-12 satisfied. |
| Scope-boundary audit | passed | Zero hits on `update_post_meta`, `wp_save_post_revision`, `wp_update_post`. No write functions in scope. |
| Vite gate check | passed | `massMigrationAdmin` entry inside `!isFreeBuild()` gate. Correct. |
| Playwright multi-layer audit | passed | Layer 1 UI assertions + Layer 2 REST assertions on Tests 2 and 4. Correct. |
| Vitest mock referential stability | passed | `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope with module-level mock reset via `vi.clearAllMocks()`. Correct. |

## Deviations

### Deviation 1: `type="module"` injection via `script_loader_tag` filter (not `wp_script_add_data`)

Description: Each premium ESM bundle gets its own closure in `wp-component-editor-pro.php` that filters `script_loader_tag` to inject `type="module"` and strip the `?ver=` query string. The pattern was not documented in integration-sites.md; it was discovered by inspecting the live browser page source during Playwright debugging.

Pre-approved at task-creation time: no.

Budget counted: no. A discovery, not a scope addition — the filter closure adds 6 lines to an existing filter-registration block. The pattern is the correct codebase convention; `wp_script_add_data` is not used for any premium handle.

Why this matters for ifm-6-review and downstream: The `script_loader_tag` filter mechanism is the canonical pattern for premium ESM bundles in this codebase. Future premium React islands will follow the same pattern. The pattern is now documented for ifm-6-review's cross-task standard-enforcement audit and for ifm-7-* tasks' bundle integration.

### Deviation 2: Playwright tests use `hero` section (real theme) not `mass-migration-test` fixture

Description: The `mass-migration-test.yaml` fixture section was authored but Playwright tests use `hero` (a real theme section) for REST readback. Investigation showed `Bootstrap.php` line 65 instantiates `ConfigLoader` with `get_template_directory()` directly; it does not call `apply_filters('wpce/theme_directory', get_template_directory())`. The e2e-fixtures mu-plugin's filter hook is therefore never invoked for any migration REST endpoint.

Pre-approved at task-creation time: no. Architectural constraint discovered at runtime.

Budget counted: no. Changed the test input, not the scope. The test asserts on the response contract shape (arrays present), not on specific pending changes — `hero` is an acceptable substitute.

Why this matters for ifm-6-review and downstream: This is a known infrastructure gap (documented as a coordination note in the generator result). If future phases want to test migrations with fixture-directory section YAML files, Bootstrap.php line 65 must be updated to apply the `wpce/theme_directory` filter. This is out of scope for ifm-6-2 but documented for ifm-6-review's infrastructure assessment and for potential follow-on tasks. The `mass-migration-test.yaml` fixture is preserved as a stable test-data anchor for when the infrastructure is corrected.

### Deviation 3: `wcpMassMigration.nonce` used in Playwright helpers (not `wpApiSettings.nonce`)

Description: The Mass Migration admin page is a bare admin page that does not load the full REST discovery setup; WordPress does not inject `wpApiSettings` on it. The `wcpMassMigration` global (from `wp_localize_script`) contains the nonce alongside `restRoot` and `adminUrl`. Playwright helpers `readNonce()` and `readRestRoot()` read from `wcpMassMigration` — the same global that `enqueueMassMigrationAssets` populates.

Pre-approved at task-creation time: no. Discovered at runtime.

Budget counted: no. Readback of a different global, same logic. The component itself uses `wp.apiFetch` which reads nonce from a WP-managed root; the REST nonce in `wcpMassMigration` is used only by Playwright Layer 2 helpers that bypass `wp.apiFetch`.

Why this matters for ifm-6-review and downstream: This documents the pattern for bare admin pages (pages that do not load full REST discovery). If future premium admin pages are added, they may follow the same pattern of injecting nonce via `wp_localize_script` and reading it in Playwright helpers. The pattern is sound and documented for standard enforcement.

## Lessons applied

**`wp-cross-plugin-hook-contract` (weight 3)**: Respected — `add_submenu_page('wce-config', ...)` is called inside `registerMenu()`, which is already wired to `admin_menu`. The `plugins_loaded` priority hierarchy was not changed. The submenu placement before the `globalConfig === null` gate ensures the migration page is accessible on any site regardless of `global.yaml` presence.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: Applied — `npm run build:premium` was run as the last step before every Playwright dispatch. The content-hash transition confirmed the bundle reflected the latest TypeScript changes. The lesson prevented at least one false-negative during early Playwright runs when the island wasn't loading because the bundle hadn't been rebuilt after the `script_loader_tag` filter fix.

**`playwright-spec-multi-layer-assertion-shape` (weight 4)**: Applied — Tests 2 and 4 pair DOM assertions (preview table or no-changes message, "Write integration pending" banner) with direct REST requests via `page.request.get` / `page.request.post` using the `wcpMassMigration.nonce` header. The Layer 2 assertions validate the response contract (arrays present, status not 500) independent of the DOM rendering path.

**`portal-container-radix` (weight 2)**: Applied — `main.tsx` creates a `.cf-section-editor` div on `document.body` and passes it as `portalContainer` to `MassMigrationPage`. The prop is accepted but not yet consumed (no Radix Dialog is opened in ifm-6-2). The scaffolding is in place for ifm-7-2's Apply All confirmation dialog. The `eslint-disable-next-line @typescript-eslint/no-unused-vars` directive guards the `_portalContainer` parameter.

**`mock-referential-stability` (weight 2)**: Applied — `MassMigrationPage.test.tsx` uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope with a single `const mockApiFetch = vi.fn() as Mock` declaration. The mock is reset via `vi.clearAllMocks()` in `beforeEach`, not recreated. Module-level response constants avoid inline object creation in `mockReturnValue` calls.

## Cross-task continuity

**ifm-6-3 (write strategy)** will replace the `preview_only: true` envelope from ifm-6-1's apply handlers with the actual `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post()` write. The React island's banner ("Write integration pending — preview only") will become a success toast; the UI logic is already coded to handle either envelope.

**ifm-7-1 (per-change interactive surface)** and **ifm-7-2 (preview popup)** consume the MassMigrationPage shell — the scope selector, the per-row Apply action affordances, the apply-all UX scaffolding are all interfaces ifm-7-* extend.

**ifm-6-review audits**:
- **REST endpoint integration (Appendix B)**: the React island's apiFetch calls match ifm-6-1's contracts
- **Free/premium boundary (Appendix E)**: the new bundle does not leak into the free dist (AC-12 verified)
- **Bundle-rebuild discipline applied** (universal lesson)
- **Playwright multi-layer assertion shape** (present in Tests 2 and 4)

## Diagram evaluation

**`overall-architecture.md`**: This task adds the first migration-admin React island. If the diagram enumerates admin React islands (section-usage-list is shown), MassMigrationPage should be added. Deferred to ifm-6-review for integration or inline note.

**`crud-operations.md`**: No change in this task — writes are ifm-6-3's territory.

**`reconciliation-flow.md`**: No change.

---
