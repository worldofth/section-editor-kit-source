# Finder Handoff — error-handling-theater
# Area: php-pro-plugin
# Audit: 2026-06-11-1

## Pre-filter

Category declares `none` — no deterministic pre-filter. Full source read performed
across all in-scope PHP files (includes/ + entry file, excluding dist/ and vendor/).

Files read:
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php`
- `includes/Bootstrap.php`
- `includes/RestController.php` (all 2384 lines)
- `includes/GlobalSectionsRepository.php`
- `includes/UsageIndexer.php`
- `includes/SectionWalker.php`
- `includes/AdminPages.php`
- `includes/AssetLoader.php`
- `includes/Migrations/Runner.php`
- `includes/Migrations/SectionDescent.php`
- `includes/GlobalSectionsTable.php`
- `includes/UsageTable.php`
- `includes/GlobalSectionsTableContract.php`
- `includes/UsageTableContract.php`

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

  - finding_id: "php-pro-plugin-error-handling-theater-3"
    file: site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
    line: "614-617"
    category: error-handling-theater
    severity: low
    confidence: medium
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
    verifier_status:
    verifier_notes:
```

## Do NOT flag decisions recorded

The following candidates were examined and excluded per the category's `## Do NOT flag` list:

- **RestController::handleCreateGlobalSection lines 753-767** — `catch (\InvalidArgumentException $e)` returns `WP_Error(400)` with `$e->getMessage()`; `catch (\RuntimeException $e)` returns `WP_Error(500)` with a generic message (DB error intentionally not leaked to client). Both are top-level REST endpoint handlers returning structured error responses — boundary-level containment per the Do NOT flag rule.
- **RestController::handleUpdateGlobalSection lines 825-839** — Same shape as create. Boundary containment.
- **RestController::handleDeleteGlobalSection lines 877-885** — `catch (\RuntimeException)` (no variable — exception not logged) returns `WP_Error(500)`. The lack of logging is notable but the handler is a top-level REST endpoint returning a structured response; fits boundary containment.
- **RestController::writePostData lines 2248-2251** — `if ($revisionResult instanceof \WP_Error) { error_log(...); continue... }` — the code comment explicitly documents this as "Soft warning: log and continue. Revision is rollback aid, not a precondition." This is a documented intentional error tolerance at a best-effort step, not theater.
- **Bootstrap.php lines 76-91** — `catch (\RuntimeException $e)` on `getGlobalContentTypeConfig()` registers an admin notice with `$e->getMessage()` and disables the feature. This properly surfaces the error to the operator; not theater.
- **GlobalSectionsRepository::list() line 100-102** — `if (!is_array($rows)) { return []; }` — This is the `$wpdb->get_results` null-guard pattern. On DB failure, an empty array is returned rather than a WP_Error, silently presenting as "no global sections" to the REST caller. However, this is called from `handleListGlobalSections` which is a top-level REST handler — the REST layer is the boundary. The repository returns [] for both "empty table" and "DB failure", which the REST controller cannot distinguish. This pattern is similar to finding 1 but one layer down; it could be a finding, but since the REST handler itself is the relevant surface and the category targets the handler boundary, this was assessed as lower priority than finding 1 (which is the direct $wpdb call in the handler).
- **AssetLoader.php lines 16** — `json_decode(file_get_contents($manifestPath), true)` inside the constructor with no file_exists guard — but if manifest is absent, `$this->manifest` remains null and `enqueue()` silently bails at line 66. Same silent-failure shape as AdminPages findings but in a constructor context where admin notice emission is inappropriate. Assessed as the same pattern family as findings 2-3; not recorded as a separate finding to avoid duplicating the same pattern beyond the two findings already recorded.
- **UsageIndexer::index_post** — The `$wpdb->delete` at line 173 and `$wpdb->insert` at line 201-215 ignore `$wpdb->last_error`. However, these are called from a `save_post` hook (not a REST endpoint) — errors here are transient indexing failures that do not affect the stored data itself. Logging would be appropriate but omitting it does not qualify as theater by the category's definition (no exception is caught and swallowed; the DB calls simply have no error-check on their side-effect results). Not flagged.
- **Runner.php and SectionDescent.php** — No try/catch blocks; these are pure algorithmic classes with no I/O or error-path returns. No candidates.
- **SectionWalker.php** — No try/catch blocks; pure recursive walker. No candidates.
- **GlobalSectionsTable.php, UsageTable.php, GlobalSectionsTableContract.php, UsageTableContract.php** — Schema/contract classes with no error-path logic beyond dbDelta (which handles its own errors internally). No candidates.

## Out-of-scope observations

- The `handleDeleteGlobalSection` catch at line 879 uses `catch (\RuntimeException)` with no variable binding — the original DB error string from `$wpdb->last_error` (which was captured into the RuntimeException's message by `GlobalSectionsRepository::delete()`) is discarded entirely with no logging. This is not theater (the handler returns a WP_Error), but the complete absence of any server-side diagnostic record for a DB-level DELETE failure is an observability gap. The inconsistency-patterns category may be a better home for this finding (the create and update handlers log at a different level), but it falls outside the error-handling-theater definition.
