# Verifier Handoff — entry-point-audit
## Area: php-free-plugin
## Audit: 2026-06-11-1

### Pre-filter

Category `entry-point-audit` declares `## Deterministic pre-filter: none`. No command was re-run. Verification was performed by reading the cited source files at the cited line ranges (±10 lines of context) and independently searching for callers.

---

findings:

- finding_id: php-free-plugin-entry-point-audit-1
  file: site/web/app/plugins/wp-component-editor/wp-component-editor.php
  line: 38-41
  category: entry-point-audit
  severity: low
  confidence: high
  evidence:
    deterministic: []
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
  verifier_status: verified
  verifier_notes: "Live source at lines 38-41 matches the cited code exactly; no docblock appears between line 37 and the function declaration. Theme callers confirmed at site/web/app/themes/sage/app/helpers.php lines 27 and 32 (wce()->imageTag() and wce()->imageUrl()), establishing this as a real cross-trust-boundary public API surface. The sibling wce_extension_registry() docblock at lines 43-59 confirms the contrast the finder describes."

- finding_id: php-free-plugin-entry-point-audit-2
  file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
  line: 85-127
  category: entry-point-audit
  severity: low
  confidence: low
  evidence:
    deterministic: []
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
  verifier_status: uncertain
  verifier_notes: "The live code at line 85 and the else-branch at lines 115-123 confirm the silent fallthrough for unrecognised mode values; that core claim is accurate. However, the finder's references assert 'no test exercises fragments, popup, or an unknown mode value' — this is partially incorrect: the test file exercises 'fragments' extensively (lines 322, 348, 375, 400, 429, 461, 482, 502, 529, 563, 616) and 'popup' mode explicitly (lines 982, 1003, 1024, 1053, 1077, and more). No test was found for an arbitrary/unknown mode value, which is the narrower gap at the boundary. Confidence downgraded from medium to low because the finder's supporting evidence (test-coverage gap claim) overstates the gap; the undocumented-fallback contract is real but narrower than described."

---

coverage_gaps: []
