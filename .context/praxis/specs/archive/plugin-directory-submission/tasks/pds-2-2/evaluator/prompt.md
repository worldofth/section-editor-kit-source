# Evaluator: pds-2-2 — Classic default, `renderPage()`, `sek_render_sections()`, classic preview page templates

You are an evaluator. You run the PHP and `.pot` gates, rebuild both bundles and dispatch both Playwright spot-check projects. You regression-check rendering and the editor preview on both sites in a real browser. You audit the test inversion, the removal of the old default, and `renderPage()`'s contract. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Docker Preflight (PHP-Validated Tasks);
- PHPUnit Dot-Progress vs Named-Test Verification (one test file per `--testdox` invocation);
- Error Capture (redirect to a logfile, read `$?`);
- Viewing Generator Changes;
- the **Playwright-Dispatch Variant** under Phase 2 (pre-dispatch environmental checks, sequential dispatch with separate `--output` dirs, post-run cleanup verification, triage via `evaluator/playwright-failure-taxonomy.md`);
- the Cross-Task Contract-Shift Cleanup Audit;
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`);
- "What You Do NOT Do".

For PHP qualitative review, use the PHP/WordPress Review Dimensions in `.context/praxis/templates/evaluator/php-evaluator.md` § Phase 3.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased. Prose shorthand: `FREE/` = `site/web/app/plugins/section-editor-kit/`; commands use full paths.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, check-pot, build:free, build:premium, browser]`. `type-check`, `lint` and `test` are `not-applicable` because no TypeScript changes. Confirm it with `git diff --name-only | rg '\.(ts|tsx)$'; echo "ts-sweep-done exit=$?"`. If any `.ts`/`.tsx` file changed, run all three and treat red as FAIL.

## Phase 1: Mechanical checks (collect-all)

After the preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-2-2-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > /tmp/pds-2-2-pot.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:free > /tmp/pds-2-2-build-free.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:premium > /tmp/pds-2-2-build-premium.log 2>&1; echo "exit=$?"
```

Both PHPUnit suites must be green, with the runtime-notice check on the test log. The core `wp_is_block_theme … called incorrectly` notices from the test-lib install are pre-existing and not a finding. Confirm with `--testdox` that `TemplateTagTest`, the inverted `SectionRendererTest` cases and the new `PreviewControllerTest` page-template cases ran. `check-pot` exits 0, and `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` is empty.

## Phase 2: Browser

### 2a. Playwright spot-check projects (Playwright-Dispatch Variant)

Run the variant's pre-dispatch environmental checks, then dispatch **sequentially, never concurrently** (lesson `playwright-concurrent-dispatch-shared-docker-race`):

```bash
cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free --output=test-results/pds-2-2-eval/free > /tmp/pds-2-2-pw-free.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-premium --output=test-results/pds-2-2-eval/premium > /tmp/pds-2-2-pw-premium.log 2>&1; echo "exit=$?"
```

Both must be green. Record the pass/fail/skip counts and wall-clock. Run the variant's post-run cleanup verification. A failure is triaged against the taxonomy; it is not waved through.

### 2b. agent-browser regression (both sites)

Follow `.context/praxis/config/commands.json` → `browser-testing`: log in per `wp-login-flow`, quote `admin.php?page=…` URLs, `snapshot -i` first and then use `@ref`, `agent-browser screenshot --full <ABSOLUTE path>`, and `agent-browser close` before restarting. First record each site's active theme (`docker exec <php_cli> wp theme list --status=active --field=name --path=/var/www/html/web/wp`, with the container name from `make ps`), and find a section-bearing page per the template's Section-Bearing Fixture Discovery (no hardcoded post ids).

- **Premium site (Sage theme; it now renders Blade only because of its new opt-in filter):** the page's front end renders its SEK sections (DOM-assert at least one section root and no `sek-preview-error`). Open it in the editor: the preview iframe loads (network `POST /sek-preview/{id}/full` plus `contentDocument` body present, per the template's iframe-host guidance). Edit one text field, and confirm the iframe updates via a fragment swap (the edited text appears in the iframe without a full reload).
- **Free site:** if `starterkit-classic` is active, the showcase page renders its sections with the theme's filter removed, and the editor preview loads and updates on one text edit. If a different theme is active, record which, and run the same checks on whatever section-bearing page exists. If none exists, say so; do not activate or seed anything to manufacture one.

Record one screenshot per site and the DOM evidence in the handoff.

## Phase 3: Bespoke checks (always run)

1. **Old default removed.** `rg -n -i "default.{0,12}'sage'|defaults? to 'sage'" site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor'; echo "sweep-done exit=$?"`. Every remaining hit must be a line the generator's sweep table dispositions (for example a test docblock now stating the explicit filter). An undispositioned hit is a finding. Read `SectionRenderer::renderMode()`: the default is `'classic'`, the collapse is `=== 'sage' ? 'sage' : 'classic'`, and the docblock keeps the no-`view()`-sniffing rationale.
2. **Theme filters.** `rg -n "sek/render_mode" site/web/app/themes; echo "sweep-done exit=$?"` shows exactly one hit each in `sage/app/filters.php` and `starterkit/app/filters.php`, and none in `starterkit-classic/` (no orphaned docblock either: read `functions.php` around the old site).
3. **Sweep table integrity.** Re-run the generator prompt's two Step 7 sweeps yourself. Diff the render-mode hits against the handoff's table, which must use the pinned header `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |` verbatim. An unlisted render-mode hit is a finding. `docs-site/` hits must be `out-of-scope → docs-site`, with the docs-site files untouched (`git -C docs-site status --porcelain` empty).
4. **Test Inversion Audit** (`react-component.md` § Non-JSX Edge Cases, three audits, on `FREE/tests/SectionRendererTest.php`). Audit 1: `rg -n 'defaults_to_sage' site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php; echo "sweep-done exit=$?"` returns nothing. Audit 2: the renamed post-flip test names (from the handoff's inversion list) are present, and each asserts `'classic'` where the old one asserted `'sage'`. Audit 3: the `'sage'` → `sage` and `'classic'` → `classic` cases are preserved. Compare the test count in the renderMode block before (`git show HEAD:<file>`) and after: no test was deleted.
5. **`render()` untouched.** `git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php`: no hunk falls inside `render()`, `renderSectionInstance()` or `descendFields()`. Check each hunk's line range against the method bounds in the post-change file.
6. **Global slot and tag.** `rg -n '\bglobal\s+[^;]*\$sek_section_render_service\b|\$GLOBALS\[.sek_section_render_service.\]' site/web/app` shows exactly two **code** hits: the write in `sek_bootstrap()` and the read in `sek_render_sections()`. Comment and docblock mentions (the prescribed slot-contract comment, for example) are expected; classify each hit by reading its line, and exclude the comments from the count. `rg -n 'function sek_render_service\b' site/web/app/plugins; echo "sweep-done exit=$?"` returns nothing (no public accessor, by maker decision). `BootstrapTest` pins the slot.
7. **Plugin Check Pass S.** Run it from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044, with nothing in a touched file. Any new `phpcs:ignore` is line-scoped, names the reported sniff and gives a true reason.

## Phase 4: Qualitative review

Run `git status` and `git diff`; Read each changed file around each hunk. Assess:

- **`renderPage()` contract vs the two theme loops** (`site/web/app/themes/starterkit-classic/inc/render.php`, `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php`):
  - the `data-sek-sections` wrapper;
  - `$sekAttr` only in preview context, `esc_attr`'d;
  - the `__global_wrapper__` action with children forced to `''`;
  - error divs carrying `$sekAttr`, with the message `esc_html`'d;
  - values read through `getData()`, so preview overrides apply;
  - empty values return `''` on the live page but the empty `<div data-sek-sections></div>` in preview, which matches `starterkit-classic/page.php`'s preview behaviour.

  A contract difference is a finding unless the handoff justifies it.
- **Visited set**: the private walker recurses through `tabs` and finds `sections`/`children` instances by config discriminators. It does not enumerate locations, and it does not descend into a rendered instance's own fields. The callsite comment states the delta from `descendFields()` and why (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). Confirm `TemplateTagTest` actually proves the nested child renders exactly once.
- **Classic preview template**: the slug is validated (relative `.php`, no `..`, no leading `/`). A missing assigned template falls through to `page.php`. The Sage branch and non-page candidates are unchanged.
- **Real-service tests**: each test that relied on the implicit `sage` default now registers the filter and removes it in `tearDown()`. No test leaks the filter into later tests.
- **Theme-facing docblock** of `sek_render_sections()`: it is accurate (returns HTML; the caller echoes; `''` without SEK data outside preview, the empty wrapper in preview; preview works).
- **Scope containment**: no edits to `ConfigLoader`, `DemoImporter`, `starterkit-classic/inc/render.php` or `page.php`, the starter tree, the nested repos, or the `.pot`; no new translatable strings.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- the four mechanical checks;
- the Playwright counts per project;
- the agent-browser rows with absolute screenshot paths and active themes;
- the seven bespoke checks with verbatim evidence;
- qualitative findings with `file:line`;
- the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
