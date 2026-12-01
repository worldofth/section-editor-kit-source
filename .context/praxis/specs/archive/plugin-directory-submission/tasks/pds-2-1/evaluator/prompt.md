# Evaluator: pds-2-1 — Bundled starter source tree

You are an evaluator. You run the PHP, config-lint and `.pot` gates. You then prove the starter tree is self-contained and adds nothing Plugin Check objects to, and you review the templates, the `ConfigLoader` argument and the fixture. You do all of this in one assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its Docker preflight, error capture (redirect to a logfile and read `$?`), git-diff discipline, verdict rules (no baseline-pass exception: per lesson `test-failures-never-out-of-scope`, a failed check is never pass-eligible) and "What You Do NOT Do" sections. Use its PHP/WordPress Review Dimensions for Phase 3. `type-check`, `lint`, `build` and `browser` are `not-applicable`: the task touches no TypeScript, and nothing renders on the site until pds-2-3/2-5.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased. `FREE/` below is prose shorthand for `site/web/app/plugins/section-editor-kit/`; commands use full paths.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, lint-config, check-pot]`.

## Phase 1: Mechanical checks (collect-all)

After the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-2-1-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run lint:config > /tmp/pds-2-1-lint-config.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > /tmp/pds-2-1-pot.log 2>&1; echo "exit=$?"
```

Both PHPUnit suites must be green, and the runtime-notice check from the template applies to the `make test` log. Confirm that `StarterSourceRenderTest` actually ran with `--testdox`, one file per invocation (see the template's PHPUnit section). `lint:config` must exit 0, and its log must show the two `starter/` directories being linted. Then delete one required key from a **throwaway copy** of `sek-hero.yaml` under `/tmp`, and run `node scripts/lint-config.js /tmp/<copy-dir>` against it to confirm the linter would catch a broken starter section. Never edit the committed file. `check-pot` must exit 0, and `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` must be empty, because the templates carry no translatable strings.

## Phase 2: Bespoke checks (always run)

1. **Self-containment sweep**: `rg -n 'icon\(|sek_image|sek_resolve_attachment_id|var\(--sek-' site/web/app/plugins/section-editor-kit/starter; echo "sweep-done exit=$?"` prints only `sweep-done exit=1`. Then run `rg -o 'class="[^"]*"' site/web/app/plugins/section-editor-kit/starter/sections` and confirm every class token starts with `sek-starter-` (no Tailwind utilities, no theme token classes). Read both templates and confirm that every helper they call is a WordPress core function, `sek()`, or `sek_text()`.
2. **Plugin Check Pass S**: run the Pass S command line from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim, redirected to a file. The result must be exactly B004, B005, B043 and B044 (3 ERROR, 1 WARNING). Nothing may be under `starter/` or in `includes/ConfigLoader.php`, and in particular there must be no `hidden_files` finding for the starter tree. `find site/web/app/plugins/section-editor-kit/starter site/web/app/plugins/section-editor-kit/demo-content -name '.*'` must print nothing. Any new finding is High. A new `phpcs:ignore` must be line-scoped, name the reported sniff, and carry a true reason.
3. **Fixture integrity**: decode `starter-demo.json` (for example `node -e` or `php -r`). The root key must be `content`. There must be exactly two envelopes, each with non-empty `id`, `handle`, `templatePath` and `values`. Their `handle`/`templatePath` pairs must match the two YAML configs. The only `@@` token must be `@@att:hero`, and it must appear in `DemoImporter::importAttachments()`'s token table. The repeater must have three rows. The copy must contain no em dash (search with `rg -n '\x{2014}'`, i.e. by Unicode escape).
4. **Bundled loader behaviour**: confirm `StarterSourceRenderTest` asserts both directions. Loading with `'sek.yml'` finds both sections and the `page` config; loading with the default filename finds nothing. Read `ConfigLoader`'s constructor: the default is `.sek.yml`, a bad filename (with a `/` or `..`) behaves as absent, and no existing caller changed (`rg -n 'new \\?(SEK\\)?ConfigLoader\(' site/web/app/plugins -g '!vendor'` and judge each hit; the result must include `section-editor-kit.php`'s `new \SEK\ConfigLoader(` as a positive control).
5. **No collateral writes**: `git status --porcelain -- site/web/app/themes/` is empty. `git diff --stat` touches only the files the prompt's Boundaries name.
6. **Spec record**: `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` shows the rewritten Architecture paragraph (D3, with no "fallback" wording left in it) and a Planning Decisions paragraph recording the `sek.yml` decision. The Assumption Validation Log is unchanged.

## Phase 3: Qualitative review

Run `git status` and `git diff`, and Read each new file in full. Assess:

- **The output policy** (generator prompt Step 2):
  - Raw `sek_text()` sinks (text fields included) are allowed only with the line-scoped `OutputNotEscaped` annotation citing the type-specific save-time neutraliser. Open `FREE/includes/SectionDataSanitizer.php` (`neutralizeLeaf()`) and `FREE/includes/PostMeta.php` (`save()`'s `unfiltered_html` gate). For every sink in the generator's sink table, confirm that its field type maps to the neutraliser the reason names (`sanitize_text_field` for text and link, `wp_kses_post` for wysiwyg and textarea). An annotation whose reason is false for its sink's type is High. A `sek_text()` sink wrapped in `esc_html()`/`wp_kses_post()` is also a finding (Medium), because it breaks shortcode output and departs from the theme contract.
  - `$sekAttr` carries its own annotation.
  - Every other dynamic value is escaped by the right function for its context (`esc_url` for hrefs and image URLs, `esc_attr` for attributes and inline `style` attributes; the hero padding values inside its `<style>` block may use the source's `esc_html()` or CSS-length validation, per the generator's Styling bullet, `esc_html` for text).
  - A dynamic echo that is neither escaped nor carrying a true, line-scoped annotation is High.
  - Compare the generator's annotation table against `rg -n 'phpcs:ignore' site/web/app/plugins/section-editor-kit/starter`.
- **Image handling** matches the stored image-value shape the generator says it confirmed. Open the source it cites and check it. A null, empty or missing image renders nothing and produces no PHP notice.
- **Scoped CSS**: every selector is rooted at a `sek-starter-` class (the hero's padding rule is rooted as `.sek-starter-hero#<id>`, which counts), so nothing leaks onto the host theme. The id and padding values interpolated into the `<style>` block are escaped. Nothing depends on a theme font or custom property. There is a mobile layout.
- **Config fidelity**: field handles and types in the YAML match what the templates read, so no template reads a dropped field (for example `eyebrowIcon` or a row `icon`). The post-type config is a flat `content` field of `type: sections`, restricted to the two handles, with `preview: true`.
- **Test isolation**: the test removes every filter it adds in `tearDown()`, writes nothing outside `get_temp_dir()`, and does not use the `ClassicModeSectionRenderService` double (lesson `fixture-isolation-for-round-trip-tests`).
- **Scope containment**: no edits to `SectionRenderer`, `SectionRenderService`, `DemoImporter`, the themes or the `.pot`.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include the three mechanical checks, the six bespoke checks with verbatim evidence (including your Pass S count line), qualitative findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
