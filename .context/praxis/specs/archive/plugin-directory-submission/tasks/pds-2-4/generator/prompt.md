# Generator: pds-2-4 — Generalise `DemoImporter` with a fixture descriptor

You are a generator parameterising the existing demo importer so it can seed a second demo, the first-run starter, alongside today's starterkit showcase. The two demos must be completely separable: importing, re-importing or removing one never touches the other's entities or a user's own content. The showcase path must behave exactly as it does today on every site that already has it installed. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, line-number drift, the self-contained runtime-read list (empty `context` array by design), Read-before-Edit, Docker preflight before `make test`, and the shell hazards. This prompt adds the task specifics. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full paths.

## Why (read first)

Read `spec.md` (Requirements § First-run, Data Models "Demo content", § Planning Decisions) and `project-plan.md` § pds-2-4 and D3. This is an **extension**, not a replacement refactor: the showcase survives as one descriptor and the starter is a second. Two decisions taken at task creation (2026-10-05) amend the plan:

- **The starter creates no nav menu.** The spec's Requirements text says the install sideloads "the demo images and demo menu", but no field in the two starter sections renders a menu. The showcase's `@@menu:more-reading` feeds a section the starter does not include. You record this in `spec.md` (Step 6).
- **Demos are scoped by marker value.** Today every entity gets `_sek_demo_content = '1'`, and removal deletes by marker *key* regardless of value. Attachments are reused across imports by `_source_url`, and the showcase page is adopted by slug if it already exists. Left as is, removing the starter would delete the showcase's entities, and a starter that adopted a user's page by slug would later delete it. Step 3 fixes both.

## Step 0 — Predecessor and runtime reads (locate by identifier)

Your dependency is pds-2-1. Read its latest `generator-result-*.md` under `.context/praxis/specs/plugin-directory-submission/tasks/pds-2-1/handoffs/` (Glob, then take the highest iteration; lesson `handoff-runtime-read`). It created `FREE/starter/` (config root `sek.yml`, not `.sek.yml`, because wp.org forbids hidden files), `FREE/starter/post-types/page.yaml` (a flat `content` sections field), and `FREE/demo-content/fixtures/starter-demo.json` (root `{"content": [...]}`, whose only token is `@@att:hero`). It also gave `ConfigLoader` an optional config-filename argument: `new ConfigLoader($dir, 'sek.yml')`. Then read the live files:

- `FREE/includes/DemoImporter.php`, in full. Pay attention to:
  - the class docblock: the canonical-write anchor and the recursive-descent anchor;
  - the constants (`MARKER_META_KEY`, `VERSION_OPTION`, `PAGE_ID_OPTION`, `SHOWCASE_PAGE_SLUG`/`TITLE`, `IMAGES_DIR`, `FIXTURE_PATH`);
  - `isImported()` and `import()` (terms → users → attachments → posts → menu, then remap, then the **single** `_sek_data` write);
  - `remove()` (deletes marked entities, keeps the page and strips its meta);
  - `resolveShowcasePageId()` (adopts an existing page by slug);
  - `importAttachments()` (the 12-image token table) and `findAttachmentBySourceUrl()`;
  - `importMenu()`;
  - the `deleteMarked*()` helpers;
  - `remapFields()`.
- `FREE/tests/DemoImporterTest.php` and `FREE/tests/DemoImporterClassicThemeTest.php`: the regression net. **These two files must not change.**
- `FREE/includes/PostMeta.php` → `save()`: the canonical `_sek_data` writer whose final write line `import()` mirrors.
- `FREE/section-editor-kit.php` → `sek_bootstrap()`: how `DemoImporter` is constructed (`new \SEK\DemoImporter($configLoader)`) and handed to `AdminPages` and `DemoContentHandler`. Their calls to `import()`/`remove()`/`isImported()` must keep working unchanged.
- `.context/praxis/lessons/mirror-canonical-persistence-write-not-post-coupled-saver.md`.

## Step 1 — `SEK\DemoDescriptor` (new `FREE/includes/DemoDescriptor.php`, ABSPATH guard after `namespace`)

Create an immutable value object (readonly promoted constructor properties; PHP 8.2 is the floor). It carries:

- `id` (a short slug);
- `fixturePath`, `pageSlug`, `pageTitle`;
- `imageTokens` (the subset of `importAttachments()`'s table to import);
- the entity groups to import (terms, users, posts, menu);
- `pageTemplate` (`?string`, a theme-relative template filename);
- `deletePageOnRemove` (bool);
- `adoptExistingPage` (bool);
- `configDir` and `configFile` (both `?string`; null means use the importer's injected theme `ConfigLoader`);
- `markerValue`;
- `versionOption` and `pageIdOption`.

The constructor is public, so a test can build a custom descriptor (for example the partial-import test's non-existent `fixturePath`). The factories are the only production call sites. Two named factories:

- **`showcase()`** reproduces today exactly. Its fields are:
  - the `starterkit-showcase.json` fixture, slug `starterkit-showcase`, title `Fieldwork`;
  - all 12 image tokens, and every entity group including the `more-reading` menu;
  - no page template, page kept on remove, existing page adopted;
  - injected loader; marker value `'1'`;
  - option names `sek_demo_content_version` / `sek_demo_content_page_id`.

  Move the showcase-specific constants' values here (or keep them as constants that the factory reads). Either way, there must be exactly one source for each value.
- **`starter()`** has these fields:
  - the `starter-demo.json` fixture; a slug and title that read well as a demo page (for example `sek-starter-demo` / `SEK starter`);
  - image tokens `['@@att:hero']`; no terms, users, posts or menu;
  - page template `sek-starter-template.php`, the file pds-2-3's installer writes to the theme root;
  - delete page on remove; never adopt an existing page;
  - config dir `SEK_PLUGIN_DIR . 'starter'` with config file `sek.yml` (D3: the tokens remap against the bundled tree, so the import works in the same request that wrote the theme files, before the bootstrap loader could see them);
  - marker value `'starter'`; options `sek_starter_demo_version` / `sek_starter_demo_page_id`.

Write a short docblock on each factory saying what makes it different.

## Step 2 — Thread the descriptor through `DemoImporter`

- `import(?DemoDescriptor $descriptor = null)`, `remove(?DemoDescriptor $descriptor = null)` and `isImported(?DemoDescriptor $descriptor = null)` default to `DemoDescriptor::showcase()`. The no-argument calls from `AdminPages`, `DemoContentHandler` and the existing tests then behave exactly as before. Add `pageId(?DemoDescriptor $descriptor = null): int`, which is required: it returns the descriptor's recorded page id, or `0`. pds-2-5's handler and screens use it, and this importer's option is the authoritative record of the demo page. `import()`'s existing `page_id` return key stays as it is.
- `import()` skips entity groups the descriptor excludes, and filters the attachment table to `imageTokens`. The token table stays in `importAttachments()` as the single source of image metadata.
- **Remap loader**: when the descriptor names a `configDir`, build `new ConfigLoader($configDir, $configFile)` for the remap. Otherwise use the injected loader. Remap against `getConfigForPostType('page')` as today.
- **`remapFields()` is untouched** (byte-identical). It stays the single token walker and already recurses `sections`/`children`/`tabs`/`repeater`. The starter's flat `content` field is a `sections` field it already handles (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). Add no second walker and no flat loop over `content`.
- **The `_sek_data` write stays exactly one line** (lesson `mirror-canonical-persistence-write-not-post-coupled-saver`). Keep `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($fixture)))` once, after remapping, for every descriptor. Fix the class docblock's anchor, which still cites "`PostMeta::save()` line 47". Cite it by identifier (the final `_sek_data` write in `PostMeta::save()`) and say why the saver is not reusable. Do not cite a line number that will drift again.
- **Page template**: when the descriptor has one, set `_wp_page_template` with `update_post_meta()` after the page exists. Do not pass `page_template` to `wp_insert_post()`: core validates it against the active theme's template list and rejects a template the theme does not yet list.

## Step 3 — Scoping (marker value) and safe page resolution

- Every entity an import marks gets `MARKER_META_KEY` set to the descriptor's `markerValue`. The showcase keeps `'1'`, so entities already marked on existing installs remain the showcase's.
- Every `deleteMarked*()` query filters on the key **and** the descriptor's value. For the showcase that is value `'1'`, which is behaviour-identical to today on every existing install, because nothing else has ever written the key. Keep the existing `phpcs:ignore` SlowDBQuery annotations accurate. If you add a `meta_value` arg, annotate it line-scoped with the same style and a true reason, and run Pass S (Step 5) to confirm the sniff code.
- **Attachment reuse**: `findAttachmentBySourceUrl()` may only return an attachment that carries this descriptor's marker value. A showcase-imported hero is therefore not reused by the starter, and vice versa. Each demo owns its copy, so removing one cannot delete an image the other still references. Also: the hero image's source URL is shared, so the existing lookup would otherwise cross demos.
- **Page resolution**: when `adoptExistingPage` is true (showcase), keep today's adopt-by-slug behaviour. When false (starter), first look for a page that carries this descriptor's marker value (re-import after a partial run) and reuse that. Otherwise always insert a new page, letting WordPress suffix the slug on a clash, and mark it. A pre-existing page with the starter's slug is never adopted, and therefore never deleted on remove.
- **Remove**: when `deletePageOnRemove` is true, `wp_delete_post($id, true)` **every page carrying this descriptor's marker value**, found with the same marker lookup that page resolution uses, not only the id in the option. `import()` creates the page first but records its id only at the end, so a mid-import failure leaves a marked page with no recorded id. A missing or invalid fixture (`loadFixtureRecord()` runs after the page and attachments exist) or a `wp_insert_post` error throws. A missing image file does **not** throw: `importAttachments()` skips it with `continue`. pds-2-5's install handler relies on `remove(DemoDescriptor::starter())` cleaning that up during rollback. Pages without the marker are never touched. When `deletePageOnRemove` is false (showcase), keep today's strip-the-meta behaviour on the recorded page. Marked attachments are already removed by marker regardless of the option. Delete this descriptor's two options. Return the removed counts and the deleted page ids.

## Step 4 — Tests: new `FREE/tests/StarterDemoImporterTest.php`

`DemoImporterTest.php` and `DemoImporterClassicThemeTest.php` stay **byte-unchanged and green**: they are the proof that the showcase path did not move. The new test class covers:

- **Starter import**: creates one page (slug as set, with the `_wp_page_template` meta `sek-starter-template.php`) and one attachment (hero), with no terms, users, posts or menus created; `_sek_data` decodes to the `content` array with `@@att:hero` remapped to the attachment id in the shape `remapFields()` produces; `isImported(starter)` is true and `isImported()` (showcase) is false.
- **Bundled loader**: the starter import remaps correctly while the injected theme `ConfigLoader` points at an empty temp dir (no `.sek.yml`). This proves the remap uses the bundled `sek.yml` loader, not the theme.
- **Starter remove**: deletes the page and the attachment, deletes the starter options, and returns the deleted page id.
- **Pre-existing slug**: a user page created beforehand with the starter's slug is not adopted, and survives starter import and removal untouched (its content and meta unchanged).
- **Cross-demo isolation**: import the showcase, then the starter. Removing the starter leaves every showcase entity (page meta, 12 attachments, terms, users, posts, menu) intact. Then removing the showcase leaves no marked entity of either demo. The showcase page itself survives with its `_sek_data` and marker stripped (today's keep-the-page behaviour); assert exactly that. Also check the reverse order: removing the showcase first leaves the starter's page and attachment intact.
- **Idempotency**: a second starter import does not duplicate the page or the attachment.
- **Remove after a partial import**: simulate a starter import that created and marked its page (and possibly its attachment) but threw before writing the options. Do this with a test descriptor whose `fixturePath` does not exist. `loadFixtureRecord()` then throws after the page (and any attachment) has been created and marked, but before the options are written. Do not use a missing image to trigger the failure: missing images are skipped, so the import would complete. Then `remove(DemoDescriptor::starter())` (or that descriptor) deletes the marked page and any marked attachment, and an unmarked page with the same slug survives.
- **`pageId()`**: it returns the starter page id after import and `0` after removal, and the showcase's id is unaffected.

Use the WordPress test factory and the test DB (transactions roll back). Never point a test at a committed theme for writing.

## Step 5 — Plugin Check: nothing new

Run Pass S from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044, with nothing in `DemoImporter.php` or `DemoDescriptor.php`. If a query arg you added draws a SlowDBQuery finding, annotate it line-scoped on the reported line, in the existing annotations' style, with a true reason.

## Step 6 — Durable spec record (no menu)

In `spec.md` § Planning Decisions, append one paragraph recording the 2026-10-05 task-creation decision. The starter demo creates its page and hero image but no nav menu, because no starter section renders a menu. The Requirements and Data Models wording "demo menu" is satisfied by the showcase, not the starter. Demo entities are scoped per demo by marker value. Do not edit the Requirements text itself, and do not touch the Assumption Validation Log.

## Boundaries

Create `FREE/includes/DemoDescriptor.php` and `FREE/tests/StarterDemoImporterTest.php`. Edit `FREE/includes/DemoImporter.php` and `spec.md` (Step 6 only). Do not edit `DemoImporterTest.php` or `DemoImporterClassicThemeTest.php`, `remapFields()`, `AdminPages`, `DemoContentHandler` or `sek_bootstrap()` (pds-2-5 wires the starter flow), `StarterInstaller` (pds-2-3), the starter tree or fixtures, `Strings`, or the `.pot`. Add no translatable string. Do not commit.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`).
- `git diff --stat -- site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php` prints nothing.
- `rg -c "^\s*update_post_meta\(\\\$pageId, '_sek_data'" site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` prints `1`. The `^\s*` anchor counts code lines only; the class docblock quotes the same call as its canonical-write anchor, and that quote must stay.
- `git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` shows no hunk inside `remapFields()` or `expandLeafValue()`.
- `make check-pot` green.
- Pass S per Step 5.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the file list;
- the descriptor's field list and both factories' values;
- the scoping changes (each query before → after);
- the test list;
- the Pass S count line;
- the verification outputs verbatim.

Record departures in Deviations, with `pre_approved`/`budget_counted` per item. In "Lessons applied", enumerate `section-callsites-must-mirror-reconciliations-recursive-descent`, `mirror-canonical-persistence-write-not-post-coupled-saver` and `handoff-runtime-read` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
