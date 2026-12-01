# Generator result: pds-1-4 (iteration 1)

## What was implemented

Every Plugin Check baseline row assigned to pds-1-4 (30 `fix` rows, 18 `annotate` rows, 263 findings) is resolved. The after-run of the exact `pcp-baseline.md` command lines reports **3 `plugin_repo` ERRORs (was 188) and 1 WARNING (was 78)**. All four remaining findings are rows owned by other tasks: B004, B005 and B044 are `strip:pds-3-1`, and B043 is `readme:pds-4-2`. Pass C (sek-core `src/`) went from 2 findings to 0. No `escalate:human` rows exist, and no row was dispositioned `skip`.

Summary of the work:

- **ABSPATH guards (29 files).** I added the `helpers.php` guard form to the 24 `includes/**` class files and the 5 `packages/sek-core/src/**` files. It sits after the `namespace` line and after any `use` imports, so `declare(strict_types=1)` stays the first statement. Each guard has one blank line before and after it. The insertion was scripted (`guards.py` in the scratchpad), then the result was checked with the sweep below and by both PHPUnit suites, which load every class.
- **Known items:**
  - `AdminPages::emitCollisionWarning()` now calls `wp_trigger_error(__METHOD__, <same message>)`. The method is still `protected` and its docblock was reworded.
  - `ArrayRegistry::get()` no longer calls `error_log()`. The `isDebug()` throw and the `return $key` sentinel stay, and the docblocks were updated. The thrown key is now `esc_html()`'d, which resolves B052.
  - The `handleAction()` reads are now sanitised. `action` goes through `sanitize_key(wp_unslash())` because it is a fixed slug. `_wpnonce` goes through `sanitize_text_field(wp_unslash())` before `wp_verify_nonce`. `file` goes through `sanitize_text_field(wp_unslash())` with **no `urldecode`**. Both `message` reads also lost `urldecode`.
  - The `PreviewController` nonce header is now sanitised.
  - The `MetaBox` empty state is now `esc_html()`'d.
  - Every data island now uses `wp_json_encode`.
  - Line-scoped, justified `phpcs:ignore` annotations were added.
- **Strings.php (B001/B002/B003).**
  - All 108 `self::DOMAIN` arguments are now the literal `'section-editor-kit'`. The constant is gone and the docblock explains why.
  - 15 `/* translators: */` comments were added.
  - The 8 multi-placeholder msgids now use numbered placeholders (`%1$s`…). This is the one msgid change, recorded as **D1, for a human to confirm**.
- **Line-number drift.** Every baseline line below is pre-guard. Each insertion shifted the file by +4, and the annotations shifted lines further. I located every site by its identifier (lesson `handoff-runtime-read`). I re-read `AssetLoader.php` live after pds-1-3's `enqueueFonts()` edit.

### Design decisions worth knowing

1. **I fixed the data islands (B018, B030) instead of annotating them.** WPCS lists `wp_json_encode` (and `json_encode`) as an escaping function when called inline in the `echo`. Its source is `EscapingFunctionsTrait`. So `echo '<script type="application/json" data-config>' . wp_json_encode($x, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>'` reports nothing, and no suppression is needed. The output is byte-identical: the same flags are used, and `wp_json_encode` only differs from `json_encode` when encoding fails.
2. **I fixed the ClipboardRepository interpolations (B039, B040) with the `%i` identifier placeholder instead of annotating them.** `%i` is available from WordPress 6.2, below the 6.7 floor. `FROM {$table}` became `FROM %i` with `$table` passed to `prepare()`, so neither warning fires and nothing is suppressed. The DirectQuery/NoCaching rows (B037/B038) are still annotated, since this custom table has no core API.
3. **B017 uses `wp_kses_post()` around `DocsHelpTabs::renderTipParagraph()`.** The helper already escapes every dynamic part. `wp_kses_post` keeps `a[href|target|rel]`, so the output is unchanged, and the existing hub-vs-Help-tab assertions pass.
4. **B019: escaping moved to the echo.** The `esc_html()` calls on the `Strings::get()` args in `renderFieldTypeLoadErrors()` were removed. The composed message is now escaped once, at the `echo`. That also escapes the translated format text, which was previously unescaped.
5. **B022: I dropped the `@chmod($configPath, 0644)` call** rather than adding `WP_Filesystem`. The baseline offered "remove if the default mode satisfies it". `ConfigFileManager` writes every other config YAML with no chmod, so `.sek.yml` now follows the same host default. `mkdir(…, 0755, true)` became `wp_mkdir_p()` (B013/B023), which is recursive and inherits the parent directory's permissions.
6. **Exception escaping (B008, B012, B026, B027, B041, B042, B052).** Only the dynamic parts are escaped: `'…: ' . esc_html($x)`. Static message text stays byte-identical, so tests that pin exact messages still match. `ConfigLoader`'s migration-conflict throw passes a `Strings::get()` result, which the sniff cannot see into, so the whole message is `esc_html()`'d. Its test now expects `&quot;` (see D3). Two `ConfigFileManager` throws were still flagged after the fix for their third argument `$e`, the chained previous exception. That argument is never output, so those two findings are annotated (B012 is split into two sweep rows).
7. **`PreviewController` JSON responses.** No baseline row covers them: Plugin Check's ruleset excludes `json_encode` and treats it as escaping. I still switched all 10 `echo json_encode([...])` calls to `wp_json_encode` for consistency with the rest of the class, which already uses `wp_json_encode`. The output is byte-identical when encoding succeeds. The `json_decode(json_encode($parsed), false)` round-trip in `AdminPages::scanFieldTypesDirectory()` is left as is: it builds Opis's object graph and is never output.
8. **Annotation placement is not always the call line.** `MissingVersion` is reported on the line of the `null` version argument, not the `wp_enqueue_script(` line. The first after-run showed my annotation above the call was not honoured, so I moved the `// phpcs:ignore` to its own line just before `null,`, inside the argument list.
9. **Plugin Check honours `phpcs:ignore` (pds-1-1's open question).** Direct evidence: the ERROR-type annotated rows B015, B032 and B034 are gone from the after-run with only the comment added. The two `ConfigFileManager` chained-`$e` ERRORs appeared in an interim run, then disappeared when the only change was the comment line. `AssetLoader`'s `MissingVersion` stayed while the comment was on the wrong line and disappeared once it moved. So the annotate path needs no code fallback.

### Bootstrap-global rename decision

**No rename.** `pcp-baseline.md` §5 records that Plugin Check 2.1.0 reports no prefixing finding of any severity (the scanner infers an empty prefix list). The after-run also reports none. So the bootstrap globals (`$configLoader` and siblings) are not a `plugin_repo` ERROR, and the conditional rename does not apply. No PRO, theme or `commands.json` file was touched.

## Files changed

The ABSPATH guard was the only change in 15 files:

- `packages/sek-core/src/Contracts/{ExtensionRegistry,FieldType,Table}.php`
- `packages/sek-core/src/ValueObjects/FieldTypeImpl.php`
- `site/web/app/plugins/section-editor-kit/includes/{ClipboardTable,ConfigTransformer,DemoShortcodes,DocsHelpTabs,DocsLinks,ExtensionRegistryImpl,RestController,SectionDataSanitizer,SectionRenderer,Settings}.php`

These files have the guard plus the changes listed:

- `/data/projects/wp-component-editor/packages/sek-core/src/Support/ArrayRegistry.php`: drops `error_log`; the thrown key is `esc_html()`'d; docblocks updated.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php`:
  - `wp_trigger_error` in `emitCollisionWarning()`.
  - `handleAction()` sanitisation, with no double decode.
  - `renderAdminNotices()` `message` with no double decode.
  - Inline `wp_json_encode` data islands and the `(string) wp_json_encode` initial value.
  - `wp_kses_post` on the hub tips.
  - Load-error message escaped at the echo.
  - `$postAction` escaped at the echo.
  - chmod removed; `wp_mkdir_p`.
  - 7 `NonceVerification.Recommended` annotations.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php`: 2 `MissingVersion` annotations. I also corrected a stale "(lines 32–38)" reference in a comment, which my guard made wrong.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php`: `%i` table placeholder in 5 queries; esc_html on `last_error` in 3 exceptions; 10 DirectQuery/NoCaching annotations; class docblock note.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php`: esc_html on dynamic exception parts at 12 sites; 2 chained-`$e` annotations; `wp_mkdir_p` ×3; `wp_delete_file`; `rename` annotation.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php`: `message` with no double decode; `sek_config_data` InputNotSanitized annotation; 3 NonceVerification.Recommended annotations and 1 NonceVerification.Missing annotation.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php`: escaped exception parts (2 handle interpolations; the migration-conflict message).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php`: link markup moved to escaped echoes; 2 NonceVerification annotations.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`: 3 escaped exceptions; `wp_delete_file`; 6 SlowDBQuery annotations.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/MetaBox.php`: `esc_html` on the empty state; `esc_attr` moved to the echo for `data-post-type` and the `sek_data` value; inline `wp_json_encode` islands.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Migrations/Path.php`: escaped exception part.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PostMeta.php`: `sek_data` InputNotSanitized annotation and explanatory comment.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PreviewController.php`: `wp_parse_url`; nonce header sanitised; 2 `echo $html` annotations; 1 NonEnqueuedScript annotation; `json_encode` → `wp_json_encode` ×10.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php`: escaped exception part.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php`: literal text domain ×108; `DOMAIN` constant removed; 15 translators comments; 8 numbered-placeholder msgids.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`: regenerated by `make make-pot`. The diff is `#:` references, 15 `#.` translator lines and the 8 B003 msgids. The pro `.pot` is byte-unchanged.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php`: the non-debug test no longer asserts a log line. It is renamed `test_unknown_key_returns_key_sentinel_when_not_debug`, and a new test `test_unknown_key_exception_message_escapes_the_key` was added.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigLoaderTest.php`: the migration-conflict expectations are now `&quot;hero&quot;` / `&quot;b&quot;`.

## Sweep table

Baseline rows are taken from `pcp-baseline.md` §4, with their pre-guard line numbers.

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| B001 `includes/Strings.php`:91…511 (108) `WordPress.WP.I18n.NonSingularStringLiteralDomain` | Text domain passed as `self::DOMAIN` | `Strings.php` (constant private, used only in-class; `rg DOMAIN` in includes/tests found no other use) | fix | All 108 args are the literal `'section-editor-kit'`; constant removed. No msgid changed (make-pot uses `--ignore-domain`) |
| B002 `includes/Strings.php`:199–203,231,232,234,254,256,258,260,265,285,387 (15) `WordPress.WP.I18n.MissingTranslatorsComment` | Placeholder strings with no translators comment | WPCS `I18nSniff::check_for_translator_comment()` (comment must sit on the line before the call) | fix | 15 `/* translators: … */` comments on the line before each call; they appear as `#.` lines in the `.pot` |
| B003 `includes/Strings.php`:231,232,234,254,256,258,260,266 (8) `WordPress.WP.I18n.UnorderedPlaceholdersText` | Multiple unordered `%s` | The closures' `sprintf` arg order | fix | Numbered placeholders, args kept in order, so `sprintf` output is unchanged. Changes 8 msgids (**D1**) |
| B006 `includes/DemoContentHandler.php`:109,114 (4) `WordPress.Security.NonceVerification.Recommended` | `$_GET['page']`/`['notice']` reads in `renderAdminNotice()` | `renderAdminNotice()`: page compared to `REDIRECT_PAGE`, notice to a whitelist, payload from a per-user transient | annotate | Read-only selectors, sanitized, no state change; import/remove handlers verify their own nonces |
| B007 `includes/DemoContentHandler.php`:160 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$link` markup concatenated unescaped | `renderImportedNotice()` link builder | fix | Link echoed in pieces with `esc_url($permalink)` / `esc_html(label)` at output; bytes unchanged |
| B008 `includes/DemoImporter.php`:202,548,555 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | `$pageId->get_error_message()`, `self::FIXTURE_PATH` in messages | Throw sites; `DemoContentHandler` shows the message via `esc_html` (no double-encode) | fix | Dynamic parts `esc_html()`'d |
| B009 `includes/DemoImporter.php`:341 `WordPress.WP.AlternativeFunctions.unlink_unlink` | `@unlink($tempFile)` | `importAttachments()` temp-file cleanup | fix | `wp_delete_file($tempFile)` |
| B010 `includes/DemoImporter.php`:362,459,483,506,527 (5) `WordPress.DB.SlowDBQuery.slow_db_query_meta_key` | `meta_key` query args | `findAttachmentBySourceUrl()` (posts_per_page 1), `deleteMarked*()` | annotate | Admin-only, one run per admin click; indexed meta_key; marker matches only importer rows / lookup capped at 1 |
| B011 `includes/DemoImporter.php`:363 `WordPress.DB.SlowDBQuery.slow_db_query_meta_value` | `meta_value` query arg | `findAttachmentBySourceUrl()` | annotate | Same admin-only one-shot importer; paired with the indexed `_source_url` key, capped at one row |
| B012 `includes/ConfigFileManager.php`:195,233,251,266,296,323,336,341,348,362,370,446 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (message parts) | `$path`/`$e->getMessage()`/`$scopeDir`/`$type` interpolated | Throw sites; consumers `ConfigFormHandler::redirectWithError()` and `AdminPages::handleAction()` → URL → `sanitize_text_field` → `esc_html` (no double-encode) | fix | Every dynamic part `esc_html()`'d; static text (`".."` etc.) byte-identical, so `ConfigFileManagerTest` still matches |
| B012 (part) `includes/ConfigFileManager.php`:195,266 (now :200,:272) `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (`$e` third arg) | Chained previous exception passed to `RuntimeException` | Interim after-run flagged column 104 = the third argument | annotate | Message text is escaped; `$e` is the chained previous exception object, never output |
| B013 `includes/ConfigFileManager.php`:217,277,301 `WordPress.WP.AlternativeFunctions.file_system_operations_mkdir` | `mkdir($dir, 0755, true)` | `writeFile`/`duplicateFile`/`renameFile` (return value never checked) | fix | `wp_mkdir_p($dir)` |
| B014 `includes/ConfigFileManager.php`:236 `WordPress.WP.AlternativeFunctions.unlink_unlink` | `unlink($absolutePath)` | `deleteFile()` (path from `validatePath`) | fix | `wp_delete_file()` |
| B015 `includes/ConfigFileManager.php`:304 `WordPress.WP.AlternativeFunctions.rename_rename` | `rename($absoluteOld, $absoluteNew)` | `renameFile()`: **not** a temp-file swap as the baseline reason says; it moves a config when the editor changes its path; both paths pass `validatePath()` | annotate | Move confined to the theme's config dir; `WP_Filesystem_Direct::move()` calls `rename()` itself; copy+delete could leave both or neither file. Plugin Check honoured it (ERROR gone) |
| B016 `includes/AdminPages.php`:133,337,338,339,814,1075,1084 (14) `WordPress.Security.NonceVerification.Recommended` | `$_GET` `type`/`path`/`action`/`page`/`notice`/`message` | `filterSubmenuFile()`, `renderEditPage()`, `renderFieldTypeLoadErrors()`, `renderAdminNotices()` | annotate | Read-only routing/display params, all sanitized, no state change; saves go to admin-post handlers that verify nonces |
| B017 `includes/AdminPages.php`:314 (2) `WordPress.Security.EscapeOutput.OutputNotEscaped` | `echo DocsHelpTabs::renderTipParagraph()` | `DocsHelpTabs::renderTipParagraph()` (esc_html tip/label, esc_url href) | fix | `echo wp_kses_post(...)`; allows `a[href,target,rel]`, so output is unchanged |
| B018 `includes/AdminPages.php`:426,467,516 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$editorConfigJson`/`$cmsJson` echoed into `<script type="application/json">` | WPCS `EscapingFunctionsTrait` lists `wp_json_encode` | fix | `wp_json_encode(…, JSON_HEX_TAG\|JSON_HEX_AMP)` inline at the echo; no suppression needed (baseline said annotate, see D2). The `data-field-types` island was switched too |
| B019 `includes/AdminPages.php`:859 `WordPress.Security.EscapeOutput.OutputNotEscaped` | Composed `$message` echoed raw | `renderFieldTypeLoadErrors()`; args were pre-escaped | fix | Arg-level `esc_html` removed; `esc_html($message)` at the echo (also escapes the translated format text) |
| B020 `includes/AdminPages.php`:1051,1062 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$postAction` escaped at assignment | `renderDemoContentPanel()` | fix | Assignment is the raw `admin_url()`; `esc_url()` at both echoes |
| B021 `includes/AdminPages.php`:775 `WordPress.PHP.DevelopmentFunctions.error_log_error_log` | Production `error_log()` | `emitCollisionWarning()`; test overrides in `AdminPagesTest`/`AdminPagesFieldTypeLoaderTest` | fix | `wp_trigger_error(__METHOD__, <same message>)`; method stays protected; docblock reworded |
| B022 `includes/AdminPages.php`:970 `WordPress.WP.AlternativeFunctions.file_system_operations_chmod` | `@chmod($configPath, 0644)` | `handleCreateConfig()` write path; `ConfigFileManager` writes YAML with no chmod | fix | chmod removed; host default file mode, the same as every other config file the plugin writes |
| B023 `includes/AdminPages.php`:978,982 `WordPress.WP.AlternativeFunctions.file_system_operations_mkdir` | `mkdir(…, 0755, true)` | `handleCreateConfig()` step 7 (non-fatal, unchecked) | fix | `wp_mkdir_p()` |
| B024 `includes/AdminPages.php`:1084,1091,1097,1105 `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` | Raw `action`/`_wpnonce`/`file`; `urldecode`-wrapped `message` | Link builders `renderSectionsPage()`/`renderContentTypesPage()` (`urlencode($path)` once); `handleCreateConfig()` (`urlencode($msg)` once); `handleAction()` (`rawurlencode` via `add_query_arg`) | fix | `action` → `sanitize_key(wp_unslash())` (fixed slug); `_wpnonce` → `sanitize_text_field(wp_unslash())`; `file`/`message` → `sanitize_text_field(wp_unslash())`, with `urldecode` dropped because the value is encoded once and PHP decodes once |
| B025 `includes/AdminPages.php`:1091,1097,1105 `WordPress.Security.ValidatedSanitizedInput.MissingUnslash` | No `wp_unslash` | Same sites | fix | `wp_unslash()` added (same edits as B024) |
| B026 `includes/Migrations/Path.php`:32 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | `"invalid dotted path: {$s}"` | `dottedToPath()`; `PathTest` pins `.foo`/`foo.` | fix | `'invalid dotted path: ' . esc_html($s)` |
| B027 `includes/ConfigLoader.php`:292,337,457 (5) `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | Interpolated `{$handle}`; `Strings::get('migrationConflict', …)` | Throws escape the bootstrap's `new ConfigLoader()` uncaught | fix | Handles `esc_html()`'d; migration-conflict message wrapped in `esc_html()`; `ConfigLoaderTest` expectation updated (D3) |
| B028 `includes/MetaBox.php`:61 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `Strings::get('noConfigFoundForPostType')` echoed | `MetaBox::render()` | fix | `esc_html()` at the echo |
| B029 `includes/MetaBox.php`:71 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$postType` escaped at assignment | `MetaBox::render()` | fix | `esc_attr($post->post_type)` at the echo |
| B030 `includes/MetaBox.php`:72,114 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$configJson`/`$cmsJson` islands | WPCS escaping-function list | fix | Inline `wp_json_encode(…, JSON_HEX_TAG\|JSON_HEX_AMP)`; no suppression (baseline said annotate, see D2) |
| B031 `includes/MetaBox.php`:115 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `$savedValue` escaped at assignment, single-quoted attr | `esc_attr` encodes `'` as `&#039;`; React reads the attribute via the DOM | fix | `esc_attr($this->postMeta->load(...))` at the echo; bytes unchanged |
| B032 `includes/PreviewController.php`:148,220 `WordPress.Security.EscapeOutput.OutputNotEscaped` | `echo $html` | `renderTemplate()` (Sage `view()->render()` / classic `load_template`) plus `injectDetectionWarnings()`/`injectPreviewScripts()` (esc_url / wp_json_encode) | annotate | Complete theme-rendered HTML document; escaping would print it as text. Honoured (ERROR gone) |
| B033 `includes/PreviewController.php`:306 `WordPress.WP.AlternativeFunctions.parse_url_parse_url` | `parse_url(admin_url())` | `injectPreviewScripts()` | fix | `wp_parse_url()` |
| B034 `includes/PreviewController.php`:321 `WordPress.WP.EnqueuedResources.NonEnqueuedScript` | Module `<script>` string | `injectPreviewScripts()` (`str_replace` before `</body>` on rendered HTML) | annotate | Injected after `wp_footer()` has run, so the enqueue API cannot place it; URL `esc_url()`'d. Honoured (ERROR gone) |
| B035 `includes/PreviewController.php`:681 `WordPress.Security.ValidatedSanitizedInput.MissingUnslash` | `$_SERVER['HTTP_X_WP_NONCE']` | `getNonceHeader()` | fix | `wp_unslash()` |
| B036 `includes/PreviewController.php`:681 `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` | Same | Same | fix | `sanitize_text_field(wp_unslash(...))` behind `isset()` |
| B037 `includes/ClipboardRepository.php`:63,127,130,139,147,156,165,177,185,210 (10) `WordPress.DB.DirectDatabaseQuery.DirectQuery` | Direct `$wpdb` calls | Repository (custom table `sek_clipboard`, transaction) | annotate | Plugin-owned table with no core API; transaction-control statements are static |
| B038 `includes/ClipboardRepository.php`:63,127,130,139,147,156,177,185,210 (9) `WordPress.DB.DirectDatabaseQuery.NoCaching` | Uncached calls | Same | annotate | Per-user clipboard rows change on every copy/paste; writes and transaction statements return no cacheable data |
| B039 `includes/ClipboardRepository.php`:63,130,139,147,210 (5) `PluginCheck.Security.DirectDB.UnescapedDBParameter` | `$table` interpolated | `$table = $wpdb->prefix . 'sek_clipboard'` | fix | `FROM %i` with `$table` as a prepare arg (WP 6.2+); no suppression (baseline said annotate, see D2) |
| B040 `includes/ClipboardRepository.php`:66,132,141,149,212 (5) `WordPress.DB.PreparedSQL.InterpolatedNotPrepared` | `{$table}` in SQL | Same | fix | Same `%i` change |
| B041 `includes/ClipboardRepository.php`:158,179,220 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | `$wpdb->last_error` in messages | `RestController` catch sites return generic messages | fix | `esc_html($wpdb->last_error)` |
| B042 `includes/SectionRenderService.php`:260 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | `$templatePath` in message | `renderClassic…` throw; caller `htmlspecialchars()` (path chars are constrained) | fix | `esc_html($templatePath)` |
| B045 `includes/PostMeta.php`:56 `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` | `wp_unslash($_POST['sek_data'])` | `PostMeta::save()`: nonce + `edit_post`; `json_decode` (invalid rejected); `SectionDataSanitizer::sanitize()`/`conservativeSanitize()` for users without `unfiltered_html`; MetaBox `esc_attr` on output | annotate | Raw JSON; `sanitize_text_field` would corrupt it; sanitized per field downstream (scalar-payload caveat under Coordination notes) |
| B046 `includes/ConfigFormHandler.php`:44 `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` | `wp_unslash($_POST['sek_config_data'])` | `handleSubmission()`: nonce + `manage_options`; `json_decode` (invalid rejected); `ConfigTransformer::editorToConfig()` rebuilds from a fixed key whitelist; written only via `Yaml::dump()` | annotate | Raw JSON; reason states the real downstream (no separate "validation path" exists, so the baseline wording was imprecise) |
| B047 `includes/ConfigFormHandler.php`:117 `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` | `urldecode` wrapper on `message` | `redirectWithError()` (`rawurlencode` once) | fix | `urldecode` dropped (double decode); `sanitize_text_field(wp_unslash())` |
| B048 `includes/ConfigFormHandler.php`:107,112,117 (6) `WordPress.Security.NonceVerification.Recommended` | `page`/`notice`/`message` reads | `renderAdminNotice()` | annotate | Read-only gate/notice/display text, sanitized and escaped, no state change |
| B049 `includes/ConfigFormHandler.php`:127 (2) `WordPress.Security.NonceVerification.Missing` | `$_POST['sek_config_type']` in `redirectWithError()` | Only callers are inside `handleSubmission()` after the nonce/capability checks | annotate | Value only picks the redirect list page |
| B050 `includes/AssetLoader.php`:43,160 `WordPress.WP.EnqueuedResourceParameters.MissingVersion` | `null` version for Vite ESM bundles | `AssetLoader::enqueue()`/Yoast enqueue rationale comment | annotate | `?ver=` creates a second module URL and double-loads React; content hash busts the cache. Annotation placed on the `null` arg line, where the sniff reports |
| B051 `includes/AssetLoader.php`:85 `WordPress.WP.EnqueuedResourceParameters.MissingVersion` | Google Fonts enqueue unversioned | pds-1-3 `generator-result-1.md`; live `enqueueFonts()` uses `SEK_VERSION` | resolved-by-pds-1-3 | Absent from the after-run |
| (pds-1-2 rows) | None: `pcp-baseline.md` tally `fix:pds-1-2` = 0 | pds-1-2 `generator-result-1.md` §Step 0 | resolved-by-pds-1-2 | No row to resolve; Plugin Check does not detect the dist upsell strings |
| (escalate:human rows) | None: tally `escalate:human` = 0; after-run has no prefixing finding | `pcp-baseline.md` §5 + after-run | already-guarded | No `escalate:human` row exists and nothing was escalated; listed only to show the category was checked |
| B052 `packages/sek-core/src/Support/ArrayRegistry.php`:49 `WordPress.Security.EscapeOutput.ExceptionNotEscaped` | `{$key}` in `OutOfBoundsException` | `ArrayRegistry::get()`; `ArrayRegistryTest` | fix | `'Unknown registry key: ' . esc_html($key)`; new test pins the escaping |
| B053 `packages/sek-core/src/Support/ArrayRegistry.php`:52 `WordPress.PHP.DevelopmentFunctions.error_log_error_log` | Production `error_log` | Same | fix | Removed; the `isDebug()` throw and the `return $key` sentinel stay; docblocks reworded; test adjusted (D3) |
| Known item: `json_encode` data islands (no baseline row) | `json_encode` at the `<script>`/attr sites | `rg -n '\bjson_encode\(' includes` | fix | AdminPages (4 islands + `sek_config_data` value), MetaBox (2): `wp_json_encode`, same flags; false-on-failure behaviour unchanged (echo/esc_attr of false → '') |
| Known item: `PreviewController` `echo json_encode([...])` ×10 (no baseline row) | JSON HTTP responses | Plugin Check ruleset excludes `json_encode`; rest of the class uses `wp_json_encode` | fix | Switched to `wp_json_encode` for consistency; identical bytes on success |
| Known item: `AdminPages::scanFieldTypesDirectory()` `json_decode(json_encode($parsed), false)` | Array→object round-trip for Opis | Not an output site | already-guarded | Not output; Plugin Check reports nothing; left as is |
| Known item: `ClipboardTable::install()` `CREATE TABLE {$table}` (no baseline row) | Constant table interpolation | Plugin Check reports nothing (`dbDelta()` is not a `$wpdb` method; `CREATE TABLE` is warn-only in DirectDB) | already-guarded | No finding, so no annotation (a suppression with nothing to suppress is noise) |
| Bootstrap globals `section-editor-kit.php` `$configLoader` et al. | Unprefixed globals | `pcp-baseline.md` §5 + after-run (no prefixing finding) | already-guarded | No `plugin_repo` ERROR, so the conditional rename does not apply; nothing renamed |
| ABSPATH guard: `packages/sek-core/src/Contracts/ExtensionRegistry.php` | No direct-access guard | `helpers.php` guard form; `declare` first | fix | Guard after `namespace` |
| ABSPATH guard: `packages/sek-core/src/Contracts/FieldType.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `packages/sek-core/src/Contracts/Table.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `packages/sek-core/src/Support/ArrayRegistry.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `packages/sek-core/src/ValueObjects/FieldTypeImpl.php` | Same | Same | fix | Guard after `namespace` + `use` |
| ABSPATH guard: `includes/AdminPages.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/AssetLoader.php` | Same | Live read after pds-1-3 | fix | Guard after `namespace` |
| ABSPATH guard: `includes/ClipboardRepository.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/ClipboardTable.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/ConfigFileManager.php` | Same | Same | fix | Guard after `namespace` + `use` |
| ABSPATH guard: `includes/ConfigFormHandler.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/ConfigLoader.php` | Same | Same | fix | Guard after `namespace` + `use` |
| ABSPATH guard: `includes/ConfigTransformer.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/DemoContentHandler.php` | Same | Same | fix | Guard after `namespace` (`declare` first) |
| ABSPATH guard: `includes/DemoImporter.php` | Same | Same | fix | Guard after `namespace` (`declare` first) |
| ABSPATH guard: `includes/DemoShortcodes.php` | Same | Same | fix | Guard after `namespace` (`declare` first) |
| ABSPATH guard: `includes/DocsHelpTabs.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/DocsLinks.php` | Same | Same | fix | Guard after `namespace` + `use` |
| ABSPATH guard: `includes/ExtensionRegistryImpl.php` | Same | Same | fix | Guard after `namespace` + 3 `use` (`declare` first) |
| ABSPATH guard: `includes/MetaBox.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/Migrations/Path.php` | Same | Same | fix | Guard after `namespace` (`declare` + comment first) |
| ABSPATH guard: `includes/PostMeta.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/PreviewController.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/RestController.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/SectionDataSanitizer.php` | Same | Same | fix | Guard after `namespace` (`declare` first) |
| ABSPATH guard: `includes/SectionRenderer.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/SectionRenderService.php` | Same | Same | fix | Guard after `namespace` (`declare` first) |
| ABSPATH guard: `includes/Settings.php` | Same | Same | fix | Guard after `namespace` |
| ABSPATH guard: `includes/Strings.php` | Same | Same | fix | Guard after `namespace` + `use` |

## Plugin Check before / after

These are the exact `pcp-baseline.md` §2 command lines, run on 2026-10-02 against Plugin Check 2.1.0 / WordPress 6.9.1. Pass S and Pass R after-runs are byte-identical (`cmp`).

| Pass | Before ERROR / WARNING / total | After ERROR / WARNING / total | After `plugin_repo` ERRORs |
|---|---|---|---|
| S (static) | 188 / 78 / 266 | 3 / 1 / 4 | 3 |
| R (static + runtime) | 188 / 78 / 266 | 3 / 1 / 4 | 3 (`--categories=plugin_repo`: 3 ERROR, 1 WARNING) |
| C (sek-core `src/` only) | 1 / 1 / 2 | 0 / 0 / 0 | n/a (only the 3 known stub-induced items, all outside `src/`) |

After-run per-category counts (Pass R + category): general 0, plugin_repo 3E/1W, security 0, performance 0, accessibility 0.

Findings that remain (all expected, none owned by pds-1-4):

- `.phpunit.result.cache` `hidden_files` ERROR: B004 `strip:pds-3-1`
- `phpunit.xml.dist` `application_detected` ERROR: B005 `strip:pds-3-1`
- `readme.txt` `outdated_tested_upto_header` ERROR: B043 `readme:pds-4-2`
- `.gitignore` `hidden_files` WARNING: B044 `strip:pds-3-1`

No `escalated` rows and no `skip` rows remain. The after-run contains **no new finding** that is not in the baseline, so no extra sweep row was needed. The interim runs surfaced only B012 sub-findings (the chained `$e`) and the mis-placed B050 annotation; both are resolved above.

## Verification (verbatim)

The Docker preflight showed both stacks up (`make ps`, `make ps SITE=free`: all `sek_premium_*` and `sek_free_*` containers running), so nothing was started or stopped.

`make test` (exit 0):

```
OK, but incomplete, skipped, or risky tests!
Tests: 668, Assertions: 3301, Skipped: 1.
OK (316 tests, 1655 assertions)
```

The free suite has 668 tests: pds-1-3's 667 plus the new escape test. The one skip is the pre-existing `AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`.

`make make-pot` was run after the last PHP edit. `make check-pot` (exit 0):

```
[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.
[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
```

The pot sweep (`git diff -U0 -- …/section-editor-kit.pot | rg -P '^[+-](?![+-]{2} )(?!#: )'; echo "pot-sweep-done"`) prints 31 lines plus `pot-sweep-done`. All of them are explained:

- 15 `+#. translators:` lines come from B002. They are comments; no msgid is involved.
- 8 `-msgid`/`+msgid` pairs come from B003. This is D1.

```
+#. translators: %s: directory field label, e.g. "Sections Directory".
+#. translators: %s: directory field label, e.g. "Sections Directory".
+#. translators: %s: directory field label, e.g. "Sections Directory".
+#. translators: %s: directory field label, e.g. "Sections Directory".
+#. translators: %s: directory field label, e.g. "Sections Directory".
+#. translators: 1: field-type YAML file name, 2: parser error message.
-msgid "Field-type YAML failed to parse: %s: %s"
+msgid "Field-type YAML failed to parse: %1$s: %2$s"
+#. translators: 1: field-type YAML file name, 2: schema validation message, 3: JSON Pointer path of the failing value.
-msgid "Field-type YAML does not match schema: %s: %s at %s"
+msgid "Field-type YAML does not match schema: %1$s: %2$s at %3$s"
+#. translators: 1: field-type handle, 2: free plugin field-type file path, 3: premium plugin field-type file path.
-msgid "Field-type handle collision: %s defined in %s is shadowed by %s (free definition ignored)"
+msgid "Field-type handle collision: %1$s defined in %2$s is shadowed by %3$s (free definition ignored)"
+#. translators: 1: config file name, 2: YAML parser error message.
-msgid "Section Editor Kit: Failed to parse \"%s\": %s"
+msgid "Section Editor Kit: Failed to parse \"%1$s\": %2$s"
+#. translators: 1: section config file name, 2: YAML parser error message.
-msgid "Section Editor Kit: Failed to parse section config \"%s\": %s"
+msgid "Section Editor Kit: Failed to parse section config \"%1$s\": %2$s"
+#. translators: 1: post-type config file name, 2: YAML parser error message.
-msgid "Section Editor Kit: Failed to parse post-type config \"%s\": %s"
+msgid "Section Editor Kit: Failed to parse post-type config \"%1$s\": %2$s"
+#. translators: 1: section handle, 2: section config file name.
-msgid "Section Editor Kit: Duplicate section handle \"%s\" in theme: \"%s\" overwrites a previous definition."
+msgid "Section Editor Kit: Duplicate section handle \"%1$s\" in theme: \"%2$s\" overwrites a previous definition."
+#. translators: 1: config handle, 2: migration destination path.
-msgid "Section Editor Kit: Migration conflict in config \"%s\": two migration rules both target the destination path \"%s\". Each migration destination must be unique within a config."
+msgid "Section Editor Kit: Migration conflict in config \"%1$s\": two migration rules both target the destination path \"%2$s\". Each migration destination must be unique within a config."
+#. translators: %s: JSON decoder error message.
+#. translators: %s: error message from the demo importer.
pot-sweep-done
```

The pro `.pot` is byte-unchanged: `git diff --quiet -- …/section-editor-kit-pro/languages/` succeeded.

Guard sweep:

```
sweep-done
```

`error_log` sweep:

```
sweep-done
```

`phpcs:ignore` hygiene: `rg -n 'phpcs:ignore' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php packages/sek-core/src` lists 39 annotations. Every one carries ` -- <reason>`: piping the list through `rg -v ' -- '` prints nothing. There is no `phpcs:disable`/`phpcs:enable` anywhere in those trees. `rg` printed no path errors. Every changed PHP file passes `php -l` in the php-cli container.

## Deviations

- **D1: B003 changes 8 msgids. This conflicts with the Boundaries line "No translatable string literal should change"; please confirm.** The 8 strings in the pot sweep above now use numbered placeholders (`%s` → `%1$s`/`%2$s`/`%3$s`). There is no other fix for `UnorderedPlaceholdersText`, which is a `plugin_repo` ERROR, and suppressing an i18n correctness ERROR would not be "genuinely safe". The composed English output of every `sprintf` is unchanged, so no PHPUnit or e2e assertion moved. I applied the change because the baseline row B003 explicitly carves out "exactly these 8 msgid edits", and the prompt's pot rule says "A changed `msgid`/`msgstr` line means a string literal moved or changed, and you must explain or revert it". **If the human prefers to revert:** restore the 8 literals in `Strings.php` (`fieldTypeLoadErrorMessages()` and `errorPrefixMessages()`) and run `make make-pot`. That leaves 8 `plugin_repo` ERRORs, which would then need a different disposition. The translators comments can stay either way.
  - pre_approved: true (baseline B003 carve-out; prompt: "you must explain or revert it")
  - budget_counted: false
- **D2: Four baseline `annotate` rows were fixed in code instead.** B018 and B030 (the data islands): `wp_json_encode` inline at the echo is a WPCS escaping function. B039 and B040 (`{$table}` interpolation): replaced by the `%i` identifier placeholder. The output and SQL semantics are unchanged, and these findings now need no suppression at all.
  - pre_approved: true (prompt Step 3: "Do not 'fix' a row by suppressing it unless it is genuinely safe"; Step 4 makes Decision a per-row choice)
  - budget_counted: false
- **D3: Two tests changed because the code changes forced them.**
  - `tests/Support/ArrayRegistryTest.php`: the non-debug test asserted the removed log line. It now asserts only the sentinel and is renamed `test_unknown_key_returns_key_sentinel_when_not_debug`. A new test, `test_unknown_key_exception_message_escapes_the_key`, pins B052.
  - `tests/ConfigLoaderTest.php::test_conflict_in_migrations_raises_error`: it now expects `&quot;hero&quot;` / `&quot;b&quot;`, because the migration-conflict exception message is `esc_html()`'d (B027).
  - pre_approved: true (prompt: "If a test asserts the log call, adjust it and say so in the handoff"; Boundaries: "and the tests that your changes force")
  - budget_counted: false

In-scope fixes (not deviations):

- `Strings::DOMAIN` was removed once it had no users, and the class docblock's mention was reworded.
- A stale "(lines 32–38)" comment reference in `AssetLoader.php` was removed, because the guard insertion made it wrong.

## Coordination notes

- **[pds-1-4 → pds-5-2 / A6]** Plugin Check 2.1.0 honours line-scoped `// phpcs:ignore <code> -- <reason>` comments, including on ERROR-type findings (rename, NonEnqueuedScript, OutputNotEscaped, ExceptionNotEscaped). Evidence is in the "Design decisions" item 9 above. One placement caveat: a finding is reported on the line of the offending token, not on the call's first line (`MissingVersion` reports on the `null` argument line). The dev-tree evidence feeds spec assumption A6. Pass C confirms sek-core is clean, and Phase 5 still re-checks the packaged artifact.
- **[pds-1-4 → pds-1-review] Two baseline reasons were inaccurate, and the annotations follow the real code.**
  - B015 says `rename()` is "the atomic temp-file-to-target swap". It is actually `ConfigFileManager::renameFile()` moving a config file when its path is edited.
  - B046 says the data is "validated by the config validation path". The real path is `json_decode` → `ConfigTransformer::editorToConfig()` (key whitelist) → `Yaml::dump()`. No schema validation runs.
- **[pds-1-4 → pds-1-review] PostMeta scalar payloads (pre-existing behaviour, unchanged).** In `PostMeta::save()`, a `sek_data` body that decodes to a JSON **scalar** (not an array) is stored verbatim even for users without `unfiltered_html`, because `!is_array($decoded)` skips `SectionDataSanitizer`. The B045 annotation's claim covers the array (field-structured) path, and the inline comment says so. Output is still `esc_attr()`'d by `MetaBox`. Whether scalars should be rejected for non-trusted users is a security-review question outside this task's baseline rows.
- **[pds-1-4 → phase review] Pre-existing PHP deprecation noise in the free suite (not a failure).** `AdminPages::registerMenu()` calls `add_submenu_page(null, …)` for the hidden edit page. That emits `wp_normalize_path`/`wp_is_stream` "passing null" deprecations during the `AdminPagesTest::test_register_menu_*` tests. It predates this task (my diff does not touch it), and the suite exits 0. A follow-up could pass `''` instead of `null`, after confirming the `admin_page_sek-config-edit` hook name is unchanged.
- No sibling-task file was edited. `AssetLoader.php` was edited after pds-1-3, on top of its `enqueueFonts()` change.

## Lessons applied

- `sweep-table-in-handoff`: the table above has one row per baseline row dispositioned to pds-1-4 (48 rows, with B012 split into its escape and chained-`$e` parts), the B051 pds-1-3 row, explicit rows for the zero pds-1-2 and zero `escalate:human` rows, rows for the known items without baseline rows (json_encode sites, ClipboardTable, bootstrap globals), and 29 guard rows. Every row names the source of truth I read before deciding: the link builders for the `urldecode` decision, `SectionDataSanitizer`/`ConfigTransformer` for the raw-JSON annotations, `DocsHelpTabs::renderTipParagraph()` for B017, and the WPCS `EscapingFunctionsTrait` for the inline `wp_json_encode` fix.
- `test-failures-never-out-of-scope`: `make test` was run after the last PHP edit and both suites are green (free 668, premium 316). Two red results that my changes would cause were found from the diff and fixed in the same change before the run: the ArrayRegistry log assertion and the ConfigLoader `&quot;` expectation (D3). `make check-pot` is green after `make make-pot`. The pre-existing deprecation output was traced to its source and recorded rather than ignored.
