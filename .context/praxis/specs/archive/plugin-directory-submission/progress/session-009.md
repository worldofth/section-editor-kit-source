# pds-2-2: Documentation session — Classic default render mode, renderPage(), sek_render_sections()

**Task:** pds-2-2 (Phase 2)  
**Status:** passed  
**Session Type:** deviation  
**Timestamp:** 2026-10-05T00:00:00Z

## Summary

The generator (two iterations) and evaluator produced a passing implementation. The classic render mode now defaults by design (plain PHP is what a stock WordPress theme can run); Sage themes opt in via filter. The implementation added `renderPage()` (page-level section walk, no descent into instances), the theme-facing `sek_render_sections()` template tag (wraps the global slot), fixed classic preview to honour assigned page templates, and carried out Playwright green with both spot-check sites running their configured themes (free: `starterkit-classic`, premium: `starterkit`). Seven deviations occurred: four from iteration 1 (D1–D4), three from iteration 2 (D5–D7, maker-sanctioned overrides of iteration-1 constraint lines).

## Deviations from Plan

**Iteration 1 Deviations:**

- **D1: `renderPage()` returns `''` outside preview when the walk visits no section instance.** Covers a values record with only non-section fields or only orphans. Matches the theme loop (`page.php`'s `! empty($sections) || isPreviewContext()`) and the purpose the prompt gives `''` return: so a theme can fall back to `the_content()`. Pre-approved: false, budget_counted: true.

- **D2: Scope-expanding fix: `tests/e2e/free/inactive-fields.spec.ts` scoped `getByText('Inactive Fields')` to `.sek-editor`.** Root cause: ipd-3-1's Help tab added hidden tip `<p>` text ("…it moves to Inactive Fields…"). The unscoped `.first()` resolved to it, causing IFM-1/2/3 to fail at HEAD too (baseline red — pre-existing false-red unrelated to the flip). Fixed under test-failures-never-out-of-scope. Pre-approved: true, budget_counted: false.

- **D3: `SectionRenderService` class docblock's entry-point list now names `renderPage()` as a third entry point.** Edit outside the named regions but required for docblock accuracy. Pre-approved: false, budget_counted: false.

- **D4: Extra tests beyond the prompt's list (TemplateTagTest exception cases, current-post defaulting, missing-slot test positive control, render()-counts-2 contrast, PreviewControllerTest non-page candidates, extra `'sage'`-selects-`sage` test).** Load-bearing edge cases and precision tests. Pre-approved: false, budget_counted: false.

**Iteration 2 Deviations (Maker-Sanctioned):**

Maker's decision at task creation (2026-10-05): "this is a change that requires the tests to be updated as well, as we would want to test the classic php version not just the blade. so making these fixes make sense."

- **D5: Classic `.php` twins for Blade-only e2e fixtures (free blocker).** Added `tests/e2e/fixtures/blocks/kitchen-sink-free.php`, `kitchen-sink-premium.php`, `_test-data-dump.php`, `mass-migration-test.php`. Escaping copies Blade's `{{ }}` exactly (ENT_QUOTES | ENT_SUBSTITUTE, UTF-8). Live parity probe confirmed byte-identical output after whitespace normalisation. Pre-approved: true, budget_counted: false.

- **D6: `mass-migration-test` Blade fixture moved from `site/web/app/themes/sage/resources/views/blocks/` into `tests/e2e/fixtures/views/blocks/`.** Moved byte-identical (via `git mv` + `git restore --staged` to leave the move untracked). Sage-mode `starterkit` can now render it; without the move, mass-migration's Layer 2 fragments assertion would fail once the preview fatal was fixed. Pre-approved: true, budget_counted: false.

- **D7: Sage full-page preview now resolves `page|single → singular → index` via `view()->exists()` instead of hardcoded `view('single')`.** Root cause: `starterkit` (premium's Sage theme) has no `single.blade.php`, so the hardcoded call threw `InvalidArgumentException: Unrecognized extension in file: single` (27 fatals in debug.log). Fix implemented in the plugin (not a starterkit `single.blade.php`), using new protected `locateSageView()` and `sageViewExists()` seams. Returns `''` when no candidate exists. Tested with three PHPUnit cases. Pre-approved: true, budget_counted: false.

## Disposition Shifts

**Reinforced patterns:**
- `section-callsites-must-mirror-reconciliations-recursive-descent`: `descendPageFields()` recurses by `type` discriminator (`tabs` → `tab`, `sections`/`children` → instances) and stops at each instance; the visited-set delta is documented at the callsite.
- `refactors-replace`: old Sage default is gone; classic-theme filter is removed; no compatibility shim added. New `ThemeDirPreviewController` extends rather than rewrites.
- `test-failures-never-out-of-scope`: D2 (IFM false-red) and D6 (mass-migration uncovered after preview fatal fixed) were root-caused and fixed in-task.

**New patterns:**
- **e2e fixture convention refinement:** Section templates in e2e now need both `tests/e2e/fixtures/views/blocks/<name>.blade.php` (Sage) and `tests/e2e/fixtures/blocks/<name>.php` (classic). Free site runs classic; premium runs Sage. A Blade-only fixture is red on free.
- **Live parity probing for cross-render-mode templates:** The Blade-vs-classic parity check (D5) required the php-fpm container (not php-cli — it lacks the e2e-fixtures mount), manual `addLocation()` and `sek/theme_directory` filter (the mu-plugin is inactive outside Playwright runs), and a rendering loop with `<&>"'` and `&` test values.

## Lessons Applied

- `section-callsites-must-mirror-reconciliations-recursive-descent`: descendPageFields walker and callsite comment explain the visited-set narrowing vs render()/descendFields(). TemplateTagTest pinned the nested-child render-once behaviour and contrasted it with render()'s 2-count.
- `refactors-replace`: Sage default removed, classic filter removed, no shim. Per Test-Subclass Override Collision Advisory, existing doubles kept; new `ThemeDirPreviewController` and `SageViewsPreviewController` extend rather than rewrite. Fixture moved (D6) via `git mv` + restore, not duplicated.
- `playwright-concurrent-dispatch-shared-docker-race`: Nine Playwright runs total across iteration 1 (baseline + iter-1 runs + final verification) and iteration 2 (green runs). All strictly sequential; no concurrent dispatch.
- `sweep-table-in-handoff`: Step 7 tables in both generator results include pre-flip hits, swept lines, and reason columns verbatim (pinned header reproduced).
- `handoff-runtime-read`: Iteration 1 read pds-2-1's generator result (ConfigLoader optional filename, StarterSourceRenderTest forces classic). Iteration 2 read iteration-1 handoff (Playwright blocker diagnosis) and process reflection (git-stash caution). Every edit site located by identifier; line numbers are post-change.
- `plugin-main-file-is-not-global-scope`: Service published through explicit prefixed slot `$GLOBALS['sek_section_render_service']` inside `sek_bootstrap()` with no file-scope variable and no accessor function. BootstrapTest pins the slot.
- `fixture-isolation-for-round-trip-tests`: New TemplateTagTest and PreviewControllerTest cases write config tree and templates under `get_temp_dir()` and point `sek/theme_directory` at it. Each test removes its files, filters, action and slot swap in tearDown(). D5 fixtures (e2e classics) are committed fixtures under `tests/e2e/fixtures` (e2e suite's isolated root), not read/written by PHPUnit tests.
- `test-failures-never-out-of-scope`: D2 (IFM false-red at HEAD, fixed by locator scoping) and D6 (mass-migration Layer 2 failure uncovered post-preview-fix, fixed by fixture move) were both root-caused and fixed without passing through.

## Assumption Validation Log Audit

Spec path: `.context/praxis/specs/plugin-directory-submission`. AVL resides at `spec.md` lines 52–64 (seven rows: A1–A7). No row reaches its validating phase in pds-2-2 per the prompt: A2 validation defers to pds-2-5's browser pass. pds-2-2 supplies a precondition for A2 (classic preview now resolves assigned page template). No spec.md edits recorded in this session (per prompt: "Do not narrate a `spec.md` edit you did not make").

**Per-row disposition:**

- **A1 (WP_Filesystem + read-only degradation directory-acceptable):** Remains Pending. Not exercised in pds-2-2; validated in pds-2-5 (end-to-end flow with theme writes).
- **A2 (Custom page template is the safe default):** Remains Pending. Precondition supplied by pds-2-2 (classic preview now honours assigned page template via `get_page_template_slug()`). Full validation defers to pds-2-5's browser pass on stock classic theme.
- **A3 (Guarded `page.php` edit passes human review):** Remains Pending. Not exercised in pds-2-2; validated in pds-2-5 (end-to-end flow, browser verification of edit branch).
- **A4 (Two self-contained sections are convincing without configured theme):** Remains Pending at the partial-evidence level. pds-2-1 supplied grounded partial evidence (PHPUnit classic-mode render test with metadata-only fixtures, no theme writes). pds-2-2 adds no new evidence for A4; browser-side validation (human visual inspection of rendered sections) defers to pds-2-5.
- **A5 (Marketing + docs sites live before submission):** Remains Pending. Not exercised in pds-2-2; production domains not yet bought. Validated in pds-6-1 (pre-submission checklist).
- **A6 (PCP REST/nonce + interpolated-table-name warnings resolvable via `phpcs:ignore`):** Remains Pending. Not exercised in pds-2-2; validated in pds-5-2 (local Plugin Check run against packaged artifact).
- **A7 (Un-minified source satisfies guideline #4):** Remains Pending. Not exercised in pds-2-2; validated in pds-5-review or pds-6-3 (human review gate).

## Coordination Notes

COORDINATION-NOTE (closed: pds-2.5-1): [pds-2-2 → docs-site] docs-site/src/content/docs/defining-sections/render-pipeline.mdx:60-61 — stale documentation: states default is `'sage'` and plain-PHP themes register `fn () => 'classic'`; post-pds-2-2 the default is `'classic'`, Sage themes register `fn () => 'sage'`; `sek_render_sections()` template tag exists for classic templates (resolved: default-mode documentation fixed in render-pipeline.mdx).

COORDINATION-NOTE (closed: pds-2.5-1): [pds-2-2 → docs-site] docs-site/src/assets/screenshots/manifest.yaml:483 — stale reference: cites `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`; fixture now at `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php` after D6 move (resolved: fixture path corrected in manifest.yaml comment).

COORDINATION-NOTE (closed: pds-2.5-1): [pds-2-2 → docs-site] theme-facing API requirement: `sek_render_sections()` template tag needs a docs page (theme-facing template tag: output contract, preview behaviour, `the_content()` fallback) (resolved: template-tag documentation added in render-sections-template-tag.mdx).

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-4] starter-kit ZIP integrity: the regenerated starter-kit ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s new `sek/render_mode` opt-in; after the classic default flip, a Sage starterkit without it renders error divs (deferred: pds-6-4's unzip check covers it).

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, `sek_render_sections()` (`includes/helpers.php`), joins the theme-facing group; reviewer's prefix-rationale synthesis should cover it (deferred: pds-6-2 task scope).

Coordination note count (self-grep verification): `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress/session-009.md` returns 5 open notes (lines matching the pattern).

## Deviations Summary

| ID | Description | Pre-Approved | Budget-Counted |
|---|---|---|---|
| D1 | renderPage() returns '' outside preview when no section instance visited | false | true |
| D2 | Scope fix: inactive-fields.spec.ts locator scoping (pre-existing false-red at HEAD) | true | false |
| D3 | SectionRenderService docblock lists renderPage() as third entry point | false | false |
| D4 | Extra tests (TemplateTagTest exceptions, current-post, missing-slot control, render-counts-2, PreviewControllerTest hierarchy, sage-selects-sage) | false | false |
| D5 | Classic .php twins for Blade-only e2e fixtures (kitchen-sink, mass-migration-test, _test-data-dump) | true | false |
| D6 | mass-migration-test Blade fixture moved from Sage theme to e2e fixture views (byte-identical) | true | false |
| D7 | Sage full-page preview resolves page/single→singular→index via view()->exists() instead of hardcoded view('single') | true | false |

**Deviation Budget Impact:**  
Iteration 1: D1 is budget_counted: true (current_count +1). D2–D4 are false/false or uncounted; D2 pre-approved, D3–D4 are edge cases not pre-approved but uncounted. Orchestrator notes record D1 as budget_counted: true per the generator's handoff.

Iteration 2: D5–D7 are all pre_approved: true, budget_counted: false (sanctioned overrides, tallied in sanctioned_count, not current_count).

## Playwright and PHPUnit Summary

**Iteration 1:** Baseline at HEAD confirmed identical red (4 free + 3 premium pre-existing false-reds). Post-change and with Sage temporarily active: free 25 passed, 2 skipped; premium 33 passed. After D2 scope fix + themes restored: free 1 failed (kitchen-sink 4.2, missing classic fixture), premium 3 failed (Sage preview failures).

**Iteration 2:** Fixed the blocker with D5–D7. Final runs:
- Free: `2 skipped`, `25 passed (22.9s)` — green.
- Premium: `33 passed (37.2s)` — green.

Evaluator re-ran the same suite: free `2 skipped`, `25 passed (22.9s)`; premium `33 passed (36.9s)`. Both green.

PHPUnit: Iteration 1 added 19 tests (delta 703 total). Iteration 2 added 3 more (706 total). All green. Pass S unchanged: 4 findings (3 ERROR in hidden files / app detection / outdated header; 1 WARNING in gitignore).

## Evidence

- Generator result iteration 1: `generator-result-1.md` — sweep table, renderMode flip, Sage opt-ins, renderPage() contract, template tag implementation, D1–D4.
- Generator result iteration 2: `generator-result-2.md` — D5–D7, Playwright green, Pass S unchanged.
- Evaluator result: `evaluator-result-1.md` — phase 1–4 checks all passed; Playwright free 25 passed / 2 skipped, premium 33 passed; agent-browser both sites green; phase 3 bespoke checks passed; verdict pass.
- Process reflections (generator, evaluator): tool friction (git-stash root-owned dirs, Playwright red triaging, live parity probing), clean runs, suggestions for future iterations.

File changes verified via `git status` and `git diff --stat`:
- Plugin files: SectionRenderer.php, SectionRenderService.php, PreviewController.php, helpers.php, section-editor-kit.php (slot), BootstrapTest.php, SectionRenderServiceTest.php, PreviewControllerTest.php, TemplateTagTest.php (new, 12 tests).
- Theme files: sage/app/filters.php (opt-in), starterkit/app/filters.php (opt-in), starterkit-classic/functions.php (filter removed).
- e2e fixtures: tests/e2e/fixtures/blocks/{kitchen-sink-free, kitchen-sink-premium, _test-data-dump, mass-migration-test}.php (new); tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php (moved); sage resources deleted (moved).
- e2e test: tests/e2e/free/inactive-fields.spec.ts (locator scoped).

## Commit Message

The commit type is `feat` (new template tag + render primitive; deliberate default behaviour change). First line ≤72 characters.

```
[pds-2-2]: feat - Default to classic rendering and add sek_render_sections() template tag

The default render mode flips from 'sage' to 'classic': plain PHP is what a stock WordPress theme can run, making it the right default for a directory plugin. Sage/Acorn themes opt in via the existing sek/render_mode filter (returns 'sage'). Both Sage themes gained that filter; starterkit-classic's now-redundant classic filter is removed.

Added SectionRenderService::renderPage() — a page-level section walk that does not descend into instances (mirrors theme loops). The global slot publishes $GLOBALS['sek_section_render_service'] in sek_bootstrap(); includes/helpers.php gained sek_render_sections() template tag, wrapping the slot with echo-usage, fallback to the_content() outside preview, and current-post defaulting.

Classic preview now honours custom page templates assigned to pages, via get_page_template_slug() vetting (no .., no leading /, NUL-free, validate_file() === 0).

Seven deviations documented: D1–D4 from iteration 1 (renderPage() empty-case logic, scope-expanding e2e fix, docblock addition, extra edge-case tests), D5–D7 from iteration 2 (maker-sanctioned Playwright green fixes: classic fixture twins, mass-migration-test relocation, Sage preview hierarchy resolution).

Playwright spot-check projects pass on configured themes (free: starterkit-classic; premium: starterkit). Pass S unchanged (4 pre-existing findings in hidden files / headers).

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```
