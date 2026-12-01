# pds-4-3a generator result (iteration 1)

## What was implemented

The demo importer now writes every `image` field as the editor's object, `{id, url, alt, thumbnail}`. It used to write a bare attachment ID. The fix is in the importer only. `ImageField.tsx` is unchanged, as the maker decided.

`DemoImporter::expandLeafValue()` `case 'image'` now calls `resolveImageValue()`. That method is the old `resolveGalleryItem()` renamed, so one private helper now builds the image object for both an `image` leaf and each `gallery` item. The keys and sources are the same as before: `wp_get_attachment_url`, `_wp_attachment_image_alt`, and `wp_get_attachment_image_url(..., 'thumbnail')`. The array is no longer duplicated, and there is no second wrapper. A token this run did not resolve still passes through unchanged. That covers a missing token, a wrong prefix, a bare int and null.

Every importer path that writes image values goes through `remapFields()` → `expandLeafValue()`, so all of them now produce the object:
- top-level leaves (`hero.backdropImage`, `showreel.posterImage`, `testimonial.portrait`);
- nested `sections`/`children` instances, such as `team.members[].values.headshot`;
- `tabs`;
- repeater rows (the `repeater` branch calls `expandLeafValue($row[...], $rowType, ...)`).

The starter install (`DemoContentHandler::handleStarterInstall` → `DemoImporter::import(DemoDescriptor::starter())`) uses the same method. `StarterInstaller` writes theme files only and never writes `_sek_data`. The premium plugin has no copy of the importer: `rg -l -i 'demoimport|attachment' site/web/app/plugins/section-editor-kit-pro -g '*.php'` returns only `GlobalSectionsTable.php`, which is unrelated.

### Importer before/after (DemoImporter.php)

- Before: `case 'image': $id = $this->tokenIdFor($value, 'att', $tokenIndex); return $id ?? $value;` (a bare int). `resolveGalleryItem($token, ...)` built `{id,url,alt,thumbnail}` for gallery items only.
- After: `case 'image': return $this->resolveImageValue($value, $tokenIndex);`, and `case 'gallery'` maps each item through the same `resolveImageValue()` (lines 841-934).
- Docblocks:
  - The `expandLeafValue()` docblock used to say "the six relational/media leaf types". It now names the seven types (image, gallery, file, post-object, taxonomy, user, menu). It states that `image` and gallery items store `{id, url, alt, thumbnail}` and that unresolved tokens pass through.
  - The new `resolveImageValue()` docblock says this is the object `ImageField`/`GalleryField` save.
- Net diff: +21/-9 lines.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`: the image leaf resolves to the object through the shared `resolveImageValue()` (renamed from `resolveGalleryItem`); docblocks updated.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Support/AssertsImageObject.php` (new): the `assertImageObject(int $expectedId, $value)` trait. It asserts:
  - the value is an array with exactly the keys `[id, url, alt, thumbnail]` in that order;
  - `id` is an int > 0 that matches the attachment;
  - `url` is non-empty and equals `wp_get_attachment_url($id)`;
  - `alt` is a string;
  - `thumbnail` is a non-empty string.

  It is autoloaded through the existing `autoload-dev` `SEK\Tests\` → `tests/` mapping. It is used by 3 test classes, and `check:package` `no-dev-cruft` PASS confirms `tests/` does not ship.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php`:
  - The bare-ID assertion (`assertIsInt($backdrop)` / `assertGreaterThan(0, ...)`) is replaced with `assertImageObject` for `hero.backdropImage`, `showreel.posterImage`, `testimonial.portrait` and all three `team.members[i].values.headshot` (the nested `children` path). Each is matched to the attachment ID the import created for that file (`created[]` keyed by `file`). There is also an alt-text check (`'Fieldwork studio hero backdrop'`).
  - New test `test_image_leaf_resolves_to_the_editor_object_and_unresolved_values_pass_through`. It invokes `expandLeafValue` via reflection and checks that:
    - the image resolves to the object, with the real alt;
    - the gallery item is identical to the image leaf (`assertSame([$image], $gallery)`);
    - `@@att:missing`, `@@post:hero` (wrong prefix), `42` and `null` pass through unchanged.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php`: `assertIsInt(backdropImage)` is replaced with `assertImageObject` for `hero.backdropImage` and `team.members[0].values.headshot`, run against the starterkit-classic config.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterDemoImporterTest.php`: `assertSame($attachmentId, backdropImage)` is replaced with `assertImageObject($attachmentId, ...)` plus the alt-text check.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterSourceRenderTest.php`: the render-tolerance shapes were relabelled from `'importer id'`/`'editor shape'` to `'legacy bare id'`/`'stored object'`, with a comment. Both shapes are still rendered and asserted.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sections/sek-hero.php`: comments only. The header (line 12) reads `{id,url,alt,thumbnail} | empty ... (a legacy bare id still renders)`. Lines 43-45 now say the editor and the demo importer both write the object, and that a bare ID from older stored data is still accepted. The bare-ID render branch is kept.
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit-classic/blocks/{hero,showreel,testimonial,team}.php` and `/data/projects/wp-component-editor/site/web/app/themes/starterkit/resources/views/blocks/{hero,showreel,testimonial,team}.blade.php`: header comments only. In each stored-shape column, "attachment id" becomes `{id,url,alt,thumbnail}` (`{id, url, alt, thumbnail}` in showreel, matching that file's gallery row).
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`:
  - The legend `image` row (line 40) now reads `{id, url, alt, thumbnail}`.
  - The field rows `backdropImage`, `posterImage`, `portrait` and the `team-member` `headshot` sub-field now use the object.
  - The demo-content JSON examples for those fields (ids 101, 208, 301, 401-403) now use the object form, keeping the same placeholder ids.
  - The provenance row for `image` now cites `ImageField.tsx`'s `ImageData`.
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`: the worked-example header comments and the cta-1 contrast example now give the object as the image stored shape. This is a sweep hit outside the prompt's named list; see the sweep table.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` (nested repo, not committed): "an image field's attachment id → an `<img>`" becomes "an image field's stored `{id, url, alt, thumbnail}` object → an `<img>`".
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx` (nested repo, not committed): "`sek_image()` for image attachment ids" becomes "for image field values".
- Evidence files in `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3a/handoffs/`:
  - `live-editor-backdrop-image.png`
  - `live-frontend-hero.png`
  - `live-state-before.txt`
  - `live-state-after.txt`
  - `live-state-dump.php`

## Test assertion changes (summary)

| File | Before | After |
|---|---|---|
| `DemoImporterTest.php` (~104-107) | `assertIsInt(backdropImage)`, `> 0` | `assertImageObject` for backdropImage, posterImage, portrait, 3 headshots (nested children), each matched to its created attachment; alt check |
| `DemoImporterTest.php` (new test) | none | resolver unit test: object, gallery parity, 4 pass-through cases |
| `DemoImporterClassicThemeTest.php` (~67) | `assertIsInt(backdropImage)` | `assertImageObject` for backdropImage + team-member headshot |
| `StarterDemoImporterTest.php` (~125) | `assertSame($attachmentId, backdropImage)` | `assertImageObject($attachmentId, ...)` + alt check |
| `StarterSourceRenderTest.php` (~140) | labels `importer id` / `editor shape` | labels `legacy bare id` / `stored object` (behaviour unchanged) |

Negative control: I ran the focused suite (`--filter 'DemoImporter|StarterDemoImporter'`) with the pre-change `DemoImporter.php` swapped in, then restored the file (`cmp` confirmed). Result: exit 1, `Tests: 18, Assertions: 128, Failures: 4`. All four updated or new image tests failed, so the new assertions catch the bare-ID shape. With the fix: `OK (18 tests, 322 assertions)`.

Sweep for other bare-ID expectations in both plugins' tests: I ran `rg -n 'assertIsInt|backdropImage|posterImage|portrait|headshot'` over `section-editor-kit/tests`, `section-editor-kit-pro/tests` and the root `tests/`.
- Every other `assertIsInt` hit (RestControllerTest, SectionWalkerTest, UsageIndexerTest, GlobalSectionsRepositoryTest, Migrations/RestEndpointsTest, StarterInstallerTest, ConfigTransformerTest) is about page IDs, paths, counters or timestamps, not image leaves.
- `tests/`, `src/`, `cli/` and `scripts/` have no image-handle hits.

## Consumer sweep (sweep table)

The command was `rg -n -i 'attachment[ _-]?id|bare id|bare attachment|plain int'` across both plugins, `site/web/app/themes`, `docs-site/src/content` and the vocabulary doc, with tests and vendor excluded. I also ran `rg -n 'backdropImage|posterImage|portrait|headshot'` across the theme render templates.

| Candidate site | Decision | Reason |
|---|---|---|
| `themes/starterkit-classic/inc/helpers.php` `sek_resolve_attachment_id()` | already-guarded | Returns `$value['id']` for arrays; its comment already says image fields store objects |
| `themes/starterkit/app/helpers.php`, `themes/sage/app/helpers.php` `sek_resolve_attachment_id()` | already-guarded | Same array branch; comment accurate |
| classic `blocks/hero.php:56`, `testimonial.php:26`, `team.php:50`; Blade `hero.blade.php:51`, `testimonial.blade.php:21`, `team.blade.php:44` | already-guarded | Every render goes through `sek_image($value, ...)`, which goes through `sek_resolve_attachment_id()`. The truthy `if ($x)` guard works for the object |
| `showreel` `posterImage` (classic + Blade) | already-guarded | Declared but not rendered |
| `starter/sections/sek-hero.php:45-49` render logic | skip (kept tolerant) | Accepts the array (`['id']`) and a numeric bare ID; the bare-ID branch is kept for legacy stored data, per the prompt |
| `starter/sections/sek-hero.php:12` header, `:43-44` comment | fix | Said "the demo importer stores a bare attachment id" |
| classic `hero.php:9`, `showreel.php:9`, `testimonial.php:7`, `team.php:10`; Blade `hero.blade.php:8`, `showreel.blade.php:8`, `testimonial.blade.php:6`, `team.blade.php:9` | fix | Header stored-shape column said "attachment id" |
| `sage/resources/views/blocks/kitchen-sink.blade.php:155,307` | already-guarded | `sek_image($data['ksImage'])`; no shape comment |
| `sage/resources/views/blocks/kitchen-sink.yaml:220` "Multi-image gallery (array of attachment IDs)" | skip | A gallery field description in a Sage dev fixture, not the importer's image shape; the importer never writes the kitchen sink. Out of the image-leaf scope |
| `includes/SectionRenderer.php:215-230` `imageTag()/imageUrl()` (`$attachmentId` params) | skip | The renderer API takes an ID; theme helpers resolve the stored object first. Accurate |
| `docs-site/.../render-pipeline.mdx:113` "`imageTag()` and `imageUrl()` methods resolve an attachment id" | skip | Accurately describes the `sek()` method signatures, which take an ID, not the stored field shape |
| `docs-site/.../handles-and-blade.mdx:108` | fix | Said `sek_image()` takes "an image field's attachment id" |
| `docs-site/.../your-first-section.mdx:128` | fix | Said "`sek_image()` for image attachment ids" |
| `docs-site/.../reference/configuration.mdx:25` (`image` = thumbnail URL) | skip | That is the section-config `image` key (picker thumbnail), not an image field |
| `fieldwork-vocabulary.md` lines 40, 77, 89, 145, 161, 182, 189, 211, 218-220, provenance row | fix | Legend, field rows and demo JSON said bare attachment ID |
| `starterkit-themes/conventions/commented-template-convention.md:93,115,335,350` | fix (beyond named list) | A living convention doc that teaches template authors the image shape as "attachment id"; same misstatement as the vocabulary legend |
| `starterkit-themes/spec.md:196`, task prompts/handoffs/progress under `starterkit-themes/tasks/**`, `progress/**` | skip | Completed-spec historical records; rewriting history is out of scope |
| `demo-content/images/manifest.yaml:13,23` (plugin) + `starterkit-themes/assets/demo-images/manifest.yaml` | skip | "placeholder attachment id 101" names the ID value in the vocabulary example, which the object still carries as `id: 101`; accurate |
| `DemoContentHandler`, `StarterInstaller` | already-guarded | No image writes; the starter demo goes through `DemoImporter::import()` |
| Premium plugin | already-guarded | No importer copy |

## Live check (agent-browser, free site)

- **Stack:** both stacks up (`docker ps`: `sek_free_*`, `sek_premium_*`). I used the pds-4-3 bracket with my own `$wpdb` dump script (`handoffs/live-state-dump.php`). It records the same fields as pds-4-3, plus `sek_*` option names, totals per post type, the postmeta and options totals, and the count of files under uploads.
- **Run 1** (pre-refactor revision, which had two wrappers plus an `imageData()` helper building the same array): STATE-IDENTICAL. I then collapsed the wrappers into one `resolveImageValue()` and **re-ran the whole bracket on the final code (run 2)**. The evidence below is from run 2.
- **Before** (`handoffs/live-state-before.txt`): `active_template=starterkit-classic`, `twentytwentyone_installed=no`, `_sek_demo_content[1]=16`, `posts_total[all]=37`, `max_post_id=42`, `option[sek_starter_*]=ABSENT` (all three), `option[sek_demo_content_page_id]="4"`, `options_total=140`, `uploads_files=114`. Run 2's before dump equals run 1's before dump (`BEFORE2-EQUALS-BEFORE1`). `git status --porcelain -- site/web/app/themes/` was captured, and it listed only this task's 8 comment edits.
- **Act:**
  - `wp theme install twentytwentyone --activate`. The fresh dir listing was 48 entries.
  - `npm run build:free` exit 0 (`main-D5rPvyjM.js`).
  - Logged in via `snapshot -i` / `@e2 @e3 @e7`, with `set media reduced-motion` and `set viewport 1440 900`.
  - Opened `admin.php?page=sek-starter-install` and clicked **Confirm and install** (`@e70`), which landed on `notice=starter_installed`. The demo page is 177 and its image is attachment 178.
- **Stored value** (`wp eval` read of `_sek_data`): `{"id": 178, "url": ".../app/uploads/2026/10/hero.jpg", "alt": "Fieldwork studio hero backdrop", "thumbnail": ".../app/uploads/2026/10/hero-150x150.jpg"}`.
- **Editor:** opened `post.php?post=177&action=edit` and expanded Hero (`@e85`). A DOM probe of the Backdrop Image field returned `{"img":{"src":".../hero-150x150.jpg","alt":"Fieldwork studio hero backdrop","naturalWidth":150,"complete":true},"buttons":["Change","Remove"],"selectImageButtonsOnPage":0}`. The field shows the thumbnail with Change/Remove, and there is no "Select Image" anywhere on the page.
  - Screenshot: `agent-browser screenshot --full /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3a/handoffs/live-editor-backdrop-image.png` (1440x1991). Nothing was edited, and Update was not pressed.
- **Front end:** logged-out isolated session `--session pds43a-anon`, opened `/sek-starter-demo/`. Probe: `{"adminbar":false,"roots":["sek-starter-hero","sek-starter-features"],"imgs":[{"src":".../hero-1536x864.jpg","alt":"Fieldwork studio hero backdrop","naturalWidth":1439,"complete":true}],"errors":0}`. Screenshot `.../handoffs/live-frontend-hero.png` (1440x1725).
- **Restore:**
  - On the Sections page I clicked **Remove demo install** (`@e73`), not the showcase's "Remove demo content" button (`@e74`), then **Confirm and remove** (`@e70`). That landed on `notice=starter_removed`.
  - The theme-dir listing diffed identical to the fresh install (`THEME-DIR-IDENTICAL-TO-FRESH-INSTALL`).
  - `wp theme activate starterkit-classic`, then `wp theme delete twentytwentyone` (`twentytwentyone dir ABSENT`).
- **After** (`handoffs/live-state-after.txt`): `diff` printed nothing, so **STATE-IDENTICAL**. `git status --porcelain -- site/web/app/themes/` was identical before and after (`THEMES-GIT-STATUS-IDENTICAL`). The container's `/tmp` dump script was removed, and `agent-browser close` ran.
- **Outside the dump contract:**
  - As in pds-4-3, the theme switch rewrites the `sidebars_widgets.time` stamp inside the existing `theme_mods_*` options. No option was added or removed (`options_total` is the same).
  - `app/uploads/2026/10/` is an empty directory. It existed before this run (its parent's mtime is Oct 5, from earlier tasks), and the attachment files were deleted (`uploads_files` is the same).
- **Premium site / Fieldwork showcase:** not re-imported. Both sites hold an already-imported showcase on page 4, and `wp eval` shows `backdropImage=5` (a legacy bare ID) on both. A re-import would need `remove()` first. That deletes and recreates 12 attachments, 3 posts, 3 terms, a menu and a user with new IDs, and it wipes page 4's `_sek_data`. The result cannot be restored to an identical state. The showcase path is covered by PHPUnit instead: `DemoImporterTest` against starterkit asserts the object shape for backdropImage, posterImage, portrait and the three nested headshots. `DemoImporterClassicThemeTest` does the same against starterkit-classic for backdropImage and a headshot.

## Gates (final code, all exit 0)

| Gate | Exit | Counts |
|---|---|---|
| `make test` | 0 | free: `Tests: 799, Assertions: 4641, Skipped: 1` (baseline 798/1 skipped + 1 new test; the skip is the existing environment-dependent symlink/asset skip); premium: `OK (317 tests, 1659 assertions)` |
| `npm run type-check` | 0 | none |
| `npm run lint` | 0 | eslint clean |
| `npm run test -- --run` | 0 | 136 files, 2237 tests passed |
| `npm run build:free` | 0 | `main-D5rPvyjM.js` (no TS changed; same hash as pds-4-3) |
| `npm run build:premium` | 0 | `main-DhljsxRG.js` |
| `make check-pot` | 0 | both `.pot` "up to date" |

Extra checks (not in the prompt's list), all run on the final code:
- `cd docs-site && npm test`: exit 0, 101 tests (run because docs content changed).
- `npm run package:free`: exit 0.
- `npm run check:package -- --allow-placeholder-urls`: exit 0, all rules PASS including `source-parity` and `freshness`.

Before repackaging, `check:package` failed `source-parity` on `DemoImporter.php` and `sek-hero.php`. That was expected, because the gitignored artifact predated this change, and repackaging fixed it.

Plain `npm run check:package` with no flag still fails only `placeholder-urls` (`SEK_DOCS_BASE_URL` = `localhost:4321`). That is the documented expected failure until pds-6-1 (project-plan D1, line 36). This task did not cause it, and it is not a gate for this task.

## Deviations

- D1: I also corrected `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`, a living convention doc that gave "attachment id" as the image stored shape. The prompt's sweep list named plugins, themes, `docs-site/src/content` and the vocabulary doc, not this file.
  - pre_approved: true. Quote: "Sweep for other such comments/docs with `rg -n -i 'attachment id'`" and "In scope: … comments/docs describing the stored image shape".
  - budget_counted: false
- D2: I added a shared test trait, `tests/Support/AssertsImageObject.php`, and a new resolver unit test in `DemoImporterTest`, rather than inline assertions in each file.
  - pre_approved: true. Quote: "assert the object shape (int `id` > 0 matching the attachment, non-empty `url`, string `alt`, non-empty `thumbnail`)" across three test classes. The trait is the same assertion, reused.
  - budget_counted: false
- D3: I relabelled the `StarterSourceRenderTest` render-shape cases. Behaviour is unchanged.
  - pre_approved: true. Quote: "Sweep both plugins' tests for any other bare-ID expectation on image leaves".
  - budget_counted: false

In-scope fixes: one. `npm run package:free` regenerated the gitignored release artifact so `check:package` source-parity passes again. No source change was needed, and the seven prompt gates were green on the first final-code run.

## Coordination notes

- **[pds-4-3a → pds-4-3 revise round] screenshot-1 retake is unblocked.** A fresh starter install now stores the object, and the editor's Backdrop Image field shows the thumbnail with Change/Remove (see `live-editor-backdrop-image.png`). The retake needs a fresh starter install, because an install made before this change keeps its bare ID. `build:free` gives the same `main-D5rPvyjM.js` as pds-4-3's capture.
- **Existing dev-site data is legacy.** Both docker sites' Fieldwork showcase page (page 4) still stores bare IDs (`backdropImage=5`) from earlier imports. Front-end renders are unaffected, because every template resolves through `sek_resolve_attachment_id()` / the tolerant `sek-hero.php` branch. In the editor those image fields show "Select Image" until the showcase is removed and re-imported. Any later screenshot of the showcase in the editor needs a re-import first.
- `check:package` with no flag stays red only on `placeholder-urls` until pds-6-1 (plan D1).

## Lessons applied

The task's `index.yaml` has no `lessons` array (the pipeline's `dynamic.lessons: path` points at the index), so no lessons were prescribed by id. These index lessons shaped the work:
- `handoff-runtime-read`: I re-read pds-4-3's `generator-result-1.md` for the state bracket (dump fields, removal flow, the `@e73` vs `@e74` hazard, the theme_mods caveat) instead of trusting the prompt's line numbers.
- `test-failures-never-out-of-scope`: all seven gates were run on the final code. The `check:package` source-parity failure was fixed by repackaging, not explained away.
- `fixture-isolation-for-round-trip-tests`: the install ran only on a throwaway, gitignored `twentytwentyone`; Update/Save Config were never pressed; the bracket was proven by dump diff, a theme-dir listing diff and a `git status` diff.
- `sweep-table-in-handoff` / `enumerate-then-reconcile-for-completeness-contracts`: every `attachment id` hit has a disposition in the table above.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (referenced in DemoImporter's class doc): the fix lives in the one leaf resolver every descent path reaches, and is tested at a nested `children` depth (`team-member.headshot`).
- `refactors-replace`: the gallery-only resolver was generalised and renamed rather than kept beside a near-copy.
- `bundle-rebuild-precondition-for-typescript-regressions`: no TS changed, so the PHP change is live without a rebuild. I still ran `build:free` per the prompt, and the hash matched pds-4-3.
- `agent-git-discipline`: no commits; HEAD stays `587b342b`, and docs-site HEAD stays `eb80aae`.
