# Task Creation Result — pds-2-3

## Task overview

pds-2-3 builds `SEK\StarterInstaller`, the service behind the first-run install. It plans the change as structured data and refuses when the environment is unsafe: a block theme, a non-direct filesystem method, file mods disallowed, a target that already exists, or a config directory already holding YAML. It copies pds-2-1's bundled tree into the theme through `WP_Filesystem`, together with a new custom page template that calls pds-2-2's `sek_render_sections()`. It can optionally edit `page.php` when token analysis finds exactly one bare `the_content()`, backing the file up first. It records sha1s in a manifest option and uninstalls only what the user has not changed. pds-2-5 wires it into the admin flow.

## Template catalogue patterns referenced

`generator/general.md` is the backbone. The task is a new PHP service plus PHPUnit, with no replacement, and the runtime-read-list shape suits its dependence on pds-2-1/2-2 output. The path-containment discipline is taken from `ConfigFileManager::validatePath()` by reference rather than reuse, because that method is private and YAML-only. The evaluator adapts `evaluator/php-evaluator.md`, whose file-I/O-safety dimension is the review surface. Bespoke checks are added for WP_Filesystem-only writes, test isolation and branch coverage. Documentation uses `documentation/deviation.md`.

## Validations rationale

`[php-test]`, present in `commands.json`. Every behaviour is unit-testable against throwaway theme directories, because the theme and starter dirs are constructor-injected and every blocker has a filter or file-based seam. `check-pot` is run as a bespoke guard rather than a validation: the service deliberately returns codes, not prose. Browser verification belongs to pds-2-5.

## Prompt design choices

Five design calls sharpen the plan, and the maker approved them at task creation.

- The page template ships as a real file, so install is a pure copy and the one unavoidable `OutputNotEscaped` annotation is visible to Plugin Check in the plugin.
- `plan()` returns codes, which keeps strings in pds-2-5's `Strings` work.
- `wp_is_file_mod_allowed()` replaces a raw `DISALLOW_FILE_MODS` check. It is the core API, and it removes the plan's separate-process test.
- Block-theme detection runs on the injected directory, so it is testable.
- A `config-dir-occupied` blocker prevents the new `.sek.yml` from silently adopting a theme's unrelated YAML.

Rollback was added for mid-install failures, and bootstrap wiring was moved to pds-2-5 so no dead local is added. The `page.php` detection rules are spelled out token by token: this is the spec's lowest-confidence assumption (A3), and a regex would misfire on method calls and callback strings.

## Concerns and risks

The task is large (8hr) and the first of its kind in the codebase. The two subtle areas are path containment for paths that do not exist yet (resolve the nearest existing ancestor) and the rollback seam. The prompt names a concrete test seam for the rollback so it is testable. Child themes are not handled specially: the install writes into `get_template_directory()`, as the bootstrap `ConfigLoader` reads it. The phase review should judge whether that needs a blocker. The `page.php` edit will usually not be offered on stock themes that render through `template-parts/`. That is correct behaviour, and pds-2-5 is told to expect it.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The WP_Filesystem-only sweep uses rg -P with (?<!->)(?<!::) lookbehinds, because the plain \b pattern matched the required $wp_filesystem->mkdir( calls (H2). The manifest records themeDir and stylesheet; an already-installed blocker prevents a second install from orphaning the first; uninstall() against another theme returns theme-mismatch and touches nothing (M3). The recorded page id is display-only: the importer's option owns the demo page, and uninstall() no longer returns a pageId (M2). page.php detection also rejects the fully qualified \the_content() (T_NAME_FULLY_QUALIFIED) and 'the_content' string literals (L5). Tests and evaluator branch checks were extended to match.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

manifestMatchesTheme(): bool was added as the single place for the theme comparison, used by uninstall() and pds-2-5's screens, with tests (N3). The WP_Filesystem sweep gate is zero code hits, with comment mentions reworded or listed (N8). The sek_render_sections() description notes the preview wrapper (N5).

## Fifth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The kept-only option rewrite narrows only files, createdDirs and pagePhp. It keeps version, themeDir, stylesheet and installedAt, and resets pageId, so manifestMatchesTheme() stays true and a second removal completes. The test asserts this.
