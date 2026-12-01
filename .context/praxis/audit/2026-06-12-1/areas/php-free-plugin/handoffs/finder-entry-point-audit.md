# Finder Handoff — entry-point-audit
## Area: php-free-plugin
## Audit: 2026-06-12-1
## Auditor: finder agent (Claude Sonnet 4.6)
## Working tree at start: clean (no source changes since 2026-06-11-1 audit; commit e110c6d0 unchanged)

---

### Pre-filter

Category declares `## Deterministic pre-filter: none`. Enumeration was performed manually using the scope list from the catalogue: exported public functions consumed by other modules, WordPress REST route registrations (`register_rest_route`), AJAX/admin-post handlers (`wp_ajax_*`, `admin_post_*`), activation hooks, and plugin lifecycle hooks at `plugins_loaded` priority.

This area is PHP-only. The TypeScript LSP server was not invoked. All evidence gathered via `rg` and direct file reads.

**Entry points enumerated (fresh, not copied from 2026-06-11-1):**

| # | Entry point | Location | Hook / trigger |
|---|-------------|----------|----------------|
| 1 | `wce()` | wp-component-editor.php:38–41 | Public global function (cross-plugin API) |
| 2 | `wce_extension_registry()` | wp-component-editor.php:60–62 | Public global function (cross-plugin API) |
| 3 | `wce_compose_shortcode_value()` | includes/helpers.php:34 | Public global helper |
| 4 | `wce_text()` | includes/helpers.php:85 | Public global helper |
| 5 | `PostMeta::register()` | includes/PostMeta.php:8 | Hooked: `init` |
| 6 | `PostMeta::save()` | includes/PostMeta.php:19 | Hooked: `save_post` |
| 7 | `RestController::register()` | includes/RestController.php:52 | Hooked: `rest_api_init` |
| 8 | `RestController::handleGet()` | includes/RestController.php:151 | REST: GET /wce/v1/clipboard |
| 9 | `RestController::handlePost()` | includes/RestController.php:170 | REST: POST /wce/v1/clipboard |
| 10 | `RestController::handleDelete()` | includes/RestController.php:221 | REST: DELETE /wce/v1/clipboard/{id} |
| 11 | `RestController::handleRenderContent()` | includes/RestController.php:260 | REST: POST /wce/v1/render-content/{postId} |
| 12 | `AdminPages::registerMenu()` | includes/AdminPages.php:34 | Hooked: `admin_menu` |
| 13 | `AdminPages::renderSectionsPage()` | includes/AdminPages.php:127 | WordPress page callback |
| 14 | `AdminPages::renderContentTypesPage()` | includes/AdminPages.php:201 | WordPress page callback |
| 15 | `AdminPages::renderEditPage()` | includes/AdminPages.php:260 | WordPress page callback |
| 16 | `AdminPages::handleCreateConfig()` | includes/AdminPages.php:826 | Hooked: `admin_post_wce_create_config` |
| 17 | `AdminPages::filterParentFile()` | includes/AdminPages.php:92 | Hooked: `parent_file` filter |
| 18 | `AdminPages::filterSubmenuFile()` | includes/AdminPages.php:114 | Hooked: `submenu_file` filter |
| 19 | `AdminPages::renderFieldTypeLoadErrors()` | includes/AdminPages.php:731 | Hooked: `admin_notices` |
| 20 | `ConfigFormHandler::handleSubmission()` | includes/ConfigFormHandler.php:21 | Hooked: `admin_post_wce_save_config` |
| 21 | `ConfigFormHandler::renderAdminNotice()` | includes/ConfigFormHandler.php:99 | Hooked: `admin_notices` |
| 22 | `PreviewController::registerRewriteRule()` | includes/PreviewController.php:15 | Hooked: `init` |
| 23 | `PreviewController::registerQueryVars()` | includes/PreviewController.php:34 | Hooked: `query_vars` filter |
| 24 | `PreviewController::handleTemplateRedirect()` | includes/PreviewController.php:41 | Hooked: `template_redirect` |
| 25 | `PreviewController::onActivation()` | includes/PreviewController.php:23 | Activation hook |
| 26 | `plugins_loaded:5` closure | wp-component-editor.php:81–101 | Hooked: `plugins_loaded` priority 5 |

---

findings:

- finding_id: php-free-plugin-entry-point-audit-1
  file: site/web/app/plugins/wp-component-editor/wp-component-editor.php
  line: 38-41
  category: entry-point-audit
  severity: low
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n -F 'wce()' /data/projects/wp-component-editor/site/ -g '*.php'"
        result: |
          wp-component-editor.php:38 — function declaration
          site/web/app/themes/sage/app/helpers.php:27 — wce()->imageTag(...)
          site/web/app/themes/sage/app/helpers.php:32 — wce()->imageUrl(...)
          site/web/app/themes/sage/resources/views/partials/content-page.blade.php:1 — wce()->getData(...)
          site/web/app/themes/sage/resources/views/partials/content-single.blade.php:14 — wce()->getData(...)
    cited_code: |
      function wce(): \WCE\SectionRenderer {
          global $sectionRenderer;
          return $sectionRenderer;
      }
    references:
      - "wp-component-editor.php:29 — $sectionRenderer = new \\WCE\\SectionRenderer(); (set at global scope, no guard)"
      - "wp-component-editor.php:60-62 — wce_extension_registry() has an extensive docblock (lines 43-59) documenting safe-call timing and the silent-empty-fallback contract; wce() has none"
      - "site/web/app/themes/sage/app/helpers.php:27,32 — two direct callers in theme: wce()->imageTag() and wce()->imageUrl()"
      - "site/web/app/themes/sage/resources/views/partials/content-page.blade.php:1 and content-single.blade.php:14 — two Blade template callers: wce()->getData()"
  what: "The public global `wce()` function has no docblock and no null guard, making its cross-plugin calling contract invisible to theme and plugin consumers."
  why: "Four confirmed call sites in the active Sage theme depend on `$sectionRenderer` being set at plugin-file global scope. The return type annotation is non-nullable (`\\WCE\\SectionRenderer`) but there is no guard against the global being unset — contrast with the sibling `wce_extension_registry()` accessor on lines 60–62, which documents its safe-call timing and provides an explicit empty-fallback for pre-`plugins_loaded:5` callers. Any theme code calling `wce()` before the plugin file has run (possible in mu-plugin or `muplugins_loaded` contexts) would receive a fatal `null->method()` call with no diagnostic."
  suggested_direction: "Add a docblock to `wce()` mirroring the precondition language in `wce_extension_registry()`, and add a null-guard that triggers a clear error rather than an opaque fatal."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: php-free-plugin-entry-point-audit-2
  file: site/web/app/plugins/wp-component-editor/includes/AdminPages.php
  line: 260-273
  category: entry-point-audit
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'renderEditorPage\\|configToEditor' /data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/"
        result: |
          AdminPages.php:272 — $this->renderEditorPage($type, $path, $isCreate);
          AdminPages.php:284 — $editorData = $this->transformer->configToEditor($existingData, $type);
          ConfigTransformer.php:112 — public function configToEditor(array $configData, string $configType = 'section')
    cited_code: |
      public function renderEditPage(): void
      {
          if (!current_user_can('manage_options')) {
              wp_die(__('You do not have sufficient permissions to access this page.'));
          }

          $type   = isset($_GET['type']) ? sanitize_text_field(wp_unslash($_GET['type'])) : 'section';
          $path   = isset($_GET['path']) ? sanitize_text_field(wp_unslash($_GET['path'])) : '';
          $action = isset($_GET['action']) ? sanitize_text_field(wp_unslash($_GET['action'])) : 'edit';

          $isCreate = ($action === 'create' || $path === '');

          $this->renderEditorPage($type, $path, $isCreate);
      }
    references:
      - "AdminPages.php:281 — $cfmType = ($type === 'content-type') ? 'postTypes' : 'sections'; — unvalidated $type drives file-type branching"
      - "AdminPages.php:284 — $this->transformer->configToEditor($existingData, $type); — unvalidated $type passed to transformer"
      - "AdminPages.php:294 — if ($type === 'content-type') { $pageTitle = ...; } else { $pageTitle = ...; } — unvalidated $type drives page title"
      - "AdminPages.php:307-312 — echo '<input ... value=\"' . esc_attr($type) . '\">' — unvalidated $type echoed into a hidden form field"
      - "ConfigTransformer.php:130 — if ($configType === 'content-type') { ... } — branch; any non-'content-type' string silently uses 'section' path"
  what: "The `renderEditPage()` admin-page callback accepts `$_GET['type']` and passes it downstream to `renderEditorPage()` without validating it against the allowed set `{'section', 'content-type'}`; any sanitized arbitrary string silently falls through to the 'section' render path."
  why: "The `$type` value is used in three downstream branches (file-type selection, page title, transformer call) and is echoed verbatim into a hidden form field that drives the subsequent `handleSubmission()` save path. An administrator navigating to a crafted URL (`?page=wce-config-edit&type=arbitrary-value`) would silently produce a misleading 'Edit Section' page with incorrect form metadata and trigger the wrong transformer branch on save. The precondition 'type must be one of section or content-type' is nowhere documented at the boundary."
  suggested_direction: "Add an explicit allowlist guard at the top of `renderEditPage()` that rejects (or defaults) any `$_GET['type']` value that is not in `{'section', 'content-type'}`, before passing `$type` to `renderEditorPage()`."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: php-free-plugin-entry-point-audit-3
  file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
  line: 85-127
  category: entry-point-audit
  severity: low
  confidence: low
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'wce_preview_mode' /data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/PreviewController.php"
        result: |
          PreviewController.php:8 — private const REWRITE_REDIRECT = 'index.php?wce_preview_post_id=$matches[1]&wce_preview_mode=$matches[2]';
          PreviewController.php:36 — $vars[] = 'wce_preview_mode';
          PreviewController.php:85 — $mode = get_query_var('wce_preview_mode', 'full');
    cited_code: |
      $mode = get_query_var('wce_preview_mode', 'full');

      if ($mode === 'popup') {
          // ... popup path
      } elseif ($mode === 'fragments') {
          // ... fragments path
      } else {
          $valuesRecord = $data['values'] ?? null;
          // ... treats any non-popup, non-fragments mode as 'full'
      }
    references:
      - "PreviewController.php:7-8 — REWRITE_PATTERN = 'wce-preview/(\\d+)/(full|fragments|popup)' constrains URL-generated requests to the three valid modes"
      - "wp-component-editor.php:76 — add_filter('query_vars', ...) registers wce_preview_mode as a writeable query var accessible to any other WordPress hook"
      - "2026-06-11-1 verifier-entry-point-audit.md — prior verifier confirmed the silent fallthrough is real but narrow; downgraded confidence to low because the rewrite pattern provides structural mitigation for the primary attack vector (URL-generated requests)"
  what: "The `wce_preview_mode` query var in `handleTemplateRedirect()` is read without an explicit allowlist guard; any unrecognised value silently falls through to the 'full' render path."
  why: "The URL rewrite regex constrains URL-generated mode values to the known set, but `wce_preview_mode` is a registered query var that any plugin or `muplugins_loaded` hook could set to an arbitrary value before `template_redirect` fires. The silent fallback to 'full' is an undocumented implicit contract at the boundary."
  suggested_direction: "Add an explicit three-value guard at the top of the mode-dispatch block and return a 400 for unrecognised values, or add an inline comment documenting the intentional fallback semantics as a contract decision."
  tags: [fix]
  verifier_status:
  verifier_notes:

---

### Out-of-scope observations

1. **`AdminPages::handleAction()` reads `$_GET['action']` without `sanitize_text_field`/`wp_unslash`** (AdminPages.php:958). The raw read `$action = $_GET['action'] ?? ''` is used only as an equality comparator (`!== 'delete' && !== 'duplicate'`) with no downstream use of the raw value, so the practical impact is limited. This is a minor hygiene gap rather than an entry-point contract violation — it is not flagged as a finding because the boundary guard pattern still works correctly. Noted as out-of-scope for human review.

2. **`wce_extension_registry()` is a well-documented public API** (wp-component-editor.php:60-62). The sibling accessor's docblock (lines 43-59) documents safe-call timing, silent-empty-fallback semantics, and the pre-priority-5 contract explicitly. This is the positive reference pattern for the `wce()` finding above.

3. **No AJAX (`wp_ajax_*`) handlers found in this area.** All admin-form submissions route through `admin_post_*` actions (`wce_save_config`, `wce_create_config`), not AJAX handlers. The enumeration found no `wp_ajax_` hook registrations in the plugin's PHP surface.

4. **All REST route handlers in `RestController.php` carry explicit input validation.** The `register()` method uses the WordPress REST `args` schema with `required`, `type`, `minLength/maxLength`, `sanitize_callback`, and `validate_callback` declarations for all parameters. Handler bodies cast inputs explicitly (`(int)`, `(string)`, `(array)`) before use, and all handlers have try/catch boundary error handling returning `WP_Error` on failure. No entry-point findings arise from `RestController.php`.

5. **`ConfigFormHandler::handleSubmission()` entry-point contract is sound.** The handler nonce-verifies, capability-checks, and JSON-validates all inputs in the documented sequence before forwarding to the file manager. Exception types (`InvalidArgumentException`, `RuntimeException`) are caught and redirected; no unhandled error paths observed.

6. **`PostMeta::save()` boundary contract is sound.** Nonce verification, autosave/revision skip, capability check, and JSON validation are all present before the `update_post_meta()` call. The `$postId` parameter receives no explicit positive-integer guard but is typed `int` and PHP's type system enforces it at the call site.

---

### Git status confirmation

No source files were modified during this audit. Only the deliverable file `finder-entry-point-audit.md` was created.
