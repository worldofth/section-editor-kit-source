# Integration Sites: Multi-Surface Cross-Stack Template

This is NOT a generator prompt itself. It is a reusable shape for per-task **static context files** that map every concrete integration site a task must touch ACROSS A MULTI-SURFACE CROSS-STACK BOUNDARY (TypeScript + PHP + Vite + Playwright). Copy this template into a task folder as `generator/integration-sites.md`, then customise it with the actual file:line references for the task.

This template extends `templates/generator/integration-sites.md` with the additional surfaces and patterns that recur in multi-surface tasks (typically: admin pages, premium island bundles, REST endpoints consumed from React, e2e fixtures).

## When to use this template (vs `integration-sites.md`)

Use this multi-surface variant when:

- The task touches FOUR OR MORE distinct surfaces — typically: React island (TS/TSX), PHP admin page registration, Vite build configuration, premium plugin entry (script_loader_tag), e2e fixture YAML, Playwright spec.
- The task introduces a NEW admin submenu under an existing parent menu (e.g., Config Editor → Mass Migration), with a corresponding React island bundle that mounts on the new screen.
- The task crosses the free / premium plugin boundary AND the React / PHP boundary in the same deliverable.
- The integration sites span 5+ separate file types (`.tsx`, `.php`, `.yaml`, `vite.config.ts`, `wp-component-editor-pro.php`).

Pick `integration-sites.md` (the simpler variant) when the multi-surface scope is narrower (e.g., three sites all in `.tsx` files) or when the task is dominantly a React-component refactor with one PHP touchpoint.

## Required Surfaces

A complete multi-surface integration-sites file enumerates each surface as a top-level section. The typical surfaces, in canonical order:

1. **Vite entry registration** (`vite.config.ts`) — gated behind `!isFreeBuild()` for premium-only bundles
2. **AdminPages submenu registration** (`includes/AdminPages.php` in the appropriate plugin) — registered before any feature-gate logic
3. **Admin page render method** (`includes/AdminPages.php`) — double `manage_options` guard inside the method body
4. **Asset enqueue hook** (`includes/AdminPages.php`) — checks correct hook suffix, reads Vite manifest, calls `wp_localize_script`
5. **`script_loader_tag` filter closure** (`<plugin-entry>.php`) — adds `type="module"` to the bundle's `<script>` tag for ESM premium bundles
6. **React island entry** (`src/admin/<page-name>/main.tsx`) — mounts the React tree; creates portal container per `portal-container-radix`
7. **React island component** (`src/admin/<page-name>/<PageName>.tsx`) — the page's React surface
8. **React island unit tests** (`src/admin/<page-name>/<PageName>.test.tsx`) — module-level mock per `mock-referential-stability`
9. **Playwright spec** (`tests/e2e/premium/<page-name>.spec.ts`) — Layer 1 UI + Layer 2 REST per `playwright-spec-multi-layer-assertion-shape`
10. **e2e fixture YAML** (`tests/e2e/fixtures/sections/<page-name>-test.yaml`) — committed test-data anchor

For each surface, quote the surrounding code with line numbers, state what to add, and call out the failure mode if missed.

## Surface-Specific Companion Callouts

### Surface 1: Vite entry gated behind `!isFreeBuild()`

Premium-only React bundles must register their Vite entry inside a `!isFreeBuild()` gate. The canonical shape (from `vite.config.ts`):

```typescript
input: {
  // ... shared entries (always present in both free and premium builds) ...
  main: resolve(__dirname, 'src/main.tsx'),

  // Premium-only entries — gated behind !isFreeBuild()
  ...(!isFreeBuild() && {
    massMigrationAdmin: resolve(__dirname, 'src/admin/mass-migration/main.tsx'),
    // ... other premium entries ...
  }),
},
```

The spread-pattern `...(!isFreeBuild() && { ... })` adds the entries only when the build profile is premium. The condition's location is load-bearing — placing the entry OUTSIDE the gate ships premium code into the free build dist, violating AC-12 (free build excludes premium code).

**Failure mode**: free-build dist contains `massMigration` / `<PageName>` / `wce-<page-name>` symbols. Audit via:

```bash
WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build
rg -F 'massMigration|<PageName>|wce-<page-name>' site/web/app/plugins/wp-component-editor/dist/assets/
# Expect: zero hits
# Restore premium build:
npm run build:premium
```

### Surface 2: AdminPages submenu registration ordering

The submenu must be registered BEFORE any `getGlobalContentTypeConfig()` gate. The canonical shape (premium plugin's `AdminPages::registerMenu`):

```php
public function registerMenu(): void
{
    // Mass Migration submenu — always registered when premium plugin is active.
    // Registered BEFORE the global-sections gate so the page is reachable
    // regardless of global.yaml presence.
    add_submenu_page(
        'wce-config',                        // parent slug (free plugin's menu owner)
        __('Mass Migration', 'wp-component-editor-pro'),  // page title
        __('Mass Migration', 'wp-component-editor-pro'),  // menu title
        'manage_options',                    // capability
        'wce-mass-migration',                // menu slug
        [$this, 'renderMassMigrationPage'],  // render callback
    );

    // Global Sections submenu — gated on globalConfig.
    if ($this->globalConfig !== null) {
        // ... gated submenus ...
    }
}
```

**Failure mode**: submenu placed after the gate is inaccessible when `global.yaml` is absent. The menu owner relationship (premium adds submenus only) is preserved when the submenu is added before the gate.

### Surface 3: Render method double-guard

The render method must check `current_user_can('manage_options')` even though the submenu is already capability-gated. The double guard is defence-in-depth — the submenu gate runs at admin_menu time; the render guard runs at request time. The two windows are not identical (a user's capabilities can change between admin_menu and the next request).

```php
public function renderMassMigrationPage(): void
{
    if (!current_user_can('manage_options')) {
        wp_die(esc_html__('You do not have permission to access this page.', 'wp-component-editor-pro'));
    }

    echo '<div class="wrap">';
    echo '<h1>' . esc_html__('Mass Migration', 'wp-component-editor-pro') . '</h1>';
    echo '<div id="wce-mass-migration-root"></div>';
    echo '</div>';
}
```

The `wp_die` (not `return`) is intentional — a `return` from the render method leaves the page blank, which looks like a render bug; `wp_die` produces a clear "you don't have permission" page.

### Surface 4: Asset enqueue hook suffix discipline

The asset enqueue method must check the correct hook suffix before enqueueing. The hook suffix for a submenu under `wce-config` follows WordPress's `<parent-slug>_page_<menu-slug>` convention:

```php
public function enqueueMassMigrationAssets(string $hookSuffix): void
{
    // The hook suffix for a submenu under wce-config is
    // 'config-editor_page_wce-mass-migration'. The 'config-editor' prefix
    // comes from the free plugin's parent menu slug; the suffix is the
    // submenu's slug. Confirm via `error_log($hookSuffix)` during initial
    // wiring if uncertain.
    if ($hookSuffix !== 'config-editor_page_wce-mass-migration') {
        return;
    }

    // ... read manifest, wp_enqueue_script, wp_localize_script ...
}
```

**Failure mode**: enqueueing without the suffix check ships the bundle to every admin page. Enqueueing with the wrong suffix never ships the bundle. The suffix is empirically derived; confirm by adding `error_log($hookSuffix)` during wiring and checking the WordPress debug log.

### Surface 5: `script_loader_tag` filter for ESM bundles

Premium ESM bundles require a `script_loader_tag` filter closure to add `type="module"` to the rendered `<script>` tag. WordPress's `wp_enqueue_script` emits classic `<script src="...">` tags by default; ESM bundles need `<script type="module" src="...">`.

The canonical shape (from `wp-component-editor-pro.php` — sixth filter for the mass-migration bundle):

```php
add_filter('script_loader_tag', static function (string $tag, string $handle, string $src): string {
    if ($handle === 'wcepro-mass-migration-admin') {
        return sprintf(
            '<script type="module" src="%s" id="%s-js"></script>%s',
            esc_url($src),
            esc_attr($handle),
            "\n"
        );
    }
    return $tag;
}, 10, 3);
```

**`script_loader_tag` not `wp_script_add_data`**: an alternative shape using `wp_script_add_data($handle, 'type', 'module')` would feel cleaner, but it does NOT work — WordPress's script loader doesn't honour the `type` data attribute. The filter-closure shape is the only mechanism that produces `type="module"` reliably.

**Failure mode**: bundle is loaded as a classic script, ESM `import` statements fail with "Cannot use import statement outside a module" in the browser console, React island fails to mount.

### Surface 6: React island entry mounts portal container

The React island entry must create a portal container per `portal-container-radix` (weight 2), even when the current task doesn't open a Radix Dialog. Future tasks may open dialogs against this island, and retrofitting the portal container is costly. The canonical shape:

```typescript
// src/admin/<page-name>/main.tsx
import { createRoot } from 'react-dom/client'
import { PortalContainerProvider } from '@/components/PortalContainerProvider'
import { <PageName> } from './<PageName>'

const root = document.getElementById('wce-<page-name>-root')
if (!root) {
  throw new Error('Mass migration root element not found')
}

// Create the portal container for any Radix overlays this page may open.
const portalContainer = document.createElement('div')
portalContainer.className = 'cf-section-editor'  // scoped Tailwind class
document.body.appendChild(portalContainer)

createRoot(root).render(
  <PortalContainerProvider container={portalContainer}>
    <<PageName> portalContainer={portalContainer} />
  </PortalContainerProvider>,
)
```

**Failure mode**: future tasks that open a Radix Dialog against this island render the dialog OUTSIDE the scoped Tailwind container; the styles don't apply; the dialog renders unstyled or invisible. See lesson `portal-container-radix`.

### Surface 9: Playwright spec multi-layer assertions

The Playwright spec must follow the multi-layer assertion shape — Layer 1 UI + Layer 2 REST. The shape is described in detail in lesson `playwright-spec-multi-layer-assertion-shape` (weight 4); compose with `templates/generator/playwright-spec-multi-layer.md` for the full template.

Surface-specific note: when the Playwright spec exercises an admin page that injects a `wcp<PageName>` global via `wp_localize_script`, READ THE NONCE FROM THE GLOBAL — not from `wpApiSettings`. The Mass Migration admin page (and most premium admin islands) does NOT inject `wpApiSettings` because WordPress only injects it on screens that load the full REST discovery setup. `wcp<PageName>` is always present when the bundle is enqueued and the page has loaded.

```typescript
async function readNonce(page: Page): Promise<string> {
  const nonce = await page.evaluate(() => {
    return (
      window as unknown as { wcp<PageName>?: { nonce: string } }
    ).wcp<PageName>?.nonce ?? null;
  });
  expect(nonce, 'wcp<PageName>.nonce must be present on the page').toBeTruthy();
  return nonce as string;
}
```

### Surface 10: e2e fixture YAML

When the Playwright spec needs deterministic test data (e.g., a section with known migration rules), commit a fixture YAML to `tests/e2e/fixtures/sections/<page-name>-test.yaml`. The fixture is consumable when the plugin's ConfigLoader is instantiated via `apply_filters('wpce/theme_directory', get_template_directory())`:

```php
// In Bootstrap.php:
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
```

The free plugin entry applies the filter; the premium plugin's Bootstrap.php must apply it too if the premium-side ConfigLoader needs to consume the same fixtures. The e2e-fixtures mu-plugin (at `tests/e2e/mu-plugin/wce-e2e-fixtures.php`) registers the filter callback when `WCE_E2E_FIXTURES=1` is set in the FPM container env.

**Failure mode**: fixture committed but unconsumable — the Playwright spec falls back to live theme sections (or fails outright if the live theme doesn't have the expected handle). See ifm-6-review M4 for the audit-trail.

## Companion Callouts (inherited from `integration-sites.md`)

The following callouts from the base template apply to multi-surface tasks as well:

- **React-editor-context accessor disambiguation** — when the React island reads from an editor context, name the shape it returns (`useConfig()` vs `useEditorState()`).
- **Playwright readiness-guard selector callout** — use `getByRole('button', { name: '...' }).waitFor()` instead of `button[type="submit"]` selectors.
- **Two-branch wiring parity** — when a config touchpoint exists in both section and content-type branches, state the parity invariant explicitly.

See `templates/generator/integration-sites.md` for the full callout text; do not duplicate it here. The multi-surface template extends but does not replace the base.

## Bundle-Rebuild Precondition

When the task includes a Playwright spec and the spec exercises a TypeScript-sourced React island, the spec dispatch MUST be preceded by `npm run build:premium` (or `npm run build:free` for free-only islands). Without the rebuild, the browser sees the OLD bundle and the spec runs against stale code. See lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

The discipline applies between any TypeScript edit (the .tsx file) and the Playwright dispatch. It does NOT apply between a PHP-only edit (no .tsx changed) and a Playwright dispatch, because PHP-FPM reads `.php` files at request time.

## Anti-Patterns

This file is NOT:

- A copy of the task prompt.
- A generic lesson — those live in `.context/praxis/lessons/`.
- A plan-correction static context — use `templates/generator/architectural-decision-context.md` for plan-vs-codebase corrections.

This file IS the concrete enumeration of every surface a multi-surface task must touch, with file:line precision and per-surface failure-mode callouts.

## Example

The canonical worked example is `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-2/generator/integration-sites.md`. It enumerates the 10 surfaces above for the Mass Migration admin page, with per-surface callouts and failure-mode descriptions. ifm-6-2's evaluator-result-1 explicitly observed all 10 surfaces and the bundle-rebuild precondition.
