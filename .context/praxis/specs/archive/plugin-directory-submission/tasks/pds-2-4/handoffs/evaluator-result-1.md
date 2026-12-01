# Evaluator Result: pds-2-4

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

verdict: pass
iteration: 1
```

No `next_step`: nothing for the generator to re-run.

## Phase 1: Mechanical

Docker preflight: `make up SITE=free`, `make up SITE=premium` Running; `make isAccessible` -> `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` -> `exit=0`. Free: `Tests: 751, Assertions: 3707, Skipped: 1.` Premium: `OK (317 tests, 1659 assertions)`. (Skipped test is pre-existing per generator; not in the DemoImporter files.)

Runtime-notice check (`rg 'Deprecated|Notice|Warning'`): only `PHP Notice: Function wp_is_block_theme was called incorrectly ... in wp-includes/functions.php line 6131`, emitted at bootstrap before the first test (log lines 12-16, 42-46), no plugin file in the stack. Recorded as an observation (WordPress core / test-lib bootstrap), not a finding.

`--testdox`, one file per invocation:
- DemoImporterTest (OK 7 tests, 113 assertions): Is imported false initially; Import creates showcase page and marks imported; Import creates expected entity counts; Import remaps every token type in sek data; Import is idempotent on second call; Resolve showcase page reuses an existing page with the same slug; Remove deletes marked entities clears data but keeps the page.
- DemoImporterClassicThemeTest (OK 1 test, 12 assertions): Import against the classic theme config remaps every discriminator.
- StarterDemoImporterTest (OK 9 tests, 79 assertions): Starter import creates page and hero only; Starter import remaps hero token against bundled loader; Starter remove deletes page attachment and options; Preexisting page with starter slug is never adopted or deleted; Cross demo isolation removing starter keeps showcase; Cross demo isolation removing showcase keeps starter; Second starter import does not duplicate; Remove after partial import cleans marked page and attachment; Page id tracks starter and leaves showcase alone.

## Phase 2: Bespoke checks

1. Regression net untouched: `git diff --stat -- .../DemoImporterTest.php .../DemoImporterClassicThemeTest.php` printed nothing; both pass above. PASS.
2. Single canonical write: `rg -c` -> `1` (DemoImporter.php:168 `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($fixture)));`). Other `'_sek_data'` hits: line 35 (docblock anchor), line 213 (`delete_post_meta`). Docblock cites `PostMeta::save()`'s final `_sek_data` write by identifier, no line number. `PostMeta::save()` final write (PostMeta.php:116) is `update_post_meta($postId, '_sek_data', wp_slash($encoded))` with `$encoded = wp_json_encode($clean)`: same byte shape (slashed JSON-encoded). PASS.
3. Single walker: hunk ranges end at new line 659 (`@@ -565 +659 @@`); `remapFields` starts at 703, `expandLeafValue` at 837. No hunk inside either. `rg "\['content'\]"` -> only `DemoImporter.php:495 'post_content' => $post['content']` (pre-existing seeded post body, not a walker); `sweep-done exit=0`. PASS.
4. Scoping is real: `deleteMarkedByPostType` (page/attachment/post), `deleteMarkedTerms`, `deleteMarkedMenus`, `deleteMarkedUsers`, `findMarkedPageIds` each filter `meta_key` = `_sek_demo_content` AND `meta_value` = `$descriptor->markerValue`; `findAttachmentBySourceUrl` uses a `meta_query` on `_source_url` AND the marker value. StarterDemoImporterTest has: cross-demo isolation in both orders (lines 170, 205), pre-existing-slug survival (145), bundled-loader test with injected loader on an empty temp dir (24-35, 109), remove-after-partial-import (241; marked page + hero deleted, unmarked same-slug page asserted to survive at 286). PASS.
5. Showcase back-compat: `DemoDescriptor::showcase()` markerValue `'1'`, options `sek_demo_content_version` / `sek_demo_content_page_id`, adoptExistingPage true, deletePageOnRemove false; the else branch of `remove()` is the old strip-meta behavior. `git diff --stat` on AdminPages.php and DemoContentHandler.php is empty (git status shows neither modified). PASS.
6. Plugin Check Pass S (verbatim baseline command): 4 findings: `.phpunit.result.cache` hidden_files ERROR (B004), `phpunit.xml.dist` application_detected ERROR (B005), `readme.txt` outdated_tested_upto_header ERROR (B043), `.gitignore` hidden_files WARNING (B044). Exactly the baseline set; none in DemoImporter.php or DemoDescriptor.php. New `phpcs:ignore` lines are line-scoped, name the exact sniff (`slow_db_query_meta_key` / `meta_value` / `meta_query`), and give true reasons. PASS.
7. Spec record: diff is one added Planning Decisions paragraph (pds-2-4: no starter menu; scoping by marker value). Requirements text and Assumption Validation Log untouched. PASS.

## Phase 3: Qualitative

- Immutability / single source: `DemoDescriptor` is `final` with `public readonly` promoted properties (DemoDescriptor.php:28-45). Slug/title/fixture/options moved out of `DemoImporter`; only `MARKER_META_KEY`, `CURRENT_VERSION`, `IMAGES_DIR` remain (DemoImporter.php:61-63). No stale showcase constant.
- Starter page safety: a page is deleted only via marker-and-value query (`deleteMarkedByPostType(['page'])`, DemoImporter.php:~201) so partial imports are fully reversible; `resolvePageId()` (:239-) never adopts by slug for the starter (reuses only a marker-matched page, else inserts and WP suffixes the slug). `_wp_page_template` set with `update_post_meta` (:127); `wp_insert_post` has no `page_template` arg.
- Remap loader: `new ConfigLoader($descriptor->configDir, $descriptor->configFile ?? '.sek.yml')` with configDir `SEK_PLUGIN_DIR . 'starter'`, file `sek.yml`; the injected loader is used for the showcase (null configDir).
- Failure handling: missing/invalid fixture still throws with `esc_html()`'d paths (`loadFixtureRecord`); `wp_insert_post` error throws with `esc_html()`'d parts; missing image is still `continue` (skipped). The partial-import test throws via a nonexistent fixture (asserts "fixture file missing"), not a missing image. Page insert message was generalised (generator D1); no test depends on the old text. Acceptable.
- Scope: no edits to `remapFields()`, `StarterInstaller`, `AdminPages`, `DemoContentHandler`, `sek_bootstrap()`, the starter tree, `Strings` or `.pot` (`git status` shows only DemoImporter.php, DemoDescriptor.php, StarterDemoImporterTest.php, spec.md and handoffs; generator reports `make check-pot` up to date).

Minor non-blocking observations: (a) `remove()` return gains a `pages` key (pre-approved D2). (b) When the showcase adopts an existing same-slug page, the page is not marked (unchanged pre-existing behavior; remove still strips via the recorded id).

## Verdict

pass (iteration 1). No findings.
