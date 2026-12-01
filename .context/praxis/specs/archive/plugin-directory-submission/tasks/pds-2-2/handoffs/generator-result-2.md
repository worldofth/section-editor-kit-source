# Generator result: pds-2-2 (iteration 2)

## Status summary (read first)

Iteration 2 builds on iteration 1's uncommitted work and does not redo or revert any of it. Iteration 1's implementation is described in `generator-result-1.md`: the classic default flip, the theme opt-ins and filter removal, `renderPage()`, the `sek_render_sections()` tag and slot, the classic page-template fix, the tests, and the Step 7 sweep. That description still holds.

This iteration clears the Playwright blocker using the maker's option (b), fixing it inside this task. Both spot-check projects are now green on the Docker sites with their themes as configured: free runs `starterkit-classic` and premium runs `starterkit`. No theme was switched at any point in this iteration. `make test`, `make check-pot`, `build:free`, `build:premium` and Pass S are all green.

## What was implemented (iteration 2)

**1. Classic `.php` twins for the Blade-only e2e fixtures (free blocker).** The e2e mu-plugin points `sek/theme_directory` at `tests/e2e/fixtures`, so in classic mode `SectionRenderer::resolveTemplateFile()` resolves `blocks.kitchen-sink-free` to `tests/e2e/fixtures/blocks/kitchen-sink-free.php`. That file did not exist. Only `views/blocks/*.blade.php` existed, and Blade reaches it through the mu-plugin's `app('view')->addLocation(…/views)`. I added a new `tests/e2e/fixtures/blocks/` directory with plain-PHP twins of the fixture templates. Each twin gets `$data` and `$sekAttr` from `includeClassicTemplate()`'s closure, the same two variables the Blade view reads:

- `kitchen-sink-free.php`
- `kitchen-sink-premium.php`
- `_test-data-dump.php`, which the twins include via `__DIR__`

Escaping copies Blade's `{{ }}` exactly: Illuminate's `e()` is `htmlspecialchars(…, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')`. That keeps the `data-test-data` attribute byte-compatible with the specs' `&quot;`/`&amp;` decode.

I checked parity live on the premium site, rendering each template through `SectionRenderService::renderSection()` in Sage mode and again in classic mode, with values that included `<&>"'`, a URL query `&`, and an empty link label. After whitespace normalisation, all three templates produced identical output:

```
blocks.kitchen-sink-free: IDENTICAL
blocks.kitchen-sink-premium: IDENTICAL
blocks.mass-migration-test: IDENTICAL
```

No test expectations needed changing, because classic and Blade output do not differ for these fixtures.

**2. `mass-migration-test` fixture relocated, with a classic twin (premium, uncovered by fixing the premium blocker).** Fixing the preview fatal let the mass-migration "Preview" test reach its Layer 2 fragments assertion. That assertion would have failed under `starterkit` too, because `blocks.mass-migration-test` existed only as `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`. That is an e2e fixture living inside the inactive Sage theme, and it rendered only while Sage was active. I moved it unchanged to `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php`, beside the other Blade fixtures, which every Sage-mode theme reaches through the mu-plugin's view location. I also added the classic twin `tests/e2e/fixtures/blocks/mass-migration-test.php`.

The move used `git mv` and then `git restore --staged`, so the index is unchanged: git shows the Sage file as deleted and the new file as untracked. Nothing else references the old path, apart from a comment in docs-site (see Coordination notes).

**3. Sage full-page preview now follows the template hierarchy (premium blocker, root-caused in the plugin).** `PreviewController::renderTemplate()`'s Sage branch hardcoded `view('single')` for every non-page post. `starterkit` ships only `page`/`index` (no `single.blade.php`), and Acorn's `view()` helper falls through to `Factory::file('single')` when `exists()` is false. That threw `InvalidArgumentException: Unrecognized extension in file: single` (27 fatals in `site/web/app/debug.log`, all from this line).

On a live request, Sage's own template loader renders a single post on such a theme through `index.blade.php`. So the bug was the preview's fixed view name, not a missing theme file, and any Sage theme without `single.blade.php` would hit the same fatal for real users. The fix:

- **Candidate order.** The branch now resolves the first view the theme has from `['page', 'singular', 'index']` for a page, or `['single', 'singular', 'index']` otherwise. This is the same candidate order the classic branch passes to `locate_template()`.
- **New helpers.** It does this through a new protected `locateSageView(array $views): string` and a thin protected seam `sageViewExists(string $view): bool`, which calls `view()->exists()` and so asks the view finder only.
- **Not-found return.** It returns `''` when the theme has none of the candidates, the same not-found return as `renderClassicTemplate()`. In that case it never reaches `view()->share()` or `render()`.
- **Docblocks.** I added a `renderTemplate()` docblock and corrected the stale parity sentence in the `renderClassicTemplate()` docblock ("an unresolvable Blade view would throw").

I chose this over adding `single.blade.php` to `starterkit`. The plugin fix stops the fatal for every Sage theme rather than one, and it makes the preview match what the live page renders. A starterkit single view would also have had to invent a data shape: starterkit configures only `main.yaml`, and `sek_e2e_test` stores `content`/`sections`, not `page_tabs`. The maker's brief allowed either option ("give `starterkit` a `single` view … and/or a robust non-page preview fallback").

Live probe on premium (`starterkit`, Sage mode): `locateSageView(['single','singular','index'])` → `index`, `locateSageView(['page','singular','index'])` → `page`. After the Playwright runs, `rg -c "Unrecognized extension" site/web/app/debug.log` is still `27`: no new fatals, and the last one is at 09:25 UTC, from iteration 1.

**4. PHPUnit for the new Sage resolution (`PreviewControllerTest`).** I added a new double, `SageViewsPreviewController extends ModeAwarePreviewController`. It forces `'sage'`, answers `sageViewExists()` from a fixed list, and records each probe. Three new tests:

- `test_renderTemplate_sage_non_page_falls_back_through_the_hierarchy_to_index`: with only `index` present, it probes `['single','singular','index']` and then reaches `view()`. Under PHPUnit that throws the undefined-`view()` `\Error`, which is the same oracle the existing Sage-mode test uses.
- `test_renderTemplate_sage_page_probes_page_first_and_stops_at_the_first_existing_view`: it probes `['page']` only.
- `test_renderTemplate_sage_returns_empty_string_when_no_candidate_view_exists`: it returns `''` and throws no `\Error`, so `view()` is never reached.

The existing `test_renderTemplate_sage_mode_is_unchanged_and_still_routes_to_view` passes unchanged, because its first `view()` call is now the `exists()` probe and it still throws the same `\Error`. Only its docblock was updated to say so. No existing double was deleted or rewritten.

## Files changed (iteration 2 only; iteration 1's list is in `generator-result-1.md`)

- `/data/projects/wp-component-editor/tests/e2e/fixtures/blocks/kitchen-sink-free.php` (new): classic twin of the free kitchen-sink Blade fixture.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/blocks/kitchen-sink-premium.php` (new): classic twin of the premium kitchen-sink Blade fixture.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/blocks/_test-data-dump.php` (new): classic twin of the data-dump partial.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/blocks/mass-migration-test.php` (new): classic twin of the mass-migration fixture.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php` (new; moved byte-identical from the Sage theme).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` (deleted; moved, see above).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PreviewController.php`: Sage branch of `renderTemplate()` (hierarchy candidates, `''` when none), plus new `renderTemplate()` docblock, `locateSageView()` and `sageViewExists()`, and a corrected parity sentence in the `renderClassicTemplate()` docblock.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php`: three new Sage-hierarchy tests, the new `SageViewsPreviewController` double, and an updated docblock on the existing Sage-mode test.

No `.ts`/`.tsx` file changed in this iteration, so type-check, lint and vitest were not required again. Iteration 1's `inactive-fields.spec.ts` edit already passed type-check and ESLint.

## Sweep table (Step 7), rows changed by iteration 2

Every row in `generator-result-1.md`'s table still holds. The ones below are the only rows that changed: one new hit and two shifted line numbers. I re-ran both sweeps after iteration 2.

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| tests/PreviewControllerTest.php:1934 | `parent::__construct(null, 'sage');` in new `SageViewsPreviewController` | renderMode() after flip | already-correct | Explicitly forced Sage mode on a test double, not a default claim |
| tests/PreviewControllerTest.php:1801,1803 (iteration 1: :1743,:1745) | `ModeAwarePreviewController` docblock forced-mode list / "registers it to return 'sage'" | renderMode() after flip | already-correct | Shifted by the insertions; still describes explicit modes; the default-claim fix from iteration 1 stands |
| includes/PreviewController.php:406-430 | new Sage-branch docblock and code | renderMode() after flip | already-correct | Describes the Sage branch only when `renderMode() === 'sage'`; makes no default claim |

## Deviations

D1 to D4 come from iteration 1 and are unchanged; their full text is in `generator-result-1.md`:

- **D1:** `''` outside preview when no instance is visited (pre_approved: false, budget_counted: true).
- **D2:** `inactive-fields.spec.ts` locator scoping (pre_approved: true, budget_counted: false).
- **D3:** class docblock lists `renderPage()` (pre_approved: false, budget_counted: false).
- **D4:** extra tests (pre_approved: false, budget_counted: false).

New in iteration 2. Each one was sanctioned by the maker's decision on the iteration-1 blocker. The maker's words: *"this is a change that requires the tests to be updated as well, as we would want to test the classic php version not just the blade. so making these fixes make sense."*

- **D5: Classic `.php` twins for the Blade-only e2e fixtures.** These let the free spot-check exercise the classic PHP render path with `starterkit-classic` active. Output was verified identical to Blade, and no test expectation changed.
  - Files: `tests/e2e/fixtures/blocks/kitchen-sink-free.php`, `tests/e2e/fixtures/blocks/kitchen-sink-premium.php`, `tests/e2e/fixtures/blocks/_test-data-dump.php`, `tests/e2e/fixtures/blocks/mass-migration-test.php`.
  - pre_approved: true. The maker brief, item 1: "Add classic `.php` counterparts for the e2e fixtures that currently exist only as Blade (at minimum the kitchen-sink fixture)".
  - budget_counted: false
- **D6: `mass-migration-test` Blade fixture moved into the e2e fixture views.** It moved from the Sage theme to `tests/e2e/fixtures/views/blocks/`, so a Sage-mode theme other than `sage` (premium's `starterkit`) can render it. Without the move, mass-migration's Layer 2 fragments assertion fails once the preview fatal is fixed. Its classic twin is part of D5.
  - Files: `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` (deleted), `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php` (new, byte-identical).
  - pre_approved: true. Maker brief items 1 and 3 ("Both must be green" with the themes as configured). This is the same Blade-only-fixture class, and the Playwright red it caused would otherwise have been mine to root-cause.
  - budget_counted: false
- **D7: Sage full-page preview resolves `page|single → singular → index` via `view()->exists()` instead of a hardcoded `view('single')`.** The fallback is in the plugin, not in a starterkit `single.blade.php`. It is tested by three PHPUnit cases and a new double. The original prompt's Step 5 said to leave the Sage branch unchanged, and this deviation is the maker-sanctioned override of that line.
  - Files: `site/web/app/plugins/section-editor-kit/includes/PreviewController.php`, `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php`.
  - pre_approved: true. Maker brief item 2: "Fix the premium `starterkit` non-page preview fatal: give `starterkit` a `single` view … and/or a robust non-page preview fallback — … prefer the fix that also prevents the fatal for real users."
  - budget_counted: false

In-scope fixes: none beyond the above.

## Playwright result lines

Runs were sequential: free finished before premium started. Themes were as configured: free `starterkit-classic`, premium `starterkit`. Both were checked with `wp theme list --status=active` before and after the runs.

| Run | Environment | Result |
|---|---|---|
| `npx playwright test --project=spot-check-free --output=test-results/pds-2-2/free-iter2` | starterkit-classic (classic mode) | `2 skipped`, `25 passed (22.9s)`, exit 0 |
| `npx playwright test --project=spot-check-premium --output=test-results/pds-2-2/premium-iter2` | starterkit (Sage mode) | `33 passed (37.2s)`, exit 0 |

On free, Chain 4.2 (fragments data-dump) now renders through `tests/e2e/fixtures/blocks/kitchen-sink-free.php`. On premium, Chain 3.1, mass-migration "Preview button opens dialog with iframe", and `spot-check-live-preview-fragment-update` pass. Their non-page previews render through `starterkit`'s `index.blade.php`.

The two skips on free are pre-existing and by design: `Chain 3 › 3.1 live preview chain is premium-only (skip)` and `Chain 5 › 5.1 globals chain is premium-only (skip)`.

## Pass S count line

`4 findings (3 ERROR, 1 WARNING)`. They are the same four as before:

- `.phpunit.result.cache 0 ERROR hidden_files` (B004)
- `phpunit.xml.dist 0 ERROR application_detected` (B005)
- `readme.txt 0 ERROR outdated_tested_upto_header` (B043)
- `.gitignore 0 WARNING hidden_files` (B044)

There are no findings in `PreviewController.php` or any other touched file, and no `phpcs:ignore` was added. The command was exactly as in `pcp-baseline.md` § 2.

## Verification outputs (verbatim)

Docker preflight: `make up SITE=free && make up SITE=premium && make isAccessible` gave `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` (exit 0). The free suite went from 703 to 706, the +3 new Sage-hierarchy tests:
```
OK, but incomplete, skipped, or risky tests!
Tests: 706, Assertions: 3430, Skipped: 1.
...
OK (317 tests, 1659 assertions)
```

`make check-pot` (exit 0): `[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.` (and free up to date). `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` printed nothing.

`npm run build:free && npm run build:premium`: exit 0.

`php -l`, run in the php-fpm container, reported `No syntax errors detected` for all four fixture twins, `PreviewController.php` and `PreviewControllerTest.php`.

`rg -n "sek/render_mode" site/web/app/themes/starterkit-classic; echo "sweep-done exit=$?"`:
```
sweep-done exit=1
```
`rg -c "sek/render_mode" site/web/app/themes/sage/app/filters.php site/web/app/themes/starterkit/app/filters.php`:
```
site/web/app/themes/starterkit/app/filters.php:1
site/web/app/themes/sage/app/filters.php:1
```
`git diff -U0 -- …/includes/SectionRenderService.php | rg '^@@'` is unchanged from iteration 1. `SectionRenderService.php` was not touched this iteration, so no hunk falls inside `render()`, `renderSectionInstance()` or `descendFields()`:
```
@@ -15 +15 @@ if (! defined('ABSPATH')) {
@@ -33,0 +34,5 @@ if (! defined('ABSPATH')) {
@@ -148,0 +154,68 @@ class SectionRenderService
@@ -197,4 +270,5 @@ class SectionRenderService
@@ -418,0 +493,195 @@ class SectionRenderService
```
Active themes after all runs:
```
starterkit-classic   (free)
starterkit           (premium)
```

## Coordination notes

- **docs-site (nested repo, not edited).** The `render-pipeline.mdx` note from iteration 1 still applies. Also, `docs-site/src/assets/screenshots/manifest.yaml:483` cites `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` as the markup reference for a captured scenario. That file now lives at `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php`. It is a comment-only reference, so no capture breaks.
- **e2e fixture convention (for future fixtures).** A section template that the e2e suite renders now needs two files: `tests/e2e/fixtures/views/blocks/<name>.blade.php` for Sage-mode themes and `tests/e2e/fixtures/blocks/<name>.php` for classic mode. The free Docker site runs classic and premium runs Sage, so both render paths are under test. The two `migrations-*-test` templatePaths have no template in either mode, as before, and no spot-check renders them.
- **Sage-theme previews.** A non-page preview on a Sage theme without `single.blade.php` now renders the theme's `singular`/`index` view, as live requests do, instead of fatalling. `starterkit`'s `index.blade.php` shows the post through `partials.content`, which has no `data-sek-sections` wrapper. So live fragment swaps on such a theme have no container. That matches what the live page renders, and is a theme-content concern if the starter kit ever configures SEK for non-page post types.

## Lessons applied

- `section-callsites-must-mirror-reconciliations-recursive-descent`, `sweep-table-in-handoff`, `plugin-main-file-is-not-global-scope`, `refactors-replace`: iteration 1 work as recorded in `generator-result-1.md`.
  - The sweep was re-run after iteration 2, and the changed rows are above.
  - `refactors-replace` also covers D6: the misplaced Sage-theme fixture was moved, not duplicated.
  - `refactors-replace` also covers D7: the hardcoded `'single'` was replaced by the hierarchy, with no shim. Per the Test-Subclass Override Collision Advisory, the existing `ModeAwarePreviewController` double is extended, not rewritten.
- `playwright-concurrent-dispatch-shared-docker-race`: the two projects ran strictly one after the other; free exited before premium launched.
- `handoff-runtime-read`: I read the iteration-1 handoff, the process reflection and the premium `debug.log` stack trace before editing. Every edit site was located by identifier, and line numbers here are post-change.
- `fixture-isolation-for-round-trip-tests`: the new PHPUnit cases use an in-memory double. The new PHP files are committed **e2e** fixtures under `tests/e2e/fixtures`, which is that suite's isolated fixture root. No PHPUnit test reads or writes them.
- `test-failures-never-out-of-scope`: the mass-migration Layer 2 failure was uncovered only after the preview fatal was fixed. It was root-caused (a Blade-only fixture inside the Sage theme) and fixed in this iteration (D6), not passed through.
