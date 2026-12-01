# Generator result: pds-2-3 (iteration 1)

## What was implemented

`SEK\StarterInstaller` is the service that turns an unconfigured classic theme into a working SEK theme and reverses the change. It is the codebase's first `WP_Filesystem` user. It is not wired into `sek_bootstrap()`, because pds-2-5 does the wiring.

- **What it does.** `plan()` describes the change as data. `install()` writes the bundled `starter/` tree into the injected theme dir through `$wp_filesystem`, and can optionally edit `page.php` behind token-level detection. It records everything it wrote in the `sek_starter_install` option (autoload off). `uninstall()` reverses the install from that record.
- **Page template.** A new plugin-shipped page template, `starter/page-templates/sek-starter-template.php` (`Template Name: SEK Starter`), is what install copies to the theme root.
- **Tests.** `StarterInstallerTest` has 28 test methods, one of them data-provided with 9 rows (36 tests). They cover every Step 6 branch, using throwaway theme and starter dirs under `get_temp_dir()`.

Design points that were not spelled out in the prompt:

- **Path checks run before any write or delete.** `install()` runs the containment and symlink check on every target (and every parent dir it may create) before it initialises the filesystem or writes anything. `uninstall()` does the same for every recorded path before it deletes anything. A failed check throws `\RuntimeException`, with the dynamic part `esc_html()`'d. A throwable raised during the write phase rolls back first and is then rethrown.
- **Rollback restores page.php from memory.** It uses the original bytes held in memory, which were already verified to equal the backup. The backup is kept if that restore write fails.
- **Rollback covers the manifest write too.** A failed `add_option` (`manifest-write-failed`) undoes the files like any write failure.
- **`deepestFirst()`** orders created dirs for removal by depth, then by name (descending).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/StarterInstaller.php` (new): the service.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/page-templates/sek-starter-template.php` (new): the page template source, which install copies verbatim to `<theme>/sek-starter-template.php`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterInstallerTest.php` (new): the tests, plus two seam doubles. `RecordingStarterInstaller` records the order of `writeFile()` calls. `FailingStarterInstaller` fails the Nth `writeFile()` call and only that call.

Nothing else was touched: no edits to `sek_bootstrap()`, `AdminPages`, `DemoContentHandler`, `DemoImporter`, `Strings`, the `.pot`, the rest of `starter/`, or any theme. No translatable string was added.

Context staging: declined (empty `context` array by design). Every runtime-read file was read live.

## Return shapes as implemented

**`plan(): array`** (data only, no prose):

```
[
  'items' => [
    ['type' => 'config',        'path' => '.sek.yml'],
    ['type' => 'section',       'path' => 'sections/<file>'],      // one per file under starter/sections (enumerated at runtime, sorted)
    ['type' => 'post-type',     'path' => 'post-types/<file>'],    // one per file under starter/post-types
    ['type' => 'page-template', 'path' => 'sek-starter-template.php'],
    ['type' => 'page-php-edit', 'path' => 'page.php'],             // only when pagePhpEditOffered
    ['type' => 'demo-content'],                                    // no path; importer-owned page + media
  ],
  'pagePhpEditOffered' => bool,
  'blockers' => [ ['code' => <code>, 'path' => <theme-relative>|null], ... ],
]
```

Blocker codes and their `path` values:

- `no-theme-dir`: null.
- `block-theme`: `templates/index.html` or `block-templates/index.html`, whichever was found.
- `filesystem-method`: null.
- `file-mods-disallowed`: null.
- `target-exists`: one entry per existing target, including `.sek.yml`.
- `config-dir-occupied`: `sections` or `post-types`. A `.yaml`/`.yml` file anywhere under the dir counts (case-insensitive).
- `already-installed`: null. Raised whenever the option exists, whichever theme it records.

When the theme dir is missing, the dir-dependent checks (block theme, filesystem method, target-exists, config-dir) are skipped. `file-mods-disallowed` and `already-installed` are still evaluated.

**`install(bool $editPagePhp = false): array`**:

- On success: `['ok' => true, 'written' => list<rel path>, 'pagePhpEdited' => bool]`. `written` is in write order and ends with `page.php.sek-backup` and `page.php` when the edit ran.
- Refused because of blockers: `['ok' => false, 'errors' => <unique blocker codes>, 'blockers' => <plan blockers>]`.
- Edit requested but not offered: `['ok' => false, 'errors' => ['page-php-edit-not-offered']]`.
- Filesystem init failed: `['ok' => false, 'errors' => ['filesystem-init-failed']]`.
- Write-phase failure, after rollback: `['ok' => false, 'errors' => [<code>] (+ 'rollback-incomplete'), 'failed' => list<rel path>]`. The possible codes are `source-read-failed`, `mkdir-failed`, `write-failed`, `backup-verify-failed`, `page-php-edit-failed` and `manifest-write-failed`.
- An unsafe path throws `\RuntimeException` before anything is written.

The stored manifest (`sek_starter_install`, autoload off):

```
['version' => 1, 'themeDir' => <realpath>, 'stylesheet' => get_stylesheet(),
 'files' => [<rel> => <sha1 of written bytes>], 'createdDirs' => list<rel dir>,
 'pagePhp' => null | ['backup' => 'page.php.sek-backup', 'editedSha1' => <sha1>],
 'pageId' => null, 'installedAt' => time()]
```

`files` holds the starter files only. `page.php` and its backup are recorded under `pagePhp`.

**`uninstall(): array`**:

- On success: `['ok' => true, 'deleted' => list<rel>, 'kept' => list<rel>, 'missing' => list<rel>, 'pagePhpRestored' => bool]`. `deleted` also lists the removed directories and the deleted backup.
- No manifest: `['ok' => false, 'errors' => ['not-installed']]`.
- Theme mismatch (nothing touched): `['ok' => false, 'errors' => ['theme-mismatch'], 'stylesheet' => <recorded>]`.
- Filesystem init failed: `['ok' => false, 'errors' => ['filesystem-init-failed']]`.

How uninstall treats each item:

- **A file that cannot be deleted** (the `delete()` call returns false) is reported under `kept` and stays in the manifest.
- **`page.php` whose current sha1 equals `editedSha1` but has no backup** is kept, and its record is retained.
- **`page.php` that changed or was deleted:** each of `page.php` and the backup goes under `kept` if it still exists, or under `missing` if not.
- **The option** is deleted only when no file was kept and no `page.php` record was retained. Otherwise it is narrowed:
  - `files` keeps only the kept files.
  - `createdDirs` keeps only the dirs still present.
  - `pagePhp` stays only if retained.
  - `pageId` resets to null.
  - `version`, `themeDir`, `stylesheet` and `installedAt` are unchanged.
- **A created dir that is non-empty only because of the user's own files** does not count as "kept" on its own. The docblock records this.

**Other public methods:**

- `isInstalled()`: the manifest exists.
- `manifest()`: the option if it is an array, otherwise null.
- `manifestMatchesTheme()`: true when the manifest's `themeDir` is a string equal to the `realpath` of the injected dir. This is the one place the comparison lives, and `uninstall()` uses it.
- `recordPageId(int)`: sets `pageId` (display only). It does nothing when there is no manifest.
- Public constants: `OPTION`, `MANIFEST_VERSION`, `FILE_MOD_CONTEXT`, `PAGE_PHP`, `PAGE_PHP_BACKUP` and `PAGE_PHP_REPLACEMENT`.

## Token-detection rules as implemented (`editPagePhpSource()`)

1. `token_get_all($source, TOKEN_PARSE)`. A `\ParseError` means not offered.
2. Count occurrences of `the_content` in code. Comments and inline HTML are ignored. All comparisons are case-insensitive, because PHP function names are. Each of these counts:
   - a `T_STRING`;
   - a `T_NAME_FULLY_QUALIFIED`, `T_NAME_QUALIFIED` or `T_NAME_RELATIVE` whose last segment is `the_content` (so `\the_content()` counts);
   - a `T_CONSTANT_ENCAPSED_STRING` whose unquoted value, with any leading `\` removed, is `the_content` (a callback or hook name).

   The count must be exactly 1.
3. That one occurrence must be the `T_STRING` spelled exactly `the_content`.
4. The previous meaningful token (whitespace, `T_COMMENT` and `T_DOC_COMMENT` skipped) must start a statement: `;`, `{`, `}`, `:` or `T_OPEN_TAG`. This excludes `->`, `?->`, `::`, `function`, `new`, `echo`, `@`, assignment, `<?=` and similar contexts.
5. The next meaningful tokens must be `(`, then `)`, then `;`.
6. The tokens from `the_content` through `;` are replaced by `PAGE_PHP_REPLACEMENT`, and every other token's text is emitted unchanged.
7. The edited source must tokenise with `TOKEN_PARSE`, or the edit is not offered.

`plan()` also reports the edit as not offered in these cases: the theme has no regular `page.php`, `page.php` is a symlink, or `page.php.sek-backup` already exists (or is a symlink). `install(true)` re-reads `page.php` through `$wp_filesystem` and re-runs the detection on those bytes.

## Branch coverage (Step 6 bullet → test method)

| Step 6 bullet | Test method(s) |
|---|---|
| writable install writes every mapped file (`.sek.yml` from `sek.yml`, page template at root), correct sha1s | `test_install_writes_every_mapped_file_and_records_sha1s` (also asserts autoload off) |
| `target-exists` blocker + `install()` refusing | `test_target_exists_blocker_and_install_refuses` |
| `config-dir-occupied` blocker | `test_config_dir_occupied_blocker` (a `.yml` in `post-types/` blocks; a `.txt`-only `sections/` does not) |
| `block-theme` blocker | `test_block_theme_blocker` |
| `filesystem-method` blocker (`ftpext` filter, removed after) | `test_filesystem_method_blocker` |
| `file-mods-disallowed` blocker (`__return_false`, removed after) | `test_file_mods_disallowed_blocker` |
| `no-theme-dir` | `test_no_theme_dir_blocker` (empty string, missing dir, a file path) |
| `page.php` offered: one bare `the_content();` | `test_page_php_edit_offered_for_one_bare_the_content_call` |
| `page.php` not offered: zero; two; `the_content('More')`; `$x->the_content();`; `'the_content'` callback; `\the_content();` | `test_page_php_edit_not_offered` with data sets `zero calls`, `two calls`, `call with arguments`, `method call`, `callback string`, `fully qualified call` (plus `echoed call`, `static call`, `syntax error`) |
| `already-installed` incl. a different theme dir | `test_already_installed_blocker_including_a_manifest_for_another_theme` |
| `uninstall()` on a different theme dir → `theme-mismatch`, deletes nothing | `test_uninstall_on_a_different_theme_dir_returns_theme_mismatch_and_deletes_nothing` |
| `manifestMatchesTheme()` false/true/false | `test_manifestMatchesTheme` |
| manifest records `themeDir` and `stylesheet` | `test_manifest_records_theme_dir_and_stylesheet` |
| edit writes backup first; backup = original bytes; edited file = snippet and nothing else changed | `test_install_with_page_php_edit_writes_verified_backup_first_and_changes_only_the_call` |
| `install(true)` refused when not offered | `test_install_page_php_edit_refused_when_not_offered` |
| rollback on a mid-install failure (Nth-call seam), theme as it was | `test_install_rolls_back_on_a_mid_install_write_failure` (fails write 3); `test_install_rollback_restores_page_php_when_its_edit_write_fails` (fails the `page.php` write) |
| uninstall deletes untouched files + empty created dirs + option | `test_uninstall_deletes_untouched_files_and_empty_created_dirs_and_the_option` |
| uninstall keeps an edited file; narrowed option keeps version/themeDir/stylesheet; `manifestMatchesTheme()` true; second uninstall completes | `test_uninstall_keeps_an_edited_file_narrows_the_manifest_and_a_second_uninstall_completes` (user deletes the file); `test_uninstall_deletes_a_kept_file_once_the_user_restores_it` (user restores the bytes) |
| uninstall restores `page.php` on hash match, deletes backup | `test_uninstall_restores_page_php_on_hash_match_and_deletes_the_backup` |
| uninstall leaves `page.php` + backup when `page.php` changed | `test_uninstall_leaves_page_php_and_the_backup_when_page_php_changed_after_the_edit` |
| symlink-escape target refused | `test_a_symlinked_sections_dir_escaping_the_theme_is_refused` |

Additional tests: `test_plan_lists_items_with_data_only_shape`, `test_page_php_edit_not_offered_when_the_backup_path_exists`, `test_recordPageId_stores_the_display_page_id`, `test_uninstall_reports_a_missing_file_without_error` and `test_uninstall_refuses_a_recorded_path_that_escapes_the_theme`.

**Non-vacuity check.** I temporarily mutated the source and then restored it byte-identical (confirmed with `cmp`):

- Relaxing `count($hits) !== 1` made `two calls` and `callback string` fail.
- Disabling the `is_link()` refusal made the symlink test fail. The realpath containment check still threw, but with the "escapes" message, so nothing was written outside the theme.

## Pass S count line

`4 findings (3 ERROR, 1 WARNING)`. They are exactly B004 (`.phpunit.result.cache` hidden_files ERROR), B005 (`phpunit.xml.dist` application_detected ERROR), B043 (`readme.txt` outdated_tested_upto_header ERROR) and B044 (`.gitignore` hidden_files WARNING). There are no findings in `includes/StarterInstaller.php` or `starter/page-templates/sek-starter-template.php`. The command was exactly as in `pcp-baseline.md` § 2, redirected to a file.

**Sniff confirmation.** I removed the annotation temporarily and re-ran Pass S. It reported `starter/page-templates/sek-starter-template.php 21 ERROR WordPress.Security.EscapeOutput.OutputNotEscaped` (5 findings). The annotation is on that line, line 21 (`echo $sek_starter_sections;`), and names that sniff. With the annotation restored (`cmp` confirmed byte-identical), the count is back to 4.

| file:line | Sniff | Reason |
|---|---|---|
| starter/page-templates/sek-starter-template.php:21 | WordPress.Security.EscapeOutput.OutputNotEscaped | prescribed text: section templates escape every field at output; `sek_render_sections()` returns their assembled HTML (escaping would strip the scoped `<style>` blocks) |

## Verification outputs (verbatim)

Docker preflight: `make up SITE=free && make up SITE=premium && make isAccessible` gave exit 0 and `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` (exit 0). The free suite went from 706 (pds-2-2) to 742, the +36 new tests:
```
OK, but incomplete, skipped, or risky tests!
Tests: 742, Assertions: 3628, Skipped: 1.
[make test] Running premium-plugin suite...
OK (317 tests, 1659 assertions)
```
The run also prints five `PHP Notice: Function wp_is_block_theme was called incorrectly` lines. They come from the WP test-suite bootstrap, before `Installing...` and before any test runs. This code does not call `wp_is_block_theme()`: it probes the files directly, so it can test the injected dir.

`php -l` (php-cli container) reported `No syntax errors detected` for all three new files.

Sweep:
```
$ rg -nP '(?<!->)(?<!::)\b(file_put_contents|unlink|mkdir|rmdir|copy|rename|chmod|fopen|error_log)\s*\(' site/web/app/plugins/section-editor-kit/includes/StarterInstaller.php; echo "sweep-done exit=$?"
sweep-done exit=1
```

Git status:
```
$ git status --porcelain -- site/web/app/themes/
(empty)
$ git status --porcelain -- site/web/app/plugins/section-editor-kit/starter
?? site/web/app/plugins/section-editor-kit/starter/page-templates/
```

`make check-pot` (exit 0):
```
[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.
[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
```

After the runs, no `sek-starter*` dir is left in the container's `/tmp`.

## Deviations

- D1: The page.php detection is stricter than the prompt's minimum.
  - The previous meaningful token must start a statement (`;`, `{`, `}`, `:`, open tag), not merely avoid `->`/`?->`/`::`/`function`. This excludes `echo the_content();`, `$x = the_content();` and the like.
  - Name matching is case-insensitive when counting occurrences, but only the exact lowercase spelling qualifies for the edit.
  - Qualified and relative names ending in `\the_content` also count.
  - The edited source must parse (`TOKEN_PARSE`) for the edit to be *offered*, not only for it to be written. This keeps `pagePhpEditOffered` truthful.
  - Each change only narrows when the edit is offered.
  - pre_approved: false
  - budget_counted: false
- D2: `pagePhpEditOffered` is false when `page.php` is a symlink or `page.php.sek-backup` already exists. Writing the backup would otherwise overwrite an existing file, or write through a link. This is not a new blocker code: the edit is optional, so the install itself stays available.
  - pre_approved: false
  - budget_counted: false
- D3: The error returns carry extra keys and codes beyond the prompt's minimal shape, all of them codes rather than prose:
  - a blocker refusal adds `blockers`, and a write failure adds `failed`;
  - the error-code set includes `filesystem-init-failed`, `source-read-failed`, `mkdir-failed`, `write-failed`, `backup-verify-failed`, `page-php-edit-failed`, `manifest-write-failed` and `rollback-incomplete`;
  - `uninstall()` lists removed dirs and the deleted backup under `deleted`.
  - pre_approved: false (the prompt says "return an error listing what failed"; the key names are my choice)
  - budget_counted: false
- D4: Five tests and three extra data-provider rows beyond Step 6. They are listed under "Additional tests" above, plus the extra `not offered` rows (`echoed call`, `static call`, `syntax error`). The plan's DISALLOW_FILE_MODS "separate process" note is superseded by the prompt's `file_mod_allowed` filter approach, which is what the test uses.
  - pre_approved: false
  - budget_counted: false

In-scope fixes: none.

## Coordination notes

These notes are for pds-2-5 (wiring and screens):

- **Constructor arguments.** Construct the service with `apply_filters('sek/theme_directory', get_template_directory())` and `SEK_PLUGIN_DIR . 'starter'`.
- **Exceptions.** `install()` and `uninstall()` can throw `\RuntimeException` on an unsafe path, for example a theme `sections` symlink or a tampered manifest path. Nothing has been written or deleted when that happens. The handler should catch it and redirect with an error notice.
- **Redirect after install.** Per the Phase 2 gotcha, the bootstrap `ConfigLoader` does not see the new `.sek.yml` in the install request.
- **`already-installed` with a theme switch.** `already-installed` blocks every install while the option exists, including on another theme. The screen should use `manifestMatchesTheme()` to decide between offering Remove and telling the user to switch back to `manifest()['stylesheet']`. `uninstall()`'s `theme-mismatch` return carries that stylesheet.
- **The `demo-content` item** has no `path`. The screen supplies its copy, such as "a demo page with images".
- **`recordPageId()`** is display-only. Call it after the importer creates the page. The importer still owns deletion.
- **`get_filesystem_method()` writes a probe file.** `plan()` calls `get_filesystem_method([], $themeDir, true)`, and core implements that by creating and deleting a `temp-write-test-*` file in the theme dir on each call. This is core behaviour, but worth knowing when you snapshot the theme in the browser pass.
- **Relaxed ownership.** With relaxed ownership (`true`, as prescribed), core reports `direct` whenever the theme dir is writable, even if the PHP user does not own the WordPress files. Files written that way are owned by the PHP user. The FPM container on the dev site runs as `1000:1000`, so this does not arise there.

This note is for pds-2-4: no interface was assumed. The service never touches posts, and `pageId` defaults to null.

## Lessons applied

- `fixture-isolation-for-round-trip-tests`:
  - Every test builds `get_temp_dir()/sek-starter-installer-test-<uniqid>/{theme,starter}`. `starter` is a copy of the committed `starter/` tree, which is read only to make the copy. Both dirs are passed to the constructor, and everything is removed in `tearDown()` along with the option and every added filter.
  - No test writes to, or points the service at, `site/web/app/themes/**` or the committed `starter/`.
  - `git status --porcelain -- site/web/app/themes/` is empty, and no `sek-starter*` temp dir survives in the container.
- `handoff-runtime-read`:
  - I read pds-2-1's `generator-result-1.md` and pds-2-2's latest, `generator-result-2.md`, before writing any code.
  - From pds-2-1 I took the `sek.yml` → `.sek.yml` rename, the `$sek_starter_*` prefix convention, and the note that the installed templates need the plugin active.
  - From pds-2-2 I took `sek_render_sections()`'s `''` contract and the `the_content()` fallback shape, which both the page template and the `page.php` snippet use.
  - I then read the live `helpers.php`, `ConfigFileManager::validatePath()`/`resolvePathAgainstRealDir()`, `sek_bootstrap()` and `starterkit-classic/page.php`, and located every site by identifier rather than line number.
