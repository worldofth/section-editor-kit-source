# Evaluator Result: skt-2-1

## Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: failed
  overall: failed
```

Docker preflight: `make up SITE=free` and `make up SITE=premium` both ran clean (all 4 containers per site already `Running`). `make isAccessible` returned `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

## Phase 1: Mechanical checks — PASSED

`make test` (validations: `php-test`) ran both suites clean:

- Free plugin: `OK, but incomplete, skipped, or risky tests! Tests: 490, Assertions: 1568, Skipped: 1.` (the 1 skip is a pre-existing Yoast-integration skip in `AssetLoaderTest`, unrelated to this diff.)
- Premium plugin: `OK (257 tests, 1342 assertions)`

`--testdox` verification against `sek_premium_php_cli` (per project note — `sek_free_php_cli` lacks the WP test library) confirmed every task-relevant named test executed and passed:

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

Both emit sites carry both keys; `register_setting()` registration confirmed. Phase 1: clean pass.

## Phase 2: Browser (free site) — FAILED

Session: `agent-browser open` → `wp-login-flow` (admin/admin) → free site (`free.sek.dev.tom-hopkins.com`).

### Checkpoint 1 — Navigate to Settings submenu (PASSED)

`admin.php?page=sek-config-settings` loaded correctly under the "Config Editor" top-level menu as a "Google Maps" submenu item (title: "Google Maps Settings"). Scoped snapshot (`#wpbody-content`) showed the expected form: heading "Google Maps API Configuration", "API Key" / "Map ID" text inputs, "Save Changes" button.

Screenshot: `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-01-settings-form.png`

### Checkpoint 2 — Save round-trip, confirm notice + retention (FAILED)

Filled API Key = `AIza-EVAL-TESTKEY`, Map ID = `EVAL-MAP-ID`, clicked "Save Changes". After the POST-redirect-GET cycle:

- **Field retention: PASSED.** Both fields correctly showed the saved values on reload (`textbox [ref=e5]: AIza-EVAL-TESTKEY`, `textbox [ref=e6]: EVAL-MAP-ID`).
- **"Settings saved" notice: FAILED.** No settings-saved confirmation notice rendered anywhere on the page. Confirmed two ways: (1) `agent-browser get html body` piped through `rg -i "settings saved|notice-success|is-dismissible"` returned zero matches; (2) the screenshot shows only the pre-existing "WordPress 7.1 is available" and Bedrock dev-environment notices — no save confirmation.

**Root cause** (read `Settings.php:88-102`, `renderSettingsPage()`):

```php
public function renderSettingsPage(): void
{
    if (!current_user_can('manage_options')) {
        wp_die(esc_html(Strings::insufficientPermissionsToAccessPage()));
    }

    echo '<div class="wrap">';
    echo '<h1>' . esc_html(Strings::googleMapsSettingsPageTitle()) . '</h1>';
    echo '<form method="post" action="options.php">';
    settings_fields(self::OPTION_GROUP);
    do_settings_sections(self::SETTINGS_PAGE);
    submit_button();
    echo '</form>';
    echo '</div>';
}
```

This is missing a `settings_errors()` call. WordPress core (`wp-admin/options.php`) queues a "Settings saved." message via `add_settings_error()` / `set_transient('settings_errors', ...)` on every successful `options.php` POST and redirects back with `?settings-updated=true` — but the queued message only renders where the settings page explicitly calls `settings_errors()`. Every other Settings-API page in this plugin family (and the WordPress Settings API pattern generally) calls `settings_errors()` immediately after the `<h1>` (or before the form) for exactly this reason. Without it here, the save silently succeeds server-side but the user sees no confirmation — which is precisely the checkpoint this task's browser phase requires ("Confirm the WordPress 'Settings saved' notice and that the fields retain the values after the reload").

Save itself did succeed server-side (verified via `wp eval`, see Checkpoint 3).

Screenshot: `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-02-after-save.png`

### Checkpoint 3 — Value reaches `data-cms` (PASSED)

- Server-side: `docker exec sek_free_php_cli wp eval 'echo json_encode(get_option("sek_google_maps"));'` → `{"api_key":"AIza-EVAL-TESTKEY","map_id":"EVAL-MAP-ID"}`.
- Config-editor page (`admin.php?page=sek-config-edit&type=section&action=create`): read `script[type="application/json"][data-cms]` via `agent-browser eval` → payload includes `"googleMapsKey":"AIza-EVAL-TESTKEY","googleMapsMapId":"EVAL-MAP-ID"`.
- Post-editor meta box (`post.php?post=5&action=edit`, an existing page): same script tag → same two values present verbatim.

Screenshots: `checkpoint-03-datacms-post-editor.png`.

### Cleanup (done)

```
docker exec sek_free_php_cli wp eval 'delete_option("sek_google_maps");'
```

Confirmed via `wp eval 'var_export(get_option("sek_google_maps", "NOT_SET"));'` → `'NOT_SET'`. Re-checked the config-editor page's `data-cms` payload post-cleanup: `"googleMapsKey":"","googleMapsMapId":""` — confirms the "always present, empty when unset" contract holds. Screenshot: `checkpoint-04-datacms-config-editor-postcleanup.png`. No test data left on the site.

## Errors

```yaml
errors:
  - check: browser
    command: "agent-browser: navigate admin.php?page=sek-config-settings, fill API Key + Map ID, click Save Changes, snapshot + get html body"
    exit_code: n/a
    baseline: false
    output: |
      Checkpoint 2 (save round-trip) required both field retention AND a "Settings saved"
      admin notice per this task's explicit browser-check instructions. Field retention
      passed. The notice did not appear: `agent-browser get html body | rg -i "settings
      saved|notice-success|is-dismissible"` returned zero matches, and the post-save
      screenshot (checkpoint-02-after-save.png) shows no save-confirmation notice —
      only the pre-existing WP-core-update and Bedrock dev-environment notices are
      present. Root cause: Settings.php renderSettingsPage() (lines 88-102) never calls
      settings_errors(), so the "Settings saved." message WordPress core queues via
      add_settings_error()/set_transient('settings_errors', ...) after a successful
      options.php POST is never rendered on the page. The underlying save DID succeed
      (confirmed via `wp eval 'echo json_encode(get_option("sek_google_maps"));'` →
      {"api_key":"AIza-EVAL-TESTKEY","map_id":"EVAL-MAP-ID"}) — this is a missing-notice
      UX/convention gap, not a data-loss bug.
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Login and navigate to the Google Maps Settings submenu (admin.php?page=sek-config-settings)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-01-settings-form.png"
  - description: "Fill API Key + Map ID, save, confirm 'Settings saved' notice and field retention after reload"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-02-after-save.png"
    expected: "A 'Settings saved.' (or equivalent notice-success/is-dismissible) admin notice visible on the page after save, per the WordPress Settings API standard envelope and this task's explicit browser-check instruction."
    observed: "No settings-saved notice rendered anywhere in the DOM (confirmed via body-HTML text search and the screenshot). Field values (AIza-EVAL-TESTKEY / EVAL-MAP-ID) WERE correctly retained after the redirect — only the notice is missing."
  - description: "Confirm googleMapsKey/googleMapsMapId reach data-cms on the config-editor create-section page and the post-editor meta box"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-03-datacms-post-editor.png"
  - description: "Post-cleanup: confirm data-cms keys remain present as empty strings (not absent) after delete_option"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/screenshots/checkpoint-04-datacms-config-editor-postcleanup.png"
```

## Qualitative Feedback

Phase 3 did not run (Phase 2 failed — the php-evaluator template gates Phase 3 on both Phase 1 and Phase 2 passing). The one concrete, actionable fix needed before re-evaluation:

```yaml
feedback:
  - issue: "Settings.php::renderSettingsPage() never calls settings_errors(), so the standard WordPress 'Settings saved.' confirmation queued by wp-admin/options.php on every successful save is never displayed to the user."
    why: "This is the standard WordPress Settings API envelope (settings_fields() + do_settings_sections() + settings_errors() + submit_button()) — settings_errors() is the piece that surfaces the save confirmation (or any validation errors registered via add_settings_error() in a future sanitize_callback). Without it, a user who saves the Google Maps key gets no feedback that the save succeeded, which is a real UX regression relative to every other WP Settings-API screen and was an explicit browser-check requirement for this task."
    suggestion: "Add a `settings_errors();` call in renderSettingsPage(), immediately after the <h1> echo and before (or after) the <form> open — the conventional placement is right after the page title, before the form. No new string/escaping concerns: settings_errors() renders WordPress core's own already-escaped markup."
    files: ["site/web/app/plugins/section-editor-kit/includes/Settings.php"]
```

## Verdict

```yaml
verdict: iterate
iteration: 1
```

Phase 1 (php-test) passed cleanly with full `--testdox` named-test confirmation. Phase 2 (browser) failed one required checkpoint: the "Settings saved" notice never appears after a successful save, because `Settings::renderSettingsPage()` omits the `settings_errors()` call that the WordPress Settings API envelope requires to surface it. Everything else checked out: field retention, server-side option storage/sanitisation, and both `data-cms` emit sites (post-editor meta box and config-editor page) correctly carrying `googleMapsKey`/`googleMapsMapId` as always-present strings, empty when unset. This is a single, narrowly-scoped, one-line fix. Test data was cleaned up (`sek_google_maps` option deleted) before handing back.
