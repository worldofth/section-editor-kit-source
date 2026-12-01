# Generator Result — skt-2-1 (Iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one concrete, actionable finding. Phase 1 (`php-test`, both free and premium suites) passed cleanly in iter-1 with full `--testdox` named-test confirmation, and Phase 2 (browser) passed three of four checkpoints (submenu navigation, field retention across the save round-trip, and both `data-cms` emit sites carrying `googleMapsKey`/`googleMapsMapId` correctly). The remaining checkpoint failed: no "Settings saved." confirmation notice rendered after a successful save. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Finding — `Settings::renderSettingsPage()` never calls `settings_errors()`

Evaluator's diagnosis (`evaluator-result-1.md` lines 63-83): WordPress core (`wp-admin/options.php`) queues a "Settings saved." message via `add_settings_error()` on every successful `options.php` POST, but that queued message only renders where the settings page explicitly calls `settings_errors()`. `renderSettingsPage()` built the standard `<form method="post" action="options.php">` envelope with `settings_fields()` + `do_settings_sections()` + `submit_button()` but omitted the `settings_errors()` call, so a successful save produced no visible feedback — save succeeded server-side (confirmed by the evaluator via `wp eval`) but the user saw nothing.

Fixed by adding `settings_errors();` in `site/web/app/plugins/section-editor-kit/includes/Settings.php`, at the conventional placement: immediately after the `<h1>` echo and before the `<form>` open. This is `wp-admin`'s own already-escaped output — no new escaping or string-centralisation concerns (no new `SEK\Strings` accessor needed, since the rendered text is core's own translated "Settings saved." string, not plugin-owned copy).

```php
echo '<div class="wrap">';
echo '<h1>' . esc_html(Strings::googleMapsSettingsPageTitle()) . '</h1>';
settings_errors();
echo '<form method="post" action="options.php">';
```

Verified with `docker exec -i sek_free_php_cli php -l < Settings.php` — no syntax errors.

No other issues were raised by the evaluator; Phase 1 (php-test) and three of four Phase 2 browser checkpoints were already passing and required no further changes.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Settings.php` | Added `settings_errors();` call in `renderSettingsPage()`, right after the `<h1>` echo and before the `<form>` open |

## No Changes to Other Files

Every other file listed in `generator-result-1.md` lines 19-26 (`MetaBox.php`, `AdminPages.php`, `Strings.php`, `section-editor-kit.php`, `SettingsTest.php`, `MetaBoxTest.php`, `AdminPagesTest.php`) is unchanged from iter-1. The `Settings.php` class's structure, option shape, sanitize callback, submenu registration, and static getter are all unchanged from iter-1 (`generator-result-1.md` lines 5-9) — only the single `settings_errors();` line was added.

## Deviations

None. This is a single-line addition of the missing `settings_errors()` call at its conventional WordPress-Settings-API placement, exactly as the evaluator's suggestion specified (`evaluator-result-1.md` lines 156-157).

## Contract for skt-2-2

Unchanged from iter-1 — see `generator-result-1.md` lines 36-41. The emitted key names (`googleMapsKey`, `googleMapsMapId`), types (always-present strings, empty when unset), and option shape (`sek_google_maps` → `api_key`/`map_id`, read via `\SEK\Settings::getGoogleMapsConfig(): array`) are all untouched by this iteration's fix — the fix is confined to the settings-page UX (notice visibility) and has no bearing on the `data-cms` payload contract skt-2-2 consumes.

## Coordination notes

Unchanged from iter-1 — see `generator-result-1.md` lines 32-34. No sibling-task files were touched in this iteration; the fix is entirely internal to `Settings.php`'s own admin-page rendering.

## Lessons applied

Carry-forward unchanged from `generator-result-1.md` lines 43-48 (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `premium-suite-default-test`, `fixture-isolation-for-round-trip-tests` — none newly triggered by this iteration's single-line fix). `test-failures-never-out-of-scope` (weight 5) is directly relevant to why this iteration exists: the evaluator's Phase 2 browser failure was treated as a required fix rather than deferred or passed with caveats, consistent with the lesson's "green is green, red is red, no yellow" framing — the fix was applied in scope rather than routed to a follow-up task.
