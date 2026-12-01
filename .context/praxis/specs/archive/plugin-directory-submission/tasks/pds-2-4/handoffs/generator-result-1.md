# Generator result: pds-2-4 (iteration 1)

## What was implemented

`DemoImporter` now takes a `SEK\DemoDescriptor` (showcase default, starter second). `import()`, `remove()`, `isImported()` and the new `pageId()` default to `DemoDescriptor::showcase()`, so `AdminPages`, `DemoContentHandler` and the existing tests are untouched. Entities are scoped per demo by marker value (`'1'` showcase, `'starter'` starter). The starter remaps against a bundled `ConfigLoader(SEK_PLUGIN_DIR . 'starter', 'sek.yml')`, sets `_wp_page_template` via meta after the page exists, never adopts a page by slug, and on remove deletes every page carrying its marker.

## Files

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoDescriptor.php` (new)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` (edited; `remapFields()`/`expandLeafValue()` not touched)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterDemoImporterTest.php` (new, 9 tests)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/spec.md` (one Planning Decisions paragraph appended)

## Descriptor fields

`id, fixturePath, pageSlug, pageTitle, imageTokens, entityGroups (terms|users|posts|menu), pageTemplate ?string, deletePageOnRemove, adoptExistingPage, configDir ?string, configFile ?string, markerValue, versionOption, pageIdOption` (final class, readonly promoted public constructor).

| field | showcase() | starter() |
|---|---|---|
| id | showcase | starter |
| fixturePath | demo-content/fixtures/starterkit-showcase.json | demo-content/fixtures/starter-demo.json |
| pageSlug / pageTitle | starterkit-showcase / Fieldwork | sek-starter-demo / SEK starter |
| imageTokens | all 12 | `@@att:hero` |
| entityGroups | terms, users, posts, menu | none |
| pageTemplate | null | sek-starter-template.php |
| deletePageOnRemove | false | true |
| adoptExistingPage | true | false |
| configDir / configFile | null / null (injected loader) | SEK_PLUGIN_DIR.'starter' / sek.yml |
| markerValue | '1' | 'starter' |
| versionOption | sek_demo_content_version | sek_starter_demo_version |
| pageIdOption | sek_demo_content_page_id | sek_starter_demo_page_id |

The page/slug/title/fixture/options constants moved out of `DemoImporter` into the descriptor (single source); `MARKER_META_KEY`, `CURRENT_VERSION`, `IMAGES_DIR` stay. The 12-image metadata table stays in `importAttachments()`, filtered by `imageTokens`.

## Scoping changes (before -> after)

- Marking (`update_*_meta(..., MARKER_META_KEY, '1')` x6: page, term, user, attachment, post, menu) -> value `$descriptor->markerValue`.
- `deleteMarkedByPostType`, `deleteMarkedTerms`, `deleteMarkedMenus`, `deleteMarkedUsers`: `meta_key` only -> `meta_key` + `meta_value = markerValue` (each new `meta_value` line carries a line-scoped `slow_db_query_meta_value` phpcs:ignore).
- `findAttachmentBySourceUrl`: `meta_key=_source_url` + `meta_value=url` -> `meta_query` of `_source_url` AND marker value (one `slow_db_query_meta_query` annotation); a demo only reuses its own marked copy.
- Page resolution: `resolveShowcasePageId()` (adopt by slug) -> `resolvePageId()`: adopt-by-slug only when `adoptExistingPage`; else reuse a marker-matched page (`findMarkedPageIds()`), else always insert (WP suffixes a clashing slug) and mark.
- `remove()`: when `deletePageOnRemove`, `wp_delete_post(true)` on every marked page (new `pages` key in the return, empty for the showcase); else today's strip-meta on the recorded page. Both descriptor options deleted.
- Error message for page-insert failure is now generic ("failed to create the <title> demo page"); no test asserts the old text.

## Tests (StarterDemoImporterTest)

starter import creates page+hero only (template meta, marker, no terms/users/posts/menus, isImported flags); remap against bundled loader with an empty-dir injected loader (no `@@` left, hero id remapped); starter remove (page, attachment, options, returned ids); pre-existing slug page never adopted/deleted; isolation: remove starter keeps all showcase entities, then remove showcase leaves nothing marked and keeps the stripped page; reverse order keeps starter page+hero; idempotent re-import (including after option loss); remove after partial import via nonexistent-fixture descriptor (unmarked same-slug page survives); `pageId()` lifecycle.

## Verification (verbatim)

- Docker preflight: `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
- `make test`: `Tests: 751, Assertions: 3707, Skipped: 1.` (free, was 684 -> includes pre-existing growth from other tasks plus 9 new; skipped test pre-existing) and `OK (317 tests, 1659 assertions)` (premium). `--filter DemoImporter`: `OK (17 tests, 204 assertions)`.
- `git diff --stat` for DemoImporterTest.php and DemoImporterClassicThemeTest.php: (empty).
- `rg -c "^\s*update_post_meta\(\$pageId, '_sek_data'" .../DemoImporter.php`: `1`.
- `git diff -U0` on DemoImporter.php: last hunk is at new lines 649-659 (`loadFixtureRecord`); `remapFields` starts at 703, `expandLeafValue` at 837; no hunk inside either.
- `make check-pot`: `section-editor-kit: languages/section-editor-kit.pot is up to date.` / `section-editor-kit-pro: ... is up to date.`
- Pass S (command verbatim from pcp-baseline.md section 2): `4 findings (3 ERROR, 1 WARNING)`: `.phpunit.result.cache` (hidden_files ERROR), `phpunit.xml.dist` (application_detected ERROR), `readme.txt` (outdated_tested_upto_header ERROR), `.gitignore` (hidden_files WARNING). Nothing in DemoImporter.php or DemoDescriptor.php (the meta_query annotation is accepted).

## Deviations

- D1: the page-insert failure message was generalised (see above). pre_approved: false (necessary consequence of one parameterised creator); budget_counted: false.
- D2: `remove()` return gains a `pages` key (empty for the showcase). pre_approved: true (prompt: "return ... the deleted page ids"); budget_counted: false.

## Lessons applied

- `section-callsites-must-mirror-reconciliations-recursive-descent`: `remapFields()` left byte-identical; the starter's flat `content` sections field goes through it, no second walker.
- `mirror-canonical-persistence-write-not-post-coupled-saver`: single `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($fixture)))` after remap for every descriptor; docblock now cites `PostMeta::save()`'s final `_sek_data` write by identifier, no line number.
- `handoff-runtime-read`: read pds-2-1's generator-result-1 and live files (DemoImporter, tests, StarterInstaller) before editing.
