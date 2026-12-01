# Verifier Handoff — error-handling-theater
# Area: php-free-plugin
# Audit: 2026-06-11-1

## Pre-filter

Category specifies `none` — no deterministic pre-filter to re-run. Verification
performed by reading cited source files at ±10 lines of context around each
cited location.

## Summary

6 findings from the finder; all 6 verified. 0 contradicted. 0 uncertain.
No coverage gaps identified.

---

## Findings

```yaml
findings:

  - finding_id: "php-free-plugin-error-handling-theater-1"
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 35-38
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        try {
            $config = Yaml::parseFile($wceYmlPath);
        } catch (ParseException $e) {
            return;
        }
      references:
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php: constructor receives ConfigFileManager; calls isConfigured() to gate all admin UI"
        - "site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php: calls fileManager->listSections()/listPostTypes() without knowing parse failed"
    what: "ParseException from .wce.yml is swallowed silently in the ConfigFileManager constructor, leaving the object in the unconfigured state with no diagnostic surface."
    why: "When .wce.yml exists but is malformed YAML, ConfigFileManager::isConfigured() returns false, causing all admin UI to silently render the empty-state setup form — the operator has no indication a config file exists but failed to parse."
    suggested_direction: "Surface the parse failure via an admin notice (matching the pattern already used in ConfigLoader::loadSections/loadPostTypes) so the operator can distinguish a missing file from a malformed one."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file lines 35-38 match the cited_code exactly; the catch body is bare `return;` with no logging or admin notice, and `$this->configured` remains false — the swallow is confirmed."

  - finding_id: "php-free-plugin-error-handling-theater-2"
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 107-111
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;
        }
      references:
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php:140 — renderSectionsPage() calls listSections() and iterates the result; a silently omitted section gives no signal"
    what: "ParseException for individual section YAML files in listSections() is swallowed silently; the malformed file is omitted from results with no error surface."
    why: "ConfigLoader::loadSections() (the parallel method) registers an admin notice on ParseException; ConfigFileManager::listSections() does not — inconsistent and the admin config-editor surface shows no signal when a section YAML is malformed."
    suggested_direction: "Register an admin notice on ParseException in listSections(), mirroring ConfigLoader::loadSections() behaviour, so malformed files surface in the config-editor UI."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file lines 107-111 match the cited_code exactly; ConfigLoader::loadSections() (lines 375-381) calls addAdminNotice() in the equivalent catch — the asymmetry is confirmed, the swallow is real."

  - finding_id: "php-free-plugin-error-handling-theater-3"
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: 153-156
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;
        }
      references:
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php:214 — renderContentTypesPage() calls listPostTypes(); malformed files are silently omitted"
    what: "ParseException for individual post-type YAML files in listPostTypes() is swallowed silently; the malformed file is omitted from results with no error surface."
    why: "Same asymmetry as finding-2: ConfigLoader::loadPostTypes() registers an admin notice on parse failure; ConfigFileManager::listPostTypes() does not."
    suggested_direction: "Register an admin notice on ParseException in listPostTypes(), mirroring ConfigLoader::loadPostTypes() behaviour."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file lines 152-156 match the cited_code exactly (finder cited 153-156 — the try keyword is at 152, catch/continue at 154-156; the range is slightly imprecise but the evidence is accurate); ConfigLoader::loadPostTypes() (lines 407-413) calls addAdminNotice() in the equivalent catch — asymmetry confirmed."

  - finding_id: "php-free-plugin-error-handling-theater-4"
    file: site/web/app/plugins/wp-component-editor/includes/AdminPages.php
    line: 287-290
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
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
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php:439 — $initialValues is written directly into the hidden input; '{}' produces a silent blank editor"
    what: "Any exception from readFile() or configToEditor() in renderEditorPage() is swallowed and silently replaced with an empty editor state, giving the operator no indication that loading failed."
    why: "An operator opening a known-existing config file that fails to parse or transform receives a blank editor — indistinguishable from creating a new file — and any edits they save will silently overwrite the existing file with empty content."
    suggested_direction: "Surface the exception as an admin notice (error level) and render a non-editable error state rather than silently loading an empty editor."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "The finder's cited line range (287-290) is slightly imprecise — the try block spans lines 280-291 in the live file — but the cited_code block matches the live source verbatim; the catch body at lines 288-291 sets initialValues to '{}' with no logging or admin notice, and line 439 confirms the value feeds directly into the hidden input; swallow is confirmed."

  - finding_id: "php-free-plugin-error-handling-theater-5"
    file: site/web/app/plugins/wp-component-editor/includes/RestController.php
    line: 272-278
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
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
        - "site/web/app/plugins/wp-component-editor/includes/RestController.php:260-282 — handleRenderContent; no logging before returning WP_Error"
    what: "The catch block in handleRenderContent() discards the caught Throwable entirely — no error_log, no cause chaining — returning a generic 500 WP_Error with no diagnostic information."
    why: "Any exception from SectionRenderService::render() (including template errors, ConfigLoader failures, or unexpected PHP errors) disappears silently in production; the calling client receives only 'Section render failed' with no server-side trace to diagnose the failure."
    suggested_direction: "Add error_log() with the exception message and stack before returning the WP_Error, so at minimum the server-side error log records the original failure cause."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file lines 271-279 match the cited_code exactly; the catch body returns WP_Error with no error_log or cause chain — the Throwable is fully discarded. Contrast with the 'Do NOT flag' criterion: the parallel REST handlers (handlePost, handleDelete) were correctly excluded because they raise RuntimeException to a boundary handler; this catch is the boundary handler itself and still swallows the cause."

  - finding_id: "php-free-plugin-error-handling-theater-6"
    file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
    line: 401-406
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        try {
            $html = $this->renderFragmentView($templatePath, $values);
            $fragments[$id] = '<div data-section-id="' . htmlspecialchars($id) . '">'
                . $html
                . '</div>';
        } catch (\Throwable $e) {
            $fragments[$id] = '<div data-section-id="' . htmlspecialchars($id) . '" class="wce-preview-error"'
                . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
                . 'Template render failed'
                . '</div>';
        }
      references:
        - "site/web/app/plugins/wp-component-editor/includes/PreviewController.php:373-425 — renderFragments(); no logging before the catch swallows"
        - "site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php:164-171 — renderSectionInstance() already logs $e->getMessage() in the error div; the PreviewController path does not"
    what: "The catch block in renderFragments() drops the caught Throwable entirely — no logging, no exception message in the error div — producing a generic 'Template render failed' fragment."
    why: "SectionRenderService::renderSectionInstance() (the parallel render path for the REST render-content route) includes the exception message in its error div for the same failure; the fragment preview path provides less diagnostic information despite being the primary developer-facing preview surface."
    suggested_direction: "Include the exception message in the wce-preview-error div (as renderSectionInstance already does) and/or add error_log() before continuing, so preview render failures are diagnosable without server access."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file lines 396-406 match the cited_code exactly; SectionRenderService::renderSectionInstance() lines 164-171 confirm the parallel path emits htmlspecialchars($e->getMessage()) in the error div while this path emits only the literal string 'Template render failed' — the asymmetry is confirmed and the Throwable is discarded with no logging."
```

---

## Coverage Gaps

None identified. The category has no deterministic pre-filter, so coverage-gap
assessment is based on the finder's stated file set. The finder read all PHP
files in the plugin (18 files listed); no additional candidates were surfaced
during verifier reads of cited locations.
