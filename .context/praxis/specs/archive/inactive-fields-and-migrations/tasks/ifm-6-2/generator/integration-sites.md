# Integration Sites — ifm-6-2

This file enumerates the exact code locations and conventions the generator must follow when adding the new mass-migration admin page. Cite the file:line references below alongside the current source — line numbers may drift, but the conventions remain stable.

---

## React island entry — vite.config.ts

**File**: `vite.config.ts` (project root)

**Existing pattern** (lines ~82-117):

```ts
rollupOptions: {
  input: {
    main: 'src/main.tsx',
    preview: 'src/preview/preview.ts',
    ...(!isFreeBuild() && {
      globalSectionsList: 'src/admin/global-sections-list/index.tsx',
    }),
    ...(!isFreeBuild() && {
      sectionUsageList: 'src/admin/section-usage-list/main.tsx',
    }),
    ...(!isFreeBuild() && {
      sectionsListUsageButton: 'src/admin/sections-list/main.tsx',
    }),
  },
},
```

**Add** (mirror the section-usage-list pattern):

```ts
...(!isFreeBuild() && {
  massMigrationAdmin: 'src/admin/mass-migration/main.tsx',
}),
```

The `isFreeBuild()` gate is mandatory — without it, the bundle leaks into the free plugin's dist and the "Free build excludes premium code" acceptance criterion (AC-12) is broken.

---

## React island source — src/admin/mass-migration/

**Directory**: `src/admin/mass-migration/` (new, sibling to existing `section-usage-list/`)

**Files**:

- `src/admin/mass-migration/main.tsx` — ESM entry (mirror `section-usage-list/main.tsx`).
- `src/admin/mass-migration/MassMigrationPage.tsx` — the page component.
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — Vitest unit test (basic rendering + REST mock).

**Entry template** (adapt from `src/admin/section-usage-list/main.tsx`):

```tsx
/**
 * Mass Migration Admin — React island entry point (ifm-6-2).
 *
 * Mounts the MassMigrationPage component into #wce-mass-migration-admin
 * rendered by AdminPages::renderMassMigrationPage(). Follows the same
 * pattern as the sectionUsageList island.
 *
 * Runtime config (restRoot, nonce, adminUrl) is passed via wp_localize_script
 * on handle 'wcepro-mass-migration-admin'. wp.apiFetch reads wpApiSettings
 * for the nonce automatically when 'wp-api-fetch' is declared as a dependency.
 */
import { createRoot } from 'react-dom/client'
import { MassMigrationPage } from './MassMigrationPage'

function mountIsland(): void {
  const container = document.getElementById('wce-mass-migration-admin')
  if (!container) return

  // Shared portal container for Radix Dialog overlays (lesson portal-container-radix).
  // If MassMigrationPage opens any Dialog (preview popup is ifm-7-2's territory,
  // but Apply confirmation dialogs may live here), keep this scaffolding in place.
  // ... (see section-usage-list/main.tsx for exact portal setup)

  createRoot(container).render(<MassMigrationPage />)
}

mountIsland()
```

**Component component**:

The MassMigrationPage component implements:

1. A section/content-type selector (the "two entry points" from spec FR-10).
2. A "Last indexed: <timestamp>" badge fed from `/wce/v1/usage/sections-ranked` (Shape A — read `max(updated_at)` client-side) OR from a new `/wce/v1/usage/last-indexed` endpoint (Shape B — only if ifm-6-1 already added it).
3. A "Rebuild index" button that delegates to the existing `usage-rebuild.js` flow OR re-implements it inside React.
4. On mount: fetch `/wce/v1/migrations/preview?section=<handle>` (or `?content-type=<handle>`) for the selected scope.
5. Render: migration-rule list + affected-pages table + per-row "Apply" button + an "Apply All" button.
6. On Apply click: POST `/wce/v1/migrations/apply`. Handle `preview_only: true` (show banner) vs `applied: true` (show success).
7. On Apply All click: POST `/wce/v1/migrations/apply-all`. Show batched progress.

**wp.apiFetch usage**:

```ts
import apiFetch from '@wordpress/api-fetch'

const response = await apiFetch({
  path: '/wce/v1/migrations/preview?section=hero',
  method: 'GET',
})
```

The `@wordpress/api-fetch` package is available globally as `window.wp.apiFetch` (registered by `wp-api-fetch`). The import above accesses the same module. Do NOT use raw `fetch()` — the nonce handling and error envelope are simpler with apiFetch.

**Type-safety**: define TypeScript interfaces for `PendingChange`, the preview/apply/apply-all response shapes. Place them in `src/admin/mass-migration/types.ts` (or inline in MassMigrationPage.tsx — both shapes are OK at this scale). The shapes are documented verbatim in `predecessor-output.md`.

---

## PHP admin page — AdminPages.php

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`

**Submenu registration** — add inside `registerMenu()` (after the existing wce-pro-section-usage registration at line 49-56, before the global-sections gate at line 59):

```php
add_submenu_page(
    'wce-config',                       // parent_slug
    'Mass Migration',                   // page_title
    'Mass Migration',                   // menu_title
    'manage_options',                   // capability
    'wce-mass-migration',               // menu_slug
    [$this, 'renderMassMigrationPage']
);
```

**Render method** — add a new public method modeled on `renderUsagePage()` at line 139:

```php
public function renderMassMigrationPage(): void
{
    if (!current_user_can('manage_options')) {
        wp_die(esc_html__('Insufficient permissions.', 'wp-component-editor-pro'));
    }

    echo '<div class="wrap">';
    echo '<h1>' . esc_html__('Mass Migration', 'wp-component-editor-pro') . '</h1>';
    echo '<p>' . esc_html__(
        'Apply migration rules to all posts using a given section or content type. '
        . 'Run the indexer rebuild first to ensure usage data is current.',
        'wp-component-editor-pro'
    ) . '</p>';

    // Container for the React island.
    echo '<div id="wce-mass-migration-admin"></div>';

    echo '</div>';
}
```

**Asset enqueue hook** — add a new public method modeled on the section-usage-list enqueue at line 546 onward:

```php
/**
 * Enqueue the mass-migration-admin bundle on the Mass Migration admin page (ifm-6-2).
 *
 * The hook suffix for a visible sub-menu page registered under 'wce-config'
 * follows the format 'wp-component-editor_page_{slug}'.
 */
public function enqueueMassMigrationAssets(string $hookSuffix): void
{
    if ($hookSuffix !== 'wp-component-editor_page_wce-mass-migration') {
        return;
    }

    $manifestPath = WCE_PRO_PLUGIN_DIR . 'dist/.vite/manifest.json';
    if (!file_exists($manifestPath)) {
        return;
    }

    $manifest = json_decode(file_get_contents($manifestPath), true);
    $entry    = $manifest['src/admin/mass-migration/main.tsx'] ?? null;
    if ($entry === null) {
        return;
    }

    $jsUrl = WCE_PRO_PLUGIN_URL . 'dist/' . $entry['file'];

    wp_enqueue_script(
        'wcepro-mass-migration-admin',
        $jsUrl,
        ['wp-api-fetch'],
        null,                                    // null version — ESM module identity is URL-based
        true                                     // in_footer
    );
    wp_script_add_data('wcepro-mass-migration-admin', 'type', 'module');

    if (!empty($entry['css'])) {
        foreach ($entry['css'] as $index => $cssFile) {
            $handle = $index === 0
                ? 'wcepro-mass-migration-admin-style'
                : 'wcepro-mass-migration-admin-style-' . $index;
            wp_enqueue_style($handle, WCE_PRO_PLUGIN_URL . 'dist/' . $cssFile, [], WCE_PRO_VERSION);
        }
    }

    // Pass runtime config to the React island.
    wp_localize_script(
        'wcepro-mass-migration-admin',
        'wcpMassMigration',
        [
            'restRoot' => rest_url('wce/v1/'),
            'nonce'    => wp_create_nonce('wp_rest'),
            'adminUrl' => admin_url(),
        ]
    );
}
```

The exact hook suffix string is critical. The format `wp-component-editor_page_<slug>` is determined by WP — verify by reading `get_current_screen()->id` at the new page or by reading the section-usage-list precedent's existing hook check. The section-usage-list enqueue method at line 546+ already encodes the correct suffix for its page; mirror that pattern.

**Register the hook** — in the file that wires AdminPages to WordPress (typically `Bootstrap::register()`):

```php
add_action('admin_enqueue_scripts', [$this->adminPages, 'enqueueMassMigrationAssets']);
```

If the existing hook already enqueues for section-usage-list, the registration may be a single shared callback that dispatches on the hookSuffix — verify the existing wiring pattern in Bootstrap.php and either extend or add a new hook line.

**Rebuild button** — two integration choices:

- **Reuse existing `usage-rebuild.js`**: enqueue the existing `admin/usage-rebuild.js` on the mass migration screen as well. The React island renders a `<button id="wce-pro-rebuild-button">` + a `<div id="wce-pro-rebuild-progress">` (the existing IDs). The static JS attaches automatically.

- **Re-implement in React**: drop the static JS dependency for this page. The React island manages the rebuild flow internally via `wp.apiFetch` polling.

Default to **reuse**. Adding `wp_enqueue_script('wcepro-usage-rebuild', WCE_PRO_PLUGIN_URL . 'admin/usage-rebuild.js', ['wp-api-fetch'], WCE_PRO_VERSION, true)` on the new screen is a one-line addition.

---

## Playwright spec — tests/e2e/premium/

**File**: `tests/e2e/premium/mass-migration-admin.spec.ts` (new)

**Reference pattern**: `tests/e2e/free/migrations-editor.spec.ts` (a previous Playwright spec authored in ifm-4-2 covering the migrations editor surface) and `tests/e2e/premium/kitchen-sink.spec.ts` (premium-environment full-flow spec).

**Required coverage** (Layer 1 UI + Layer 2 REST):

```ts
import { test, expect } from '@playwright/test'

test.describe('Mass Migration admin', () => {
  test('navigates from Config Editor menu to Mass Migration page', async ({ page }) => {
    // Login flow, navigate to Config Editor → Mass Migration
    // Assert: page title visible, last-indexed badge visible, scope selector visible
  })

  test('loads preview for a section scope', async ({ page, request }) => {
    // Select a section with migration rules in its YAML
    // Assert Layer 1: pending changes list renders, affected pages count > 0
    // Assert Layer 2: GET /wce/v1/migrations/preview?section=<handle> returns the
    //   same pending_changes shape (read via page.request.get with X-WP-Nonce)
  })

  test('rebuild index button fires and badge updates', async ({ page }) => {
    // Click Rebuild Index, wait for completion
    // Assert: badge timestamp updated (newer than pre-rebuild value)
  })

  test('apply action submits to REST endpoint', async ({ page, request }) => {
    // Click Apply on one row
    // Assert Layer 1: row updates state (banner: "Write integration pending — preview only"
    //   until ifm-6-3 lands, then success toast)
    // Assert Layer 2: POST /wce/v1/migrations/apply returned 200 with preview_only or applied
  })
})
```

The `request` fixture is Playwright's REST helper — see existing premium specs for the nonce + auth pattern.

**Bundle rebuild precondition** (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5):

Before invoking `npx playwright test`, the dist/ bundle MUST be rebuilt:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

The evaluator runs this gate; the generator's handoff should note that this gate runs after the source edits. Without the rebuild, the browser sees the OLD bundle and the Playwright spec asserts against stale code — silent green that masks the actual regression.

**Fixture-data setup**: the spec needs migration rules in a section's YAML config and at least one post using that section. The existing fixture site provisioning provides this; if a specific migration-rule fixture needs to be added, place it under `tests/e2e/fixtures/sections/<handle>.yaml` (the existing fixture convention).

---

## Vitest unit test — MassMigrationPage.test.tsx

**File**: `src/admin/mass-migration/MassMigrationPage.test.tsx`

Minimal coverage:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MassMigrationPage } from './MassMigrationPage'

// Mock @wordpress/api-fetch — module-level for referential stability
// (lesson mock-referential-stability)
vi.mock('@wordpress/api-fetch', () => ({
  default: vi.fn(),
}))

describe('MassMigrationPage', () => {
  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks()
    // Mock window.wcpMassMigration globals
    Object.defineProperty(window, 'wcpMassMigration', {
      writable: true,
      value: { restRoot: '/wp-json/wce/v1/', nonce: 'test', adminUrl: '/wp-admin/' },
    })
  })

  it('renders scope selector on mount', () => {
    render(<MassMigrationPage />)
    expect(screen.getByText(/Mass Migration/i)).toBeInTheDocument()
  })

  it('fetches preview on scope selection', async () => {
    // Mock apiFetch response
    // Trigger scope selection
    // Assert apiFetch called with /migrations/preview?section=...
  })

  it('renders pending changes list', async () => {
    // ...
  })
})
```

Vitest discovery happens via `vite.config.ts` test config — no additional registration needed.

---

## Working directory for all commands

```
/data/projects/wp-component-editor/
```

ALL `cd` lines in bash commands MUST cite this absolute path.

---

## Files this task creates or modifies

**New files**:

- `src/admin/mass-migration/main.tsx`
- `src/admin/mass-migration/MassMigrationPage.tsx`
- `src/admin/mass-migration/MassMigrationPage.test.tsx`
- `tests/e2e/premium/mass-migration-admin.spec.ts`

**Modified files**:

- `vite.config.ts` — add `massMigrationAdmin` entry to `rollupOptions.input` under the `!isFreeBuild()` gate
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — add submenu registration, render method, enqueue method
- The premium Bootstrap (`Bootstrap.php`) — wire the `admin_enqueue_scripts` hook for the new enqueue method, IF the existing wiring is a per-method add_action call rather than a single dispatch callback

**Files NOT touched in this task**:

- `RestController.php` — endpoint additions are ifm-6-1's territory. Only Shape B (new last-indexed endpoint) would require touching this; Shape A (read max(updated_at) from existing ranked endpoint client-side) is the default to avoid this.
- `Runner.php` — already complete
- `update_post_meta` / `wp_save_post_revision` calls — ifm-6-3's territory

---

## Forbidden patterns in this task

```bash
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg "massMigration|mass-migration" site/web/app/plugins/wp-component-editor/dist/assets/ 2>/dev/null
```

The first three MUST return zero hits in the new diff. The fourth (free-build dist leak audit) MUST return zero hits after `npm run build:free`.
