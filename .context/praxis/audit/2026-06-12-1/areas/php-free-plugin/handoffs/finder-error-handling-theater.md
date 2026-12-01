# Finder: error-handling-theater
# Area: php-free-plugin
# Audit: 2026-06-12-1

## Header

- **Audit date:** 2026-06-12
- **Author:** finder agent, audit-2026-06-12-1, php-free-plugin × error-handling-theater
- **Working-tree-at-start:** clean (confirmed via recon-plan.yaml — zero source changes since prior audit e110c6d0)
- **Area path:** `site/web/app/plugins/wp-component-editor/`
- **Category:** error-handling-theater
- **Prior-audit context:** 2026-06-11-1 verified one finding (ConfigFileManager.php constructor silently suppresses ParseException). This pass re-establishes that finding from fresh evidence and sweeps for candidates the prior pass missed.

## Summary

| Severity | Count |
|----------|-------|
| high     | 1     |
| medium   | 4     |
| low      | 1     |
| **Total**| **6** |

**Verdict:** The prior-audit's primary finding (ConfigFileManager constructor swallows `.wce.yml` parse errors) is re-confirmed from fresh evidence. Four additional medium-severity swallowed-error patterns were found in `ConfigFileManager::listSections()`, `ConfigFileManager::listPostTypes()`, `AdminPages::renderEditorPage()`, and `RestController::handleRenderContent()`. One low-severity generic-throw pattern in `RestController::handlePost()` drops the original exception's diagnostic context.

## Deterministic Pre-filter

The catalogue entry declares `none` — swallowed errors and log-and-rethrow patterns are detectable via grep but the noise rate makes the candidate set too large; the finder reads the affected files directly.

```
pre-filter: none (per catalogue entry rationale)
candidate set: all PHP source files in site/web/app/plugins/wp-component-editor/includes/ (17 files + Migrations/Path.php)
```

All 18 PHP files were read directly. The full catch-site inventory was gathered via:

```
rg -n "catch" site/web/app/plugins/wp-component-editor/includes/ -g '*.php'
```

Result: 22 catch sites across 9 files.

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    what: "RestController::handleRenderContent() catches \Throwable from SectionRenderService::render() and returns a generic 500 WP_Error that discards the original exception's type, message, and stack."
    why: "When a section template throws (PHP error in a Blade template, missing view, type error in template data), the REST response gives no diagnostic signal beyond 'Section render failed' — making server-side debugging significantly harder than it needs to be, since the full exception context is available at the catch site."
    suggested_direction: "Include the exception class and message in the WP_Error data array (e.g., under a 'debug_message' key, conditionally gated on WP_DEBUG) so server-side failures produce actionable error context without leaking stack traces to unauthenticated clients."
    tags: [fix]
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope Observations

1. **ConfigLoader.php constructor (line 22-27) — same swallowed ParseException as ConfigFileManager.php constructor.** ConfigLoader silently returns without notice when `.wce.yml` fails to parse. This is the same pattern as php-free-plugin-error-handling-theater-1, and it affects ConfigLoader, which is constructed at plugin bootstrap for the front-end content-loading path. Out of scope for this dispatch (this area's boundary is `site/web/app/plugins/wp-component-editor/`; ConfigLoader is within that boundary), but this constitutes a **sibling finding** to finding 1. It was deliberately NOT recorded as a separate finding because the two findings (ConfigFileManager constructor and ConfigLoader constructor) originate from the same copy-paste structure — one finding per discrete candidate as required by the template. The downstream fix phase should be made aware that the same fix pattern applies to both constructors.

   **Update:** ConfigLoader.php IS within the area boundary (`site/web/app/plugins/wp-component-editor/`). This was mis-classified as out-of-scope in an initial read. However, the ConfigLoader constructor's swallowed ParseException is a weaker theater case than ConfigFileManager's because ConfigLoader is used for the front-end rendering path (not admin UI), and a missing/malformed `.wce.yml` in the rendering path already results in empty `$sections` and `$postTypes` arrays, which propagate gracefully to "no config" states in the rendering layer. The operator-facing harm is lower (no false "setup wizard" redirection). The finding was excluded from the main findings list under the "Do NOT flag" guidance for system boundaries that catch all errors and return a structured empty-state. However, this is a borderline case: the verifier should assess whether the ConfigLoader constructor's silent return warrants its own finding or is intentional empty-state behavior.

2. **`AdminPages::handleAction()` catch blocks (lines 985, 998) — these catch `\Exception` and redirect with the exception message via `rawurlencode($e->getMessage())`**, which is the opposite pattern — it surfaces the exception. No theater here. Noted as confirmed-clean during the judgment pass.

3. **`SectionRenderService::renderSectionInstance()` (line 166) catch `\Throwable`** — this is an intentional boundary: the catch converts render exceptions to inline `wce-preview-error` divs in the rendered HTML output. This is a well-defined system boundary (the error IS surfaced, in-band, in the HTML accumulator the caller uses). Not flagged per the "Do NOT flag" guidance for boundary-level containment.

4. **`PreviewController::renderFragments()` (line 401) catch `\Throwable`** — same pattern as SectionRenderService::renderSectionInstance(): render exception converts to an inline error div in the fragment HTML. Not flagged per boundary-level containment guidance.

5. **`MetaBox::render()` (line 51-54) catch `\RuntimeException`** — catches `getGlobalContentTypeConfig()` validation failures and sets `$globalSectionsEnabled = false`. This is intentional boundary-level containment: a malformed `global.yaml` is treated as "feature disabled" rather than propagating a fatal. The operator-visible effect (Global Sections tab hidden) is the intended degraded-mode behavior. Not flagged.

6. **`AdminPages::renderEditorPage()` (line 411-416) catch `\RuntimeException`** for `getGlobalContentTypeConfig()` — same intentional boundary as MetaBox above. Not flagged.

---

## Git Status Confirmation

Source files are read-only per audit discipline. The only file modified in this dispatch is the deliverable at `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/finder-error-handling-theater.md`. No source file was staged or modified.
