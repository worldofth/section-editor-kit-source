# Plugin Check baseline: section-editor-kit (free)

Frozen "before" inventory for the WordPress.org directory submission. pds-1-4 sweeps it row by row; Phase 5 re-runs the same commands against the packaged artifact. Do not edit the findings table; record later counts elsewhere.

## 1. Header facts

| Fact | Value |
|---|---|
| Plugin Check version | `2.1.0` (installed as `wpackagist-plugin/plugin-check` pinned exactly `2.1.0` in `site/composer.json` `require-dev`; confirmed by `Version: 2.1.0` in `plugin.php`) |
| WordPress version | `6.9.1` (`make wp-cli SITE=free CMD='core version'`) |
| Run date | 2026-10-02 |
| Target | `section-editor-kit` 1.1.0 on the free site (`docker/free-site`), plugin active |
| Free build seen at run time | `site/web/app/plugins/section-editor-kit/dist/assets/main-Bv2AQ_Va.js` |
| Check registry | `wp plugin list-checks` lists 34 checks. Five of them are runtime checks (`enqueued_scripts_size`, `enqueued_styles_size`, `enqueued_styles_scope`, `enqueued_scripts_scope`, `non_blocking_scripts`) that `plugin check` only registers when `cli.php` is loaded early via `--require` |

`dist/assets/main-*.js` is recorded because pds-1-2 rebuilds `dist/` later: a different filename (hash) in a later run explains any dist-driven count difference. Plugin Check reported no finding that originates in `dist/` in this run, so a dist rebuild is not expected to move these counts.

### Installed CLI help excerpt the flags came from

Source: `wp help plugin check` (run inside the free php-cli container).

```
SYNOPSIS
  wp plugin check <plugin> [--checks=<checks>] [--exclude-checks=<checks>]
  [--ignore-codes=<codes>] [--format=<format>] [--categories]
  [--fields=<fields>] [--ignore-warnings] [--ignore-errors]
  [--include-experimental] [--exclude-directories=<directories>]
  [--exclude-files=<files>] [--severity=<severity>] ... [--slug=<slug>] [--mode=<mode>] [--ai] ...

  [--format=<format>]   Options are table, csv, json, ctrf, strict-table, strict-csv, strict-json, and strict-ctrf.
  [--fields=<fields>]   Limit displayed results to a subset of fields provided.
  [--exclude-directories=<directories>]
    Additional directories to exclude from checks.
    By default, `.git`, `vendor`, `vendor_prefixed`, `vendor-prefixed` and `node_modules` directories are excluded.
    This only excludes files from file-based scans. It does not suppress plugin-level findings ...
  [--categories]        Limit displayed results to include only specific categories Checks.
```

Facts verified against the installed source (`site/web/app/plugins/plugin-check/`), where the help text is silent or differs from the plan:

- `--categories` takes a value despite the help synopsis showing a bare flag (`Plugin_Check_Command::check()` runs `wp_parse_list($options['categories'])`). Categories in 2.1.0: `general`, `plugin_repo`, `security`, `performance`, `accessibility` (`Check_Categories`).
- `--format=json` prints one JSON array per file, prefixed with a `FILE: <path>` line, and omits the file name from each item. `--format=strict-json` prints a single JSON array and, with `--fields=file,...`, carries the file in each item. The commands below use `strict-json` with `--fields=file,line,column,type,code,message,docs`.
- Result items carry no category. The per-category counts below come from category-filtered runs, and each finding was attributed to its check by running every check on its own (each finding is emitted by exactly one check).
- Runtime checks exist only when the CLI bootstrap is loaded early: `--require=./web/app/plugins/plugin-check/cli.php` (path relative to the wp-cli working dir `/var/www/html`; file confirmed on disk). Without it `--checks=enqueued_scripts_size` errors with `Check with the slug "enqueued_scripts_size" does not exist`.
- Every `--exclude-directories` entry matches any path containing `/<name>/`.

## 2. Command lines

Run from the repository root with the free stack up (`make up SITE=free`). Each prints JSON to stdout; redirect to a file to compare.

**Pass S: static checks** (no CLI bootstrap; runtime checks not registered)

```
make wp-cli SITE=free CMD='plugin check section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs --exclude-directories=tests,vendor,bin,cli,docs'
```

**Pass R: static + runtime checks** (CLI bootstrap loaded early)

```
make wp-cli SITE=free CMD='plugin check section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs --exclude-directories=tests,vendor,bin,cli,docs --require=./web/app/plugins/plugin-check/cli.php'
```

**Category counts** (Pass R plus a category filter; run once per category in `general`, `plugin_repo`, `security`, `performance`, `accessibility`)

```
make wp-cli SITE=free CMD='plugin check section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs --exclude-directories=tests,vendor,bin,cli,docs --require=./web/app/plugins/plugin-check/cli.php --categories=plugin_repo'
```

**Pass C: sek-core only** (the five files under `packages/sek-core/src/`, which Pass S/R cannot see; see section 6). Plugin Check needs a directory with a plugin header, so the sources are copied into a throwaway directory inside the container (nothing in the repository is touched):

```
cd docker/free-site && docker compose exec -T -w /var/www/html php-cli bash -c 'rm -rf /tmp/sek-core-check && mkdir -p /tmp/sek-core-check && cp -r /var/www/packages/sek-core/src /tmp/sek-core-check/src && printf "<?php\n/**\n * Plugin Name: SEK Core Check Stub\n * Version: 1.0.0\n */\n" > /tmp/sek-core-check/sek-core-check.php'
cd ../.. && make wp-cli SITE=free CMD='plugin check /tmp/sek-core-check --slug=section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs'
cd docker/free-site && docker compose exec -T php-cli rm -rf /tmp/sek-core-check
```

Pass C also reports three findings caused only by the stub (`plugin_header_missing_plugin_description`, `plugin_header_no_license` on `sek-core-check.php`, and `no_plugin_readme`). Those are not baseline findings; ignore every Pass C item whose file is not under `src/`.

**Output shape (read this before parsing).** `--format=strict-json` prints ONE bare JSON array of `{file,line,column,type,code,message,docs}` objects, all on one line. There is no wrapping object and no per-file grouping. `make wp-cli` may print a short preamble (wp-cli or make lines) before it, so do not pipe the whole capture into a JSON parser. Slice from the first `[{` (not the first `[`: make's own `[make …]` echo lines contain one), for example `python3 -c "import json,sys; s=sys.stdin.read(); print(*[(r['file'], r['type'], r['code']) for r in json.JSONDecoder().raw_decode(s[s.index('[{'):])[0]], sep='\n')"`, or list the rows with `rg -o '"file":"[^"]*"|"code":"[^"]*"'`. The pds-2-2 evaluator, the pds-2-3 generator and the pds-2-3 evaluator each mis-parsed it once (pds-2-review Section 3 Rec 2). **Carry check:** Pass S must list exactly B004 (`.phpunit.result.cache` hidden_files ERROR), B005 (`phpunit.xml.dist` application_detected ERROR), B043 (`readme.txt` outdated_tested_upto_header ERROR) and B044 (`.gitignore` hidden_files WARNING); any other row is a new finding.

Equality of re-runs: Pass S and Pass R output are byte-identical to each other, and the commands are deterministic: repeat runs of Pass S, Pass R, `--categories=plugin_repo` and Pass C return identical output.

## 3. Summary counts

| Pass | ERROR | WARNING | Total |
|---|---|---|---|
| S (static) | 188 | 78 | 266 |
| R (static + runtime) | 188 | 78 | 266 |
| C (sek-core, `src/` files only) | 1 | 1 | 2 |

Pass R equals Pass S: the runtime checks execute (verified: they register only under `--require`, and run against a plugin that enqueues on the front end they report findings; for example `contact-form-7` returns `EnqueuedStylesScope`/`NonBlockingScripts.NoStrategy` warnings), but the free plugin enqueues nothing on the front end, so they report nothing for it.

**`plugin_repo` category errors: 188** (Pass R, `--categories=plugin_repo`; every one of the 188 ERRORs in the run belongs to `plugin_repo`). The spec target is zero.

Per-category counts, Pass R with a category filter. A check can belong to several categories, so the rows overlap and do not sum to the total.

| Category | ERROR | WARNING | Total |
|---|---|---|---|
| general | 131 | 0 | 131 |
| plugin_repo | 188 | 69 | 257 |
| security | 43 | 24 | 67 |
| performance | 1 | 9 | 10 |
| accessibility | 0 | 0 | 0 |

Per-check counts (Pass S/R, 266 findings):

| Check | Categories | ERROR | WARNING |
|---|---|---|---|
| `i18n_usage` | general, plugin_repo | 131 | 0 |
| `late_escaping` | security, plugin_repo | 43 | 0 |
| `plugin_review_phpcs` | plugin_repo | 10 | 44 |
| `file_type` | plugin_repo | 2 | 1 |
| `enqueued_resources` | plugin_repo, performance | 1 | 0 |
| `plugin_readme` | plugin_repo | 1 | 0 |
| `direct_db_queries` | security, plugin_repo | 0 | 19 |
| `performant_wp_query_params` | performance | 0 | 6 |
| `direct_db` | security, plugin_repo | 0 | 5 |
| `enqueued_scripts_in_footer` | performance | 0 | 3 |
| all other checks (`prefixing`, `localhost`, `offloading_files`, `plugin_header_fields`, `direct_file_access`, ...) | | 0 | 0 |

## 4. Findings table

One row per check code per file per disposition, with all lines listed (`(n findings)` is the number of reported items; some lines report two). Rows B001 to B051 come from Pass S/R; B052 and B053 come from Pass C and name the `packages/` path. IDs are stable.

| ID | Category | Check code | Type | File:line(s) | Message (verbatim, trimmed) | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| B001 | general+plugin_repo | `WordPress.WP.I18n.NonSingularStringLiteralDomain` (check `i18n_usage`) | ERROR | `includes/Strings.php`:91,92,94,96,97,109,110,112,114,115,127,128,129,130,131,133,134,135,137,139,141,143,145,157,158,159,160,161,173,176,178,179,180,181,182,196,198,199,200,201,202,203,215,216,217,219,231,232,234,254,256,258,260,267,283,284,285,286,300,315,329,331,332,335,337,338,350,353,355,357,358,361,369,373,375,382,387,403,405,409,414,419,424,427,431,436,441,446,451,465,467,480,484,486,487,488,489,491,493,495,497,499,501,503,505,507,509,511 (108 findings) | The $domain parameter must be a single text string literal. Found: self::DOMAIN | `fix:pds-1-4` | Text domain passed as `self::DOMAIN` (class constant). Replace with the literal `section-editor-kit` at every call. No msgid changes, so only `#:` line references move in the `.pot`. |
| B002 | general+plugin_repo | `WordPress.WP.I18n.MissingTranslatorsComment` (check `i18n_usage`) | ERROR | `includes/Strings.php`:199,200,201,202,203,231,232,234,254,256,258,260,265,285,387 (15 findings) | A function call to __() with texts containing placeholders was found, but was not accompanied by a "translators:" comment on the line above to clar... | `fix:pds-1-4` | Add a `/* translators: ... */` comment on the line above each placeholder string. Comments only; msgids unchanged. |
| B003 | general+plugin_repo | `WordPress.WP.I18n.UnorderedPlaceholdersText` (check `i18n_usage`) | ERROR | `includes/Strings.php`:231,232,234,254,256,258,260,266 (8 findings) | Multiple placeholders in translatable strings should be ordered. Expected "%1$s, %2$s", but got "%s, %s" in 'Field-type YAML failed to parse: %s: %s'. | `fix:pds-1-4` | Multiple unordered `%s` placeholders. Fix is numbered placeholders (`%1$s`, `%2$s`), which necessarily CHANGES these msgids (and the call-site args stay in order). This conflicts with pds-1-4's "no msgid change" boundary: pds-1-4 must treat exactly these 8 msgid edits as expected, regenerate the `.pot`, and note them in its msgid-set diff. Tests that pin the composed strings stay valid because `sprintf` output is unchanged. |
| B004 | plugin_repo | `hidden_files` (check `file_type`) | ERROR | `.phpunit.result.cache`:- | Hidden files are not permitted. | `strip:pds-3-1` | Dev/VCS file at the plugin root that the packaging step must not ship (.phpunit.result.cache). |
| B005 | plugin_repo | `application_detected` (check `file_type`) | ERROR | `phpunit.xml.dist`:- | Application files are not permitted. | `strip:pds-3-1` | `phpunit.xml.dist` is a dev/test config; packaging must exclude it. |
| B006 | plugin_repo | `WordPress.Security.NonceVerification.Recommended` (check `plugin_review_phpcs`) | WARNING | `includes/DemoContentHandler.php`:109,114 (4 findings) | Processing form data without nonce verification. | `annotate:pds-1-4` | Read-only admin screen routing/notice parameter (`page`/`type`/`path`/`action`/`notice`), sanitised with `sanitize_text_field(wp_unslash())`, no state change; mutating actions verify `sek_config_action` / form nonces separately. Annotate (WARNING) naming the exact sniff. |
| B007 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/DemoContentHandler.php`:160 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$link'. | `fix:pds-1-4` | `$link` is concatenated unescaped after `esc_html($message)`. Escape the link markup at its construction (`esc_url`/`esc_html`) or wrap with `wp_kses_post()`; read where `$link` is built. |
| B008 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/DemoImporter.php`:202,548,555 (3 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$pageId'. | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B009 | plugin_repo | `WordPress.WP.AlternativeFunctions.unlink_unlink` (check `plugin_review_phpcs`) | ERROR | `includes/DemoImporter.php`:341 | unlink() is discouraged. Use wp_delete_file() to delete a file. | `fix:pds-1-4` | Replace `unlink()` with `wp_delete_file()` (WordPress 4.2+). |
| B010 | performance | `WordPress.DB.SlowDBQuery.slow_db_query_meta_key` (check `performant_wp_query_params`) | WARNING | `includes/DemoImporter.php`:362,459,483,506,527 (5 findings) | Detected usage of meta_key, possible slow query. | `annotate:pds-1-4` | Admin-only demo importer idempotency lookup by `_source_url` meta over a small bounded post set (WARNING, `performance` category only). Annotate with the exact sniff and that reason. |
| B011 | performance | `WordPress.DB.SlowDBQuery.slow_db_query_meta_value` (check `performant_wp_query_params`) | WARNING | `includes/DemoImporter.php`:363 | Detected usage of meta_value, possible slow query. | `annotate:pds-1-4` | Admin-only demo importer idempotency lookup by `_source_url` meta over a small bounded post set (WARNING, `performance` category only). Annotate with the exact sniff and that reason. |
| B012 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/ConfigFileManager.php`:195,233,251,266,296,323,336,341,348,362,370,446 (14 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$e'. | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B013 | plugin_repo | `WordPress.WP.AlternativeFunctions.file_system_operations_mkdir` (check `plugin_review_phpcs`) | ERROR | `includes/ConfigFileManager.php`:217,277,301 (3 findings) | File operations should use WP_Filesystem methods instead of direct PHP filesystem calls. Found: mkdir(). | `fix:pds-1-4` | Replace `mkdir(..., true)` with `wp_mkdir_p()`; keep the existing failure handling (it returns bool). |
| B014 | plugin_repo | `WordPress.WP.AlternativeFunctions.unlink_unlink` (check `plugin_review_phpcs`) | ERROR | `includes/ConfigFileManager.php`:236 | unlink() is discouraged. Use wp_delete_file() to delete a file. | `fix:pds-1-4` | Replace `unlink()` with `wp_delete_file()` (WordPress 4.2+). |
| B015 | plugin_repo | `WordPress.WP.AlternativeFunctions.rename_rename` (check `plugin_review_phpcs`) | ERROR | `includes/ConfigFileManager.php`:304 | rename() is discouraged. Use WP_Filesystem::move() to rename a file. | `annotate:pds-1-4` | `rename()` is the atomic temp-file-to-target swap in ConfigFileManager within one directory; WP_Filesystem::move() is copy+delete, which loses atomicity. Annotate with the exact sniff code and that reason after reading the write path. |
| B016 | plugin_repo | `WordPress.Security.NonceVerification.Recommended` (check `plugin_review_phpcs`) | WARNING | `includes/AdminPages.php`:133,337,338,339,814,1075,1084 (14 findings) | Processing form data without nonce verification. | `annotate:pds-1-4` | Read-only admin screen routing/notice parameter (`page`/`type`/`path`/`action`/`notice`), sanitised with `sanitize_text_field(wp_unslash())`, no state change; mutating actions verify `sek_config_action` / form nonces separately. Annotate (WARNING) naming the exact sniff. |
| B017 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/AdminPages.php`:314 (2 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'DocsHelpTabs'. | `fix:pds-1-4` | `DocsHelpTabs::renderTipParagraph()` returns markup echoed unescaped. Read the helper: escape inside it (`esc_html`/`esc_url` per part) or wrap the echo in `wp_kses_post()`; annotate only if the helper provably escapes every dynamic part. |
| B018 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/AdminPages.php`:426,467,516 (3 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'DocsHelpTabs'. | `annotate:pds-1-4` | Inline `<script type="application/json">` data island: JSON text encoded with `JSON_HEX_TAG\|JSON_HEX_AMP` (switch to `wp_json_encode` with the same flags), emitted in a non-executing script block, not an HTML context, so HTML escaping would corrupt it. Annotate with the exact sniff and that reason. |
| B019 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/AdminPages.php`:859 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'DocsHelpTabs'. | `fix:pds-1-4` | `$message` (built from the notice-state switch) echoed unescaped: wrap in `esc_html()` at the echo. |
| B020 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/AdminPages.php`:1051,1062 (2 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'DocsHelpTabs'. | `fix:pds-1-4` | `$postAction` is escaped with `esc_url()` at assignment (L1042) but the sniff requires escaping at output: move `esc_url()` to the echo. |
| B021 | plugin_repo | `WordPress.PHP.DevelopmentFunctions.error_log_error_log` (check `plugin_review_phpcs`) | WARNING | `includes/AdminPages.php`:775 | error_log() found. Debug code should not normally be used in production. | `fix:pds-1-4` | Production `error_log()`. Replace with `wp_trigger_error(__METHOD__, ...)` in AdminPages::emitCollisionWarning (keep the method protected: tests override it); in sek-core ArrayRegistry::get() remove the non-debug log and keep the `isDebug()` throw and `return $key` sentinel. |
| B022 | plugin_repo | `WordPress.WP.AlternativeFunctions.file_system_operations_chmod` (check `plugin_review_phpcs`) | ERROR | `includes/AdminPages.php`:970 | File operations should use WP_Filesystem methods instead of direct PHP filesystem calls. Found: chmod(). | `fix:pds-1-4` | `@chmod($configPath, 0644)`: the file was just written by the plugin. Replace with `WP_Filesystem` chmod if the mode is required, or remove if the default mode already satisfies it. Read the surrounding write path to choose. |
| B023 | plugin_repo | `WordPress.WP.AlternativeFunctions.file_system_operations_mkdir` (check `plugin_review_phpcs`) | ERROR | `includes/AdminPages.php`:978,982 (2 findings) | File operations should use WP_Filesystem methods instead of direct PHP filesystem calls. Found: mkdir(). | `fix:pds-1-4` | Replace `mkdir(..., true)` with `wp_mkdir_p()`; keep the existing failure handling (it returns bool). |
| B024 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` (check `plugin_review_phpcs`) | WARNING | `includes/AdminPages.php`:1084,1091,1097,1105 (4 findings) | Detected usage of a non-sanitized input variable: $_GET['message'] | `fix:pds-1-4` | Raw `$_GET['action']`, `$_GET['_wpnonce']`, `$_GET['file']`/`message` reads (L1084/L1091/L1097/L1105). Sanitise with `sanitize_key`/`sanitize_text_field(wp_unslash())`; the `urldecode` on `file`/`message` is a double decode of already-decoded `$_GET` (verify against the link builders). |
| B025 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.MissingUnslash` (check `plugin_review_phpcs`) | WARNING | `includes/AdminPages.php`:1091,1097,1105 (3 findings) | $_GET['action'] not unslashed before sanitization. Use wp_unslash() or similar | `fix:pds-1-4` | L1091/L1097/L1105: add `wp_unslash()` before sanitising (same sites as the InputNotSanitized row). |
| B026 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/Migrations/Path.php`:32 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '"invalid dotted path... | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B027 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/ConfigLoader.php`:292,337,457 (5 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '"Field 'sections' ty... | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B028 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/MetaBox.php`:61 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'Strings'. | `fix:pds-1-4` | `Strings::get('noConfigFoundForPostType')` echoed unescaped: wrap in `esc_html()` (do not change what `Strings::get` returns). |
| B029 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/MetaBox.php`:71 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'Strings'. | `fix:pds-1-4` | `$postType` in a quoted `data-post-type` attribute: wrap in `esc_attr()`. |
| B030 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/MetaBox.php`:72,114 (2 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'Strings'. | `annotate:pds-1-4` | Inline `<script type="application/json">` data island: JSON text encoded with `JSON_HEX_TAG\|JSON_HEX_AMP` (switch to `wp_json_encode` with the same flags), emitted in a non-executing script block, not an HTML context, so HTML escaping would corrupt it. Annotate with the exact sniff and that reason. |
| B031 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/MetaBox.php`:115 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found 'Strings'. | `fix:pds-1-4` | `$savedValue` (JSON string) in a single-quoted `value` attribute: wrap in `esc_attr()`; confirm the editor JS reads the attribute via the DOM (entities decode transparently). |
| B032 | security+plugin_repo | `WordPress.Security.EscapeOutput.OutputNotEscaped` (check `late_escaping`) | ERROR | `includes/PreviewController.php`:148,220 (2 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$html'. | `annotate:pds-1-4` | `echo $html` emits a complete rendered theme HTML document (preview iframe/popup response). Escaping would destroy the markup; the output is the theme template render, not user input. Annotate with the exact sniff and that reason after confirming `renderTemplate()` is the only source. |
| B033 | plugin_repo | `WordPress.WP.AlternativeFunctions.parse_url_parse_url` (check `plugin_review_phpcs`) | ERROR | `includes/PreviewController.php`:306 | parse_url() is discouraged because of inconsistency in the output across PHP versions; use wp_parse_url() instead. | `fix:pds-1-4` | Replace `parse_url(admin_url())` with `wp_parse_url(admin_url())` (drop-in, consistent across PHP versions). |
| B034 | plugin_repo+performance | `WordPress.WP.EnqueuedResources.NonEnqueuedScript` (check `enqueued_resources`) | ERROR | `includes/PreviewController.php`:321 | Scripts must be registered/enqueued via wp_enqueue_script() | `annotate:pds-1-4` | The `<script type="module">` tag is string-injected into already-rendered preview HTML (`str_replace` before `</body>`), which is not rendered through `wp_head`/`wp_footer`, so `wp_enqueue_script()` cannot apply. The URL is passed through `esc_url()`. Annotate with the exact sniff and that reason. |
| B035 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.MissingUnslash` (check `plugin_review_phpcs`) | WARNING | `includes/PreviewController.php`:681 | $_SERVER['HTTP_X_WP_NONCE'] not unslashed before sanitization. Use wp_unslash() or similar | `fix:pds-1-4` | Add `wp_unslash()` (same site as the InputNotSanitized row). |
| B036 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` (check `plugin_review_phpcs`) | WARNING | `includes/PreviewController.php`:681 | Detected usage of a non-sanitized input variable: $_SERVER['HTTP_X_WP_NONCE'] | `fix:pds-1-4` | Nonce header accessor returns raw `$_SERVER['HTTP_X_WP_NONCE']`. Wrap in `sanitize_text_field(wp_unslash(...))`. |
| B037 | security+plugin_repo | `WordPress.DB.DirectDatabaseQuery.DirectQuery` (check `direct_db_queries`) | WARNING | `includes/ClipboardRepository.php`:63,127,130,139,147,156,165,177,185,210 (10 findings) | Use of a direct database call is discouraged. | `annotate:pds-1-4` | Plugin-owned custom table `{$wpdb->prefix}sek_clipboard`: no core API exists, and per-user mutable FIFO clipboard rows must not be cached. Annotate (WARNING) with the exact sniff code at each statement. |
| B038 | security+plugin_repo | `WordPress.DB.DirectDatabaseQuery.NoCaching` (check `direct_db_queries`) | WARNING | `includes/ClipboardRepository.php`:63,127,130,139,147,156,177,185,210 (9 findings) | Direct database call without caching detected. Consider using wp_cache_get() / wp_cache_set() or wp_cache_delete(). | `annotate:pds-1-4` | Plugin-owned custom table `{$wpdb->prefix}sek_clipboard`: no core API exists, and per-user mutable FIFO clipboard rows must not be cached. Annotate (WARNING) with the exact sniff code at each statement. |
| B039 | security+plugin_repo | `PluginCheck.Security.DirectDB.UnescapedDBParameter` (check `direct_db`) | WARNING | `includes/ClipboardRepository.php`:63,130,139,147,210 (5 findings) | Unescaped parameter $table used in $wpdb->get_results()\n$table assigned unsafely at line 61. | `annotate:pds-1-4` | Table name interpolated from `$wpdb->prefix . 'sek_clipboard'` (constant suffix, no user input); all values go through `$wpdb->prepare()`. Annotate (WARNING). |
| B040 | plugin_repo | `WordPress.DB.PreparedSQL.InterpolatedNotPrepared` (check `plugin_review_phpcs`) | WARNING | `includes/ClipboardRepository.php`:66,132,141,149,212 (5 findings) | Use placeholders and $wpdb->prepare(); found interpolated variable {$table} at                  FROM {$table}\n | `annotate:pds-1-4` | Same constant-table interpolation (`{$table}`), values prepared; precedent `GlobalSectionsTable.php` in the pro plugin. Annotate (WARNING). |
| B041 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/ClipboardRepository.php`:158,179,220 (3 findings) | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$wpdb'. | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B042 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `includes/SectionRenderService.php`:260 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '$templatePath'. | `fix:pds-1-4` | Exception message built from a variable or interpolation without `esc_html()`. Escape the dynamic parts (or the whole message) at the throw site; check tests that pin composed messages (e.g. ConfigFileManagerTest esc_html assertions) before changing. |
| B043 | plugin_repo | `outdated_tested_upto_header` (check `plugin_readme`) | ERROR | `readme.txt`:- | Tested up to: 6.7 < 7.1. The "Tested up to" value in your plugin is not set to the current version of WordPress. This means your plugin will not sh... | `readme:pds-4-2` | readme.txt `Tested up to: 6.7` is behind the current release Plugin Check compares against (7.1 per its WP API lookup at run time). Readme metadata owner. |
| B044 | plugin_repo | `hidden_files` (check `file_type`) | WARNING | `.gitignore`:- | Hidden files are not permitted. | `strip:pds-3-1` | Dev/VCS file at the plugin root that the packaging step must not ship (.gitignore). |
| B045 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` (check `plugin_review_phpcs`) | WARNING | `includes/PostMeta.php`:56 | Detected usage of a non-sanitized input variable: $_POST['sek_data'] | `annotate:pds-1-4` | `$_POST['sek_data']` is a raw JSON body, `wp_unslash`ed then `json_decode`d and sanitised downstream by `SectionDataSanitizer`; `sanitize_text_field` would corrupt JSON. Confirm the downstream path, then annotate with the exact sniff. |
| B046 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` (check `plugin_review_phpcs`) | WARNING | `includes/ConfigFormHandler.php`:44 | Detected usage of a non-sanitized input variable: $_POST['sek_config_data'] | `annotate:pds-1-4` | `$_POST['sek_config_data']` is a raw JSON body, `wp_unslash`ed, behind the nonce and `manage_options` checks, then `json_decode`d and validated by the config validation path; `sanitize_text_field` would corrupt JSON. Confirm the downstream path, then annotate with the exact sniff. |
| B047 | plugin_repo | `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` (check `plugin_review_phpcs`) | WARNING | `includes/ConfigFormHandler.php`:117 | Detected usage of a non-sanitized input variable: $_GET['message'] | `fix:pds-1-4` | `sanitize_text_field(urldecode(wp_unslash($_GET['message'])))`: flagged because of the `urldecode` wrapper. The message is built with `rawurlencode` (L129) and decoded once by PHP, so drop `urldecode` (double decode); re-check at the same site in AdminPages L1084. |
| B048 | plugin_repo | `WordPress.Security.NonceVerification.Recommended` (check `plugin_review_phpcs`) | WARNING | `includes/ConfigFormHandler.php`:107,112,117 (6 findings) | Processing form data without nonce verification. | `annotate:pds-1-4` | Read-only admin screen routing/notice parameter (`page`/`type`/`path`/`action`/`notice`), sanitised with `sanitize_text_field(wp_unslash())`, no state change; mutating actions verify `sek_config_action` / form nonces separately. Annotate (WARNING) naming the exact sniff. |
| B049 | plugin_repo | `WordPress.Security.NonceVerification.Missing` (check `plugin_review_phpcs`) | WARNING | `includes/ConfigFormHandler.php`:127 (2 findings) | Processing form data without nonce verification. | `annotate:pds-1-4` | `redirectWithError()` reads `$_POST['sek_config_type']` only to choose which list page to redirect to; it is reached only from `handle()` after the `sek_config_nonce`/capability checks pass. Value goes through `sanitize_text_field(wp_unslash())`. Annotate (WARNING). |
| B050 | performance | `WordPress.WP.EnqueuedResourceParameters.MissingVersion` (check `enqueued_scripts_in_footer`) | WARNING | `includes/AssetLoader.php`:43,160 (2 findings) | Resource version not set in call to wp_enqueue_script(). This means new versions of the script may not always be loaded due to browser caching. | `annotate:pds-1-4` | `version = null` is deliberate for the Vite ESM bundles (L43 `sek-editor-script`, L160 `sek-yoast-integration`): a `?ver=` query string creates a second module-URL identity and double-loads the bundle (documented in the file). Cache-busting comes from the content hash in the filename. Annotate (WARNING, `performance` category only). |
| B051 | performance | `WordPress.WP.EnqueuedResourceParameters.MissingVersion` (check `enqueued_scripts_in_footer`) | WARNING | `includes/AssetLoader.php`:85 | Resource version not set in call to wp_enqueue_style(). This means new versions of the style may not always be loaded due to browser caching. | `fix:pds-1-3` | L85 is the `sek-fonts` Google Fonts stylesheet enqueue (`enqueueFonts()`); pds-1-3 removes the CDN enqueue entirely, which removes this finding. |
| B052 | security+plugin_repo | `WordPress.Security.EscapeOutput.ExceptionNotEscaped` (check `late_escaping`) | ERROR | `packages/sek-core/src/Support/ArrayRegistry.php`:49 | All output should be run through an escaping function (see the Security sections in the WordPress Developer Handbooks), found '"Unknown registry ke... | `fix:pds-1-4` | In `ArrayRegistry::get()` (L49) the `OutOfBoundsException` message interpolates the caller-supplied `$key` (`"Unknown registry key: {$key}"`) without escaping. Wrap the interpolated key in `esc_html()` at the throw site; the exception type and the `isDebug()` guard stay as they are. Check the sek-core and Strings tests for any assertion that pins the exact thrown message before changing it. |
| B053 | plugin_repo | `WordPress.PHP.DevelopmentFunctions.error_log_error_log` (check `plugin_review_phpcs`) | WARNING | `packages/sek-core/src/Support/ArrayRegistry.php`:52 | error_log() found. Debug code should not normally be used in production. | `fix:pds-1-4` | In `ArrayRegistry::get()` (L52) the unknown-key branch calls `error_log()` on the non-debug path. Remove that log call; keep the `isDebug()` throw above it and the `return $key` visible sentinel below it, so an unknown key still fails loudly under `WP_DEBUG` and still returns the key itself otherwise. |

### Disposition tally

| Disposition | Rows | Findings |
|---|---|---|
| `fix:pds-1-2` | 0 | 0 |
| `fix:pds-1-3` | 1 | 1 |
| `fix:pds-1-4` | 30 | 189 |
| `annotate:pds-1-4` | 18 | 74 |
| `defer:pds-6-1` | 0 | 0 |
| `strip:pds-3-1` | 3 | 3 |
| `readme:pds-4-2` | 1 | 1 |
| `escalate:human` | 0 | 0 |
| `out-of-scope` | 0 | 0 |
| **Total** | **53** | **268** (266 from Pass S/R + 2 from Pass C) |

Notes on the dispositions:

- No row is dispositioned `fix:pds-1-2`, `defer:pds-6-1`, `escalate:human` or `out-of-scope`. Plugin Check 2.1.0 does not report the free-build upsell strings, the `Plugin URI` header, the `SEK_DOCS_BASE_URL` placeholder, or any prefixing finding (see sections 5 and 6). Those items stay owned by their tasks even though this tool is silent on them.
- Every `plugin_repo` ERROR row is `fix:pds-1-4`, `annotate:pds-1-4`, `strip:pds-3-1` or `readme:pds-4-2`, so the zero-error target is reachable without a human decision. Annotation rows that are ERRORs (`rename()`, `NonEnqueuedScript`, the JSON data-island and rendered-HTML `OutputNotEscaped` sites) are only acceptable if Plugin Check honours the `phpcs:ignore` comment; pds-1-4 must confirm that on the re-run and fall back to a code change if it does not.
- B003 (`UnorderedPlaceholdersText`, 8 findings) is the one `fix:pds-1-4` group whose only fix changes msgids. pds-1-4's "no translatable string literal changes" boundary and its msgid-set `.pot` check must carve out exactly these eight strings.
- B051 (`fix:pds-1-3`) disappears when pds-1-3 removes the Google Fonts `enqueueFonts()` call. B050 is the other two `MissingVersion` warnings (the Vite ESM bundles, deliberately unversioned).
- `strip:pds-3-1` rows: `.phpunit.result.cache`, `phpunit.xml.dist`, `.gitignore` at the plugin root. The packaging step must exclude them (this list is what Plugin Check sees at the plugin root; pds-3-1 should also exclude the other dev-only paths it already knows about).

## 5. Prefixing note

Plugin Check 2.1.0 reports **no prefixing finding of any kind** for `section-editor-kit`, neither ERROR nor WARNING: not for the short `sek`/`SEK` prefix, not for the theme-facing functions (`sek()`, `sek_text()`, `sek_docs_url()`), and not for the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta`, `$metaBox`, `$assetLoader`, `$sectionRenderer`, `$sectionRenderService`, `$previewController`, `$configFileManager` and siblings).

What the installed source says, so a later reader can judge how much weight the silence carries:

- The `prefixing` check (`Prefixing_Check`, category `plugin_repo`) runs the `WordPress.NamingConventions.PrefixAllGlobals` sniff and **hard-codes every result it emits to WARNING with severity 6** (`add_result_message_for_file()` forces `$error = false`). If it ever fires on this plugin the type is WARNING, never a `plugin_repo` ERROR.
- The accepted prefixes are not read from the slug or the plugin header; `Prefix_Scanner` infers them from the plugin's own symbols (`Prefix_Utils::get_potential_prefixes()`). For this plugin `Prefix_Scanner::load_files()` over the plugin's 26 non-excluded PHP files returns an empty list, and the check only passes `--runtime-set prefixes` when the list is non-empty. With no configured prefix the sniff reports nothing, so the check is vacuous here rather than a pass.
- Consequence for pds-1-4: there is no baseline row to act on. The bootstrap globals are **not** a `plugin_repo` ERROR, so the conditional rename in pds-1-4 does not apply. The theme-facing function names are not reported, so no `escalate:human` row exists. Whether the wp.org reviewers accept the short `sek` prefix is a manual-review question this tool does not answer. If a later Plugin Check release starts reporting prefixing, any such row would be a WARNING: disposition it `out-of-scope` with the reason "WARNING, not a `plugin_repo` error; prefix choice deferred to the wp.org review".

## 6. Coverage gaps

1. **sek-core is hidden from Pass S/R.** Excluding `vendor` (and Plugin Check excludes it by default anyway) also excludes `vendor/section-editor-kit/sek-core`, which in the dev tree is a symlink to `packages/sek-core/` and which ships inside the packaged plugin. The five files `packages/sek-core/src/Contracts/ExtensionRegistry.php`, `Contracts/FieldType.php`, `Contracts/Table.php`, `Support/ArrayRegistry.php`, `ValueObjects/FieldTypeImpl.php` are therefore in scope for pds-1-4. Pass C covers them (B052, B053). Phase 5, which checks the packaged artifact with sek-core materialised, remains the gate for them.
2. **`tests`, `bin`, `cli`, `docs` are excluded** as dev-only directories that never ship. Running without the exclusion also reports findings in `tests/*.php` (for example `NonEnqueuedScript` in `tests/ScriptModuleTagTest.php`); those are out of the submission by construction and only matter if packaging fails to strip them.
3. **The pro plugin is not covered.** This task targets the free plugin only; `section-editor-kit-pro` is not submitted to wp.org.
4. **Findings the plan expected that Plugin Check does not emit in 2.1.0** (so they have no row, but their owning tasks still apply):
   - Free-build upsell strings in `dist/` (pds-1-2): not detected.
   - Google Fonts CDN: `offloading_files` reports nothing for `https://fonts.googleapis.com/...` in `AssetLoader.php`; the only trace is the unversioned enqueue warning B051.
   - `SEK_DOCS_BASE_URL = 'http://localhost:4321/'` in `section-editor-kit.php` (pds-6-1): the `localhost` check's regex (`(https?:)?//(localhost|127.0.0.1|(.*\.local(host)?))/`) requires a `/` straight after the host, so a `:4321` port escapes it. It stays a manual item for pds-6-1.
   - `Plugin URI: https://github.com/tom-hopkins/section-editor-kit` (pds-6-1): `plugin_header_fields` accepts it.
   - Missing `ABSPATH` guards: Plugin Check reports none for the 24 `includes/` class files or the 5 sek-core files, because `Direct_File_Access_Check::is_valid_for_direct_access()` accepts files that only declare classes. pds-1-4 still owns the guards (its own task text); they are not baseline rows.
   - `json_encode` vs `wp_json_encode`: no sniff in this version; pds-1-4 owns it from its own task text.
5. **Dev-tree environment hazard (not a finding).** The free plugin's own `vendor/` carries `nikic/php-parser` v5.8.0 (a PHPUnit dev dependency), while Plugin Check bundles v4.19.5. When the free plugin is loaded, an isolated `--checks=direct_file_access` run crashes with `Call to undefined method PhpParser\ParserFactory::create()`, and `Prefix_Scanner` crashes the same way when invoked directly. The full passes complete normally and produce the same output as the same run with `--skip-plugins=section-editor-kit` (byte-identical), and `--checks=direct_file_access --skip-plugins=section-editor-kit` returns no errors. The packaged plugin has no dev dependencies, so Phase 5 does not hit this. Use the full-pass commands above for comparisons; do not use a single-check run of `direct_file_access` or `prefixing` as evidence without `--skip-plugins=section-editor-kit`.
6. **"Tested up to" comparison target.** B043 compares against `7.1`, the current WordPress release Plugin Check fetched from the WordPress.org API at run time, not the `6.9.1` installed here. The finding can change when a new WordPress release ships; pds-4-2 should take the target from a fresh run.
7. **Runtime checks exercised nothing.** The five runtime checks run (see section 3) but the free plugin enqueues no front-end assets, so they return no findings. If a later task adds front-end enqueues, Pass R and Pass S diverge.
