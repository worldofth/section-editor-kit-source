# Generator: pds-1-4 — PHP compliance sweep driven by the Plugin Check baseline

You are a generator working through every Plugin Check finding assigned to this task and making the free plugin's PHP (plus the shared `sek-core` package it ships) directory-compliant. Every edit is a per-site judgement: which sanitiser, which escaper, whether an annotation is genuinely justified. This is not a mechanical find-and-replace. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline. The sections on predecessor handoff runtime reads, line-number drift, Read-before-Edit, Docker preflight before `make test`, cross-cutting capability/security changes, and shell hazards all apply. This prompt adds the task specifics. Abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `PRO/` = `site/web/app/plugins/section-editor-kit-pro/`.

## Step 0 — Read the inventory and the predecessors

1. Read `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` in full. It was written by pds-1-1, and it is your work list: every row dispositioned `fix:pds-1-4` or `annotate:pds-1-4`, plus its command lines, prefixing note and coverage-gap note. Rows dispositioned `escalate:human` are not yours to fix; carry each one into your sweep table as `escalated` (see Step 3).
2. Read the latest `generator-result-*.md` of `pds-1-1`, `pds-1-2` and `pds-1-3` under `.context/praxis/specs/plugin-directory-submission/tasks/`. pds-1-3 edited `FREE/includes/AssetLoader.php`, so re-read that file live before adding its guard. Every line number in this prompt is a task-creation-time hypothesis; locate sites by the identifiers given (lesson `handoff-runtime-read`).

## Step 1 — ABSPATH guards (all 29 files)

At task creation these files lacked a guard. Confirm with `rg --files-without-match "defined\('ABSPATH'\)" site/web/app/plugins/section-editor-kit/includes packages/sek-core/src -g '*.php'`; **note: `--files-without-match`, not `-L`**, since `rg -L` means "follow symlinks" and prints matches instead. The list is the 24 `FREE/includes/**/*.php` class files (including `Migrations/Path.php`) and the 5 `packages/sek-core/src/**/*.php` files.

Copy the guard form from `FREE/includes/helpers.php`:

```php
if (! defined('ABSPATH')) {
    exit;
}
```

Placement: in a namespaced file it goes **after** the `namespace` line (a statement before `namespace` is a fatal error). In the sek-core files, which start `<?php` + `declare(strict_types=1);` + `namespace …;`, it goes after the namespace line too, because `declare(strict_types=1)` must remain the first statement. Keep each file's existing blank-line rhythm.

**Regenerate the `.pot` after inserting the guards.** The committed `FREE/languages/section-editor-kit.pot` records a source line reference (`#: includes/Strings.php:<line>`) for every msgid; at task creation, 110 references pointed into `Strings.php` and `DemoShortcodes.php`. A guard inserted above those strings shifts every reference, so `make check-pot` goes red even though no msgid changed. After all PHP edits are done (Steps 1–3), run `make make-pot` (never hand-edit the `.pot`). Then confirm that the `.pot` diff changes only `#:` reference lines: `git diff -U0 -- site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg -P '^[+-](?![+-]{2} )(?!#: )'; echo "pot-sweep-done"` must print only `pot-sweep-done`. A changed `msgid`/`msgstr` line means a string literal moved or changed, and you must explain or revert it. The pro plugin's `.pot` should be byte-unchanged unless a bootstrap-global rename touched pro files.

## Step 2 — The known items (pre-identified at planning time)

Each of these should also appear in the baseline. Tick it off against its baseline ID.

- **`FREE/includes/AdminPages.php`, `emitCollisionWarning()`**: replace `error_log(...)` with `wp_trigger_error(__METHOD__, <same message>)` (WordPress 6.4+, below the plugin's 6.7 floor; it respects `WP_DEBUG`, so the warning becomes debug-only, which is the intent). Keep the method `protected`, because tests override it (`FREE/tests/AdminPagesTest.php`, the subclass overriding `emitCollisionWarning`). Update its docblock too: it currently says tests override it "without redirecting error_log output". Reword it to describe `wp_trigger_error`, otherwise the `error_log` verification sweep below still hits the comment.
- **`packages/sek-core/src/Support/ArrayRegistry.php`, `get()`**: remove the production `error_log(...)` in the non-debug unknown-key branch. Keep the `isDebug()` throw and the `return $key` visible sentinel. Update the docblock sentence that says unknown keys "are logged". If a test asserts the log call, adjust it and say so in the handoff.
- **`AdminPages.php`, the config-action handler** (the method reading `$_GET['action']`, `$_GET['_wpnonce']` and `$_GET['file']`, around the `sek_config_action` nonce): pass `$_GET['action']` through `sanitize_key(wp_unslash(...))` (or `sanitize_text_field`; choose by the value's shape, and note why). Pass `$_GET['_wpnonce']` through `sanitize_text_field(wp_unslash(...))` before `wp_verify_nonce`. For `$_GET['file']`: the link builders in the same file build the URL with `urlencode($section['path'])` / `urlencode($postType['path'])` once, and PHP decodes `$_GET` once, so the extra `urldecode()` is a double decode (a `+` in a path would become a space). Confirm this by reading the builders. If they encode once, drop `urldecode` and use `sanitize_text_field(wp_unslash($_GET['file']))`. Apply the same reasoning to the `$_GET['message']` `urldecode` reads in `AdminPages.php` and `FREE/includes/ConfigFormHandler.php`, by checking how each `message` param is built. Record each decision in the sweep table.
- **`FREE/includes/PreviewController.php`, the nonce-header accessor** (returns `$_SERVER['HTTP_X_WP_NONCE'] ?? ''`): `sanitize_text_field(wp_unslash(...))`.
- **`FREE/includes/MetaBox.php`, the "no config" empty state**: `Strings::get('noConfigFoundForPostType')` is echoed unescaped, so wrap it in `esc_html()`. More generally, escape at the point of output; do not change what `Strings::get` returns.
- **Inline JSON data islands**: switch `json_encode($x, JSON_HEX_TAG | JSON_HEX_AMP)` to `wp_json_encode($x, JSON_HEX_TAG | JSON_HEX_AMP)` at the `<script type="application/json">` / data-attribute sites in `MetaBox.php` and `AdminPages.php` (find them with `rg -n '\bjson_encode\(' site/web/app/plugins/section-editor-kit/includes`). `PreviewController.php`'s `echo json_encode([...])` JSON responses and the `json_decode(json_encode($parsed), false)` round-trip in `AdminPages.php` are different shapes. Handle them as the baseline rows say, and record the decision either way. `wp_json_encode` returns `false` on failure where callers may assume a string, so check each call site's downstream use.
- **Justified annotations** (`annotate:pds-1-4` rows): the constant-table interpolations in `FREE/includes/ClipboardRepository.php` and `FREE/includes/ClipboardTable.php`, the transaction literals (`START TRANSACTION`/`COMMIT`/`ROLLBACK`) in `ClipboardRepository.php`, and the raw JSON body reads in `FREE/includes/PostMeta.php` (`$value = wp_unslash($_POST['sek_data'])`) and `ConfigFormHandler.php` (`$rawData = wp_unslash($_POST['sek_config_data'])`). Those last two are sanitised downstream by `SectionDataSanitizer` and the config validation path; read the downstream code to confirm before you claim it. Use the production precedent in `PRO/includes/GlobalSectionsTable.php`:

  ```php
  // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table name from $wpdb prefix, no user input
  ```

  Every annotation names the **exact sniff code Plugin Check reported** (from the baseline row, not from memory) and a reason that states *why it is safe*, not that it is needed. Annotate the narrowest scope (`phpcs:ignore` on the line), never a file-wide `phpcs:disable`.

## Step 3 — Every remaining baseline row assigned to this task

Work through every other `fix:pds-1-4` / `annotate:pds-1-4` row (escaping of echoed strings, remaining superglobal reads, discouraged functions, and so on). Use the security dimensions in `.context/praxis/templates/evaluator/php-evaluator.md` (input sanitisation, output escaping, nonces, capability checks, database access) as your checklist for choosing the right fix. Do not "fix" a row by suppressing it unless it is genuinely safe.

**Prefixing and bootstrap globals (conditional).** Read the baseline's prefixing note. Only if Plugin Check reports the unprefixed bootstrap globals in `FREE/section-editor-kit.php` (`$configLoader` and siblings) as a `plugin_repo` **ERROR**, rename them to a `$sek_` prefix in this task. Before you do, sweep every reader across `FREE/`, `PRO/`, `site/web/app/themes/` and `site/web/app/mu-plugins/` (`rg -n 'global \$' …` plus each name), update each reader, and update `.context/praxis/config/commands.json` `wp-eval-bootstrap-globals` text if it names a renamed variable. If the finding is only a warning, leave the names alone and disposition the row `skip` with the reported severity as the reason. **Never rename theme-facing functions** (`sek()`, `sek_text()`, `sek_docs_url()`, …). pds-1-1 dispositions such a finding `escalate:human`. Record each such row in the sweep table with Decision `escalated` and a reason naming the human decision needed, list it under Deviations, and **carry on with every other row**: an escalation never stops the rest of the sweep. Do not work around it (no wrapper aliases, no suppression annotations). The documentation step routes it to the human.

**`skip` is legitimate only for WARNING rows.** Plugin Check warnings outside `plugin_repo` are advisory. A baseline row of type WARNING may be dispositioned `skip` in the sweep table when fixing it would be wrong or out of proportion (for example warning-level prefixing). The Reason must name the reported type and why the code is acceptable as is. An ERROR row is never `skip`: fix it, annotate it if it is genuinely safe, or mark it `escalated` if it came in as `escalate:human`.

## Step 4 — Sweep table (lesson `sweep-table-in-handoff`)

In your handoff, emit one row per baseline row dispositioned to pds-1-4, one row per row dispositioned to pds-1-2 / pds-1-3 (so the reader sees those were resolved upstream), and one row per `escalate:human` row, using this header **verbatim**:

```
| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
```

Fill it as follows: the first column holds the baseline ID + `file:line` + check code; Candidate shape is the finding (what is unsafe or non-compliant); Source-of-truth checked is what you read to decide (the link builder, the downstream sanitiser, the echo site); Decision is one of `fix`, `annotate`, `already-guarded`, `resolved-by-pds-1-2`, `resolved-by-pds-1-3`, `escalated`, `skip`; Reason is concrete. Add rows for the 29 guard insertions (one row per file is fine) and for the known items above if they had no baseline row.

## Step 5 — Re-run Plugin Check and record before/after

Re-run exactly the command lines recorded in `pcp-baseline.md` and record in your handoff, per pass: the before counts (from the baseline), the after counts, and the after `plugin_repo` error count. Every row assigned to this task must be gone or appear only as an annotated suppression. `escalated` rows, and WARNING rows dispositioned `skip`, are expected to remain, and are listed as such. Any **new** finding the after-run shows that was not in the baseline gets a sweep-table row too. Do not edit `pcp-baseline.md`; it is the frozen "before".

## Boundaries

Edit PHP in `FREE/includes/`, `FREE/section-editor-kit.php`, `packages/sek-core/src/`, and the tests that your changes force. Edit PRO/theme files only as part of a conditional bootstrap-globals rename. Do not touch `readme.txt`, header metadata, `SEK_DOCS_BASE_URL` / `Plugin URI` (pds-6-1), `dist/` or packaging (Phase 3), or the font and upsell work (pds-1-2, pds-1-3). No translatable string literal should change; the `.pot` is regenerated only to refresh line references (Step 1). Do not commit.

## Verification before you hand off

After the Docker preflight:

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`; red is yours to fix).
- `make make-pot` has been run after the last PHP edit, the `pot-sweep-done` check above shows only `#:` reference changes, and `make check-pot` is green.
- `rg --files-without-match "defined\('ABSPATH'\)" site/web/app/plugins/section-editor-kit/includes packages/sek-core/src -g '*.php'; echo "sweep-done"` prints only `sweep-done`.
- `rg -n 'error_log' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php packages/sek-core/src; echo "sweep-done"` prints only `sweep-done`.
- Every `phpcs:ignore` you added carries ` -- <reason>`: `rg -n 'phpcs:ignore' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php packages/sek-core/src`.

Run these from `/data/projects/wp-component-editor/` with the full paths as written; the `FREE/` shorthand elsewhere in this prompt is prose only. A wrong path makes `rg` error while `echo` still prints `sweep-done`, which reads as a clean pass. Check that `rg` printed no path error.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`, including the sweep table, the before/after Plugin Check table, the verification outputs verbatim, and any bootstrap-global rename decision. Record any departure from this prompt (for example a row you could not resolve, a rename, or a changed test) in the Deviations section. In "Lessons applied", enumerate `sweep-table-in-handoff` and `test-failures-never-out-of-scope` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
