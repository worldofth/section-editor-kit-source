# Verifier Handoff — entry-point-audit
## Area: php-free-plugin
## Audit: 2026-06-12-1
## Verifier: verifier agent (Claude Sonnet 4.6)
## Working tree at start: clean (no source changes; commit e110c6d0 confirmed unchanged)

---

### Pre-filter

Category `entry-point-audit` declares `## Deterministic pre-filter: none`. No executable command was re-run for the pre-filter step. Verification was performed by:
1. Re-running each `rg` evidence command cited in the finder's findings and comparing output against the finder's claimed results.
2. Reading the cited source files at the cited line ranges (±10 lines of context) and confirming `cited_code` snippets match the live files.
3. Confirming downstream references (callers, downstream branches, cross-file usage) by targeted reads.
4. Consulting the prior audit's verifier output (2026-06-11-1) for finding 3, which carries a `confidence: low` that predates this audit run.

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
  verifier_status: verified
  verifier_notes: "Live source at lines 38-41 matches the cited code exactly; no docblock appears between line 37 and the function declaration. Re-run rg confirmed the same four theme callers (helpers.php:27,32 and both blade partials). The $sectionRenderer global assignment at line 29 is confirmed at file scope with no guard. The sibling wce_extension_registry() docblock at lines 43-59 confirms the contrast the finder describes. All claims in the finding check out."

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
  verifier_status: verified
  verifier_notes: "Live source at lines 260-273 matches the cited code exactly. Re-run rg confirmed AdminPages.php:272 (renderEditorPage call) and AdminPages.php:284 (configToEditor call with unvalidated $type). Downstream uses at lines 281, 284, 294, and 309 were confirmed by direct read of lines 275-313: $cfmType binary at line 281, $editorData call at 284, $pageTitle branch at 294, and hidden field wce_config_type echoed at line 309. ConfigTransformer.php:130 branch confirmed by direct read. All four downstream propagation claims are accurate."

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
  verifier_status: verified
  verifier_notes: "Live source at lines 85-127 matches the cited code exactly. Re-run rg confirmed all three PreviewController.php hits (line 8 REWRITE_REDIRECT, line 37 registerQueryVars, line 85 get_query_var). REWRITE_PATTERN at line 7 confirmed as 'wce-preview/(\\d+)/(full|fragments|popup)', providing the structural mitigation the finder cites. wp-component-editor.php:76 confirmed as add_filter('query_vars', ...) registering the var. The silent else-branch fallthrough at lines 115-123 of PreviewController.php is live and unguarded. Confidence `low` is appropriate and consistent with the prior audit's verifier verdict: the undocumented-fallback claim is real but narrow given the rewrite-pattern mitigation for URL-generated requests."

---

coverage_gaps: []
