# Generator — skt-2-1: Add a Google Maps API key setting and emit it into the editor runtime config payload

You are a generator adding a WordPress admin setting and threading its value into the editor's runtime config payload. You add an editable Google Maps API key + Map ID setting (stored as a WP option), and you emit both values into the `data-cms` JSON payload that the React editor reads at mount. This template adapts `generator/general.md`; the work is PHP + WordPress Settings API only — no JSX, no `.tsx` edits (that is skt-2-2's job).

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

The Google Maps key is currently a build-time `import.meta.env.VITE_GOOGLE_MAPS_KEY` baked into the compiled bundle (see `src/components/maps/GoogleMapsProvider.tsx:5`). The starter-kit spec requires that **no key is ever shipped in the free build** — the key must instead be read from a runtime global fed by an editable setting. This task builds the PHP half: the editable setting and the payload emit. skt-2-2 (the next task) rewires the React side to read the emitted values instead of the build-time constant. Your deliverable is the source of truth those runtime reads consume.

## The runtime config channel you emit into

PHP already emits a `<script type="application/json" data-cms>{...}</script>` payload that the React mount code parses into the `CmsData` object. There are TWO emit sites, and you must extend BOTH so the key reaches the editor in both contexts:

- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — the `$cmsData` array is built around `:57-73` and emitted at `:75`. This is the post-editor meta box.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the second `$cmsData` array is built around `:419-437` (inside the config-editor `renderEditPage` path). This is the YAML config editor.

The canonical pattern to mirror is the existing `featureFlagsUrl` key: it is a scalar computed once and added to `$cmsData` in both emitters. Add `googleMapsKey` and `googleMapsMapId` the same way. **Always emit both keys** (empty string when the option is unset) — the React side degrades to a placeholder on an empty key, so the contract is "present, possibly empty," never "absent." Read the current contents of both files before editing; re-locate the `$cmsData` array by its structural markers (the `featureFlagsUrl =>` line), not by the advisory line numbers.

## Recommended design (steerable default)

The exact shape of the settings surface is the spec's open design question (A7: "settings field vs filter, where the value is stored, how it reaches the provider — unresolved"). The following is a concrete, pinned default that satisfies the requirement cleanly. Follow it unless you find a concrete reason to depart — if you do depart, record the departure as a deviation with rationale (see "If you deviate" below).

1. **New `SEK\Settings` class** at `site/web/app/plugins/section-editor-kit/includes/Settings.php` (autoloaded — the plugin uses composer PSR-4 under the `SEK\` namespace; match the namespace + file-name convention of sibling classes like `MetaBox.php`).

2. **Store one array option** named `sek_google_maps` with shape `['api_key' => string, 'map_id' => string]`. A single array option keeps the two related values in one row and one `register_setting` call. Register it on `admin_init` via the WordPress Settings API:
   - `register_setting('sek_google_maps_group', 'sek_google_maps', [ 'type' => 'array', 'sanitize_callback' => [$this, 'sanitize'], 'default' => ['api_key' => '', 'map_id' => ''] ])`.
   - `sanitize(...)` must run each sub-value through `sanitize_text_field()` and always return the full `['api_key' => ..., 'map_id' => ...]` shape (never a partial array), so a save that omits a field does not corrupt the option.
   - `add_settings_section(...)` + two `add_settings_field(...)` entries (API key, Map ID), each rendering a plain `<input type="text">` bound to the current option value via `get_option('sek_google_maps')`.

3. **Surface it as a submenu** under the existing `sek-config` menu. Mirror the `add_submenu_page(...)` calls in `AdminPages::registerMenu()` (`AdminPages.php:34-72`) — capability `manage_options`, parent `sek-config`, a new page slug `sek-config-settings`, rendered by a `renderSettingsPage()` method that emits a standard Settings-API form (`settings_fields('sek_google_maps_group')` + `do_settings_sections('sek-config-settings')` + `submit_button()`) wrapped in the WordPress admin `<form method="post" action="options.php">` envelope.

4. **A static getter** `Settings::getGoogleMapsConfig(): array` returning `['apiKey' => string, 'mapId' => string]` read from `get_option('sek_google_maps', [...])`, coercing missing/empty sub-keys to `''`. Both `$cmsData` emitters call this getter and add `'googleMapsKey' => $cfg['apiKey']` and `'googleMapsMapId' => $cfg['mapId']`. A static getter avoids having to inject a `Settings` instance into both `MetaBox` and `AdminPages` (which are constructed separately in the bootstrap); it reads the option directly and is trivially unit-testable.

5. **Wire the bootstrap.** In `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (see the existing wiring block at `:64-77`), instantiate `$settings = new \SEK\Settings();` alongside the other services and register `add_action('admin_menu', [$settings, 'registerMenu'])` and `add_action('admin_init', [$settings, 'registerSettings'])`. Keep the additions grouped with the existing `admin_menu` registration for readability.

Use WordPress-standard idioms throughout: escape all output (`esc_attr`, `esc_html`, `esc_attr_e`/text via the `Strings` class if the project routes user-facing admin strings through it — check how `AdminPages` sources its labels and match that; the plugin centralises admin strings in `SEK\Strings`, so add any new labels there rather than hardcoding literals). Never echo an unescaped option value into an input.

## PHPUnit coverage

The task's `validations` include `php-test`. Add focused free-suite coverage under `site/web/app/plugins/section-editor-kit/tests/`:

- **`SettingsTest.php`** (new): the option defaults to empty (`getGoogleMapsConfig()` returns `['apiKey' => '', 'mapId' => '']` when unset); after `update_option('sek_google_maps', ['api_key' => 'AIza-test', 'map_id' => 'MAP-test'])` the getter returns the stored values; the `sanitize` callback strips tags/whitespace and always returns the full two-key shape (feed it a partial array and assert both keys are present). Register-time behaviour (that `register_setting` ran) can be asserted via `get_registered_settings()` or by exercising the sanitize callback directly — prefer the direct sanitize + getter tests over introspection where possible.
- **Extend the data-cms emit assertions.** `tests/MetaBoxTest.php` already parses the emitted `data-cms` JSON and asserts keys are present (see the pattern at `MetaBoxTest.php:214-233`). Add assertions that the parsed `$cmsData` has `googleMapsKey` and `googleMapsMapId` keys (both strings), and that a value set via `update_option` before render appears in the payload. Do the same for the `AdminPages` config-editor emit if `tests/AdminPagesTest.php` has a comparable render-and-parse test; if it does not, add a minimal one that reaches the `renderEditPage` emit and asserts the two keys — mirror the MetaBox parse-and-assert idiom rather than inventing a new one.

Do NOT gate any new test class behind an env var or `@group` — discovery is via the PHPUnit config so the default `make test` runs it.

## Runtime-read list

- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — first `$cmsData` emitter (`:57-75`); `featureFlagsUrl` is the pattern to mirror.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — second `$cmsData` emitter (`:419-437`) and the `registerMenu()` submenu pattern (`:34-72`).
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — bootstrap wiring block (`:64-77`).
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — where admin-facing strings live (add new labels here, match the accessor style).
- `site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php` — the data-cms parse-and-assert test pattern (`:214-233`).
- `src/components/maps/GoogleMapsProvider.tsx` — READ-ONLY context: the build-time read skt-2-2 will replace with your emitted `googleMapsKey`. Do not edit any `.tsx` file — that is skt-2-2's scope.

## How to work

- Read before writing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). `grep` is aliased to `rp`; use the Grep tool or `rg` on the host.
- Composer/PHP live only in Docker; you do not need composer for this task (no new deps). If you must syntax-check a PHP file, `docker exec -i sek_free_php_cli php -l < <abs-path>` (confirm the container name with `make ps SITE=free`).
- Keep edits additive and idiomatic; do not refactor surrounding code.

## Coordination note for skt-2-2

Record in your handoff, under a clearly-named "Contract for skt-2-2" heading, the EXACT key names you emitted (`googleMapsKey`, `googleMapsMapId`), their type (string, always present, empty when unset), and the option name/shape (`sek_google_maps` → `api_key`/`map_id`). skt-2-2 runtime-reads this handoff to wire the React side, so it must be unambiguous. Emit a `COORDINATION-NOTE (open)` marker naming skt-2-2 as the consumer if that is the project's convention (check how skt-1-2/skt-1-3 carried cross-task notes).

## If you deviate

If you depart from the pinned default (e.g., two separate options instead of one array option, a filter instead of the Settings API, or a different page placement), that is acceptable — record it as a deviation in your handoff with a one-line rationale. Because the settings-surface shape was flagged as an open design question at task-creation time, a reasonable design departure is `pre_approved: true`, `budget_counted: false` (a settled-at-design-time choice, not a runtime scope surprise). A departure that expands scope beyond "an editable Maps key setting + payload emit" (e.g., adding unrelated settings, building a general settings framework) is a real deviation — flag it and keep it minimal.

## Boundaries

You do not run `make test` or the browser check — the evaluator does. You do not edit any `.tsx`/React source (skt-2-2 owns that). You do not write progress entries, update task status, or `git commit` (the orchestrator commits; your file writes stage the changes, which is expected). You do not spawn sub-agents.

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only), enumerating any predecessor handoff reads under `predecessor_reads` (none expected — this is a dependency-free task).

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the Settings class + option + submenu page + getter; the two `$cmsData` emit extensions; the new/extended PHPUnit coverage.
2. **Files changed** — absolute paths (new `Settings.php`, `MetaBox.php`, `AdminPages.php`, `section-editor-kit.php`, `Strings.php`, new `SettingsTest.php`, extended `MetaBoxTest.php`/`AdminPagesTest.php`).
3. **Deviations** — any departure from the pinned settings design, framed per "If you deviate" above; "none" if you followed the default.
4. **Contract for skt-2-2** — the exact emitted key names, types, and option shape (load-bearing — skt-2-2 reads this).
5. **Coordination notes** — the open cross-task note to skt-2-2, if used.
