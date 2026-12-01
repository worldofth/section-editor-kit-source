# Generator result: pds-2-2 (iteration 1)

## Status summary (read first)

The implementation is complete. PHPUnit (both suites), `check-pot`, both builds, type-check and Pass S are green. **Both Playwright spot-check projects are still red in the current Docker environment.** The same tests fail identically at HEAD without this task's changes, and both projects go green with this task's changes once Sage is the active theme on both sites. The cause is the sites' active themes: free runs `starterkit-classic` and premium runs `starterkit`, but the e2e fixtures and preview paths assume Sage. Fixing that means changing environment state or e2e infrastructure outside this task, so it needs a human decision. Details are under "Playwright result lines" and "Blocker / escalation".

## What was implemented

**Flip (replacement).** `SectionRenderer::renderMode()` now reads `apply_filters('sek/render_mode', 'classic')` and collapses with `$mode === 'sage' ? 'sage' : 'classic'`. Only the literal `'sage'` selects Blade. The docblock now explains why classic is the default (plain PHP is what a stock theme can run) and that Sage/Acorn themes opt in. The "Deliberately NOT `function_exists('view')` sniffing" paragraph is unchanged. The `renderMode()` seam docblocks in `SectionRenderService` and `PreviewController` now state the default and the opt-in, and say the seam forces "a mode" rather than "'classic'".

**Theme opt-ins and removal.** `sage/app/filters.php` and `starterkit/app/filters.php` each gained `add_filter('sek/render_mode', fn () => 'sage');` under a one-line docblock, matching each file's docblock-per-filter style. In `starterkit-classic/functions.php` the `sek/render_mode` filter and its docblock are deleted. Nothing else in that file changed.

**Addition: `SectionRenderService::renderPage(int $postId): string`.** It renders a post's sections the way a theme page does:

- **Values.** It reads `SectionRenderer::getData()`, so a preview renders the override and a live request renders stored `_sek_data`.
- **Early returns.** It returns `''` when the post is missing or the post type has no config.
- **Walk.** The private walker `descendPageFields()` sits beside `descendFields()` and recurses by the config discriminators. `tabs` recurses into each `tab` with that tab's data. `sections` and `children` each yield page-level instances. Each instance is rendered once and the walker does not descend into it. Orphans are skipped by handle, and `templatePath` comes from the config before the instance, as in `descendFields()`.
- **`__global_wrapper__`.** It is matched before the orphan skip, because no field config lists that synthetic handle (confirmed in `src/main.tsx` `__globalWrapper` and `useGlobalSectionOrphanReconciliation.ts`). It fires `do_action_ref_array('sek/render_global_section', [&$resolved, $uniqueId])`, and each resolved child renders with `$sekAttr = ''`. Resolved children use their own `templatePath`, as the theme loops do.
- **Per-instance markup.** In preview, `$sekAttr` is ` data-section-id="esc_attr(id)"`; otherwise it is `''`. Rendering goes through `callView($templatePath, ['data' => …, 'sekAttr' => …])`, gated by `isAllowedPath()`.
- **Errors.** An empty or disallowed path, or a thrown exception, gives the theme loops' `<div{$sekAttr} class="sek-preview-error" …>` with the whole message `esc_html()`'d. The disallowed-path message is `Template "…" not found or disallowed` and the exception message is `Template render failed: …`.
- **Output.** The result is `'<div data-sek-sections>' . $html . '</div>'`.
- **Empty case.** With nothing to render, it returns `''` outside preview and `<div data-sek-sections></div>` in preview.

Three small private helpers sit beside the walker: `pageSekAttr()`, `renderPageInstance()` (recursive, for global children) and `pageErrorDiv()`. `render()`, `renderSectionInstance()` and `descendFields()` are byte-identical (see the hunk headers under Verification).

**Slot and template tag.** `sek_bootstrap()` publishes `$GLOBALS['sek_section_render_service'] = $sectionRenderService;` straight after the service is built. The contract comment says it is an explicit prefixed slot, read only by `sek_render_sections()`, set once, and that no public accessor exists. `includes/helpers.php` gained `sek_render_sections(?int $postId = null): string`, wrapped in `function_exists`. It reads the slot (returning `''` unless the slot holds a `\SEK\SectionRenderService`), resolves `$postId ?? get_the_ID()` (returning `''` for a falsy id), and returns `renderPage()`. Its docblock is written for theme authors. It covers the echo usage line, that live preview works when the template calls the tag, and the `''` fallback to `the_content()`. No translatable string was added.

**Fix (classic preview honours page templates).** For a `page`, `PreviewController::renderClassicTemplate()` puts `get_page_template_slug($post)` in front of `['page.php', 'singular.php', 'index.php']`, through the existing `locateClassicTemplateFile()` seam. The slug is checked by a new private `isSafePageTemplateSlug()`. It must be non-empty, end in `.php`, contain no `..`, have no leading `/` or `\`, contain no NUL byte, and pass WordPress's `validate_file() === 0`, the check `get_page_template()` applies. Otherwise the slug is ignored. The Sage branch and the non-page candidates are unchanged, and the docblock describes the new candidate order.

## `renderPage()` contract as implemented

`renderPage($postId)` returns `''` when the post is missing or its post type has no SEK config. Otherwise it reads values via `SectionRenderer::getData()` (preview override or stored `_sek_data`) and walks the post-type config fields by `type`. `tabs` recurses into each `tab`. `sections` and `children` each yield page-level instances: an orphan handle is skipped, and `__global_wrapper__` is handled before the orphan skip. Each instance is rendered once through `callView()` with `$sekAttr` = ` data-section-id="{id}"` in preview context and `''` otherwise, and the walk does not descend into the instance's own fields. A global wrapper fires `sek/render_global_section` and renders its resolved children with `$sekAttr = ''`. A missing or disallowed path, or a render exception, becomes a `sek-preview-error` div that carries `$sekAttr`, with the message `esc_html()`'d. The output is wrapped in `<div data-sek-sections>…</div>`. If no instance was visited, it returns `''` outside preview (so a theme can fall back to `the_content()`) and `<div data-sek-sections></div>` in preview.

Step 3 callsite comment (verbatim, `SectionRenderService::descendPageFields()`, at the instance render):

```
// Visited-set difference from render()/descendFields(): this
// walk does NOT descend into the instance's own fields. The
// content-extraction walker visits nested sections/children
// instances too, because REST render-content and Yoast need
// every section's text. A page render must not: the
// instance's template already renders its nested sections,
// so descending here would render each nested section a
// second time, outside its parent and outside the preview
// client's `:scope > [data-section-id]` swap set. The theme
// loops (starterkit-classic inc/render.php, Sage
// sek-section.blade.php) stop at the instance for the same
// reason.
```

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php`: `renderMode()` default, collapse and docblock.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php`:
  - class docblock now lists three entry points (D3);
  - `renderMode()` seam docblock;
  - new `renderPage()`;
  - new private `descendPageFields()`, `pageSekAttr()`, `renderPageInstance()` and `pageErrorDiv()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PreviewController.php`: `renderMode()` seam docblock, `renderClassicTemplate()` (slug candidate plus docblock), new private `isSafePageTemplateSlug()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`: the `$GLOBALS['sek_section_render_service']` slot plus its contract comment, nothing else.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/helpers.php`: `sek_render_sections()`.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/app/filters.php`: Sage opt-in.
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit/app/filters.php`: Sage opt-in.
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit-classic/functions.php`: the `sek/render_mode` filter and its docblock removed.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php`: test inversion (below) plus a new `'sage'`-selects-`sage` test; block comment rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php`: `forceSageMode()` helper (filter registered in-test, removed in `tearDown()`). It is used by the rsh-4-1 traversal test and `test_callView_sage_mode_is_unchanged_and_still_routes_to_view`. Docblocks at the former ~L377-378 and ~L800 are updated. The doubles are untouched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php`:
  - `forceSageMode()` helper, used by `test_renderTemplate_sage_mode_is_unchanged_and_still_routes_to_view`;
  - docblocks at the former ~L1264 and the `ModeAwarePreviewController` docblock (~L1624) updated;
  - four new page-template tests;
  - new double `ThemeDirPreviewController extends ModeAwarePreviewController`. Its `locateClassicTemplateFile()` records the candidates and returns the first one that exists in a throwaway `get_temp_dir()` theme dir.
  - Existing doubles are not rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/BootstrapTest.php`: the slot holds a `\SEK\SectionRenderService`, and `sek_render_sections` is defined.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/TemplateTagTest.php` (new, 12 tests, all fixtures under `get_temp_dir()`):
  - `test_renderPage_wraps_sections_and_emits_no_section_id_outside_preview`
  - `test_renderPage_in_preview_marks_every_top_level_root_and_renders_override_values`
  - `test_renderPage_in_preview_with_empty_override_returns_the_empty_wrapper` (exact `<div data-sek-sections></div>`)
  - `test_renderPage_renders_a_nested_children_instance_exactly_once_via_its_parent`: child-text count 1, from the parent template's `<p class="from-parent">`, with no `from-child` output. It also asserts that `render()` on the same tree counts 2, which is the regression `render()` would show.
  - `test_renderPage_finds_instances_inside_a_tabs_wrapper`
  - `test_renderPage_fires_the_global_section_action_and_renders_resolved_children_without_section_id`
  - `test_renderPage_skips_an_orphan_handle`
  - `test_renderPage_disallowed_template_path_yields_an_error_div_carrying_sekAttr`
  - `test_renderPage_render_exception_yields_an_error_div_carrying_sekAttr`
  - `test_sek_render_sections_returns_empty_string_for_a_post_without_sek_data` (test service, then the real bootstrap slot)
  - `test_sek_render_sections_returns_empty_string_when_the_slot_is_missing` (null and a non-service value, then a positive control)
  - `test_sek_render_sections_defaults_to_the_current_post`
- `/data/projects/wp-component-editor/tests/e2e/free/inactive-fields.spec.ts`: one locator scoped to `.sek-editor` (D2, pre-existing false-red).

## Test-inversion list (`SectionRendererTest`, renderMode block: 5 tests before, 6 after, none deleted)

| Old name | New name | Assertion before → after |
|---|---|---|
| `test_renderMode_defaults_to_sage_with_no_filter_registered` | `test_renderMode_defaults_to_classic_with_no_filter_registered` | `assertSame('sage', …)` → `assertSame('classic', …)` |
| `test_renderMode_collapses_garbage_filter_return_to_sage` | `test_renderMode_collapses_garbage_filter_return_to_classic` | `'blade'` filter: `'sage'` → `'classic'` |
| `test_renderMode_collapses_empty_string_filter_return_to_sage` | `test_renderMode_collapses_empty_string_filter_return_to_classic` | `''` filter: `'sage'` → `'classic'` |
| `test_renderMode_collapses_null_filter_return_to_sage` | `test_renderMode_collapses_null_filter_return_to_classic` | `null` filter: `'sage'` → `'classic'` |
| `test_renderMode_returns_classic_when_filter_selects_classic` | unchanged (kept) | `'classic'` → `classic` (unchanged) |
| (new) | `test_renderMode_returns_sage_when_filter_selects_sage` | `'sage'` filter → `sage` |

`rg -n 'defaults_to_sage' …/tests/SectionRendererTest.php` returns nothing.

## Sweep table (Step 7)

Pre-flip hits in the touched files (from `git show HEAD:<file>`) are included so the "fix" rows can be audited. Source of truth for every row: `SectionRenderer::renderMode()` after the flip, which is `apply_filters('sek/render_mode', 'classic')` with `=== 'sage' ? 'sage' : 'classic'`.

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| includes/SectionRenderer.php:76 (HEAD) | docblock "Defaults to 'sage' … collapses to 'sage'" | renderMode() after flip | fix | Rewritten: classic default, Sage opt-in, only `'sage'` selects Blade; no-sniffing rationale kept verbatim |
| includes/SectionRenderer.php:90 (HEAD) → :93 | `apply_filters('sek/render_mode', 'sage')` + `=== 'classic'` collapse | renderMode() after flip | fix | Now `'classic'` default + `=== 'sage' ? 'sage' : 'classic'` |
| includes/SectionRenderService.php:199 (HEAD) → :272 | seam docblock "force 'classic' without registering the filter" | renderMode() after flip | fix | States classic default + Sage opt-in; "force a mode" |
| includes/PreviewController.php:375 (HEAD) → :375 | seam docblock, same claim | renderMode() after flip | fix | Same rewrite |
| themes/starterkit-classic/functions.php:19-30 (HEAD) | `add_filter('sek/render_mode', … 'classic')` + docblock citing `'sage'` default | renderMode() after flip | fix | Deleted with its docblock (refactors-replace); classic is the default. `rg -n "sek/render_mode" site/web/app/themes/starterkit-classic` → exit 1 |
| themes/sage/app/filters.php:21 | `add_filter('sek/render_mode', fn () => 'sage');` | renderMode() after flip | fix | New opt-in; required now that the default is classic. Live probe on a Sage-active site: `renderMode()` → `sage` |
| themes/starterkit/app/filters.php:21 | `add_filter('sek/render_mode', fn () => 'sage');` | renderMode() after flip | fix | New opt-in (premium's active theme); live probe: `sage` |
| tests/SectionRendererTest.php:303 (HEAD) → :302-306 | block comment "Default is 'sage'…" | renderMode() after flip | fix | Rewritten to the classic default |
| tests/SectionRendererTest.php:317-370 (10 add/remove_filter lines) | inline named-closure filters per test | renderMode() after flip | already-correct | Each registers and removes its own filter in `finally`; assertions flipped per the inversion table |
| tests/SectionRenderServiceTest.php:377-378 (HEAD) → :393-405 | "default 'sage' render mode … default mode 'sage'" | renderMode() after flip | fix | Test now calls `forceSageMode()`; docblock says the filter opts in |
| tests/SectionRenderServiceTest.php:800 (HEAD) → :822-827 | "resolves to the default 'sage'" | renderMode() after flip | fix | `forceSageMode()` added; comment says it reads the registered filter |
| tests/SectionRenderServiceTest.php:39,50,57 | `forceSageMode()` helper + tearDown removal | renderMode() after flip | already-correct | New helper (this task) |
| tests/SectionRenderServiceTest.php:808 | docblock "with the `sek/render_mode` filter returning 'sage'" | renderMode() after flip | already-correct | Post-flip wording (this task) |
| tests/SectionRenderServiceTest.php:912 (HEAD :885) | `ClassicModeSectionRenderService` docblock "instead of the … filter (equivalent effect)" | renderMode() after flip | already-correct | Describes forcing classic via the seam; still true, no default claim (Test-Subclass Override Collision Advisory: double kept) |
| tests/PreviewControllerTest.php:1264 (HEAD) → :1288-1307 | "defaults to 'sage' (SectionRenderer::renderMode()'s own default)" | renderMode() after flip | fix | Test calls `forceSageMode()`; docblock says the default is classic |
| tests/PreviewControllerTest.php:1624-1625 (HEAD) → :1743-1745 | `ModeAwarePreviewController` docblock "default ('sage', since no test registers …)" | renderMode() after flip | fix | Now: classic unless the test registers the filter. Sweep 1 still hits :1743 `'sage');` (the forced-mode list `('classic' or 'sage')`) and :1745 `return 'sage')`, both describing explicit modes, not a default |
| tests/PreviewControllerTest.php:32,43,49 | `forceSageMode()` helper + tearDown removal | renderMode() after flip | already-correct | New helper (this task) |
| tests/StarterSourceRenderTest.php:30,73 | forces `'classic'` via filter | renderMode() after flip | already-correct | Explicit classic, independent of the default (pds-2-1 noted this) |
| tests/TemplateTagTest.php:19,41,49 | forces `'classic'` via filter | renderMode() after flip | already-correct | New test file; explicit classic per the prompt |
| docs-site/src/content/docs/defining-sections/render-pipeline.mdx:60-61 | "(default `'sage'`; any theme wanting plain-PHP registers `add_filter('sek/render_mode', fn () => 'classic')`)" | renderMode() after flip | out-of-scope → docs-site | Nested repo, not edited. Now stale: default is classic, Sage themes register `fn () => 'sage'`. Coordination note below |
| site/web/app/themes/sage/** text-domain hits (14 lines: functions.php:17,57; app/setup.php:79,147,152; app/filters.php:15; app/View/Composers/Comments.php:25,26,57,71; app/View/Composers/Post.php:34,44,50,63) | `__('…', 'sage')` / `_x`/`_nx` text domain | n/a | exempt-text-domain | Sage theme's i18n text domain, not render mode |

Zero hits in `site/web/app/plugins/section-editor-kit-pro`, `site/web/app/mu-plugins`, `tests/e2e`, and `.context/praxis/config` for either sweep. I also checked `marketing-site/` separately, because root `rg` skips nested repos: no `render_mode` hits.

## Deviations

- D1: `renderPage()` returns `''` outside preview when the walk visits **no section instance**, not only when the values record is empty. This covers a values record with only non-section fields, or with only orphans. This matches the theme loop (`page.php`: `! empty($sections) || isPreviewContext()`), and the purpose the prompt gives the `''` return ("so a theme can fall back to `the_content()`").
  - pre_approved: false
  - budget_counted: true
- D2: `tests/e2e/free/inactive-fields.spec.ts` sits outside the task's file list. `openEditorAndExpandSection()` now scopes `getByText('Inactive Fields')` to `.sek-editor`, the same scoping `migrations-section-top-of-page.spec.ts` uses. Root cause: ipd-3-1's edit-screen Help tab added a hidden tip `<p>` ("…it moves to Inactive Fields…", `Strings.php:456`). The unscoped `.first()` resolved to it, so IFM-1/2/3 failed at HEAD too (baseline below). This is a pre-existing false-red unrelated to the flip, fixed under `test-failures-never-out-of-scope`.
  - pre_approved: true. The prompt says: "Both green. A red run is yours to root-cause: the flip touches every render path."
  - budget_counted: false
- D3: The `SectionRenderService` class docblock's entry-point list ("two entry points") now names `renderPage()` as a third. This edit is in a Boundaries-listed file but outside the three named regions, and was made so the docblock is accurate.
  - pre_approved: false
  - budget_counted: false
- D4: Tests beyond the prompt's list:
  - TemplateTagTest render-exception error div;
  - `sek_render_sections()` defaulting to the current post;
  - a positive control in the missing-slot test;
  - the `render()`-counts-2 contrast assertion;
  - PreviewControllerTest non-page candidates unchanged;
  - an extra `'sage'`-selects-`sage` renderMode test.
  - pre_approved: false
  - budget_counted: false

In-scope fixes: none beyond D2.

## Blocker / escalation (Playwright red, environment-caused, pre-existing)

Lessons `test-failures-never-out-of-scope` and `out-of-scope-validation` apply. Both spot-check projects are red on the sites as they stand, so this needs a human decision; the evaluator will see the same red.

**Diagnosis.**

- **Free site (`starterkit-classic` active).** Kitchen-sink Chain 4.2 renders the fixture `blocks.kitchen-sink-free`. That fixture exists only as Blade (`tests/e2e/fixtures/views/blocks/*.blade.php`), and the classic branch has no `.php` twin to include, so the result is "Template render failed". The free site was already in classic mode before this task, through starterkit-classic's own filter, so behaviour is identical at HEAD.
- **Premium site (`starterkit` active, Sage mode both before and after).** Full-page preview of the non-page `sek_e2e_test` post type calls `view('single')`. `starterkit/resources/views/` has no `single.blade.php`, so it throws `InvalidArgumentException: Unrecognized extension in file: single` (premium `debug.log`, 27 fatals today, all this one). That breaks Chain 3.1, mass-migration "Preview button opens dialog with iframe", and `spot-check-live-preview-fragment-update`.

**Evidence the cause is environmental.**

1. A baseline run at HEAD (this task's diff reverse-applied, then re-applied byte-identically) failed the same 4 free tests and the same 3 premium tests.
2. With Sage temporarily activated on both sites, premium passed 33/33 and free passed 25 with 2 skipped (after D2). This also proves the new `sage/app/filters.php` opt-in works: `renderMode()` read `sage` on both sites, and the default is now classic.
3. The original themes were then restored (`starterkit-classic` / `starterkit`). `sidebars_widgets` is byte-identical to the pre-switch snapshot on both sites.

**Options for the human.**

- (a) Activate Sage on both Docker sites for spot-check runs. The e2e suite was built against Sage (e2e-7.5-1, "Sage activation, free").
- (b) Add a follow-up task to make the e2e fixtures and preview paths theme-independent. That means classic `.php` twins of the kitchen-sink fixtures, plus a `single` view or a non-page preview fallback for starterkit.
- (c) Accept these 1 + 3 as known environment failures for this task.

I did not leave Sage active, because the active themes are deliberate showcase state, and the evaluator prompt records them as found.

## Playwright result lines

All runs were sequential, never concurrent.

| Run | Environment | Result |
|---|---|---|
| Post-change, free (`test-results/pds-2-2/free`) | starterkit-classic | `4 failed` (IFM-1, IFM-2, IFM-3, kitchen-sink 4.2), `2 skipped`, `21 passed (48.9s)` |
| Post-change, premium (`test-results/pds-2-2/premium`) | starterkit | `3 failed` (kitchen-sink 3.1, mass-migration Preview iframe, spot-check-live-preview-fragment-update), `3 did not run`, `27 passed (51.5s)` |
| Baseline at HEAD, free (`test-results/pds-2-2/baseline-free`) | starterkit-classic | `4 failed` (same 4), `2 skipped`, `21 passed (47.5s)` |
| Baseline at HEAD, premium (`test-results/pds-2-2/baseline-premium`) | starterkit | `3 failed` (same 3), `3 did not run`, `27 passed (49.2s)` |
| Post-change, Sage active on both, free (`test-results/pds-2-2/sage-free`) | sage | `3 failed` (IFM-1/2/3, before D2), `2 skipped`, `22 passed (48.0s)` |
| Post-change, Sage active on both, premium (`test-results/pds-2-2/sage-premium`) | sage | `33 passed (37.2s)` |
| Post-change + D2, Sage active, free (`test-results/pds-2-2/sage-free-2`) | sage | `2 skipped`, `25 passed (23.7s)` |
| Final, themes restored, free (`test-results/pds-2-2/free-final`) | starterkit-classic | `1 failed` (kitchen-sink 4.2), `2 skipped`, `24 passed (23.9s)` |
| Final, themes restored, premium (`test-results/pds-2-2/premium-final`) | starterkit | `3 failed` (same 3), `3 did not run`, `27 passed (49.0s)` |

## Pass S count line

`4 findings (3 ERROR, 1 WARNING)`: `.phpunit.result.cache 0 ERROR hidden_files` (B004), `phpunit.xml.dist 0 ERROR application_detected` (B005), `readme.txt 0 ERROR outdated_tested_upto_header` (B043), `.gitignore 0 WARNING hidden_files` (B044). There are no findings in any touched file and no `phpcs:ignore` was added. The command was exactly as in `pcp-baseline.md` § 2, with output redirected to a file.

## Verification outputs (verbatim)

Docker preflight: `make up SITE=free && make up SITE=premium` (exit 0, containers already running), then `make isAccessible`, which gave `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` (exit 0):
```
OK, but incomplete, skipped, or risky tests!
Tests: 703, Assertions: 3423, Skipped: 1.
...
OK (317 tests, 1659 assertions)
```
The free suite went from 684 to 703, a delta of +19: SectionRendererTest +1, BootstrapTest +2, PreviewControllerTest +4, TemplateTagTest +12. The one skip is pre-existing. The `wp_is_block_theme … called incorrectly` notices come from the test-lib install and are pre-existing. No PHP file changed after this run: the baseline probe reverse-applied and re-applied the diff, and `diff <(git diff) pds-2-2.patch` returned nothing.

`make check-pot` (exit 0): `[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.` and `[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.` `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` printed nothing.

`npm run build:free && npm run build:premium`: exit 0. `npm run type-check`: exit 0. `npx eslint tests/e2e/free/inactive-fields.spec.ts`: exit 0.

`rg -n "sek/render_mode" site/web/app/themes/starterkit-classic; echo "sweep-done exit=$?"`:
```
sweep-done exit=1
```
`rg -c "sek/render_mode" site/web/app/themes/sage/app/filters.php site/web/app/themes/starterkit/app/filters.php`:
```
site/web/app/themes/starterkit/app/filters.php:1
site/web/app/themes/sage/app/filters.php:1
```
`git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php | rg '^@@'`:
```
@@ -15 +15 @@ if (! defined('ABSPATH')) {
@@ -33,0 +34,5 @@ if (! defined('ABSPATH')) {
@@ -148,0 +154,68 @@ class SectionRenderService
@@ -197,4 +270,5 @@ class SectionRenderService
@@ -418,0 +493,195 @@ class SectionRenderService
```
Method bounds in the post-change file: `render()` starts at L121 and ends before the L154 insertion. `renderSectionInstance()` runs L239 to ~L266, and the L270 hunk is the `renderMode()` docblock after it. `descendFields()` runs L380 to L491, and the L493 insertion comes after its closing brace. No hunk falls inside the three protected methods.

Global slot, anchored sweep (`rg -n '\bglobal\s+[^;]*\$sek_section_render_service\b|\$GLOBALS\[.sek_section_render_service.\]' site/web/app`): there are two production code hits. One is the write at `section-editor-kit.php:99` and the other is the read at `includes/helpers.php:146`. The remaining hits are tests: `BootstrapTest.php:28`, plus `TemplateTagTest.php:61,390,393`, which saves and restores the slot. `rg -n 'function sek_render_service\b' site/web/app/plugins; echo "sweep-done exit=$?"` printed `sweep-done exit=1`.

Live render-mode probe (`wp eval 'echo \SEK\SectionRenderer::renderMode();'`) with the themes as found: free (`starterkit-classic`, no filter) gave `classic`, and premium (`starterkit`, new opt-in) gave `sage`.

## Coordination notes

- **docs-site (nested repo, not edited).** `docs-site/src/content/docs/defining-sections/render-pipeline.mdx:60-61` still says the default is `'sage'` and that plain-PHP themes register `fn () => 'classic'`. After this task the default is `'classic'`, Sage/Acorn themes register `add_filter('sek/render_mode', fn () => 'sage')`, and `sek_render_sections()` exists for classic templates. The documentation step should emit the coordination note.
- **pds-2-3 (installer)** can call `echo sek_render_sections();` from the custom page template or the guarded `page.php` edit. The tag returns `''` outside preview when there is nothing to render, so the template can fall back to `the_content()`. In preview it always returns at least the wrapper. Preview of the assigned custom page template now resolves through `get_page_template_slug()`.
- **e2e environment.** See "Blocker / escalation": the Playwright spot-check projects need Sage active on both sites, or theme-independent fixtures.
- **starterkit theme.** It has no `single.blade.php`, so a Sage-mode full-page preview of any non-page post type fatals there. This is pre-existing and outside this task. It is a candidate follow-up whichever option is chosen above.

## Lessons applied

- `section-callsites-must-mirror-reconciliations-recursive-descent`: `descendPageFields()` recurses by the `type` discriminator (`tabs` → `tab`, `sections`/`children` → instances) and enumerates no locations. The tabs-wrapped test proves this. The walker's visited set is deliberately narrower than `descendFields()`'s: it stops at each instance. That difference is documented at the callsite (the comment quoted above), as the lesson's "document the delta at the callsite" clause asks. The nested-children test pins both sides: renderPage counts 1, render() counts 2.
- `refactors-replace`: the old Sage default is gone, and so is the classic theme's now-redundant filter and docblock. No compatibility shim was added. Per the Test-Subclass Override Collision Advisory, `ClassicModeSectionRenderService` and `ModeAwarePreviewController` are kept as they are, and the new `ThemeDirPreviewController` extends rather than rewrites.
- `playwright-concurrent-dispatch-shared-docker-race`: all nine Playwright runs were dispatched one at a time, each waiting for the previous one to exit. The failures were triaged against the concurrent-dispatch signature first: no ERR_NETWORK_CHANGED and no closed contexts. They were then root-caused to the active-theme environment.
- `sweep-table-in-handoff`: the Step 7 table above uses the pinned header verbatim. It covers every render-mode hit from both sweeps plus the pre-flip hits in touched files, and folds the Sage text-domain hits into one summary row.
- `handoff-runtime-read`: I read pds-2-1's `generator-result-1.md` first. It confirmed `ConfigLoader`'s optional filename argument and that `StarterSourceRenderTest` forces classic, so it holds across the flip. Every edit site was located by identifier, and the line numbers in this handoff are post-change.
- `plugin-main-file-is-not-global-scope`: the service is published through the explicit prefixed slot `$GLOBALS['sek_section_render_service']` inside `sek_bootstrap()`, with no file-scope variable and no accessor function. `BootstrapTest` pins the slot under the PHPUnit function-scope load shape.
- `fixture-isolation-for-round-trip-tests`: every new test writes its config tree and templates under `get_temp_dir()` and points `sek/theme_directory` at it. That covers TemplateTagTest's `.sek.yml`, post-type YAML, section YAML and `.php` templates, and PreviewControllerTest's throwaway theme dirs. Each test removes its files, filters, action and slot swap in `tearDown()`. No committed fixture or theme was read or written by tests.
