# Finder Handoff — error-handling-theater
# Area: php-free-plugin
# Audit: 2026-06-11-1

## Pre-filter

Category specifies `none` — no deterministic pre-filter. The full source file set
was read directly: all PHP files under
`site/web/app/plugins/wp-component-editor/` excluding `dist/` and `vendor/`.

Files read:
- `wp-component-editor.php` (entry file)
- `includes/RestController.php`
- `includes/SectionRenderService.php`
- `includes/ConfigLoader.php`
- `includes/ConfigFileManager.php`
- `includes/AdminPages.php`
- `includes/ConfigFormHandler.php`
- `includes/PreviewController.php`
- `includes/ClipboardRepository.php`
- `includes/SectionRenderer.php`
- `includes/PostMeta.php`
- `includes/MetaBox.php`
- `includes/AssetLoader.php`
- `includes/helpers.php`
- `includes/ExtensionRegistryImpl.php`
- `includes/ClipboardTable.php`
- `includes/ConfigTransformer.php`
- `includes/Migrations/Path.php`

PHPUnit test files under `tests/` were also noted for context (not flagged per
the "Do NOT flag" rules for test helpers).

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

---

## Non-Findings (Do NOT flag, with rationale)

- **RestController::handlePost lines 176-184** — `catch (\RuntimeException $e) { return new \WP_Error(..., ['status' => 500]); }` — this is intentional boundary-level REST error containment. The RuntimeException carries the error upward to the boundary where it becomes a structured HTTP response. Not theater.
- **RestController::handleDelete lines 226-233** — same boundary-level REST containment. Not theater.
- **ConfigLoader constructor lines 22-25** — `catch (ParseException $e) { return; }` — the ConfigLoader silently degrades to empty state on .wce.yml parse failure. However, unlike ConfigFileManager, ConfigLoader *does* register admin notices for individual section/post-type parse failures (lines 377-381, 410-414). The constructor-level silent-empty is a legitimate "no config = degrade gracefully" contract, and AdminPages.php checks `configFileManager->isConfigured()` before rendering the empty state. The ConfigFileManager version (finding-1) is flagged because ConfigFileManager is also the admin write/manage path where silent degradation causes operators to overwrite data.
- **ConfigFormHandler::handleSubmission lines 81-87** — structured `catch (\InvalidArgumentException)` and `catch (\RuntimeException)` that call `redirectWithError()` — this is proper boundary-level error surfacing via admin notice redirect. Not theater.
- **AdminPages::handleAction lines 981-1003** — `catch (\Exception $e) { $redirectUrl = add_query_arg(['notice' => 'error', ...]) }` — structured error-to-notice propagation. Not theater.
- **MetaBox::render lines 51-55** / **AdminPages::renderEditorPage lines 411-416** — `catch (\RuntimeException $e) { $globalSectionsEnabled = false; }` — the RuntimeException from getGlobalContentTypeConfig() signals that global.yaml is present but invalid. Setting the feature flag to false is an intentional documented degradation ("Treat malformed global.yaml the same as absent"). The comment documents the intent explicitly. Not theater.
- **SectionRenderService::renderSectionInstance lines 164-171** — `catch (\Throwable $e) { return '<div class="wce-preview-error"...>' . $e->getMessage() . '</div>'; }` — the exception message IS included in the error div. This is intentional preview-mode error decoration, not silent swallowing. Not theater.
- **PreviewController::renderFragmentView lines 447-451** — `throw new \LogicException(...)` — this is a correctly documented assertion guard, not swallowing. Not theater.
- **RestController lines 262-265** — `throw new \LogicException(...)` for null SectionRenderService — correctly documented DI assertion guard. Not theater.

---

## Out-of-scope observations

- **ConfigLoader constructor (lines 22-25) asymmetry**: ConfigLoader's constructor also silently swallows `.wce.yml` ParseException, but for a read-only data consumer this is arguably acceptable degradation. The ConfigFileManager version (finding-1) is higher severity because ConfigFileManager is also the write path; operators may save new configs against a broken config context. This cross-class asymmetry is a potential inconsistent-patterns finding for the inconsistent-patterns finder on the same area.

- **AssetLoader constructor (lines 13-14)**: `json_decode(file_get_contents($manifestPath), true)` — no error handling for a malformed manifest. If `manifest.json` exists but is invalid JSON, `$this->manifest` is set to `null` (json_decode returns null) and `enqueue()` silently no-ops. This is silent-fallback-on-error but the fallback (no assets enqueued) is a legitimate degradation for a corrupted build artifact. Borderline; not flagged.
