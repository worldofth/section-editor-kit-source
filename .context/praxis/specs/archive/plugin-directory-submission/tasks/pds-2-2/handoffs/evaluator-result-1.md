# Evaluator Result: pds-2-2 (evaluating generator iteration 2)

```yaml
status:
  typecheck: passed        # a .ts file changed (inactive-fields.spec.ts), so all three TS checks were run
  lint: passed
  test: passed             # vitest 135 files / 2123 tests; PHPUnit below
  build: passed
  browser: passed
  overall: passed
```

next_step: documentation
verdict: pass
iteration: 1

## Phase 1: mechanical checks

Preflight: `make up SITE=free && make up SITE=premium && make isAccessible` gave `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

| Check | Result |
|---|---|
| `make test` | exit 0. Free: `OK, but incomplete, skipped, or risky tests! Tests: 706, Assertions: 3430, Skipped: 1.` Premium: `OK (317 tests, 1659 assertions)`. The only PHP notices are the pre-existing `wp_is_block_theme ... called incorrectly` test-lib notices. |
| `make check-pot` | exit 0. `git status --porcelain -- .../section-editor-kit/languages` is empty. |
| `npm run build:free` / `build:premium` | both exit 0. No tracked build residue in `git status`. |
| ts sweep | `inactive-fields.spec.ts` changed, so `npm run type-check` exit 0, `npm run lint` exit 0, `npm test -- --run` exit 0 (135 files, 2123 tests passed). |

Named-test confirmation (one file per `--testdox` invocation):
- `TemplateTagTest`: `OK (12 tests, 27 assertions)`. It includes "RenderPage renders a nested children instance exactly once via its parent", "RenderPage finds instances inside a tabs wrapper", "...fires the global section action...", "...skips an orphan handle", both error-div cases and the three `Sek render sections` cases.
- `SectionRendererTest`: `OK (52 tests, 60 assertions)`. It includes "RenderMode defaults to classic...", "returns sage when filter selects sage", "returns classic when filter selects classic" and the three collapse-to-classic cases.
- `PreviewControllerTest`: `OK (60 tests, 215 assertions)`. It includes the three new `RenderTemplate sage ...` hierarchy cases (non page falls back to index, page probes page first, returns empty string when no candidate) and the classic page-template cases (resolves assigned, missing falls through to page.php, unsafe slug ignored, non-page unchanged).

## Phase 2a: Playwright (sequential, themes as configured)

Pre-dispatch: project names confirmed in `playwright.config.ts` (`spot-check-free`, `spot-check-premium`); permalink structure `/%postname%/` on both sites; `git status site/web/app/mu-plugins` clean before and after. Active themes before and after the runs: free `starterkit-classic`, premium `starterkit`.

| Project | Command | Result |
|---|---|---|
| spot-check-free | `--output=test-results/pds-2-2-eval/free` | exit 0, `2 skipped`, `25 passed (22.9s)` (about 23.6s wall) |
| spot-check-premium | `--output=test-results/pds-2-2-eval/premium` | exit 0, `33 passed (36.9s)` (about 37.5s wall) |

The two free skips are the pre-existing premium-only chains (3.1 and 5.1). No taxonomy signature appeared. Post-run cleanup was verified: mu-plugins directory clean, themes unchanged. The premium `debug.log` "Unrecognized extension" count rose from 27 to 30. The three new entries are timestamped 09:48 UTC with a `wp-cli eval-command` stack (`blocks.kitchen-sink-free`), which are the generator's parity probes. None come from the preview path, and none appeared during my run. The last `single` fatal is still 09:25 UTC.

## Phase 2b: agent-browser

Both sites use page ID 4, "Fieldwork" (discovered by non-empty `_sek_data`; slug `starterkit-showcase`).

| Site | Active theme | Front end | Editor preview | Edit test | Screenshot |
|---|---|---|---|---|---|
| Premium (`sek.dev.tom-hopkins.com`) | starterkit (Sage mode via the new opt-in filter) | curl: HTTP 200, `data-sek-sections` x1, `sek-preview-error` x0, `<section id="hero">` etc. present | preview iframe (`iframe.border-0`) body present, 12 `[data-section-id]`, 0 errors; `POST /sek-preview/4/full` in resource timing | filled Hero "Headline" with "PDS22 Evaluator Headline": iframe window marker survived (no reload), text found in the iframe, still 12 sections, 0 errors. Two `POST /sek-preview/4/fragments` calls returned 200 | `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-2/handoffs/screenshots/eval-premium-editor.png` |
| Free (`free.sek.dev.tom-hopkins.com`) | starterkit-classic (classic, no filter) | curl: HTTP 200, `data-sek-sections` x1, `sek-preview-error` x0, sections rendered | `POST /sek-preview/4/full`; 12 sections, 0 errors | same edit: marker alive, text found, 12 sections, 0 errors | `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-2/handoffs/screenshots/eval-free-editor.png` |

The edits were never saved. The sessions were closed with `agent-browser close`. My first premium DOM probe used `document.querySelector('iframe')`, which picked up the TinyMCE iframe once it had loaded. The correct selector is `iframe.border-0`. That was an evaluator error, not a product defect, and the re-run was clean.

## Phase 3: bespoke checks

1. Old default removed. `rg -n -i "default.{0,12}'sage'|defaults? to 'sage'" ...` printed nothing, `sweep-done exit=1`. `SectionRenderer::renderMode()` (L91-95) is `apply_filters('sek/render_mode', 'classic')` then `return $mode === 'sage' ? 'sage' : 'classic';`. The docblock keeps the "Deliberately NOT `function_exists('view')` sniffing" rationale. PASS.
2. Theme filters. `rg -n "sek/render_mode" site/web/app/themes` gave exactly `sage/app/filters.php:21` and `starterkit/app/filters.php:21`, and nothing under `starterkit-classic`. The diff of `starterkit-classic/functions.php` is a clean deletion of the filter and its docblock, with no orphan comment. PASS.
3. Sweep table integrity. I re-ran a broad `render_mode|renderMode|'sage'` sweep over `site/web/app`, `tests/e2e` and `.context/praxis/config`. Every render-mode hit is in the iteration-1 or iteration-2 tables (including `PreviewControllerTest.php:1801/1803/1934` and `PreviewController.php` Sage-branch docblock). Minor finding: two `'sage' => 'Sage'` hits (`starterkit-classic/blocks/job-listing.php:45`, `starterkit/resources/views/blocks/job-listing.blade.php:40`) are not in the tables. They are an unrelated option-label value, not render mode, so non-blocking. The Sage-theme text-domain hits are folded into the exempt row. `git -C docs-site status --porcelain` is empty, and the docs-site hit is dispositioned `out-of-scope -> docs-site`. The pinned header is used verbatim in both handoffs. PASS with that note.
4. Test Inversion Audit. Audit 1: `defaults_to_sage` is absent (the testdox shows the renamed tests). Audit 2: the four inverted tests assert `'classic'`, where the old ones asserted `'sage'` (`SectionRendererTest.php:309-370`). Audit 3: `returns_classic_when_filter_selects_classic` is preserved, and a `returns_sage_when_filter_selects_sage` test was added. The renderMode block went from 5 tests to 6, with none deleted. PASS.
5. `render()` untouched. Hunk headers are `@@ -15`, `-33,0`, `-148,0 +154,68`, `-197,4 +270,5` and `-418,0 +493,195`. In the post-change file `render()` starts at L121 and the first insertion is at L154, `renderSectionInstance()` is at L239, and `descendFields()` is at L380 and ends before L493. No hunk falls inside the three methods; the L270 hunk is the `renderMode()` seam docblock. PASS.
6. Global slot and tag. The anchored sweep gives code hits at `section-editor-kit.php:99` (write in `sek_bootstrap()`) and `includes/helpers.php:146` (read in `sek_render_sections()`). The other hits are tests: `BootstrapTest.php:28` and `TemplateTagTest.php:61,390,393`. `rg -n 'function sek_render_service\b' site/web/app/plugins` returned nothing, `exit=1`. `BootstrapTest` pins the slot. PASS.
7. Plugin Check Pass S (the command from `pcp-baseline.md` § 2, verbatim). Exactly 4 findings: `.phpunit.result.cache ERROR hidden_files` (B004), `phpunit.xml.dist ERROR application_detected` (B005), `readme.txt ERROR outdated_tested_upto_header` (B043), `.gitignore WARNING hidden_files` (B044). Nothing in a touched file. `git diff -U0 | rg "^\+.*phpcs"` is empty, so no new `phpcs:ignore`. PASS.

## Phase 4: qualitative review

- **`renderPage()` contract** (`includes/SectionRenderService.php:193-228`, `descendPageFields` L512, helpers after it). It matches the theme loops. The `<div data-sek-sections>` wrapper is present. `pageSekAttr()` emits `data-section-id` only in preview context, through `esc_attr`. The `__global_wrapper__` instance is matched before the orphan skip and fires `sek/render_global_section`, with children rendered at `$sekAttr = ''`. The error div carries `$sekAttr` and its message goes through `esc_html`. Values come from `getData()`, so preview overrides apply. The empty case returns `''` live and `<div data-sek-sections></div>` in preview. D1 (`''` when no instance is visited, not only when values are empty) is consistent with `page.php`'s `! empty($sections) || isPreviewContext()` and the `the_content()` fallback purpose, so it is acceptable (it counted against the budget in iteration 1).
- **Visited set.** The walker recurses through `tabs`, picks up `sections`/`children` by `type`, enumerates no locations, and does not descend into a rendered instance. The callsite comment (L~560-573) states the delta from `descendFields()` and why. `TemplateTagTest` proves the nested child renders exactly once, and it contrasts that with `render()` counting 2.
- **Classic preview template** (`PreviewController.php` `renderClassicTemplate` / `isSafePageTemplateSlug`). The slug is checked (`.php` suffix, no `..`, no leading `/` or `\`, no NUL, `validate_file() === 0`). A missing assigned template falls through to `page.php`, and non-page candidates are unchanged. All three behaviours are tested.
- **D7 Sage hierarchy** (`PreviewController.php` `renderTemplate`, `locateSageView`, `sageViewExists`). `view()->exists()` probes the finder only, so there is no `Factory::file()` fall-through. A missing theme view yields `''` instead of a fatal, which matches the classic branch's not-found return. This is a sound root-cause fix that also protects real users. The Sage branch otherwise still shares `_sek_data` and renders the view.
- **Real-service tests.** `forceSageMode()` in `SectionRenderServiceTest` and `PreviewControllerTest` removes its filter in `tearDown()` (`SectionRenderServiceTest.php:39`, `PreviewControllerTest.php:32`). `TemplateTagTest::tearDown()` restores the slot and filters. No leaks were observed, and the full suite is green in random-independent order.
- **e2e fixtures (D5/D6).** The four classic twins copy Blade's `{{ }}` escaping (`ENT_QUOTES | ENT_SUBSTITUTE`, UTF-8), read `$data`/`$sekAttr`, and are guarded with `ABSPATH`. The moved `mass-migration-test.blade.php` is byte-identical to HEAD's Sage copy (verified with `diff`), and the Sage-theme copy is deleted, not duplicated. Both Playwright projects pass on the configured themes, so both render paths are exercised.
- **Theme-facing docblock** of `sek_render_sections()` (`helpers.php:113-141`) is accurate: it returns the HTML and the caller echoes it, it returns `''` without SEK data outside preview, and live preview works when the template calls the tag.
- **Scope containment.** No edits to `ConfigLoader`, `DemoImporter`, `starterkit-classic/inc/render.php` or `page.php`, the starter tree, the nested repos or the `.pot`. No new translatable strings. `check-pot` is clean.

Non-blocking notes for the documentation step:
- `docs-site/.../render-pipeline.mdx:60-61` and `docs-site/src/assets/screenshots/manifest.yaml:483` are stale (docs-site is a nested repo, correctly untouched).
- A non-page Sage preview on `starterkit` now renders through `index.blade.php`, which has no `data-sek-sections` container. This is a theme concern and matches the live page.
- `handoffs/index.yaml` has no evaluator entry yet. The evaluator does not edit it.

## Verdict

pass. The change is complete and meets the contract, and the evaluation turned up no blocking issues. All mechanical gates are green, the Playwright projects pass (free 25 passed and 2 skipped, premium 33 passed), and the browser regression passes on both sites with their themes unchanged. The only findings are the unlisted but unrelated `'sage' => 'Sage'` label hits in check 3, which are non-blocking.
