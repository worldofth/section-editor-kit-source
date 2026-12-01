# Finder Handoff — entry-point-audit
## Area: php-free-plugin
## Audit: 2026-06-11-1

### Pre-filter

Category declares `## Deterministic pre-filter: none`. Enumeration was performed manually using the scope list from the catalogue: public global functions, WordPress REST route registrations (`register_rest_route`), AJAX handlers (`wp_ajax_*`), activation hooks, admin-page registrations, and `plugins_loaded` priority hooks.

Entry points enumerated:
- `wce()` — public global function (wp-component-editor.php:38–41)
- `wce_extension_registry()` — public global function (wp-component-editor.php:60–62)
- `PostMeta::save()` — hooked to `save_post` (wp-component-editor.php:65)
- `PostMeta::register()` — hooked to `init` (wp-component-editor.php:64)
- `RestController::register()` + four route handlers — hooked to `rest_api_init` (wp-component-editor.php:67)
- `AdminPages::registerMenu()` — hooked to `admin_menu` (wp-component-editor.php:69)
- `ConfigFormHandler::handleSubmission()` — hooked to `admin_post_wce_save_config` (wp-component-editor.php:70)
- `AdminPages::handleCreateConfig()` — hooked to `admin_post_wce_create_config` (wp-component-editor.php:71)
- `PreviewController::handleTemplateRedirect()` — hooked to `template_redirect` (wp-component-editor.php:77)
- `PreviewController::onActivation()` — registered as activation hook (wp-component-editor.php:79)
- `wce_compose_shortcode_value()` — public global helper (includes/helpers.php:34)
- `wce_text()` — public global helper (includes/helpers.php:85)
- `plugins_loaded:5` anonymous closure — instantiates extension registry (wp-component-editor.php:81–101)

---

findings:

- finding_id: php-free-plugin-entry-point-audit-1
  file: site/web/app/plugins/wp-component-editor/wp-component-editor.php
  line: 38-41
  category: entry-point-audit
  severity: low
  confidence: high
  evidence:
    cited_code: |
      function wce(): \WCE\SectionRenderer {
          global $sectionRenderer;
          return $sectionRenderer;
      }
    references:
      - "site/web/app/plugins/wp-component-editor/wp-component-editor.php:29 — $sectionRenderer = new \\WCE\\SectionRenderer(); (set at global scope)"
      - "site/web/app/plugins/wp-component-editor/wp-component-editor.php:60-62 — wce_extension_registry() has a thorough contract docblock; wce() has none"
      - "site/web/app/plugins/wp-component-editor/includes/helpers.php — wce_compose_shortcode_value() and wce_text() both have full docblocks documenting their contracts"
  what: "The public global `wce()` function has no docblock and no null guard, making its cross-plugin precondition invisible to callers."
  why: "Themes and other plugins call `wce()->imageTag()` and similar; the function relies on `$sectionRenderer` being set at plugin-file global scope, but this precondition is nowhere documented. The return type is non-nullable (`\WCE\SectionRenderer`) yet there is no guard against the global being absent — contrast with the thoroughly documented sibling `wce_extension_registry()` on lines 60–62."
  suggested_direction: "Add a docblock to `wce()` mirroring the precondition language on `wce_extension_registry()`, noting when the accessor is safe to call, and consider adding a null guard with a clear error message."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: php-free-plugin-entry-point-audit-2
  file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
  line: 85-127
  category: entry-point-audit
  severity: low
  confidence: medium
  evidence:
    cited_code: |
      $mode = get_query_var('wce_preview_mode', 'full');

      if ($mode === 'popup') {
          // ... popup path
      } elseif ($mode === 'fragments') {
          // ... fragments path
      } else {
          $valuesRecord = $data['values'] ?? null;
          // ... treats any unknown mode as 'full'
      }
    references:
      - "site/web/app/plugins/wp-component-editor/includes/PreviewController.php:7-8 — rewrite pattern constrains URL-derived mode to 'full|fragments|popup'"
      - "site/web/app/plugins/wp-component-editor/wp-component-editor.php:76 — add_filter('query_vars', ...) registers wce_preview_mode as a known var"
      - "site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php:77,94,111,130,147 — all test invocations set wce_preview_mode to 'full'; no test exercises 'fragments', 'popup', or an unknown mode value via set_query_var"
  what: "The `wce_preview_mode` query var in `handleTemplateRedirect()` is accepted from `get_query_var()` without validation against the allowed set; any unrecognised value silently falls through to the 'full' render path."
  why: "The URL rewrite pattern constrains mode to `full|fragments|popup` for URL-generated requests, but `wce_preview_mode` is a registered query var that other code (or a muplugins_loaded hook running before rewrite processing) could set to an arbitrary string. The silent fallthrough to 'full' for unrecognised values is an implicit contract that is not documented at the boundary."
  suggested_direction: "Add an explicit allowed-values guard at the top of the mode-dispatch block, returning a 400 with a descriptive error for unrecognised mode values, and document the fallback semantics or remove the silent fallthrough."
  tags: [fix]
  verifier_status:
  verifier_notes:
