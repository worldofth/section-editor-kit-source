# Finder Handoff — error-handling-theater
## Area: php-pro-plugin
## Audit: 2026-06-12-1
## Category: error-handling-theater
## Date: 2026-06-12
## Author: finder agent (Phase 3)

---

### Header

- **Audit date**: 2026-06-12
- **Area path**: `site/web/app/plugins/wp-component-editor-pro/` (excluding `dist/`)
- **Working tree assertion**: source files are read-only; no modifications made
- **Source files examined**: `includes/RestController.php`, `includes/Bootstrap.php`, `includes/GlobalSectionsRepository.php`, `includes/UsageIndexer.php`, `includes/SectionWalker.php`, `includes/AdminPages.php`, `includes/AssetLoader.php`, `includes/Migrations/Runner.php`, `includes/Migrations/SectionDescent.php`, `wp-component-editor-pro.php`
- **Prior audit note**: The 2026-06-11-1 audit flagged that "error surfaces in the migration and global-sections REST endpoints diverge in quality from the pattern established by earlier spec cycles." This pass re-establishes findings from fresh evidence.

---

### Summary

| Severity | Count |
|----------|-------|
| High     | 3     |
| Medium   | 1     |
| Low      | 0     |

**Verdict**: Four confirmed error-handling-theater findings. Three high-severity findings cluster in `RestController.php`'s global-sections CRUD handlers where `\RuntimeException` catches drop the underlying `$wpdb->last_error` diagnostic information without logging. One medium-severity finding in `UsageIndexer::index_post()` where `$wpdb->insert()` failures are silently discarded in a tuple-insertion loop.

The `\InvalidArgumentException` catches throughout `RestController.php` correctly pass `$e->getMessage()` to the caller — these are intentional boundary containment and are NOT flagged. The `writePostData()` `\RuntimeException` boundary catch pattern (Bootstrap.php) correctly surfaces the error message to an admin notice — also NOT flagged.

---

### Pre-filter

Deterministic pre-filter: **none** per catalogue entry (`## Deterministic pre-filter` states `none — swallowed errors and log-and-rethrow patterns are detectable via grep but the noise rate makes the candidate set too large; the finder reads the affected files directly.`).

Supporting rg scan run to locate all try/catch/throw sites:

```
rg -n 'try\s*\{|catch\s*\(|throw\s+' includes/ -g '*.php'
```

Output confirmed 19 candidate lines across 3 files (`GlobalSectionsRepository.php`, `Bootstrap.php`, `RestController.php`). Full candidate set then assessed by direct file read.

---

### Findings

```yaml
findings:

  - finding_id: "php-pro-plugin-error-handling-theater-1"
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "761-766"
    category: error-handling-theater
    severity: high
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // RestController.php lines 753-767
        try {
            $unique_id = $this->globalSections->create($data);
        } catch (\InvalidArgumentException $e) {
            return new \WP_Error(
                'rest_global_section_invalid',
                $e->getMessage(),
                ['status' => 400]
            );
        } catch (\RuntimeException $e) {
            return new \WP_Error(
                'rest_global_section_internal_error',
                'Failed to create global section',
                ['status' => 500]
            );
        }

        // GlobalSectionsRepository.php lines 233-238 (the throw site)
        if ($inserted === false) {
            $wpdb->query('ROLLBACK');
            throw new \RuntimeException(
                'GlobalSections INSERT failed: ' . $wpdb->last_error
            );
        }
      references:
        - "GlobalSectionsRepository.php:233-238 — throw site; RuntimeException message carries $wpdb->last_error"
        - "RestController.php:761-766 — catch site; $e->getMessage() not used in WP_Error, not logged"
    what: "RuntimeException catch in handleCreateGlobalSection drops $wpdb->last_error without logging."
    why: >
      GlobalSectionsRepository::create() throws RuntimeException with the full DB error string
      ('GlobalSections INSERT failed: <wpdb->last_error>'). The catch returns a generic 500 WP_Error
      with a hardcoded 'Failed to create global section' message, discarding $e->getMessage() and
      leaving no server-log trace. A DB-level INSERT failure produces no diagnostic signal.
    suggested_direction: "Add error_log($e->getMessage()) inside the RuntimeException catch before returning the WP_Error, mirroring the soft-warning pattern already present in writePostData() at line 2251."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-pro-plugin-error-handling-theater-2"
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "833-838"
    category: error-handling-theater
    severity: high
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // RestController.php lines 825-839
        try {
            $updated = $this->globalSections->update($id, $data);
        } catch (\InvalidArgumentException $e) {
            return new \WP_Error(
                'rest_global_section_invalid',
                $e->getMessage(),
                ['status' => 400]
            );
        } catch (\RuntimeException $e) {
            return new \WP_Error(
                'rest_global_section_internal_error',
                'Failed to update global section',
                ['status' => 500]
            );
        }

        // GlobalSectionsRepository.php lines 324-328 (the throw site)
        if ($rows_affected === false) {
            throw new \RuntimeException(
                'GlobalSections UPDATE failed: ' . $wpdb->last_error
            );
        }
      references:
        - "GlobalSectionsRepository.php:324-328 — throw site; RuntimeException message carries $wpdb->last_error"
        - "RestController.php:833-838 — catch site; $e->getMessage() not used, not logged"
    what: "RuntimeException catch in handleUpdateGlobalSection drops $wpdb->last_error without logging."
    why: >
      GlobalSectionsRepository::update() throws RuntimeException with the full DB error string.
      The catch returns a generic 500 WP_Error with 'Failed to update global section',
      discarding $e->getMessage() and leaving no server-log trace. A DB-level UPDATE failure
      produces no diagnostic signal.
    suggested_direction: "Add error_log($e->getMessage()) inside the RuntimeException catch before returning the WP_Error, consistent with the soft-warning pattern in writePostData()."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-pro-plugin-error-handling-theater-3"
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "879-885"
    category: error-handling-theater
    severity: high
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // RestController.php lines 877-885
        try {
            $result = $this->globalSections->delete($id, $confirm);
        } catch (\RuntimeException) {
            return new \WP_Error(
                'rest_global_section_internal_error',
                'Failed to delete global section',
                ['status' => 500]
            );
        }

        // GlobalSectionsRepository.php lines 507-511 (the throw site)
        if ($rows_affected === false) {
            throw new \RuntimeException(
                'GlobalSections DELETE failed: ' . $wpdb->last_error
            );
        }
      references:
        - "GlobalSectionsRepository.php:507-511 — throw site; RuntimeException message carries $wpdb->last_error"
        - "RestController.php:879 — non-capturing catch (\RuntimeException) — exception object is structurally unreachable; no variable binding"
    what: "Non-capturing RuntimeException catch in handleDeleteGlobalSection makes the exception object structurally unloggable."
    why: >
      The PHP 8.0 non-capturing catch syntax `catch (\RuntimeException)` (no `$e` variable) is used
      at line 879. This means $e->getMessage() is not merely unused — it is structurally unreachable
      within the catch body. GlobalSectionsRepository::delete() throws RuntimeException carrying
      $wpdb->last_error. The catch returns a generic 500 with no logging path available. A DB-level
      DELETE failure leaves zero diagnostic trace and the DB error string is unrecoverable.
    suggested_direction: "Restore the exception variable binding (`catch (\\RuntimeException $e)`) and add error_log($e->getMessage()), consistent with findings 1 and 2."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-pro-plugin-error-handling-theater-4"
    file: site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php
    line: "200-215"
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // UsageIndexer.php lines 199-216
        // 8. Insert one row per tuple.
        foreach ($tuples as $tuple) {
            $wpdb->insert(
                $table,
                [
                    'post_id'            => (int) $post_id,
                    'section_identifier' => (string) $tuple['section_identifier'],
                    'is_global'          => (int) $tuple['is_global'],
                    'path'               => wp_json_encode($tuple['path']),
                    'updated_at'         => gmdate('Y-m-d H:i:s'),
                ],
                ['%d', '%s', '%d', '%s', '%s']
            );
        }
      references:
        - "UsageIndexer.php:200-215 — $wpdb->insert() return value not checked; false on failure silently discarded"
        - "UsageIndexer.php:173 — $wpdb->delete() return value also not checked; consistent omission in this method"
    what: "$wpdb->insert() failures in the tuple-insertion loop are silently discarded with no logging."
    why: >
      $wpdb->insert() returns false when the INSERT fails (duplicate key, DB error, etc.). The return
      value is not captured or tested. A failed INSERT means one usage tuple is silently lost from the
      index — wp_wce_section_usage will be incomplete with no operator-visible signal. For a section
      used on N pages, any INSERT failure produces a stale index whose staleness is undetectable until
      the rebuild endpoint is re-run. The paired $wpdb->delete() at line 173 has the same omission.
    suggested_direction: "Capture $wpdb->insert() return value and log $wpdb->last_error on false, matching the level of DB-error logging already present in the GlobalSectionsRepository CRUD methods."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

### Candidates Examined and Excluded

The following try/catch sites were examined and excluded as intentional boundary-level containment:

1. **Bootstrap.php lines 76-91** — `catch (\RuntimeException $e)` on `getGlobalContentTypeConfig()`. The catch correctly: (a) captures `$e->getMessage()` into `$errorMessage`, (b) registers an `admin_notices` action that displays the error message to the site owner with full context. This is a complete error-handling pattern — the diagnostic information survives through the admin notice path.

2. **RestController.php lines 755-760** (handleCreateGlobalSection `\InvalidArgumentException` catch) and **lines 827-832** (handleUpdateGlobalSection `\InvalidArgumentException` catch) — `$e->getMessage()` is passed directly to the WP_Error message. Validation exceptions carry user-meaningful messages; surfacing them is correct.

3. **RestController.php lines 2248-2255** (`writePostData()` — `wp_save_post_revision` returning `WP_Error`) — The code explicitly logs via `error_log()` and documents the soft-warning semantics. This is the reference pattern the other handlers should match.

4. **RestController.php `readPostEditorData()` lines 1530-1533** — `json_decode()` returning non-array treated as null. This is a documented skip-signal for absent/malformed meta, not an error-handling theater pattern. The callers handle the null return explicitly.

5. **AdminPages.php multiple `json_decode(file_get_contents($manifestPath), true)` calls** — `file_get_contents` failures silently fall through to a `return;`. This pattern is intentional silent-skip for missing build artefacts (the comment at each site documents "Bundle absent — likely a free build or manifest not yet generated"). Matches the `## Do NOT flag` case for fire-and-forget side effects.

6. **UsageIndexer.php line 165-168** — `json_decode($raw, true)` with `json_last_error()` guard. The decode failure is caught and results in `$decoded = null`, which then triggers an early return after the delete. This is handled correctly.

---

### Out-of-Scope Observations

1. **`handleUpdateGlobalSection` post-update `find()` null-return** (RestController.php line 849-851): After a successful `update()` call, the code calls `$this->globalSections->find($id)` and passes the result directly to `new \WP_REST_Response($row, 200)` without a null check. If the row was deleted between the update and the find (race condition), the response body would be `null` with a 200 status. This is an inconsistent-patterns / missing-guard issue, not error-handling theater.

2. **`writePostData()` `update_post_meta` failure** (RestController.php lines 2264-2271): When `update_post_meta` returns `false`, the failure shape `['reason' => 'meta-write-failed', 'rule' => null]` is surfaced in the REST response but `$wpdb->last_error` is not logged. This is milder than findings 1-3 because the failure *is* surfaced to the REST caller (unlike the completely silent drops), and the prior audit's `writePostData()` pattern was considered the *reference* implementation of how to log soft warnings. However, the DB-error is never logged for this harder failure. This observation is left for human triage; it was not promoted to a finding because `meta-write-failed` in the response body provides partial signal, whereas findings 1-4 provide zero diagnostic trace.

---

### Git Status Confirmation

Deliverable written to `.context/praxis/audit/2026-06-12-1/areas/php-pro-plugin/handoffs/finder-error-handling-theater.md`. No source files modified. Process reflection written to the per-category reflection file. Working tree contains only these two new files.
