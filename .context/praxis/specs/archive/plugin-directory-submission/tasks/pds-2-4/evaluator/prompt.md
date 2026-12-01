# Evaluator: pds-2-4 — `DemoImporter` descriptor generalisation

You are an evaluator. You run the PHP gate, prove the showcase path is unchanged, and prove that the starter and showcase demos cannot touch each other's entities or a user's own page. You also review the descriptor design. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its Docker preflight, PHPUnit `--testdox` named-test verification (one file per invocation), error capture, git-diff discipline, verdict rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`) and "What You Do NOT Do" sections. Use its PHP/WordPress Review Dimensions, especially database access, for Phase 3. `type-check`, `lint`, `build` and `browser` are `not-applicable`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased. `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test]`.

## Phase 1: Mechanical checks

After the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-2-4-test.log 2>&1; echo "exit=$?"
```

Both suites must be green, and the runtime-notice check applies. Run `--testdox` separately on `DemoImporterTest.php`, `DemoImporterClassicThemeTest.php` and `StarterDemoImporterTest.php`, and record each file's test names.

## Phase 2: Bespoke checks (always run)

1. **Regression net untouched.** `git diff --stat -- site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php` prints nothing, and both files pass (from the `--testdox` runs).
2. **Single canonical write.** `rg -c "^\s*update_post_meta\(\\\$pageId, '_sek_data'" site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` prints `1` (code lines only). The docblock's quoted anchor is expected and is not counted. `rg -n "'_sek_data'" …` shows no other write, only reads or deletes. The class docblock anchor cites `PostMeta::save()`'s write by identifier, not by a line number. Open `PostMeta::save()` and confirm the byte-shape matches.
3. **Single walker.** `git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`: no hunk inside `remapFields()` or `expandLeafValue()` (check the hunk ranges against the method bounds). No new loop iterates a `content` key directly (`rg -n "\['content'\]" site/web/app/plugins/section-editor-kit/includes/DemoImporter.php site/web/app/plugins/section-editor-kit/includes/DemoDescriptor.php; echo "sweep-done exit=$?"`).
4. **Scoping is real.** Read every `deleteMarked*()` query and `findAttachmentBySourceUrl()`. Each filters on the marker key **and** the descriptor's value. Confirm `StarterDemoImporterTest` contains the cross-demo isolation tests in both removal orders, the pre-existing-slug survival test, the bundled-loader test (injected loader pointed at an empty dir), and the remove-after-partial-import test (a marked page with no recorded id is deleted; an unmarked same-slug page survives). A missing one is a finding.
5. **Showcase back-compat.** `DemoDescriptor::showcase()` uses marker `'1'` and the existing option names `sek_demo_content_version` / `sek_demo_content_page_id`. It also uses adopt-by-slug and keeps the page on remove. A site that imported the showcase before this change therefore still reports `isImported()` true and removes cleanly. `AdminPages` and `DemoContentHandler` are unchanged (`git diff --stat` on both is empty).
6. **Plugin Check Pass S.** Run it from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044. Any new `phpcs:ignore` is line-scoped, on the reported line, names the reported sniff, and gives a true reason.
7. **Spec record.** `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` shows one Planning Decisions paragraph (no starter menu; scoping by marker value). The Requirements text and the Assumption Validation Log are unchanged.

## Phase 3: Qualitative review

Run `git status` and `git diff`; Read `DemoDescriptor.php` in full and each `DemoImporter.php` hunk. Assess:

- **Immutability and single source**: the descriptor is readonly. Each showcase value (slug, title, fixture path, options) has one source, with no stale constant left beside a factory value.
- **Starter page safety**: a page is deleted only if it carries the starter marker value, and removal finds every such page by marker (not only the recorded id), so a partial import is fully reversible. It is never adopted by slug. `_wp_page_template` is set by `update_post_meta`, not by `wp_insert_post`'s `page_template` argument.
- **Remap loader**: the starter remap uses `new ConfigLoader(SEK_PLUGIN_DIR . 'starter', 'sek.yml')`, and the injected theme loader is untouched.
- **Failure handling**: a missing or invalid fixture or a `wp_insert_post` error still throws with `esc_html()`'d dynamic parts, as today. A missing image file is still skipped, not thrown, so check that the descriptor refactor did not change that. Confirm the partial-import test triggers its failure through a missing fixture, not a missing image. A partial starter import can be re-run or removed (marker-based page reuse).
- **Scope**: no edits to `remapFields()`, `StarterInstaller`, `AdminPages`, `DemoContentHandler`, `sek_bootstrap()`, the starter tree, `Strings` or the `.pot`.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include the mechanical check with per-file `--testdox` names, the seven bespoke checks with verbatim evidence, qualitative findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
