# Evaluator Result: skt-2-1 (Iteration 2)

## Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed
```

Docker preflight: `make up SITE=free` and `make up SITE=premium` both ran clean (all 4 containers per site already `Running`). `make isAccessible` returned `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

## Iteration Context

Re-validation after generator iteration 2, which added a single `settings_errors();` call in `Settings::renderSettingsPage()` (immediately after the `<h1>` echo, before the `<form>` open) to fix the iteration-1 finding: the WordPress "Settings saved." confirmation queued by `options.php` on a successful save was never rendered because the page never called `settings_errors()`. This iteration re-runs the full validation (Phase 1 + Phase 2 + Phase 3) from scratch, not just the delta.

## Phase 1: Mechanical checks — PASSED

`make test` (validations: `php-test`) ran both suites clean, matching iteration-1's results exactly (the fix touches only page-rendering markup, not any tested logic path):

- Free plugin: `OK, but incomplete, skipped, or risky tests! Tests: 490, Assertions: 1568, Skipped: 1.` (the 1 skip is the pre-existing Yoast-integration skip in `AssetLoaderTest`, unrelated to this diff.)
- Premium plugin: `OK (257 tests, 1342 assertions)`

`--testdox` verification against `sek_premium_php_cli` (the only container with the WP test library installed) re-confirmed every task-relevant named test:

- `Settings (SEK\Tests\Settings)`: `Get google maps config defaults to empty when unset`, `Get google maps config returns stored values`, `Get google maps config coerces missing sub keys to empty string`, `Sanitize strips tags and whitespace`, `Sanitize always returns full two key shape from partial input`, `Sanitize handles non array input defensively`, `Register settings registers the option` — all 7 passed.
- `Meta Box (SEK\Tests\MetaBox)`: `Render emits google maps keys as empty strings when option unset`, `Render emits google maps keys from stored option` — both passed.
- `Admin Pages (SEK\Tests\AdminPages)`: `Render editor page data cms json has expected keys`, `Render editor page data cms google maps keys from option` — both passed.

Source verification:

```
site/web/app/plugins/section-editor-kit/includes/AdminPages.php:441:            'googleMapsKey' => $googleMapsConfig['apiKey'],
site/web/app/plugins/section-editor-kit/includes/AdminPages.php:442:            'googleMapsMapId' => $googleMapsConfig['mapId'],
site/web/app/plugins/section-editor-kit/includes/MetaBox.php:79:            'googleMapsKey' => $googleMapsConfig['apiKey'],
site/web/app/plugins/section-editor-kit/includes/MetaBox.php:80:            'googleMapsMapId' => $googleMapsConfig['mapId'],
```

```
site/web/app/plugins/section-editor-kit/includes/Settings.php:19:    public const OPTION_NAME = 'sek_google_maps';
site/web/app/plugins/section-editor-kit/includes/Settings.php:38:        register_setting(self::OPTION_GROUP, self::OPTION_NAME, [
```

Both emit sites carry both keys; `register_setting()` registration confirmed. Phase 1: clean pass, unchanged from iteration 1.

## Phase 2: Browser (free site) — PASSED

Session: `agent-browser open` → `wp-login-flow` (admin/admin) → free site (`free.sek.dev.tom-hopkins.com`).

### Checkpoint 1 — Navigate to Settings submenu (PASSED)

`admin.php?page=sek-config-settings` loaded correctly. Scoped snapshot (`#wpbody-content`) showed the expected form: heading "Google Maps Settings", section "Google Maps API Configuration", "API Key" / "Map ID" text inputs, "Save Changes" button.

### Checkpoint 2 — Save round-trip, confirm notice + retention (PASSED — this is the checkpoint that failed in iteration 1)

Filled API Key = `AIza-EVAL-TESTKEY2`, Map ID = `EVAL-MAP-ID2`, clicked "Save Changes". After the POST-redirect-GET cycle:

- **"Settings saved" notice: PASSED.** The scoped `#wpbody-content` snapshot now shows `paragraph: - strong: Settings saved.` immediately below the `<h1>`, with a "Dismiss this notice." button. Confirmed in the raw body HTML:
  ```
  <div id="setting-error-settings_updated" class="notice notice-success settings-error is-dismissible">
  <p><strong>Settings saved.</strong></p><button type="button" class="notice-dismiss">...</button></div>
  ```
  This is exactly the markup `settings_errors()` renders — the fix resolves the iteration-1 finding.
- **Field retention: PASSED (still).** Both fields correctly showed the saved values on reload (`textbox [ref=e6]: AIza-EVAL-TESTKEY2`, `textbox [ref=e7]: EVAL-MAP-ID2`).

Screenshot: `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/eval2-checkpoint-01-settings-saved.png`

### Checkpoint 3 — Value reaches `data-cms` (PASSED)

- Server-side: `docker exec sek_free_php_cli wp eval 'echo json_encode(get_option("sek_google_maps"));'` → `{"api_key":"AIza-EVAL-TESTKEY2","map_id":"EVAL-MAP-ID2"}`.
- Config-editor page (`admin.php?page=sek-config-edit&type=section&action=create`): read `script[type="application/json"][data-cms]` via `agent-browser eval` → payload includes `"googleMapsKey":"AIza-EVAL-TESTKEY2","googleMapsMapId":"EVAL-MAP-ID2"`.
- Post-editor meta box (`post.php?post=5&action=edit`, an existing page): same script tag → same two values present verbatim.

### Cleanup (done)

```
docker exec sek_free_php_cli wp eval 'delete_option("sek_google_maps");'
```

Confirmed via `wp eval 'var_export(get_option("sek_google_maps", "NOT_SET"));'` → `'NOT_SET'`. Re-checked the config-editor page's `data-cms` payload post-cleanup: `"googleMapsKey":"","googleMapsMapId":""` — confirms the "always present, empty when unset" contract still holds after cleanup. Screenshot: `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/eval2-checkpoint-02-postcleanup-datacms.png`. No test data left on the site.

## Phase 3: Qualitative review — PASSED, no issues

`git status` / `git diff` reviewed against the php-evaluator PHP/WordPress dimensions:

- **Option registration + sanitize shape**: `register_setting(self::OPTION_GROUP, self::OPTION_NAME, ['type' => 'array', 'sanitize_callback' => [$this, 'sanitize'], 'default' => self::DEFAULT_VALUE])` (`Settings.php:38-42`). `sanitize()` (`Settings.php:133-141`) runs both sub-values through `sanitize_text_field()` and always returns the full `['api_key' => ..., 'map_id' => ...]` shape regardless of partial/malformed input — a partial save cannot corrupt the option.
- **Output escaping**: both field renderers (`renderApiKeyField`, `renderMapIdField`) wrap the stored value in `esc_attr()` before echoing into the `value="..."` attribute (`Settings.php:114`, `:121`); the option name is also `esc_attr()`'d in the `name="..."` attribute. No unescaped echo of a stored key anywhere in the diff.
- **Capability + form envelope**: `renderSettingsPage()` checks `current_user_can('manage_options')` and `wp_die()`s otherwise (`Settings.php:90-92`); the page uses the standard `settings_fields()` + `do_settings_sections()` + `options.php` form action + `submit_button()` envelope, with `settings_errors()` now present (the iteration-2 fix) for save-confirmation display. Nonce handling flows entirely through the Settings API's `settings_fields()` — no hand-rolled nonce logic.
- **`data-cms` emit contract**: both `MetaBox.php` and `AdminPages.php` call the same static `Settings::getGoogleMapsConfig()` getter and place `googleMapsKey` / `googleMapsMapId` in the `$cmsData` array alongside `featureFlagsUrl`, both as always-present strings (empty when unset) — confirmed live via the post-cleanup `data-cms` payload check in Phase 2. The React contract ("present, possibly empty," never absent) holds.
- **String centralisation**: all new admin-facing strings (`googleMapsSettingsPageTitle`, `googleMapsSettingsMenuLabel`, `googleMapsSettingsSectionTitle`, `googleMapsSettingsSectionDescription`, `googleMapsApiKeyLabel`, `googleMapsMapIdLabel`) are routed through `SEK\Strings` (`Strings.php:424-462`), consistent with the prevailing pattern — no hardcoded literals in `Settings.php`. The one string rendered without going through `Strings` is `settings_errors()`'s own "Settings saved." text, which is WordPress core's own already-translated/escaped output, not plugin-owned copy — correctly left untouched per the generator's rationale.
- **Bootstrap wiring**: `section-editor-kit.php` instantiates `\SEK\Settings()` and hooks `registerMenu` to `admin_menu` and `registerSettings` to `admin_init`, matching the conventional Settings API wiring.
- **Deviations**: none recorded; the iteration-2 change is a single-line addition of the missing `settings_errors()` call at its conventional placement, exactly matching the iteration-1 suggestion. No scope expansion.

No issues found.

## Verdict

```yaml
verdict: pass
iteration: 2
```

Phase 1 (php-test) passed cleanly, unchanged from iteration 1, with full `--testdox` named-test confirmation. Phase 2 (browser) now passes all checkpoints: the "Settings saved." notice renders correctly after a successful save (the iteration-1 finding is resolved — confirmed via both the scoped snapshot and a raw-HTML grep for `notice-success`/`is-dismissible`/"Settings saved"), field retention across the reload still works, and both `data-cms` emit sites (post-editor meta box and config-editor page) correctly carry `googleMapsKey`/`googleMapsMapId` as always-present strings, empty when unset, both before and after cleanup. Phase 3 qualitative review found no issues: sanitize-callback shape safety, output escaping, capability gating, the standard Settings-API form envelope (now including `settings_errors()`), the `data-cms` contract, and string centralisation all check out. Test data was cleaned up (`sek_google_maps` option deleted) before handing back.
