# Verifier: error-handling-theater
# Area: php-free-plugin
# Audit: 2026-06-12-1

## Header

- **Audit date:** 2026-06-12
- **Author:** verifier agent, audit-2026-06-12-1, php-free-plugin × error-handling-theater
- **Finder file verified:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/finder-error-handling-theater.md`
- **Area path:** `site/web/app/plugins/wp-component-editor/`
- **Category:** error-handling-theater
- **Deterministic pre-filter:** none (per catalogue entry) — verification performed by re-running the finder's rg commands and reading cited source at ±10 lines of context around each cited location.

## Summary

| Status       | Count |
|--------------|-------|
| verified     | 6     |
| uncertain    | 0     |
| contradicted | 0     |
| **Total**    | **6** |

**Verdict:** All six findings are confirmed. The finder's rg evidence matches live line numbers exactly. Cited code snippets match the live source. All caller references (wp-component-editor.php line 32, AdminPages.php lines 135/209, ConfigLoader.php lines 375-382 / 407-413) were confirmed by independent rg checks. No contradicted or uncertain findings. No coverage gaps identified beyond the finder's own out-of-scope observations.

---

## Findings

```yaml
findings:

  - finding_id: php-free-plugin-error-handling-theater-1
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 35-39
    category: error-handling-theater
    severity: high
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php"
          result: "line 37: } catch (ParseException $e) {"
      cited_code: |
        try {
            $config = Yaml::parseFile($wceYmlPath);
        } catch (ParseException $e) {
            return;
        }
      references:
        - ConfigFileManager.php constructor — the returned object has $this->configured = false,
          giving callers no way to distinguish "file not present", "file is malformed YAML",
          or "file is valid YAML but has no usable dirs".
        - wp-component-editor.php line 32: $configFileManager = new \WCE\ConfigFileManager(...) — 
          the caller never sees the parse failure.
        - AdminPages.php line 135: $this->configFileManager->isConfigured() — treats the
          silently-failed construction as "not configured", rendering the empty-state setup
          screen to the operator with no error signal.
    what: "ConfigFileManager constructor silently swallows ParseException from .wce.yml on parse failure, leaving operators with no indication that their config file is malformed."
    why: "An operator who hand-edits .wce.yml and introduces a YAML syntax error will see the setup wizard ('No .wce.yml found') rather than a parse error, making the failure completely invisible and indistinguishable from a missing config."
    suggested_direction: "Surface the parse failure via addAdminNotice() (the same path ConfigLoader.php uses for section parse errors) so operators see a specific 'Failed to parse .wce.yml' message rather than the setup wizard."
    tags: [fix, lesson-candidate]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch at line 37 confirmed. Live source lines 35-39 match the cited_code snippet exactly. wp-component-editor.php line 32 and AdminPages.php line 135 caller references confirmed by independent rg. Silent return after ParseException is unambiguous theater — no notice, no log, no state distinction from file-not-found."

  - finding_id: php-free-plugin-error-handling-theater-2
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 107-111
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php"
          result: "line 109: } catch (ParseException $e) {"
      cited_code: |
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;
        }
      references:
        - ConfigFileManager::listSections() — called from AdminPages::renderSectionsPage() (line 140)
          and ConfigFormHandler::handleSubmission() (line 64). In both callers, the returned array
          is used as if all discoverable files were parsed; silently skipped files are never
          represented in the list.
        - ConfigLoader::loadSections() (line 376-381) — the reference implementation for the same
          operation calls addAdminNotice() with file name + error message on ParseException, making
          the failure operator-visible. ConfigFileManager::listSections() does not.
    what: "ConfigFileManager::listSections() swallows ParseException from individual section YAML files during directory scan, silently omitting unparseable files from the returned list."
    why: "The omission is completely silent — no admin notice, no log entry — so an operator with a malformed section YAML file sees a shorter list with no indication of why the section is missing, unlike the parallel ConfigLoader::loadSections() path which calls addAdminNotice() on the same failure."
    suggested_direction: "Mirror ConfigLoader::loadSections()'s addAdminNotice() call on ParseException to surface the file name and parse error message to the operator."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch at line 109 confirmed. Live source lines 107-111 match cited_code exactly. ConfigLoader::loadSections() reference implementation (lines 375-382) independently confirmed to call addAdminNotice() on ParseException — asymmetry is real and unambiguous."

  - finding_id: php-free-plugin-error-handling-theater-3
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 152-156
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php"
          result: "line 154: } catch (ParseException $e) {"
      cited_code: |
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;
        }
      references:
        - ConfigFileManager::listPostTypes() — called from AdminPages::renderContentTypesPage() (line 214)
          and ConfigFormHandler::handleSubmission() (line 64). Same silent-omission pattern as
          listSections().
        - ConfigLoader::loadPostTypes() (line 408-413) — the reference implementation calls
          addAdminNotice() on ParseException. ConfigFileManager::listPostTypes() does not.
    what: "ConfigFileManager::listPostTypes() swallows ParseException from individual post-type YAML files during flat scan, silently omitting unparseable files from the returned list."
    why: "Same asymmetry as listSections() — ConfigLoader is the reference implementation and calls addAdminNotice() on this exact failure path; ConfigFileManager does not, leaving operators with no visibility when a post-type YAML is malformed."
    suggested_direction: "Apply the same addAdminNotice() call on ParseException that ConfigLoader::loadPostTypes() uses, referencing the file name and parse error message."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch at line 154 confirmed. Live source lines 152-156 match cited_code exactly. ConfigLoader::loadPostTypes() reference implementation (lines 407-413) independently confirmed to call addAdminNotice() on ParseException — asymmetry is real."

  - finding_id: php-free-plugin-error-handling-theater-4
    file: site/web/app/plugins/wp-component-editor/includes/AdminPages.php
    line: 285-291
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/AdminPages.php"
          result: "line 288: } catch (\\Exception $e) {"
      cited_code: |
        try {
            $cfmType      = ($type === 'content-type') ? 'postTypes' : 'sections';
            $existingData = $this->configFileManager->readFile($path, $cfmType);
            // Transform YAML config structure to editor JSON
            $editorData = $this->transformer->configToEditor($existingData, $type);
            // Inject the current file path so the editor can show it and sync renames.
            $editorData['_filePath'] = $path;
            $initialValues = json_encode($editorData, JSON_HEX_TAG | JSON_HEX_AMP);
        } catch (\Exception $e) {
            // If the file can't be read, fall back to empty initial values.
            $initialValues = '{}';
        }
      references:
        - AdminPages::renderEditorPage() — called from renderEditPage() when $isCreate is false
          (i.e., the operator opened an existing config for editing). The editor silently loads
          empty/blank state instead of the file's actual content, with no notice or error message.
        - ConfigFileManager::readFile() throws \RuntimeException on ParseException (line 186),
          which is a subclass of \Exception and is caught here. The error message from the
          RuntimeException (which includes the original ParseException detail via cause chaining)
          is discarded.
    what: "AdminPages::renderEditorPage() swallows all exceptions from config file reads and falls back to empty initial values ('{}') with no admin notice or error message shown to the operator."
    why: "An operator opening a malformed config for editing sees a blank editor (as if creating a new file), with no indication that the file was unreadable and that any edits will overwrite the existing file on save — risking silent data loss of the original YAML content."
    suggested_direction: "Render an explicit admin-notice error div above the editor when the catch fires, citing the exception message, so the operator knows the file could not be loaded before they interact with the empty editor."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch(\\Exception) at line 288 confirmed. Live source lines 280-291 match the cited_code snippet exactly (verified with ±10-line window). ConfigFileManager::readFile() at line 185-186 confirmed to throw \\RuntimeException wrapping ParseException. Silent fallback to '{}' with comment 'If the file can't be read' is unambiguous theater — the exception and its diagnostic content are discarded."

  - finding_id: php-free-plugin-error-handling-theater-5
    file: site/web/app/plugins/wp-component-editor/includes/RestController.php
    line: 271-279
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/RestController.php"
          result: "line 273: } catch (\\Throwable $e) {"
      cited_code: |
        try {
            $html = $this->sectionRenderService->render($postId, $values);
        } catch (\Throwable $e) {
            return new \WP_Error(
                'rest_render_content_render_failed',
                'Section render failed',
                ['status' => 500]
            );
        }
      references:
        - RestController::handleRenderContent() — the REST endpoint POST /wce/v1/render-content/{postId}.
          The WP_Error returned carries only 'Section render failed' with no error code, class, or
          message from $e — the original exception is completely discarded.
        - The REST client (TypeScript apiFetchClient.ts) receives a 500 with a generic message and
          has no way to distinguish a template error, a config error, or a PHP fatal.
        - Compare to the fragment render path in PreviewController::renderFragments() (line 401)
          which also swallows the Throwable but at least embeds the error in an inline HTML div
          with 'Template render failed' — that context is intentionally user-facing HTML. This REST
          response is machine-to-machine; the Throwable message and class would significantly
          aid server-side debugging.
    what: "RestController::handleRenderContent() catches \\Throwable from SectionRenderService::render() and returns a generic 500 WP_Error that discards the original exception's type, message, and stack."
    why: "When a section template throws (PHP error in a Blade template, missing view, type error in template data), the REST response gives no diagnostic signal beyond 'Section render failed' — making server-side debugging significantly harder than it needs to be, since the full exception context is available at the catch site."
    suggested_direction: "Include the exception class and message in the WP_Error data array (e.g., under a 'debug_message' key, conditionally gated on WP_DEBUG) so server-side failures produce actionable error context without leaking stack traces to unauthenticated clients."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch(\\Throwable) at line 273 confirmed. Live source lines 271-279 match cited_code exactly. WP_Error data array contains only ['status' => 500] — no exception class, message, or diagnostic context. This is a machine-to-machine REST endpoint; the diagnostic loss is real."

  - finding_id: php-free-plugin-error-handling-theater-6
    file: site/web/app/plugins/wp-component-editor/includes/RestController.php
    line: 176-184
    category: error-handling-theater
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'catch' site/web/app/plugins/wp-component-editor/includes/RestController.php"
          result: "line 178: } catch (\\RuntimeException $e) {"
      cited_code: |
        try {
            $new_id = $this->repository->add_for_user($user_id, $section_handle, $section_data);
        } catch (\RuntimeException $e) {
            return new \WP_Error(
                'rest_clipboard_internal_error',
                'Failed to save clipboard entry',
                ['status' => 500]
            );
        }
      references:
        - ClipboardRepository::add_for_user() — throws RuntimeException with a specific message
          that includes $wpdb->last_error (e.g., 'Clipboard INSERT failed: ...' or 'FIFO eviction
          DELETE failed: ...'). The RuntimeException message is available via $e->getMessage()
          at the catch site.
        - RestController::handleDelete() (line 228-234) — same pattern: catches RuntimeException
          from repository->delete() and discards the $wpdb->last_error-enriched message.
        - Severity low (not medium) because the database error is already logged to the PHP error
          log by WordPress's $wpdb mechanism; the loss here is the REST client not receiving
          a structured error detail, which is a lesser diagnostic gap than a fully lost exception.
    what: "RestController::handlePost() and handleDelete() catch RuntimeException from ClipboardRepository and return generic WP_Error responses that discard the repository's $wpdb->last_error-enriched exception messages."
    why: "The repository already captures wpdb->last_error and embeds it in the RuntimeException message; discarding it at the REST layer means REST clients (and server-side debuggers) lose the specific SQL error context that would identify the database failure mode."
    suggested_direction: "Include $e->getMessage() in the WP_Error data array (conditionally on WP_DEBUG or always, since the message comes from internal $wpdb error strings, not user data) to preserve the database-level error signal at the REST boundary."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-ran rg: catch(\\RuntimeException) at line 178 confirmed. Live source lines 176-184 (handlePost) and 226-234 (handleDelete) both match the pattern. handleDelete independently confirmed at line 228. WP_Error data arrays contain only ['status' => 500] — $e->getMessage() is discarded at both catch sites. Severity-low rationale (wpdb logs the error separately) is accurate per standard WordPress behavior."
```

---

## Coverage Gaps

The pre-filter for this category is `none`, so there is no deterministic pre-filter output to cross-reference against the finder's candidate set.

The finder's own rg sweep (`rg -n "catch" ... -g '*.php'`) reported 22 catch sites across 9 files. The finder's out-of-scope observations document the judgment calls for the excluded sites (MetaBox::render(), AdminPages::renderEditorPage() line 411-416 global-config guard, SectionRenderService::renderSectionInstance(), PreviewController::renderFragments(), AdminPages::handleAction() lines 985/998). Re-reading these sections confirms the exclusions are sound:

- AdminPages.php line 288 (finding 4) is correctly flagged — the `catch` at line 414 (getGlobalContentTypeConfig guard) is a separate catch site handling a different code path; the finder correctly treated it as intentional degraded-mode boundary (per out-of-scope observation 6).
- AdminPages.php line 574 (`catch (ParseException $e)` in a YAML-validation helper) was not flagged by the finder — reading the context shows it adds to an `$errors[]` array that is returned to a validator caller, making the error visible rather than swallowed. This exclusion is correct.
- RestController.php has three catch sites (lines 178, 228, 273); all three are represented in the findings (findings 5 and 6 cover all three).

No unaddressed candidate catch sites were identified that the finder omitted.

---

## Git Status Confirmation

Source files are strictly read-only per audit discipline. The only files created in this dispatch are the two named deliverables:
- `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/verifier-error-handling-theater.md` (this file)
- `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/process-reflection-verifier-error-handling-theater.md`

No source file was staged or modified.
