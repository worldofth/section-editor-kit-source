# Verifier Handoff — error-handling-theater
# Area: php-pro-plugin
# Audit: 2026-06-11-1

## Pre-filter

Category declares `none` — no deterministic pre-filter to re-run. Verification performed
by re-reading the PHP source files cited in each finding (±10 lines of context around
each cited location).

## Findings

```yaml
findings:

  - finding_id: "php-pro-plugin-error-handling-theater-1"
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "1077-1086"
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        $regularRows = $wpdb->get_results($regularSql, ARRAY_A);
        $globalRows  = $wpdb->get_results($globalSql, ARRAY_A);

        if (!is_array($regularRows)) {
            $regularRows = [];
        }
        if (!is_array($globalRows)) {
            $globalRows = [];
        }

        // ... merged and returned as 200 { sections: [...] }
        return new \WP_REST_Response(['sections' => $sections], 200);
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1016-1112 (handleGetSectionsRanked)"
    what: "`$wpdb->get_results()` failure (returns false or null on DB error) is silently converted to an empty array, causing the handler to return 200 with `sections: []` indistinguishable from a legitimately empty usage table."
    why: "A database error on either branch causes the admin React UI to display 'no usage data' rather than an error state; $wpdb->last_error is never checked or logged, so the DB failure is invisible in production."
    suggested_direction: "Check `$wpdb->last_error` after each `get_results` call and return a WP_Error on failure rather than silently defaulting to an empty array."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live source at lines 1077-1086 matches the cited snippet exactly; the function returns `new WP_REST_Response(['sections' => $sections], 200)` at line 1111 with no intervening $wpdb->last_error check on either branch — the silent-empty-array conversion and 200 response are confirmed."

  - finding_id: "php-pro-plugin-error-handling-theater-2"
    file: site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
    line: "520-521"
    category: error-handling-theater
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        $manifestPath = WCE_PRO_PLUGIN_DIR . 'dist/.vite/manifest.json';
        if (!file_exists($manifestPath)) {
            return;
        }

        $manifest = json_decode(file_get_contents($manifestPath), true);
        $entry    = $manifest['src/admin/global-sections-list/index.tsx'] ?? null;

        if ($entry === null) {
            return;
        }
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:509-585 (enqueueGlobalSectionsListScript)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:605-681 (enqueueSectionUsageListScript)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:704-779 (enqueueSectionsListUsageButtonScript)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:799-889 (enqueueMassMigrationAssets)"
    what: "`file_get_contents($manifestPath)` after a `file_exists` guard can still fail (e.g. permission error) returning false; `json_decode(false, true)` returns null; the null is silently treated as 'manifest entry not found' and the enqueue silently does nothing — same pattern repeated across four enqueue methods."
    why: "A permissions error on the manifest file is invisible to the site operator: no notice, no log entry, and the premium admin bundles simply fail to load — presenting the page as a broken shell without any diagnostic signal."
    suggested_direction: "Check the return value of `file_get_contents` before passing to `json_decode`, and emit an `error_log` or admin notice on failure; the four enqueue methods share the same pattern so a private helper would fix all four sites."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live source at line 520 confirms `json_decode(file_get_contents($manifestPath), true)` with no false-check; all four referenced methods (enqueueGlobalSectionsListScript at 520, enqueueSectionUsageListScript at 616, enqueueSectionsListUsageButtonScript at 715, enqueueMassMigrationAssets at 820) are confirmed to contain the identical unguarded pattern — the four-method scope claim is accurate."

  - finding_id: "php-pro-plugin-error-handling-theater-3"
    file: site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
    line: "614-617"
    category: error-handling-theater
    severity: low
    confidence: low
    evidence:
      deterministic: []
      cited_code: |
        $manifest = json_decode(file_get_contents($manifestPath), true);
        $entry    = $manifest['src/admin/section-usage-list/main.tsx'] ?? null;

        if ($entry === null) {
            // Bundle absent — likely a free build or manifest not yet generated.
            return;
        }
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:605-681 (enqueueSectionUsageListScript)"
    what: "Same `file_get_contents` → `json_decode(false)` silent fallback as finding 2, third occurrence in `enqueueSectionUsageListScript`."
    why: "Same impact as finding 2 — permissions failure silently suppresses the section-usage-list React island with no diagnostic signal."
    suggested_direction: "Covered by the same fix as finding 2 (shared private helper or explicit false-check before json_decode)."
    tags: [fix]
    verifier_status: uncertain
    verifier_notes: "The cited code pattern is confirmed at lines 616-621 of the live file (not 614-617 as cited — lines 614-615 are the closing brace of the file_exists guard and a blank line); the core evidence is sound but the line-range is off by two lines. Additionally, the what field labels this the 'third occurrence' whereas in file order this is the second occurrence of the pattern (finding 2 cites line 520, this cites the second method at line 616, with the third and fourth at lines 715 and 820 also covered by finding 2's references list). The finding is substantively correct — the pattern exists at this location with the same silent-failure impact — but the minor metadata imprecision warrants downgrading confidence from medium to low."
```

## Coverage Gaps

No deterministic pre-filter exists for this category. The finder's Do NOT flag notes
documented `AssetLoader.php` line 16 as exhibiting the same `json_decode(file_get_contents(...))`
pattern but excluded it on the grounds that a constructor context makes admin notice
emission inappropriate. This exclusion is reasonable under the category definition, but
the pattern is structurally identical to findings 2-3 and represents an additional
unlogged silent-failure surface. Surfaced here as a coverage gap signal for the
synthesis layer to evaluate whether AssetLoader.php warrants its own finding or falls
within findings 2-3's scope.
