# Generator: pds-2-3 — The `StarterInstaller` service

You are a generator building the service that turns an unconfigured classic theme into a working SEK theme. It plans the change as itemised data, writes the bundled starter tree into the active theme through the `WP_Filesystem` API, optionally edits the theme's `page.php` behind strong guards, records everything it wrote in a manifest, and reverses it cleanly. This is the first `WP_Filesystem` user in the codebase, and it writes into a directory the plugin does not own, so path safety and reversibility are the whole job. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, line-number drift, the self-contained runtime-read list (this task's `context` array is empty by design), Read-before-Edit, Docker preflight before `make test`, and the shell hazards. This prompt adds the task specifics. Prose-only abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full paths.

## Why (read first)

Read `spec.md` (Requirements § First-run, Data Models, the Assumption Validation Log rows A1–A3, and § Planning Decisions) and `project-plan.md` § pds-2-3 plus Phase 2's Gotchas. In short, the install follows the ACF Local JSON precedent: an explicit user action writes config and templates into the theme via `WP_Filesystem`, and a read-only or unsafe environment degrades to instructions. The default render invocation is a dedicated custom page template. The optional `page.php` edit is the spec's weakest assumption (A3, low confidence). It is offered only under strict detection, always backed up, and removable in one place (`plan()`) if the wp.org review rejects it.

## Step 0 — Predecessor and runtime reads (locate by identifier)

Your dependencies are pds-2-1 and pds-2-2. Read the latest `generator-result-*.md` of each under `.context/praxis/specs/plugin-directory-submission/tasks/` (list them with Glob first and take the highest iteration; lesson `handoff-runtime-read`). Then read the live files; they win over this prompt:

- `FREE/starter/` (from pds-2-1): `sek.yml`, `sections/`, `post-types/`. pds-2-1 named the config root `sek.yml` (no dot) because Plugin Check's `plugin_repo` `hidden_files` check forbids dotfiles in the plugin. **You write it into the theme as `.sek.yml`.** pds-2-1 also gave `ConfigLoader` an optional config-filename argument; you do not need it here.
- `FREE/includes/helpers.php` → `sek_render_sections()` (from pds-2-2). It returns the post's sections inside a `data-sek-sections` wrapper and `''` when the post has no SEK data outside preview (in preview it returns the empty wrapper, so the editor can insert a first section). Your page template and `page.php` snippet call it.
- `FREE/includes/ConfigFileManager.php` → `validatePath()` and `resolvePathAgainstRealDir()`: the codebase's path-containment discipline (null byte, absolute path, `..`, `realpath` of the scope dir, `str_starts_with($resolved, $realScopeDir . '/')`). Mirror the discipline for every write and delete target; do not call these private methods.
- `FREE/includes/AdminPages.php` → `handleCreateConfig()`: today's raw `@file_put_contents` theme write. **Do not copy it**; this service uses `WP_Filesystem`.
- `FREE/section-editor-kit.php` → `sek_bootstrap()` and how `ConfigLoader` gets its theme dir (`apply_filters('sek/theme_directory', get_template_directory())`).
- `site/web/app/themes/starterkit-classic/page.php`: a real classic `page.php` with its render call shape. Use it as a reading example only, and never as a write target.
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (Pass S command) and the pds-1-4 rules on banned/discouraged functions (prefer `wp_delete_file`/`$wp_filesystem->delete()` over `unlink`, never `chmod`/`error_log`, `esc_html()` every dynamic part of an exception message).

## Step 1 — The page template source file

Create `FREE/starter/page-templates/sek-starter-template.php`. It ships in the plugin and install copies it verbatim to the theme root (WordPress only discovers page templates in the theme). Contents:

- A file header with `Template Name: SEK Starter`.
- The ABSPATH guard copied from `FREE/includes/helpers.php`.
- `get_header();`, then the standard loop. Inside it, render `sek_render_sections()` when the function exists and returns a non-empty string, otherwise `the_content();`. Then `get_footer();`.
- The echo of the tag's output carries one line-scoped annotation on the reported line: `// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- section templates escape every field at output; sek_render_sections() returns their assembled HTML`. Plugin Check scans this file in the plugin, and escaping the HTML (even with `wp_kses_post`) would strip the section templates' scoped `<style>` blocks. Confirm the sniff code against Pass S (Step 7); if Plugin Check reports a different code or line, follow the report.

## Step 2 — `FREE/includes/StarterInstaller.php` (namespace `SEK`, ABSPATH guard after `namespace`)

**Constructor**: `__construct(string $themeDir, string $starterDir)`. Both are injected so every test points at throwaway directories. The bootstrap later passes `apply_filters('sek/theme_directory', get_template_directory())` and `SEK_PLUGIN_DIR . 'starter'`. **Do not wire it into `sek_bootstrap()` in this task**: nothing calls it until pds-2-5, which does the wiring.

**Source → target map**: a single private method, so the mapping lives in one place.

- `sek.yml` → `.sek.yml`
- every file under `sections/` → `sections/<same name>`
- every file under `post-types/` → `post-types/<same name>`
- `page-templates/sek-starter-template.php` → `sek-starter-template.php` (theme root)

Enumerate the starter tree at runtime; do not hardcode the section filenames.

**`plan(): array`** returns structured data only, with no translated prose. pds-2-5 turns it into screen copy via `Strings`, so this task adds no translatable string and leaves the `.pot` alone. Shape (document it in the docblock):

- `items`: one entry per change, each `['type' => <code>, 'path' => <theme-relative path>]`, where type is one of `config`, `section`, `post-type`, `page-template`, `page-php-edit`. The demo page, media and template assignment are pds-2-4's import and pds-2-5's screen; list them here as `['type' => 'demo-content']` so the screen can itemise "a demo page with images" without this service knowing the fixture.
- `pagePhpEditOffered`: bool (Step 3). The `page-php-edit` item appears only when it is true.
- `blockers`: a list of `['code' => <code>, 'path' => <theme-relative path or null>]`. When non-empty, `install()` refuses. Codes:
  - `no-theme-dir`: the theme dir is empty or not a directory.
  - `block-theme`: detected **on the injected dir** the way `WP_Theme::is_block_theme()` does (`templates/index.html` or `block-templates/index.html` exists), so it is testable. Classic-only is a spec decision.
  - `filesystem-method`: `get_filesystem_method([], $this->themeDir, true)` is not `'direct'`. (`WP_Filesystem` could prompt for FTP credentials, which this flow does not support; it degrades instead.)
  - `file-mods-disallowed`: `! wp_is_file_mod_allowed('sek_starter_install')`. This core API covers `DISALLOW_FILE_MODS` (D6a) and is filterable via `file_mod_allowed`, so tests need no separate process.
  - `target-exists`: one entry per target file that already exists (`.sek.yml` included).
  - `config-dir-occupied`: `sections/` or `post-types/` already exists and contains any `.yaml`/`.yml` file. Writing `.sek.yml` would otherwise merge the theme's unrelated YAML into the SEK config.
  - `already-installed`: the `sek_starter_install` option exists (path `null`). This holds even when it records a **different** theme, because a user who installed on theme A and then switched to theme B must remove the A install first (after switching back). A second install must never overwrite the manifest and orphan the first install's files.

**Path safety**: every target is composed from the theme dir and a map-produced relative path. Before any write or delete, assert containment the `ConfigFileManager` way: `realpath()` of the theme dir, the target's parent resolved (it may not exist yet; resolve the nearest existing ancestor), `str_starts_with(<resolved>, <realThemeDir> . '/')`. Also refuse to follow a symlinked target or a symlinked intermediate directory. A failed assertion is an exception whose dynamic parts are `esc_html()`'d.

## Step 3 — `page.php` detection and the edit

`pagePhpEditOffered` is true only when the theme has a `page.php` and, using `token_get_all()` (never a regex), all of the following hold:

- there is **exactly one** `T_STRING` token `the_content` in the whole file that is a function call;
- that call is bare: `(` immediately followed by `)` (whitespace and comments aside), then `;`;
- it is not a method or static call (the previous meaningful token is not `->`, `?->` or `::`) and not a declaration (`function`);
- there is no other occurrence anywhere in the file. A second call, a call with arguments, a fully qualified `\the_content()` (PHP 8 tokenises it as `T_NAME_FULLY_QUALIFIED`, not `T_STRING`, so check that token type too), or `'the_content'` / `"the_content"` as a string literal (a callback; a `T_CONSTANT_ENCAPSED_STRING` whose unquoted value is `the_content`) all mean "not offered". A fully qualified bare call is also "not offered", because the replacement targets the plain form only.

The edit replaces exactly that statement's tokens with:

```php
if (function_exists('sek_render_sections') && ($sek_out = sek_render_sections()) !== '') { echo $sek_out; } else { the_content(); }
```

Rebuild the file from the token stream with only that span replaced, so every other byte is preserved. Re-tokenise the result and confirm it is valid. If `token_get_all` with `TOKEN_PARSE` throws on the edited source, abort the edit. Note for pds-2-5: many stock themes (for example `twentytwentyone`) render content from `template-parts/`, so their `page.php` has no bare `the_content()` and the edit is correctly not offered.

## Step 4 — `install(bool $editPagePhp = false): array`

1. Recompute `plan()`. Refuse with a returned error (not an exception) when `blockers` is non-empty, or when `$editPagePhp` is true but `pagePhpEditOffered` is false. This closes the window between the confirmation screen and the POST.
2. `require_once ABSPATH . 'wp-admin/includes/file.php';` then `WP_Filesystem()`; use `global $wp_filesystem`. Treat a falsy init as an error.
3. Create the needed directories with `$wp_filesystem->mkdir($dir, FS_CHMOD_DIR)`, recording each directory you created, and write each file with `$wp_filesystem->put_contents($target, $contents, FS_CHMOD_FILE)`. Read sources with `$wp_filesystem->get_contents()`.
4. If editing `page.php`: first write `page.php.sek-backup` (the exact original bytes) and verify it by re-reading, then write the edited file.
5. **Rollback**: if any write fails, delete every file this call wrote, remove the directories it created (if empty), restore `page.php` from the backup if it was already edited, and return an error listing what failed.
6. On success, store the option `sek_starter_install` with autoload off. It records:
   - `version` (1);
   - `themeDir` (the `realpath` of the theme dir written to) and `stylesheet` (`get_stylesheet()` at install time, for display);
   - `files` (theme-relative path → sha1 of the written bytes);
   - `createdDirs`;
   - `pagePhp` (`null`, or `['backup' => <rel path>, 'editedSha1' => <sha1>]`);
   - `pageId` (`null`; **display only**, see below);
   - `installedAt`.
7. Return `['ok' => true, 'written' => [...], 'pagePhpEdited' => bool]` or `['ok' => false, 'errors' => [...]]` (error codes, not prose).

**`isInstalled(): bool`**, **`manifest(): ?array`**, **`manifestMatchesTheme(): bool`** (true only when a manifest exists and its `themeDir` equals the `realpath` of this instance's theme dir; `uninstall()`'s `theme-mismatch` check and pds-2-5's screens both use it, so the comparison lives in one place), and **`recordPageId(int $pageId): void`**. pds-2-5's handler calls `recordPageId()` after pds-2-4's import creates the demo page (pds-2-4 does not depend on this task). The recorded id is for display only: the "View demo page" link and the remove screen's itemisation. **The authoritative owner of the demo page is pds-2-4's importer**, which tracks it in its own option and deletes it via `remove(DemoDescriptor::starter())`. This service never deletes or edits posts.

## Step 5 — `uninstall(): array`

Read the manifest; if it is absent, return `['ok' => false, 'errors' => ['not-installed']]`. If the manifest's `themeDir` is not the `realpath` of this instance's theme dir (the user switched theme since installing), touch nothing and return `['ok' => false, 'errors' => ['theme-mismatch'], 'stylesheet' => <recorded stylesheet>]`. The screen can then tell the user which theme to switch back to.

- For each recorded file: delete it (`$wp_filesystem->delete()`) only if its current sha1 equals the recorded sha1; otherwise keep it and report it under `kept` (the user edited it). A recorded file that no longer exists goes under `missing`, which is not an error.
- `page.php`: restore from the backup only when the current `page.php`'s sha1 equals `editedSha1`; then delete the backup. If `page.php` changed since the edit, keep both files and report them. Never overwrite a user's later edits.
- Remove each `createdDirs` entry only if it is now empty (deepest first).
- Delete the option only when nothing was kept. If something was kept, rewrite the option to list only the kept items, so a later uninstall still reports them. Narrow only `files`, `createdDirs` and `pagePhp`. Keep `version`, `themeDir`, `stylesheet` and `installedAt` unchanged, and reset `pageId` to `null` (the demo page is removed by the importer). That way `manifestMatchesTheme()` stays true and a second removal can finish. Document this choice in the docblock.
- Return `['ok' => true, 'deleted' => [...], 'kept' => [...], 'missing' => [...], 'pagePhpRestored' => bool]`. The demo page and media are removed separately: pds-2-5's handler calls `remove(DemoDescriptor::starter())`, which uses the importer's own record, so no page id passes between the two services.

## Step 6 — `FREE/tests/StarterInstallerTest.php`

Lesson `fixture-isolation-for-round-trip-tests` (weight 5): every test builds a throwaway theme directory under `get_temp_dir()` (unique per test, removed in `tearDown()`). It also builds a throwaway starter tree, or copies `FREE/starter/` into the temp dir. Tests pass both to the constructor. No test writes to, or points the service at, anything under `site/web/app/themes/**` or the committed `FREE/starter/`. Delete the option in `tearDown()`.

Cover each of the following as a named test:

- writable install writes every mapped file (`.sek.yml` from `sek.yml`, page template at the theme root) and records correct sha1s;
- `target-exists` blocker, plus `install()` refusing;
- `config-dir-occupied` blocker;
- `block-theme` blocker (create `templates/index.html`);
- `filesystem-method` blocker (`add_filter('filesystem_method', fn () => 'ftpext')`, removed after);
- `file-mods-disallowed` blocker (`add_filter('file_mod_allowed', '__return_false')`, removed after);
- `no-theme-dir`;
- `page.php` detection, offered: one bare `the_content();`;
- `page.php` detection, not offered: zero calls; two calls; `the_content('More')`; `$x->the_content();`; `'the_content'` used as a callback string; a fully qualified `\the_content();`;
- `already-installed` blocker when the option exists, including an option recording a different theme dir;
- `uninstall()` on a different theme dir returns `theme-mismatch` and deletes nothing;
- `manifestMatchesTheme()`: false with no manifest, true for the installing theme dir, false for another dir;
- the manifest records `themeDir` and `stylesheet`;
- install with the edit writes the backup first; the backup equals the original bytes; the edited file contains the snippet and nothing else changed;
- `install(true)` refused when not offered;
- rollback on a mid-install failure (simulate one with a seam, e.g. a protected `writeFile()` overridden in a test subclass to fail on the Nth call), leaving the temp theme as it was;
- uninstall deletes untouched files and empty created dirs and deletes the option;
- uninstall keeps an edited file and reports it; the option then lists only it, still carries `version`/`themeDir`/`stylesheet`, and `manifestMatchesTheme()` is still true; after the user restores or deletes the file, a second `uninstall()` completes and deletes the option;
- uninstall restores `page.php` on a hash match and deletes the backup;
- uninstall leaves `page.php` and the backup when `page.php` changed after the edit;
- a symlink-escape target (a `sections` symlink pointing outside the temp theme) is refused.

## Step 7 — Plugin Check: nothing new

The new class and the page template ship in the plugin. Run Pass S from `pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044, apart from the one annotated page-template line, which must not appear as a finding at all. Fix anything else. Annotate only a genuinely safe line, line-scoped, on the reported line, naming the reported sniff.

## Boundaries

Create `FREE/includes/StarterInstaller.php`, `FREE/starter/page-templates/sek-starter-template.php` and `FREE/tests/StarterInstallerTest.php`. Do not edit `sek_bootstrap()` (pds-2-5 wires the service), `AdminPages`, `DemoContentHandler`, `DemoImporter` (pds-2-4), `Strings` or the `.pot`, the rest of the starter tree, or any theme. Add no translatable string. Do not commit.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`).
- `rg -nP '(?<!->)(?<!::)\b(file_put_contents|unlink|mkdir|rmdir|copy|rename|chmod|fopen|error_log)\s*\(' site/web/app/plugins/section-editor-kit/includes/StarterInstaller.php; echo "sweep-done exit=$?"` prints only `sweep-done exit=1`: every write goes through `$wp_filesystem`. The lookbehinds exclude the required `$wp_filesystem->mkdir(…)`-style method calls, which a plain `\b` pattern would match. A hit inside a comment or docblock (for example "we never copy (…)") is not a call. Reword the comment so the sweep is clean, or, if the wording is needed, list the hit as a comment in the handoff. The gate is zero **code** hits.
- `git status --porcelain -- site/web/app/themes/` is empty, and `git status --porcelain -- site/web/app/plugins/section-editor-kit/starter` shows only the new `page-templates/` file.
- `make check-pot` green (no string added).
- Pass S per Step 7.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the file list;
- the `plan()`/`install()`/`uninstall()` return shapes as implemented;
- the token-detection rules as implemented;
- a branch-coverage table mapping each Step 6 bullet to its test method name;
- the Pass S count line;
- the verification outputs verbatim.

Record departures in Deviations, with `pre_approved`/`budget_counted` per item. In "Lessons applied", enumerate `fixture-isolation-for-round-trip-tests` and `handoff-runtime-read` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
