# Generator — ifm-6-2: Admin page registration + React island shell + last-indexed badge + rebuild button integration

You are a generator authoring a new premium WordPress admin page (Mass Migration) backed by a React island that consumes ifm-6-1's `/wce/v1/migrations/*` REST endpoints. The admin page registers under the free plugin's "Config Editor" menu, lists migration rules + affected pages for a selected section or content type, displays a "Last indexed" timestamp badge, exposes a Rebuild Index button, and provides per-row Apply + Apply All actions.

This task adapts `templates/generator/react-component.md` and combines it with PHP admin-page registration + React-island enqueue patterns drawn from the precedent at `src/admin/section-usage-list/` (pa-9.5-5). The plan prose initially called for `src/premium/MassMigrationPage.tsx` as the entry path; the established codebase convention is `src/admin/<page-name>/main.tsx`. The integration-sites file overrides the plan with the actual convention.

## Context files (read these first)

1. `generator/predecessor-output.md` — quotes ifm-6-1's REST endpoint contracts verbatim, the existing `/wce/v1/usage/sections-ranked` and `/wce/v1/usage/rebuild` endpoints, the `src/admin/section-usage-list/` precedent, the `AdminPages.php` registration patterns, the `vite.config.ts` admin-entry convention.
2. `generator/integration-sites.md` — exact file paths, line citations, code patterns for each integration point: the Vite config entry, the React island scaffolding, the PHP submenu registration, the asset enqueue hook, the Playwright spec template, the Vitest unit test shape.

Then read at runtime:

- `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration) and `documentation-result-*.md` — the actual REST endpoint contracts as ifm-6-1 produced them. The briefing's expected shapes may have drifted from ifm-6-1's actual implementation. Lesson `handoff-runtime-read` (weight 5) — the runtime handoff is authoritative.
- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` — FR-10 (admin page contract), AC-11 (indexer refreshable + last-indexed badge), AC-12 (free build excludes premium code).
- `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md` — Phase 6, ifm-6-2 task block.
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — the file you are extending; section-usage-list patterns are the canonical model.
- `src/admin/section-usage-list/main.tsx` and `src/admin/section-usage-list/SectionUsageList.tsx` — structural reference for the React island.
- `vite.config.ts` — entry point registration.

## Working directory

All Bash commands MUST be prefixed with:

```
cd /data/projects/wp-component-editor/ && <command>
```

## Predecessor output

ifm-6-1 produced the four `/wce/v1/migrations/*` REST endpoints. The expected response shapes are in `predecessor-output.md`. **Read the actual handoff at `tasks/ifm-6-1/handoffs/generator-result-*.md` (latest iteration) before drafting** — the apply / apply-all handler's `preview_only: true` envelope shape, the constructor extension decision for ConfigLoader injection, and any other deviations are load-bearing for how the React island parses responses.

## Deliverable

### 1. Vite config — register premium-only admin entry

Edit `vite.config.ts` at the `rollupOptions.input` block (lines ~83-103). Add a new entry under the `!isFreeBuild()` gate:

```ts
...(!isFreeBuild() && {
  massMigrationAdmin: 'src/admin/mass-migration/main.tsx',
}),
```

Mirror the section-usage-list pattern at lines ~93-95.

### 2. React island — `src/admin/mass-migration/`

Create three TypeScript files:

**`src/admin/mass-migration/main.tsx`** — ESM entry that mounts `<MassMigrationPage />` into `#wce-mass-migration-admin`. Mirror `src/admin/section-usage-list/main.tsx` structure (including the portal-container scaffolding if any Radix Dialog is opened).

**`src/admin/mass-migration/MassMigrationPage.tsx`** — the component. Responsibilities:

- Scope selector: section vs content-type (the two entry points from FR-10). Either a tabbed UI or a dropdown — pick the cleaner shape.
- Last-indexed badge: fetch `/wce/v1/usage/sections-ranked` on mount, derive `max(updated_at)` client-side (Shape A — default). If ifm-6-1 added a `/wce/v1/usage/last-indexed` endpoint, use it directly (Shape B). Document the choice in the handoff.
- Rebuild Index button: reuse the existing `admin/usage-rebuild.js` driver (Shape A — default) by enqueueing it on this screen too and rendering the same button + progress div IDs. Or re-implement in React (Shape B). Default to reuse.
- Preview fetch: on scope selection, `GET /wce/v1/migrations/preview?section=<handle>` (or `?content-type=<handle>`). Render the response's `pending_changes` array as a table with columns: post title, rule (from → to), current value, proposed shape, per-row Apply button. Render the response's `failures` array separately (e.g., as a banner or collapsed section).
- Apply per-row: `POST /wce/v1/migrations/apply` with `{ post_id, rule, scope, value_override: null }`. Handle response: `preview_only: true` → show "Write integration pending" banner (preserve the message for ifm-6-3's eventual replacement); `applied: true` → show success toast.
- Apply All: `POST /wce/v1/migrations/apply-all` with `{ scope }`. Render batched results.

Use `@wordpress/api-fetch` (NOT raw `fetch()`). The package is available at runtime via `wp-api-fetch`; import as `import apiFetch from '@wordpress/api-fetch'`.

TypeScript: define interfaces for `PendingChange`, `PreviewResponse`, `ApplyResponse`, `ApplyAllResponse` matching the shapes in `predecessor-output.md`. Place inline in MassMigrationPage.tsx or in a sibling `types.ts` — both shapes are acceptable.

**`src/admin/mass-migration/MassMigrationPage.test.tsx`** — Vitest unit test. Minimum: renders scope selector on mount; fetches preview on scope selection; renders pending changes list. Mock `@wordpress/api-fetch` at module level (lesson `mock-referential-stability`). Mock `window.wcpMassMigration` globals.

### 3. PHP admin page — `AdminPages.php`

Add three things to `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`:

**A. Submenu registration** inside `registerMenu()` after the existing wce-pro-section-usage block:

```php
add_submenu_page(
    'wce-config',
    'Mass Migration',
    'Mass Migration',
    'manage_options',
    'wce-mass-migration',
    [$this, 'renderMassMigrationPage']
);
```

Place BEFORE the global-sections gate (`if ($this->globalConfig === null) { return; }`) — migrations are independent of global.yaml's presence.

**B. Render method** modelled on `renderUsagePage()`:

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
    echo '<div id="wce-mass-migration-admin"></div>';
    echo '</div>';
}
```

All output is static strings — no user input interpolated.

**C. Asset enqueue method** modelled on the section-usage-list enqueue at line 546+:

```php
public function enqueueMassMigrationAssets(string $hookSuffix): void
{
    // Hook suffix format: 'wp-component-editor_page_<slug>' for submenus under wce-config.
    // Confirm the exact suffix at runtime via get_current_screen()->id if uncertain.
    if ($hookSuffix !== 'wp-component-editor_page_wce-mass-migration') {
        return;
    }
    // Read manifest, enqueue main bundle as ESM, enqueue CSS, wp_localize_script
    // with restRoot/nonce/adminUrl. Mirror the existing pattern verbatim.
    //
    // Optionally also enqueue admin/usage-rebuild.js on this screen so the
    // rebuild button (Shape A) works without re-implementation.
}
```

Wire the hook in the Bootstrap registration pattern (search for `enqueueSection`-related `add_action` calls; mirror).

### 4. Playwright spec — `tests/e2e/premium/mass-migration-admin.spec.ts`

Cover (Layer 1 UI + Layer 2 REST):

1. Admin menu navigation: Config Editor → Mass Migration → page loads
2. Preview fetch on scope selection: pending changes list renders; Layer 2 REST `GET /wce/v1/migrations/preview` returns the same shape
3. Rebuild Index button: fires, badge updates after completion
4. Apply per-row: POST `/wce/v1/migrations/apply`; UI updates with the response banner

Fixture-data dependency: the spec needs migration rules in at least one section's YAML config, plus at least one post using that section. The existing fixture site provides this — check `tests/e2e/fixtures/sections/` for available fixtures with migrations, and if none exists with migration rules, add one as a fixture.

### 5. Bundle rebuild precondition

Before Playwright dispatches, the bundle MUST be rebuilt:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Without this, the browser sees the old bundle and the spec asserts against stale code. Run the rebuild as the LAST step in your iteration before invoking Playwright; the evaluator re-runs it as a gate.

## Boundaries — what you do NOT do

- DO NOT touch `Runner.php` (already complete).
- DO NOT touch `RestController.php` unless Shape B for last-indexed requires a tiny new endpoint (and even then, prefer Shape A).
- DO NOT call `update_post_meta`, `wp_save_post_revision`, or any write function in any new code. The write integration is ifm-6-3's deliverable. The Apply button's UI feedback handles the `preview_only: true` shape from ifm-6-1's apply handler.
- DO NOT modify the free plugin's source. Premium-only changes.
- DO NOT modify the existing section-usage-list island. It is the reference, not the target.
- DO NOT leak the new bundle into the free build's dist/. The `isFreeBuild()` gate in vite.config.ts is mandatory.
- DO NOT commit. The orchestrator owns git.

## Lessons to apply

1. **`wp-cross-plugin-hook-contract` (prescribed, weight 3)** — the free plugin owns the `wce-config` top-level menu; the premium plugin adds submenus under it. The plugins_loaded priority hierarchy is already established; this task does not change it but must respect it. Add the submenu via `add_submenu_page('wce-config', ...)` on `admin_menu` (NOT `plugins_loaded`); the existing AdminPages::registerMenu pattern handles this.

2. **`bundle-rebuild-precondition-for-typescript-regressions` (applied, weight 5)** — TypeScript edits are inert until `npm run build:premium` runs. Before Playwright dispatch, rebuild. Confirm the dist/assets/main-*.js content-hash transitioned across the build.

3. **`playwright-spec-multi-layer-assertion-shape` (applied, weight 4)** — UI assertions paired with Layer 2 REST readback. The Playwright spec should at minimum read the preview endpoint and assert on the response shape, not just on the rendered DOM. Without Layer 2, a regression in the JSON encoding silently passes.

4. **`portal-container-radix` (applied, weight 2)** — if MassMigrationPage opens any Radix Dialog, the parent must wrap in PortalContainerProvider so scoped Tailwind CSS reaches the portalled overlay. The preview popup for per-change actions (ifm-7-2's territory) is the canonical Dialog candidate; for ifm-6-2, only confirmation dialogs (Apply All? Are you sure?) may apply. If no Dialog, no scaffolding needed.

5. **`mock-referential-stability` (applied, weight 2)** — Vitest mocks for `@wordpress/api-fetch` must be declared at module level (`vi.mock(...)` at the top of the test file), not inside `beforeEach`. Inline objects in `mockReturnValue` create infinite re-render loops in components that depend on them.

Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) load automatically.

## Validation

After your changes, run:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts
```

Capture verbatim outputs. Type-check / lint / test (Vitest) / build / browser must all pass. If any baseline failure surfaces (existing tests failing for reasons unrelated to this diff), fix it in scope or escalate as a blocker per `test-failures-never-out-of-scope` (weight 5) — green is green, red is red, no yellow.

## Free-build leak audit

After `npm run build:premium`, also run:

```bash
cd /data/projects/wp-component-editor/ && WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build
cd /data/projects/wp-component-editor/ && rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
```

The grep MUST return zero hits. AC-12 ("Free build excludes premium code") requires no migration-admin symbols in the free dist.

## Output

### 1. Handoff: `handoffs/generator-result.md`

Use the template at `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Summary**: one paragraph on what was added.
- **Files Changed**: complete list.
- **Implementation Details**: scope selector UX (tabs vs dropdown), Shape A/B decisions (last-indexed, rebuild button), TypeScript interface definitions, Playwright spec coverage map.
- **Validation Results**: verbatim output of every check above, including the free-build leak audit.
- **Deviations**: explicitly enumerate departures. Each: description, pre_approved, budget_counted, rationale. Quote — do not paraphrase.
- **`file:line` citations** for every modification.

### 2. Process reflection: `handoffs/process-reflection-generator.md`

Use `.context/praxis/templates/handoff/process-reflection.md`. Capture friction points, lesson application, prompt clarity gaps.

## Final scope-boundary audit (run before submitting)

```bash
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
```

All four MUST return zero hits.
