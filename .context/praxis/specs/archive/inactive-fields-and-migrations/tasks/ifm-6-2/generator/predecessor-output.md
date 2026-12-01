# Predecessor Output Briefing — ifm-6-2

This file is the load-bearing predecessor briefing for ifm-6-2's generator. It quotes the public API and code contracts of the completed predecessor tasks **verbatim** wherever it can. The generator MUST treat these quotes as the source of truth for what already exists. Read the underlying source files at runtime when in doubt; the briefing's quotes may have drifted.

---

## ifm-6-1 — REST endpoints (immediate predecessor)

ifm-6-1 adds four routes to the `wce/v1` REST namespace. ALL are gated on `current_user_can('manage_options')`. The handler implementations and exact response shape will be in `tasks/ifm-6-1/handoffs/generator-result-*.md` at runtime — **read the latest iteration's generator-result handoff before drafting**. The contracts below are the briefing's best estimate of what ifm-6-1 produces; the runtime handoff is authoritative.

**Expected route contracts** (per spec.md FR-11 and the task plan):

### `GET /wce/v1/migrations/preview`

Mutually-exclusive scope arg: `?section=<handle>` OR `?content-type=<handle>`. Both/neither returns 400.

Response shape (success):

```json
{
  "pending_changes": [
    {
      "postId": 42,
      "postTitle": "About",
      "editUrl": "https://.../wp-admin/post.php?post=42&action=edit",
      "rule": { "from": "heading", "to": "title" },
      "currentValue": "Welcome",
      "proposedShape": "move",
      "pathFrom": "heading",
      "pathTo": "title"
    }
  ],
  "failures": [
    {
      "sectionPath": [],
      "rule": { "from": "old_field", "to": "missing_target" },
      "reason": "target-missing"
    }
  ]
}
```

`pathTo` is OMITTED (not null) when `proposedShape === 'delete'`.

### `POST /wce/v1/migrations/apply`

Body:

```json
{
  "post_id": 42,
  "rule": { "from": "heading", "to": "title" },
  "scope": "section:hero",                  // or "content-type:page"
  "value_override": null                    // optional; overrides source value
}
```

Response (per scope boundary — write integration is ifm-6-3's deliverable):

```json
{
  "preview_only": true,
  "post_id": 42,
  "transformed": { "values": {...}, "lostValues": {...} },
  "failures": []
}
```

**The `preview_only: true` envelope is the ifm-6-1 scope-boundary shape.** When ifm-6-3 lands, the apply handler writes the transformed shape to post meta + records a revision + refreshes the indexer, and the envelope changes to:

```json
{
  "applied": true,
  "post_id": 42,
  "revision_id": 123,
  "failures": []
}
```

**ifm-6-2's React island MUST treat `preview_only: true` and `applied: true` interchangeably for the user-visible UX in this task.** Until ifm-6-3 lands, the apply action effectively "ran without writing"; the UI should communicate this (e.g., a banner: "Write integration pending — preview only"). After ifm-6-3 lands, the banner is replaced with a success toast.

### `POST /wce/v1/migrations/apply-all`

Body:

```json
{
  "scope": "section:hero"                   // or "content-type:page"
}
```

Response:

```json
{
  "scope": "section:hero",
  "processed": 12,
  "failed": 0,
  "results": [
    {
      "post_id": 42,
      "applied": true,             // or preview_only: true pre-ifm-6-3
      "transformed": { "values": {...}, "lostValues": {...} },
      "failures": []
    }
  ]
}
```

Same `preview_only` vs `applied` framing as the single apply endpoint.

### Auth contract for all three routes

```php
'permission_callback' => function (\WP_REST_Request $_request): bool {
    return current_user_can('manage_options');
},
```

The React island's `wp.apiFetch` calls automatically include the `X-WP-Nonce` header when `wp-api-fetch` is declared as a dependency. The `manage_options` check happens server-side; the island does not need to gate UI rendering on capability — the admin page itself is gated by `add_submenu_page`'s `manage_options` capability parameter (matching the existing wce-pro-section-usage page).

---

## Existing endpoint: `GET /wce/v1/usage/sections-ranked`

**Location**: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (line ~181, registered unconditionally — not gated on globalConfig).

Returns a ranked list of section usage including (per the pa-9.5-5 implementation):

```json
{
  "sections": [
    { "identifier": "hero", "is_global": 0, "label": "Hero", "usage_count": 5, "updated_at": "2026-05-14 09:30:00" }
  ]
}
```

The `updated_at` field is per-row (most recent index update for that section). For the "last indexed" badge in the mass migration admin page, two implementation shapes are available:

**Shape A — reuse the ranked-sections endpoint**: The React island fetches `/wce/v1/usage/sections-ranked`, takes `max(updated_at)` across the rows, and uses that as the last-indexed timestamp. No new REST endpoint required.

**Shape B — add a new minimal endpoint**: `GET /wce/v1/usage/last-indexed` returns `{ "last_indexed": "2026-05-14 09:30:00" }` from a single `MAX(updated_at) FROM wp_wce_section_usage` query. More efficient for a badge that doesn't need the full ranked list.

The generator picks the cleaner shape and documents the choice in the handoff. Shape A is cheaper to author (no new endpoint, no new PHPUnit test); Shape B is more efficient at runtime and isolates the concern. Default to Shape A unless friction surfaces (the ranked-sections endpoint already runs cheaply enough that reading max(updated_at) client-side is fine).

---

## Existing endpoint: `POST /wce/v1/usage/rebuild`

**Location**: `RestController.php` line ~140-168.

Handler signature:

```php
public function handleRebuild(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
```

Args: `offset` (int, default 0), `batch_size` (int, default 25). Returns `{ processed, total, next_offset, complete }`.

**Existing JS driver**: `site/web/app/plugins/wp-component-editor-pro/admin/usage-rebuild.js` — a plain non-React script using `wp.apiFetch` that polls the endpoint in a while-loop with batch sizes.

**Rebuild button integration choice** for the React island:

**Shape A — reuse the existing JS driver**: render an `id="wce-pro-rebuild-button"` button + `id="wce-pro-rebuild-progress"` div inside the React island; the existing `usage-rebuild.js` script (enqueued by AdminPages for the new admin page) attaches the click handler. The button's progress UI is the existing one (textContent updates).

**Shape B — re-implement inside the React island**: drop the static JS driver; the React island manages its own rebuild button state via React state + `wp.apiFetch`.

Shape A is faster to author and reuses tested code. Shape B integrates better with React-driven UX. Default to Shape A — the existing JS driver is tested and works; the React island delegates rebuild to it.

---

## Existing precedent: `src/admin/section-usage-list/`

Read the existing React island as the structural reference:

- `src/admin/section-usage-list/main.tsx` — the ESM entry, mounts the component into the container div.
- `src/admin/section-usage-list/SectionUsageList.tsx` — the component itself.

**Key conventions established by section-usage-list**:

1. **ESM entry mounts via `createRoot`**:

   ```tsx
   import { createRoot } from 'react-dom/client'
   import { SectionUsageList } from './SectionUsageList'

   function mountIsland(): void {
     const container = document.getElementById('wce-section-usage-list')
     if (!container) return
     // ... portal-container-radix setup ...
     createRoot(container).render(<SectionUsageList />)
   }

   mountIsland()
   ```

2. **Runtime config via `wp_localize_script`**: read from a global JS variable (e.g., `window.wcpSectionUsageList`). For the mass migration island, use `window.wcpMassMigration` with `{ restRoot, nonce, adminUrl }`.

3. **wp.apiFetch dependency**: declared via `wp_enqueue_script(..., ['wp-api-fetch'], ...)`. ESM module type. The `wp-api-fetch` script reads the nonce from `wpApiSettings` automatically.

4. **Portal container for Radix Dialog overlays**: if the island opens any Dialog, the container must include a `.cf-section-editor` ancestor so Tailwind-scoped CSS reaches the portalled overlay (lesson `portal-container-radix`, weight 2).

---

## Existing precedent: `AdminPages.php` admin page registration

Read `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` lines 49-86 for the existing submenu registration pattern, lines 139-162 for the canonical render method shape, and lines 546-650 for the asset enqueue + wp_localize_script pattern.

**Key conventions**:

1. **Submenu under wce-config parent**: the free plugin owns the top-level "Config Editor" menu (slug `wce-config`); premium plugin adds submenus via `add_submenu_page('wce-config', ...)` with `manage_options` capability.

2. **Hooked to admin_menu**: `registerMenu()` is called from `Bootstrap::register()` via `add_action('admin_menu', [$this->adminPages, 'registerMenu'])`.

3. **Render method discipline**: emit static strings only; no user-controlled values interpolated except through `esc_html` / `esc_attr` / `esc_url`. The React island handles all dynamic content via REST.

4. **Asset enqueue at admin_page_* screen hook**: register an `admin_enqueue_scripts` hook that checks the current screen ID (`get_current_screen()->id`) and enqueues the bundle only on the matching screen.

5. **Vite manifest read**: read `dist/.vite/manifest.json` to resolve the chunk filename (the file has a content-hash); fall back gracefully when the manifest is absent (build hasn't run).

6. **wp_localize_script for runtime config**: pass restRoot (via `rest_url('wce/v1/')`), nonce (via `wp_create_nonce('wp_rest')` — but the wp-api-fetch dependency reads it automatically from wpApiSettings, so this can be omitted), and `adminUrl` (via `admin_url()`).

---

## Existing precedent: `vite.config.ts` admin entry registration

Read `vite.config.ts` lines 80-117 for the `rollupOptions.input` admin entries.

**Convention**:

```ts
rollupOptions: {
  input: {
    main: 'src/main.tsx',
    preview: 'src/preview/preview.ts',
    // ...
    ...(!isFreeBuild() && {
      massMigrationAdmin: 'src/admin/mass-migration/main.tsx',
    }),
  },
}
```

The `isFreeBuild()` gate ensures the admin bundle is premium-only. Free builds (via `WCE_BUILD_PROFILE=build-profiles/free.yaml`) omit the entry entirely; the dist/ directory in the free plugin will not contain the bundle.

---

## Spec context: FR-10 and AC-11

**FR-10 (Mass migration admin page)** — verbatim from spec.md:

> A new admin page registered under the existing Config Editor menu. Two entry points: per-section ("Run migrations for section X") and per-content-type ("Run migrations for content-type Y"). The page lists current migration rules defined in the relevant YAML, displays a "Last indexed: <timestamp>" badge fed by the indexer, and provides a manual "Rebuild index" button.

**Two entry points implementation choice**: a single admin page with a section/content-type selector (default), OR two separate admin pages (one per scope). The plan's prose suggests a single admin page; the generator picks based on UX clarity. Default to a single page with a tabbed selector.

**AC-11 (Indexer refreshable + last-indexed badge)** — verbatim from spec.md:

> The indexer is refreshable from the mass migration page; the "last indexed" badge reflects the actual timestamp.

The "last indexed" badge updates on Rebuild button completion. The React island either:

- Re-fetches the ranked-sections endpoint after rebuild completes (Shape A in the last-indexed section above), OR
- Reads the response's `next_offset` / `total` / `complete` fields from the rebuild endpoint's own response (the existing usage-rebuild.js completes when `complete: true` arrives).

The simplest shape: on rebuild complete, the React island re-fetches the badge data. Document the choice.

---

## Files this task creates or modifies

**New files**:
- `src/admin/mass-migration/main.tsx` — React island ESM entry
- `src/admin/mass-migration/MassMigrationPage.tsx` — the component
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — Vitest unit test (basic rendering + REST mock; integration via Playwright)
- `tests/e2e/premium/mass-migration-admin.spec.ts` — Playwright spec covering admin nav + preview load + rebuild button + at least one Apply action (Layer 1 UI + Layer 2 REST readback)

**Modified files**:
- `vite.config.ts` — add the `massMigrationAdmin` entry under the `!isFreeBuild()` gate at line ~93-95
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — add `registerMenu()` submenu registration, `renderMassMigrationPage()` method, `enqueueMassMigrationAssets()` hook callback

**Files NOT touched in this task** (scope boundary):
- `RestController.php` — endpoint changes are ifm-6-1's territory; only Shape B for last-indexed would require a tiny extension here (and Shape A is the default to avoid this)
- `Runner.php` — already complete
- Any free plugin file — premium-only changes
- `update_post_meta`, `wp_save_post_revision` — ifm-6-3's territory

---

## ifm-6-1 deviations (runtime-read — placeholder)

ifm-6-1 lands before this task in execution sequence. When the generator runs, the actual deviations from ifm-6-1's generator-result-*.md handoff must be consulted. Likely shapes:

- Constructor extension decision (`ConfigLoader` injected into RestController vs instantiated inline) — affects whether the apply / preview endpoints respond identically to ifm-6-2's expectations.
- `preview_only` envelope vs alternative scoping pattern — affects how the React island parses the apply response.
- Last-indexed shape pre-decision (Shape A vs Shape B) — if ifm-6-1 already added a `/wce/v1/usage/last-indexed` endpoint, ifm-6-2's island uses it directly.

The generator MUST read `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration) and `tasks/ifm-6-1/handoffs/documentation-result-*.md` before drafting. Lesson `handoff-runtime-read` (weight 5) — the briefing here is a starting estimate; the runtime handoff is authoritative.
