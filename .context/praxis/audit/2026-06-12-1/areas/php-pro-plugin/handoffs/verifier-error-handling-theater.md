# Verifier Handoff — error-handling-theater
## Area: php-pro-plugin
## Audit: 2026-06-12-1
## Category: error-handling-theater
## Date: 2026-06-12
## Author: verifier agent (Phase 4)

---

### Header

- **Audit date**: 2026-06-12
- **Finder file read**: `.context/praxis/audit/2026-06-12-1/areas/php-pro-plugin/handoffs/finder-error-handling-theater.md` — read in full before any source examination
- **Deterministic pre-filter**: none per catalogue entry (`## Deterministic pre-filter` states none); step skipped
- **Supporting rg scan re-run**: re-ran `rg -n 'try\s*\{|catch\s*\(|throw\s+' includes/ -g '*.php'` against the area; output is consistent with the finder's candidate-set claim (catch sites at RestController.php:761, 833, 879 all confirmed present; Bootstrap.php and GlobalSectionsRepository.php throw/catch sites confirmed)
- **Source files verified**: `RestController.php` (lines 753–767, 825–839, 877–885), `GlobalSectionsRepository.php` (lines 233–238, 325–328, 507–511), `UsageIndexer.php` (lines 163–216)
- **Working tree assertion**: no source files modified; verifier output is the only file written

---

### Summary

| Status       | Count |
|--------------|-------|
| Verified     | 4     |
| Uncertain    | 0     |
| Contradicted | 0     |

All four findings survive verification. The cited code snippets match the live source files exactly. The three high-severity findings in RestController.php (RuntimeException catches on create/update/delete global section handlers) and the medium-severity finding in UsageIndexer.php ($wpdb->insert() unchecked in tuple-insertion loop) are confirmed.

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
    verifier_status: verified
    verifier_notes: "Live source at RestController.php:753-767 matches the cited snippet exactly; GlobalSectionsRepository.php:233-238 throw site confirmed with $wpdb->last_error in the RuntimeException message; the catch body at lines 761-766 uses neither $e->getMessage() nor error_log()."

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
    verifier_status: verified
    verifier_notes: "Live source at RestController.php:825-839 matches the cited snippet exactly; GlobalSectionsRepository.php:325-328 throw site confirmed (live line is 325-328, not 324-328 — off-by-one in finder line numbering, but the code matches); the catch body at lines 833-838 uses neither $e->getMessage() nor error_log()."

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
    verifier_status: verified
    verifier_notes: "Live source at RestController.php:879 confirms `catch (\\RuntimeException)` with no variable binding; GlobalSectionsRepository.php:507-511 throw site confirmed with $wpdb->last_error in the RuntimeException message; the non-capturing syntax is structurally confirmed — this is the most severe variant among the three high-severity findings."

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
    verifier_status: verified
    verifier_notes: "Live source at UsageIndexer.php:199-216 matches the cited snippet exactly (minor inline comment difference — the live file has a path-normalisation comment inside the loop that the finder's cited_code omits, but the loop structure and unchecked insert call are confirmed); $wpdb->delete() at line 173 also confirmed unchecked; rg scan shows exactly two $wpdb calls in UsageIndexer.php (insert at 201, delete at 173) and both are unchecked."
```

---

### Coverage Gaps

No deterministic pre-filter exists for this category, so no pre-filter-discovered candidates were missed. The re-run rg scan confirms the finder's candidate set was complete: all catch sites in the area are accounted for (Bootstrap.php catch correctly handled; RestController.php three catches all flagged; no additional try/catch sites present in the other files the finder listed as examined). No coverage gaps identified.

---

### Out-of-Scope Observations

The finder's two out-of-scope observations (handleUpdateGlobalSection post-update null-return race condition; writePostData update_post_meta $wpdb->last_error not logged) were reviewed for scope containment only — they remain outside this category's scope and are carried forward unchanged from the finder file for human triage.

---

### Git Status Confirmation

Verifier output written to `.context/praxis/audit/2026-06-12-1/areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`. Finder file `finder-error-handling-theater.md` is byte-identical to its pre-verification state. No source files modified.
