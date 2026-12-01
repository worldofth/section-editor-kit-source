# Code Review: plugin-directory-submission - Phase 1: Compliance cleanup

## Summary

Phase 1 set out to make the free `section-editor-kit` plugin's source directory-compliant before any packaging exists. Its four tasks did that:

- **pds-1-1** installed Plugin Check 2.1.0 as a pinned, dev-only Bedrock dependency. It wrote `pcp-baseline.md`, a frozen 53-row inventory of 268 findings with a closed disposition set.
- **pds-1-2** gated the Global Sections tab and its upsell copy behind `__FEATURE_FIELD_GLOBAL_SECTION__`. The free compiled JS/CSS now carries no `GreyedOutTab`, no "Install Section Editor Kit Pro" and no `example.com/section-editor-kit-pro`.
- **pds-1-3** replaced the Google Fonts CDN enqueue in both plugins with three self-hosted Fontsource woff2 faces. The OFL licence files ship next to them.
- **pds-1-4** swept every `fix:`/`annotate:pds-1-4` baseline row. That covers 29 ABSPATH guards, the `error_log` removals, sanitisation, escaping at output, `wp_json_encode`, `%i` identifiers and 39 justified line-scoped `phpcs:ignore` annotations.

I independently rebuilt both bundles, re-ran every baseline Plugin Check command, re-ran the font browser matrix on both sites, and ran the full gate set. Plugin Check now reports **3 `plugin_repo` ERRORs and 1 WARNING (was 188 / 78)**. All four survivors belong to later tasks (pds-3-1 strip, pds-4-2 readme). All three Phase-1 acceptance-criterion slices are **MET**.

No finding rises to High. One Medium is a pre-existing PHP 8 deprecation that a wp.org reviewer running `WP_DEBUG` would see on every admin request; no task currently owns it. Five Lows are small hardening and record-keeping items.

## Changes Overview

Phase commits: `4e73ba70` (pds-1-1), `b7a64a67` (pds-1-2), `5483e8b3` (pds-1-3), `b304ad4c` (pds-1-4).

Out-of-pipeline sweep: `git log --oneline de0dcbd1~1..HEAD -- site packages src .context/praxis/specs/plugin-directory-submission vite.config.ts build-profiles vite-plugins | rg -v '\[pds-'` prints only `de0dcbd1 [ce]: chore - Create task folders…`. That commit is pipeline scaffolding with no code, so there is no unreviewed phase material. No spec-owned path lives in a nested repo this phase.

| File (plugins/ prefix dropped) | Changes | Assessment |
|------|---------|------------|
| `site/composer.json`, `site/composer.lock` | +21/-2 | PASS. Exact `2.1.0` pin in `require-dev`; payload gitignored |
| `.context/…/pcp-baseline.md` | +226 (new) | PASS. Reproduces; frozen and untouched since `4e73ba70` |
| `src/components/ComponentSelectorModal.tsx` | +6/-5 | PASS. Both tab halves gated |
| `src/components/GreyedOutTab.tsx`, `src/strings/editor.ts`, `src/strings/upsell.ts` | +19/-9 | PASS. Upsell copy isolated in a gated module |
| `section-editor-kit/assets/fonts/*` (3 woff2, 3 OFL, `fonts.css`) | +326 | PASS. Byte-identical to the Fontsource 5.3.0 tarballs |
| `section-editor-kit/includes/AssetLoader.php`, `section-editor-kit-pro/includes/AssetLoader.php` | +28/-20 | PASS. Local `fonts.css`, `SEK_VERSION` |
| `tests/AdminChromeEnqueueTest.php`, `pro/tests/AssetLoaderTest.php` | +55 | PASS. `wp_deregister_style` isolation is present |
| `section-editor-kit/includes/Strings.php` + `.pot` | +266/-230 | PASS. Literal domain ×108, 15 translators comments, 8 numbered msgids (D1) |
| `section-editor-kit/includes/AdminPages.php` | +55/-34 | WARN. Sound; the pre-existing `add_submenu_page(null…)` remains (M1); `$initialValues` false fallback (L3) |
| `section-editor-kit/includes/PostMeta.php` | +9 | WARN. Annotation honest for the array path; scalar caveat (L1) |
| `section-editor-kit/includes/SectionRenderService.php` | +5/-1 | WARN. Throw-site `esc_html` plus catch-site `htmlspecialchars` (L2) |
| `ClipboardRepository`, `ConfigFileManager`, `ConfigFormHandler`, `ConfigLoader`, `DemoContentHandler`, `DemoImporter`, `MetaBox`, `Migrations/Path`, `PreviewController` | +162/-77 | PASS |
| 15 guard-only files (10 `includes/`, 4 sek-core) + `sek-core/Support/ArrayRegistry.php` | +60/-11 | PASS. Placement verified |
| `tests/ConfigLoaderTest.php`, `tests/Support/ArrayRegistryTest.php` | +18/-27 | PASS. Forced by the code changes (D3) |
| `.context/…/progress/session-004.md` | +138 | WARN. Three factual slips (L4) |

## Validation Results

All of these are my own runs on 2026-10-02 against HEAD `b304ad4c`. Exit codes were read directly off each command (`cmd > log 2>&1; echo $?`).

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 135 files, 2123/2123 passing |
| Build free (`npm run build:free`) | PASS | exit 0; `main-D5rPvyjM.js` / `main-CoLAmhiE.css`; a second back-to-back build gave identical filenames |
| Build premium (`npm run build:premium`) | PASS | exit 0; `main-DhljsxRG.js`; free `dist/` byte-unchanged by the premium build (`diff -rq`) |
| PHP tests (`make test`) | PASS | free 668 tests / 3301 assertions / 1 pre-existing skip; premium 316 / 1655. The deprecation noise in the log is M1 |
| `.pot` (`make check-pot`) | PASS | both `.pot` up to date; working tree clean afterwards |
| Plugin Check Pass S / R / per-category / C | PASS (reproduces) | 3 E / 1 W, S==R byte-identical (`cmp`); Pass C `src/` = 0. See Appendix A |
| Browser (agent-browser) | PASS | free `sek-config`, premium `sek-pro-section-usage`, negative free `edit.php`. See Appendix A, verdict 2 |

## What's Good

- **The baseline worked as a control surface.** The frozen 53-row table had stable IDs, exact command lines and a closed disposition set. pds-1-4 consumed it row by row, the evaluator reran it, and I reran it again with identical counts. pds-1-1 read the installed Plugin Check source rather than guessing. That surfaced three things the plan had wrong: `--categories` takes a value, `strict-json` is needed to carry file names, and runtime checks need `--require`. It also found that the prefixing check is *vacuous*, not passing, for this plugin.
- **pds-1-4 fixed instead of suppressing wherever it was safe.** Inline `wp_json_encode` for the data islands, and `%i` for the clipboard table name, removed four annotate rows outright (D2). The `urldecode` double-decode was traced to its link builders and removed, which also fixes a real `+`→space bug. Annotation placement was checked empirically: `MissingVersion` reports on the `null` argument line, and `ExceptionNotEscaped` fires on the chained `$e` argument.
- **Two inaccurate baseline reasons were corrected in the annotations rather than copied.** B015 is a config move, not a temp-file swap. B046 has a key-whitelist rebuild but no schema validation.
- **pds-1-2 isolated the upsell copy in a gated module.** Object properties do not tree-shake, so this was required, and the generator also caught the `// GreyedOutTab` comment that would ship inside a kept object literal. The pro-only identifier and placeholder-host inventories it handed to pds-3-2 hold up under spot-check.
- **pds-1-3's test isolation is right.** `wp_deregister_style('sek-fonts')` before each new `src` assertion prevents the free plugin's registration from satisfying the pro test. The licence and woff2 files are byte-identical to the npm tarballs; I verified this independently with `npm pack` + `cmp`.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Every `phpcs:ignore` reason I sampled (15 of 39, listed under Observations) is true when the cited downstream code is opened. No annotation reason is false.

### Medium (M)

**M1 — `AdminPages::registerMenu()` passes `null` as the parent slug of the hidden edit page, emitting PHP 8.1+ deprecations on every admin request.**
`site/web/app/plugins/section-editor-kit/includes/AdminPages.php:84-85`: `add_submenu_page(null, …, 'sek-config-edit', …)`. WordPress core runs `plugin_basename(null)` → `wp_normalize_path(null)`, which raises `strpos()`/`str_replace()` "Passing null to parameter" deprecations. I see 24 `Deprecated` lines in my `make test` log. The same call runs on `admin_menu` for every wp-admin request. This predates Phase 1, and pds-1-4 recorded it only in its handoff ("a follow-up could pass `''` instead of `null`"). No coordination note or task owns it.

wp.org reviewers test with `WP_DEBUG` on, and visible deprecation notices are a routine review-email item. Phase 5's Plugin Check gate will not catch it, because it is a runtime notice, not a sniff.

*Fix:* pass `''` as the parent slug. With an empty parent, `get_plugin_page_hookname()` still yields `admin_page_sek-config-edit`, so `DocsHelpTabs`' `load-admin_page_sek-config-edit` hook and the two `$screen->id === 'admin_page_sek-config-edit'` checks keep working. Then verify three things: the deprecation lines are gone from `make test`, `AdminPagesTest::test_register_menu_*` still pass, and `admin.php?page=sek-config-edit&type=section&action=create` still opens for an administrator in the browser.

### Low (L)

**L1 — `PostMeta::save()` stores a JSON *scalar* body verbatim for users without `unfiltered_html`, so the B045 annotation's "sanitised per field" claim covers only the array path.**
`site/web/app/plugins/section-editor-kit/includes/PostMeta.php:85-87`: `if (current_user_can('unfiltered_html') || !is_array($decoded))` stores the raw string. The annotation at `:64` is not false. The comment above it states the `unfiltered_html` behaviour, and the sanitiser does run on every array payload. But a contributor-level user can store an arbitrary JSON string such as `"<img onerror…>"` past the sanitiser.

I enumerated every reader. `MetaBox` `esc_attr()`s the value, `SectionRenderer::loadValuesRecord()` returns `[]` for non-arrays, `UsageIndexer` guards on non-arrays, and the React mount parses the value but finds no fields. So the stored value is inert today, and the review grade is Low. The code calls this "the active XSS-defense surface", though, and the next reader of this meta may not guard.

*Fix:* for users without `unfiltered_html`, return early when `!is_array($decoded)`. The editor always posts an object, at minimum `{}`. Keep the verbatim path for `unfiltered_html` users only, add a `PostMetaTest` case for a scalar body from an Author, and tighten the annotation reason to "…sanitised per field by SectionDataSanitizer below (non-array bodies are rejected for users without unfiltered_html)".

**L2 — Template-path exception is escaped twice on the render-error path.**
`site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php:264` now throws `'Unresolvable classic template path "' . esc_html($templatePath) . '"'` (B042). The catch at `:187` renders `htmlspecialchars($e->getMessage())`, and `htmlspecialchars` defaults to `double_encode = true`. So any `&`, `<`, `"` or `'` in a template path renders as `&amp;amp;` and similar in the preview error box. Template paths are dotted handles in practice, so this is latent. It is still a double-escape, which this phase's own security dimension forbids.

*Fix:* change the catch-site `htmlspecialchars(...)` to `esc_html(...)`, which does not re-encode existing entities. The throw-site `esc_html` stays, because Plugin Check requires it.

**L3 — `$initialValues` falls back to `''` rather than `'{}'` when `wp_json_encode` fails.**
`site/web/app/plugins/section-editor-kit/includes/AdminPages.php:368`: `(string) wp_json_encode($editorData, …)` yields `''` on failure. The `catch` two lines below deliberately uses `'{}'` for the same "no initial values" state, and the hidden `sek_config_data` input then carries an unparseable empty string. Behaviour is identical to the old `json_encode`, so this is not a regression. It is the one new `wp_json_encode` caller whose false return the surrounding code already has a better answer for.

*Fix:* `$initialValues = wp_json_encode($editorData, JSON_HEX_TAG | JSON_HEX_AMP) ?: '{}';`

**L4 — `progress/session-004.md` carries three factual errors.**
- `:12` says the evaluator "re-ran Plugin Check against the packaged artifact". It ran against the dev tree; no packaged artifact exists until pds-3-1.
- `:89` says "This phase validates A6 exclusively", which contradicts `:95`'s correct disposition: A6 is Pending, and pds-5-2 validates it.
- `:104` places A7's validation at "Phase 3 (pds-3-1) and Phase 5 (pds-5-2)". `spec.md`'s AVL gives A7's method as "Human review gate".

*Fix:* correct the three sentences in place, to "against the dev tree", "Phase 1 produced dev-tree evidence for A6; no row validates this phase", and "A7 validates at the wp.org human review gate (pds-6-3)".

**L5 — Two coordination notes this phase resolved still carry `(open)` tokens.**
- `progress/session-001.md:98`, `[pds-1-1 → pds-1-4]`: every `fix:`/`annotate:pds-1-4` row is resolved. My Plugin Check re-run has no finding from any of those 48 rows.
- `progress/session-001.md:100`, `[pds-1-1 → pds-1-3]`: B051 is absent from the after-run, and `enqueueFonts()` uses the local file with `SEK_VERSION`.

Both are disposition (a), resolved in phase. This review ran read-only, so it could not flip them itself.

*Fix:* flip both tokens to `COORDINATION-NOTE (closed: phase-1-review):`, keeping the origin tag and body verbatim.

### Observations (no action)

- **D1 (8 msgids → numbered placeholders): recommend confirming as-is.** `UnorderedPlaceholdersText` is a `plugin_repo` ERROR with no other fix, and numbered placeholders are the WordPress i18n standard for multi-placeholder strings. `sprintf` output is unchanged. The plugin ships no `.po`/`.mo` (only `languages/section-editor-kit.pot`), so no existing translation is invalidated. The translators comments correctly describe argument order. `make check-pot` is green.
- **PostMeta scalar caveat**: assessed above and routed as L1.
- **Sampled sweep correctness: 15 changes checked against the php-evaluator security dimensions, all sound.**
  - `wp_unslash` before the sanitiser at all 7 `$_GET` sites, the `_wpnonce` read and `getNonceHeader()`.
  - `sanitize_key` fits the fixed `action` slug.
  - The `urldecode` drop is correct. I traced the builders: `urlencode($section['path'])` at `AdminPages.php:185/257`, `urlencode($validationError)` at `:943/950`, and `rawurlencode` at `:1140/1153` and `ConfigFormHandler.php:143`. `rg '\burldecode\('` now returns only comments.
  - Escaping moved to the echo at B019, B020, B028, B029 and B031, with no double escape. B019's argument-level `esc_html` was removed.
  - `wp_kses_post` around `renderTipParagraph()`: the helper emits only `<p>` and `<a href target rel>`, all allowed by kses.
  - Annotation reasons verified against the cited code:
    - B015: `WP_Filesystem_Direct::move()` calls `@rename()` first (`wp-admin/includes/class-wp-filesystem-direct.php:347`).
    - B046: `ConfigTransformer::editorToConfig()` rebuilds from fixed key lists (`:45`), behind the nonce and `manage_options`.
    - B006: the `DemoContentHandler` payload comes from a per-user transient (`:125`).
    - B032: `echo $html` is the theme render plus `esc_url`/`wp_json_encode` injections (`injectDetectionWarnings()` `:597` uses `wp_json_encode`, which escapes `/`).
    - B034: the module script is injected after `wp_footer()`.
    - B050: the Vite ESM duplicate-module rationale.
    - B012: the chained `$e` is the third constructor argument and is never output.
- **`wp_json_encode` false returns.** Every new caller emits `''` on failure, exactly as the old `json_encode` did. `wp_json_encode` is strictly more robust because of its UTF-8 sanity retry. Only `$initialValues` has a better local fallback (L3).
- **Exception-message escaping and log readability.** Throw-site `esc_html` (forced by `ExceptionNotEscaped`) means messages carry entities. Every HTML consumer uses `esc_html`, which does not double-encode: `ConfigFormHandler`/`AdminPages` notices, the pro `Bootstrap.php:95` notice, and `DemoContentHandler`. The one exception is L2. The `ConfigLoader` migration-conflict throw (`:461`) is uncaught at bootstrap, so a fatal log line will read `&quot;hero&quot;`. That is cosmetic and the price of the sniff.
- **ABSPATH guards cannot break non-WP loading.**
  - `rg --files-without-match "defined\('ABSPATH'\)"` over the free plugin and `packages/sek-core/src` lists only `tests/*.php`. All 31 shipped first-party PHP files are guarded.
  - A placement script over the 29 newly guarded class files found `declare` < `namespace` < guard < class/trait in every one. (`helpers.php` has its own pre-existing function-file guard.)
  - Load order is safe. The free PHPUnit bootstrap requires only `vendor/autoload.php` (PSR-4, lazy, no `files` autoload) before WordPress's bootstrap defines `ABSPATH`. The premium suite uses the same bootstrap (`Makefile:114`). `sek-core` has no tests or CLI of its own; `cli/sek.js` is Node; `bin/generate-pot.sh` parses statically. The pro plugin consumes `sek-core` only after WordPress has loaded it.
- **Prefixing.** No rename happened, which is correct: Plugin Check reports no prefixing finding, and the baseline's §5 shows the check is vacuous (the inferred prefix list is empty) and WARNING-only by construction. Nothing was renamed, aliased or suppressed, and no `escalate:human` row exists. This is not a code finding; see the sign-off points.
- **Global Sections feature strings remain in the free JS, classified code-only.**
  - `editorStrings.globalSectionsTabLabel`, `failedToLoadGlobalSections`, `searchGlobalSectionsPlaceholder` and `noGlobalSectionsYet` are defined but never referenced in the free `main-*.js`. Object properties do not tree-shake.
  - `GLOBAL_SECTION_WRAPPER_CONFIG`'s "Global Section" label renders only for saved `__global_wrapper__` data, which the free plugin cannot create.
  - None of these is a Pro mention or a lock/teaser. pds-1-2's task creation anticipated them and asked this review to classify them as code-only.
  - pds-3-2's denylist must not include them (pds-1-2's pro-minus-free method already excludes them).
- **Free-bundle hash identity.** HEAD builds `main-D5rPvyjM.js`, while pds-1-2 recorded `main-9AKGdIvh.js`, although `git diff b7a64a67..HEAD -- src vite.config.ts build-profiles vite-plugins package*.json` is empty and two back-to-back builds are identical. The placeholder-host lines (7316, 19685) match exactly. pds-3-2's freshness check should compare a fresh build's content, not a remembered filename. Noted for pds-3-2; no change here.
- **Plugin Check on the free site (an Observation for Phase 2 Playwright).** Plugin Check is active on the free site and adds four admin-menu entries: Tools → Plugin Check, Plugin Check Namer and Plugin Check SVN, plus Settings → Plugin Check. It adds no admin notice on SEK screens; the only notices there are the core "WordPress 7.1.2 is available" nag and Bedrock's indexing warning, both pre-existing. A free-project Playwright assertion that counts admin-menu items or snapshots the Tools menu would see the new entries. `contact-form-7` is also active, but it predates this spec (wpi-1-1).
- **Pro plugin residue (out of scope).** `section-editor-kit-pro/includes/RestController.php:1003,1078,1125` still use `error_log`, and the pro upsell `learnMoreUrl` is still `https://example.com/section-editor-kit-pro`. The pro plugin is not submitted to wp.org.
- **pds-1-4 → pds-1-review handoff notes, dispositioned here.**
  - B015/B046 baseline-reason inaccuracy: no change. The baseline is frozen by design, and the annotations carry the true reasons.
  - PostMeta scalar caveat: L1.
  - `add_submenu_page(null)` deprecation: M1.

### Process Observations

#### Common Friction Points

- **The Makefile pass-through cannot carry flags.** `make composer`/`make wp-cli` forward `MAKECMDGOALS`, and quoting through `make wp-cli CMD='…'` broke on PHP evals. This came up in the pds-1-1 task creation correction and in the pds-1-4 evaluator ("Quoting a PHP eval through make wp-cli CMD", count 2). Direct `docker compose exec -T` worked every time.
- **Plugin Check output shape and annotation placement needed discovery passes.** pds-1-1 needed `strict-json`, category-filtered runs and per-check attribution. pds-1-4 lost one re-run to `MissingVersion` reporting on the argument line and one to `ExceptionNotEscaped` flagging the chained `$e`.
- **The colourised `ls` alias defeated a filename filter** in pds-1-2's generator (count 2). The review template already warns about this, but the generator templates do not.
- **The browser matrix expected faces the screen does not paint.** On the free `sek-config` screen only Bitter paints, and fonts load lazily, so both the pds-1-3 generator and evaluator had to add `document.fonts.load()` for each family. I hit the same thing.

#### Effective Patterns

- Byte-level `cmp` of re-run output against saved output proved reproducibility in one call (pds-1-1, pds-1-4, this review).
- Python replace scripts that assert the expected occurrence count per snippet made large multi-site edits safe (pds-1-4: 108 domain literals).
- Scripted table-vs-JSON reconciliation instead of spot checks (pds-1-1 evaluator iteration 2). Its friction note applies generally: assert the number of rows compared, not only the number of mismatches.
- `document.fonts` loaded faces plus resource timing, instead of `getComputedStyle`, as browser proof of font loading (pds-1-3, reused here).

#### Prompt Improvement Recommendations

- State in Plugin-Check-driven prompts that a `phpcs:ignore` must sit on the line where the sniff reports, which is not always the call line, and that each annotation is verified by a re-run. Supporting reflection: pds-1-4 generator. Target: Section 3, Recommendation 3.
- When a browser matrix row probes fonts, prescribe `document.fonts.load()` for each family rather than expecting painted faces. Supporting reflections: pds-1-3 generator and evaluator.
- Name `--format=strict-json --fields=file,…` and "items carry no category" up front in any Plugin Check prompt. Supporting reflection: pds-1-1 generator. Phase 5 (pds-5-1, pds-5-2) is the next consumer.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Self-reported | Code evidence |
|---|---|---|---|
| pds-1-1 | `verify-framework-specifics-against-installed-source`, `test-failures-never-out-of-scope` | Both, with concrete narrative (installed `wp help plugin check` + `Plugin_Check_Command`/`Prefix_Scanner` source; `make test` green; php-parser clash root-caused) | **Confirms.** The baseline's §1 cites installed-source facts that differ from the help text. Effective: it prevented three wrong flag shapes and the false conclusion that prefixing "passes". |
| pds-1-2 | `feature-flag-constants-live-in-two-places`, `bundle-rebuild-precondition-for-typescript-regressions`, `test-failures-never-out-of-scope` | All three | **Confirms.** No new constant. Both bundles rebuilt and the sweep run on the emitted output. The `.map` exclusion was a maker-approved scope, correctly applied. |
| pds-1-3 | `negative-enqueue-assertion-discipline`, `verify-framework-specifics-against-installed-source`, `test-failures-never-out-of-scope` | All three | **Confirms.** Existing paired tests untouched; `wp_deregister_style` before each new `src` assertion; package facts from tarballs, which I verified byte-identical. Effective: the deregister note prevented a vacuous pro test. |
| pds-1-4 | `sweep-table-in-handoff`, `test-failures-never-out-of-scope` | Both, plus four non-prescribed lessons added by the documentation step: `handoff-runtime-read`, `fix-all-errors`, `out-of-scope-validation`, `agent-git-discipline` | **Confirms**, with one gap. The sweep table covers all 48 IDs plus guards and known items, each naming its source of truth. The pre-existing deprecation was traced but only recorded in the handoff, not turned into a fix or a greppable note. That is a mild under-application of `fix-all-errors`/`test-failures-never-out-of-scope` "noise", and it is now M1. `out-of-scope-validation` is cited for B045/B046, which is really about correct annotation, not out-of-scope blockers; the citation is loose but harmless. |

No prescribed lesson went unmentioned, and no non-prescribed lesson was violated.

### Suggested Actions

1. **New lesson `phpcs-ignore-on-the-reported-line` (weight 2, category platform).** Summary: a line-scoped `// phpcs:ignore <Sniff> -- <reason>` only suppresses the finding on the line PHPCS reports. For a multi-line call, that is the offending argument's line, not the call line. For example, `MissingVersion` reports on the `null` version argument, and `ExceptionNotEscaped` reports on a chained `$e` third argument. Read the column/line from `strict-json` output and verify every annotation with a re-run. Evidence: pds-1-4 (two extra Plugin Check runs). Phase 5 will annotate again.
2. **New lesson `prefer-escaping-fix-over-annotation` (weight 2, category platform).** Summary: before dispositioning an `OutputNotEscaped`/`InterpolatedNotPrepared` finding as `annotate`, check WPCS's escaping-function list (`EscapingFunctionsTrait`) and `$wpdb->prepare` identifier support. `wp_json_encode(..., JSON_HEX_TAG|JSON_HEX_AMP)` inline at the echo counts as escaping, and `%i` (WP 6.2+) removes table-name interpolation findings. A fix beats a suppression a reviewer must trust. Evidence: pds-1-4 D2 (B018, B030, B039, B040). An alternative is to fold this into lesson 1 as one "WPCS/Plugin Check sweep" lesson.
3. **Sharpen `bundle-rebuild-precondition-for-typescript-regressions`** with a map clause: "a token grep over `dist/` must exclude `*.map`. Maps embed `sourcesContent` (comments, gated JSX source), so a map hit measures source text, not shipped code; gate on compiled `*.js`/`*.css` and inventory maps separately". Evidence: pds-1-2 task creation (the plan's grep could not pass); this review's map inventory.
4. **Sharpen `negative-enqueue-assertion-discipline`'s summary** to name the deregister step: "…dequeue in `setUp()`, and for a `src`/registration assertion `wp_deregister_style()` first, because the registration persists even after dequeue". Weight 3 → 4: it prevented a vacuous cross-plugin test in pds-1-3 and is now applied in both suites.
5. **No lesson for `rg -L`, the `make composer` flags or the colourised `ls`.** These are tool-usage notes, and they belong in templates (Section 3, Recommendations 4 and 5), not the lessons corpus.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **pds-1-1.**
  - *Prompt effectiveness:* high. The output matched intent: frozen IDs, exact commands, closed dispositions, the sek-core coverage gap and a prefixing-severity note.
  - *Prompt issues:* the `make composer` correction and the `general.md` "route every composer op through make composer" carve-out were both needed, because the template's guidance is wrong for flag-carrying calls.
  - *Template usage:* `general.md` Mode-B plus `php-evaluator.md` fit the task.
  - *Validations:* `[php-test]` plus a bespoke reproduction phase was right. The evaluator caught real qualitative issues on iteration 1 (F1/F2), which cost one iteration.
- **pds-1-2.**
  - *Prompt effectiveness:* high. The second post-review revision (moving `learnMoreLabel` and its comment) prevented a certain iteration-1 failure.
  - *Prompt issues:* none of substance.
  - *Template usage:* `react-component.md` plus `evaluator/prompt.md` fit the task.
  - *Validations:* correct, and the maps-excluded hard gate was the right call.
- **pds-1-3.**
  - *Prompt effectiveness:* high. The family-name trap and the `document.fonts` proof were both named.
  - *Prompt issues:* row 1's expectation that Manrope is in the loaded faces was wrong for a screen that paints only Bitter (generator and evaluator friction).
  - *Template usage:* `general.md` plus `php-evaluator.md` fit the task.
  - *Validations:* correct.
- **pds-1-4.**
  - *Prompt effectiveness:* high. A complete single-iteration sweep, with an honest D1–D3 and a correct "no rename" call.
  - *Prompt issues:* the evaluator had to override `php-evaluator.md`'s baseline-pass exception. The annotation-placement fact was missing.
  - *Template usage:* `general.md` was correctly chosen over `audit-driven-coordinated-fix.md`, and the manifest records why.
  - *Validations:* `[php-test, check-pot]` plus the bespoke Plugin Check re-run, ID-set diff and annotation hygiene were complete. They did not include a runtime-notice check, which would have caught M1 as a gate rather than a note.
- **Cross-task.** All three evaluators that adapted `php-evaluator.md` overrode its baseline-pass exception. This review's own documentation prompt names a `[pds-1-1 → pds-6-1]` note that does not exist, because no `defer:pds-6-1` row was produced. The prompt is phrased state-robustly ("record as found"), so this costs nothing here, but it is the "expected note in a scaffold" pattern again.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-1-1 | templates/base/standard-pipeline.yaml | 8 | Evaluator: php-evaluator baseline-pass exception overridden; browser phase stripped; bespoke reproduction phase. Generator: `general.md` composer guidance carved out. Two generator/evaluator iterations. |
| pds-1-2 | templates/base/standard-pipeline.yaml | 7 | Hard gate scoped to `*.js`/`*.css` (maps inventoried); two inventories added for pds-3-2. |
| pds-1-3 | templates/base/standard-pipeline.yaml | 6 | Evaluator: php-evaluator baseline-pass exception overridden; `document.fonts` + resource-timing browser proof in place of computed style. |
| pds-1-4 | templates/base/standard-pipeline.yaml | 10 | Evaluator: php-evaluator baseline-pass exception overridden; bespoke Plugin Check re-run, ID-set diff and annotation hygiene phases; documentation `deviation.md` with standard fallback. |

### Pattern Observations

- **Customisation candidates.** The `php-evaluator.md` baseline-pass override recurred in 3 of 3 PHP tasks (pds-1-1, pds-1-3, pds-1-4). The "frozen external-tool baseline, then sweep" shape appeared in pds-1-1 → pds-1-4 and will recur in pds-5-1 → pds-5-2.
- **Context removal candidates.** None. Every task used an empty `context[]` with a runtime-read list.
- **Optional step candidates.** The browser phase was stripped from `php-evaluator.md` in 2 of 3 adaptations (pds-1-1, pds-1-4). That is already conditional in the template, so no change is needed.
- **Handoff format candidates.** pds-1-4's generator addressed three "`[pds-1-4 → pds-1-review]`" notes to the review from its handoff. They never became register tokens. They reached this review only because the review reads every handoff, while the documentation step carried only the A6 note. Notes addressed to a review should be emitted as register tokens too, or explicitly marked "review-addressed, no token".

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/evaluator/php-evaluator.md` § `### Baseline-Failure Triage (Stash-Test Pattern)` and § `## Verdict Rules`
- **Change**: remove the "baseline failures pass the verdict" semantics. In Baseline-Failure Triage, step 5 and the following paragraph (lines 189–191, 197) should keep `baseline: true` as diagnostic metadata only. Delete the verdict-table row "Failed checks all classified `baseline: true` … → `pass`" (line 422) and the "Baseline-failure exception" paragraph (line 428). Replace them with the "No baseline-pass exception" paragraph from `templates/evaluator/prompt.md` § Verdict Rules (line 1025), citing `test-failures-never-out-of-scope`.
- **Evidence**: pds-1-1, pds-1-3 and pds-1-4 evaluator prompts each had to override this exception (manifest customisations), and the pds-1-review task-creation note flagged it.
- **Rationale**: the template contradicts a weight-5 lesson and its sibling evaluator template. Every PHP task pays an override, and a task that forgets the override can pass red gates.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/generator/general.md` § `## Selection Guidance` (new paragraph "Tool-baseline-then-sweep pairing"), mirrored by a one-line pointer in `.context/praxis/templates/evaluator/php-evaluator.md` § `## Phase 3: Qualitative Code Review`
- **Change**: name the shape. Task A runs an external tool and writes a frozen inventory with stable row IDs, exact command lines, per-category counts and a closed disposition set that routes every row to an owning task or `escalate:human` (never a silent out-of-scope for a blocking category). Task B consumes it row by row with a sweep table keyed on row ID, re-runs the identical command lines and reports before/after. The phase review re-runs them a third time. Include the required header facts (tool version, target build identity) and the "reasons are written from a code read" rule.
- **Evidence**: pds-1-1 → pds-1-4 executed cleanly in one iteration each for the sweep. Two baseline reasons (B015, B046) were inaccurate because they were written from the sniff message, not the code. pds-5-1 → pds-5-2 repeats the shape.
- **Rationale**: Phase 5 can then reuse a named pattern instead of re-deriving it, and the reason-accuracy rule prevents the B015/B046 class of error.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/php-evaluator.md` § `### PHP/WordPress Review Dimensions (pre-filled)`
- **Change**: add a "Plugin Check / PHPCS annotations" dimension with four rules. (a) An annotation must be line-scoped, name the reported sniff, and sit on the line PHPCS reports, which may be an argument line. (b) Verify each annotation by re-running the check, not by reading it. (c) Open the downstream code the reason cites and check it is true for every input shape, including non-array or scalar payloads (cf. L1). (d) Prefer an escaping or prepare fix (`wp_json_encode` inline, `%i`) over suppression. Add a runtime-notice check: run `make test` and confirm no new `Deprecated`/`Notice` lines attributable to plugin code.
- **Evidence**: pds-1-4 generator friction (2 extra runs); L1 (a reason true only for the array path); M1 (a runtime deprecation that the gates did not catch).
- **Rationale**: these turn this review's correctness sampling into evaluator-time checks for pds-5-2.

**Recommendation 4** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md` § `## How to Work` (the "Composer edits on Bedrock projects" paragraph)
- **Change**: qualify "Route every composer operation through `make composer`". The Makefile target forwards `MAKECMDGOALS`, so flags such as `--dev`, `-a` and `--no-dev` are parsed by make. For any flag-carrying call, use `cd docker/<site>-site && docker compose exec -T -w /var/www/html php-cli composer <args>`. Likewise, prefer `docker compose exec … wp …` or `wp eval-file` over `make wp-cli CMD='…'` for anything with nested quotes.
- **Evidence**: pds-1-1's task creation needed an explicit carve-out, and the pds-1-4 evaluator hit the quoting failure twice.
- **Rationale**: the template currently prescribes a command that fails for the most common dev-dependency install.

**Recommendation 5** (priority: low)
- **Template**: `.context/praxis/templates/review/phase-review.md` § `### Search-Tool Discipline`
- **Change**: add one bullet saying that `rg -L` is `--follow` (follow symlinks), not grep's files-without-match, and to use `rg --files-without-match` for guard-completeness sweeps. Pair it with a positive control, because a missing path plus `2>/dev/null` reads as a clean pass.
- **Evidence**: pds-1-4's task creation caught the plan's `rg -L` guard check before dispatch.
- **Rationale**: guard and annotation completeness sweeps recur at Phase 5, and the wrong flag silently changes semantics.

**Recommendation 6** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § Coordination-Note Carry-Forward Register step (and the same step in `documentation/standard.md`)
- **Change**: notes a generator addresses to a *review* (`[<task> → <phase>-review]`) must also be emitted as `COORDINATION-NOTE (open):` register tokens in the session, so the review's mandatory sweep finds them structurally rather than by reading every handoff. Separately, review scaffolds (the create-next-tasks authoring of `review/prompt.md` and `documentation/prompt.md`) should list the notes found in the register at authoring time, not notes the plan expected. This review's documentation prompt names a non-existent `[pds-1-1 → pds-6-1]` note.
- **Evidence**: pds-1-4's three review-addressed notes were absent from `session-004.md`, and M1 surfaced only through the handoff. The pds-1-review documentation prompt names the phantom note.
- **Rationale**: it closes the gap where a deferred item survives only in a frozen handoff.

---

## Phase 1-Specific Analyses

### Appendix A — Plugin Check Before/After Reconciliation

I ran the exact command lines from `pcp-baseline.md` §2 on 2026-10-02 against Plugin Check 2.1.0 / WordPress 6.9.1 on the free site. The tree was HEAD `b304ad4c` with a fresh `build:free` `dist/` (`main-D5rPvyjM.js`; the baseline saw `main-Bv2AQ_Va.js`). The baseline recorded no finding originating in `dist/`, and this run has none either, so the rebuild does not move the counts. Pass S and Pass R output are byte-identical (`cmp`). Pass C used the stub recipe verbatim, and the stub was removed afterwards.

| Pass / category | Baseline E / W / total | After Phase 1 E / W / total | Delta |
|---|---|---|---|
| S (static) | 188 / 78 / 266 | 3 / 1 / 4 | −185 / −77 / −262 |
| R (static + runtime) | 188 / 78 / 266 | 3 / 1 / 4 | −185 / −77 / −262 |
| R + `general` | 131 / 0 / 131 | 0 / 0 / 0 | −131 / 0 / −131 |
| R + `plugin_repo` | 188 / 69 / 257 | 3 / 1 / 4 | −185 / −68 / −253 |
| R + `security` | 43 / 24 / 67 | 0 / 0 / 0 | −43 / −24 / −67 |
| R + `performance` | 1 / 9 / 10 | 0 / 0 / 0 | −1 / −9 / −10 |
| R + `accessibility` | 0 / 0 / 0 | 0 / 0 / 0 | 0 |
| C (sek-core, `src/` only) | 1 / 1 / 2 | 0 / 0 / 0 | −1 / −1 / −2 (only the 3 known stub items remain, all outside `src/`) |

**Baseline rows by disposition class, with current state:**

| Disposition | Rows | Current state |
|---|---|---|
| `fix:pds-1-4` (30) | B001, B002, B003, B007, B008, B009, B012, B013, B014, B017, B019, B020, B021, B022, B023, B024, B025, B026, B027, B028, B029, B031, B033, B035, B036, B041, B042, B047, B052, B053 | **resolved** (all absent from the after-run). B012's two chained-`$e` sub-findings are **annotated**. |
| `annotate:pds-1-4` (18) | B006, B010, B011, B015, B016, B032, B034, B037, B038, B045, B046, B048, B049, B050 | **annotated** (14 rows; honoured, absent from the after-run) |
| | B018, B030, B039, B040 | **resolved** in code (D2: inline `wp_json_encode`, `%i`) |
| `fix:pds-1-3` (1) | B051 | **resolved** (local `fonts.css`, `SEK_VERSION`) |
| `strip:pds-3-1` (3) | B004 `.phpunit.result.cache`, B005 `phpunit.xml.dist`, B044 `.gitignore` | **still present → pds-3-1**. Carried by `[pds-1-1 → pds-3-1]` (`session-001.md:102`) |
| `readme:pds-4-2` (1) | B043 `readme.txt` Tested up to 6.7 < 7.1 | **still present → pds-4-2**. Carried by `[pds-1-1 → pds-4-2]` (`session-001.md:104`) |
| `fix:pds-1-2`, `defer:pds-6-1`, `escalate:human`, `out-of-scope` | none | n/a. Every `plugin_repo` ERROR in the baseline routes to a fixing task, and none is `out-of-scope` |

Integrity checks:
- The table has 53 rows / 268 findings, and every `plugin_repo` ERROR has an owner.
- pds-1-2's Step-0 table (zero rows) and pds-1-3's B051 table both match the baseline.
- `pcp-baseline.md` is unmodified since `4e73ba70`.
- No new finding appears outside the baseline.

**Acceptance-criterion verdicts (Phase-1 slice, AC Domain Rule applied):**

1. **"The free build (`build:free`) contains no upsell UI, no `GreyedOutTab`, no 'Install Section Editor Kit Pro' string, and no `example.com` link" (compiled JS/CSS): MET.**
   - Domain: every non-map file in the fresh free `dist/`. `rg --files -g '!*.map' site/web/app/plugins/section-editor-kit/dist` gives **38 files** (34 `*.js`/`*.css`).
   - Hard gate: `rg -n -g '!*.map' -F -e 'GreyedOutTab' -e 'Install Section Editor Kit Pro' -e 'example.com/section-editor-kit-pro' -e 'section-editor-kit-pro' …/dist; echo sweep-done` prints only `sweep-done`. The positive control `sek-editor` hits in 3 files, so the path is live.
   - Teaser sweep: `rg -i -w -g '!*.map' 'pro|premium|upgrade|locked' …/dist` gives **2 hits, both code-only**: `feature-flags.json` group key `compound-fields-premium`, and `vendor-radix` `data-scroll-locked`. A supplementary `upsell|unlock|buy now|pro version|pricing` sweep returns 0. The Global Sections strings are classified code-only (see Observations). **No user-facing teaser.**
   - Placeholder hosts: `rg -n -g '!*.map' -o '.{0,70}(example\.com|example\.invalid|localhost).{0,50}' …/dist` gives **2 hits, 0 links**. `main-*.js:7316` `linkUrlPlaceholder: "https://example.com"` is an input placeholder. `main-*.js:19685` `new URL(url, "http://example.com")` is a parse base inside `@wordpress/api-fetch`. This is identical to pds-1-2's "Placeholder-host inventory", and both hits are carried to pds-3-2's allowlist by `[pds-1-2 → pds-3-2]` (`session-002.md:86`).
   - Premium regression guard: `GreyedOutTab` and "Install Section Editor Kit Pro" are still present in the pro `main-DhljsxRG.js`.
   - Map residue, out of scope for this verdict: the free `main-*.js.map` `sourcesContent` carries tokens from exactly the 3 inventoried modules (`failures.ts`, `useMigrationFailureDrain.ts`, `ComponentSelectorModal.tsx`). This is carried by `[pds-1-2 → pds-3-1]` (`session-002.md:82`).
2. **"No remote-CDN font load remains; fonts are served from bundled plugin assets": MET.**
   - Static domain: every file in both plugin trees, excluding `tests/`, `vendor/` and `*.map`. `rg -e 'fonts\.googleapis' -e 'fonts\.gstatic' -e 'use\.typekit' -e 'fonts\.bunny' -e '@import url\('` gives **0 hits**. The only `@font-face` rules are the 3 in `assets/fonts/fonts.css`, all with relative URLs.
   - Runtime domain: both SEK screens where pds-1-3 changed enqueues. In each, `document.fonts.load()` was run for every family and resource timing was read.
     - Free `admin.php?page=sek-config`: 4 font resources (`fonts.css?ver=1.1.0` plus 3 woff2), all from `free.sek…/app/plugins/section-editor-kit/assets/fonts/`. Manrope 200–800, Bitter 100–900 and Roboto Mono 100–700 are all `loaded`. CDN requests: 0.
     - Premium `admin.php?page=sek-pro-section-usage`: the same 4 resources from the free plugin's assets on the premium host, one `sek-fonts-css` link (deduped), all faces `loaded`, CDN requests: 0.
     - Negative row, free `edit.php`: 0 font resources, no `sek-fonts-css`, CDN 0.
   - The `@font-face` family names (`Manrope`, `Bitter`, `Roboto Mono`) match `src/styles/tokens.generated.css:62-64`.
   - Licences: all three packages declare `OFL-1.1` (`npm view`). Each shipped `OFL-*.txt` and woff2 is byte-identical to its `@fontsource-variable/*@5.3.0` tarball file (`npm pack` + `cmp`).
3. **"No `error_log` in a production path": MET.**
   - First-party domain: `rg --files --glob '*.php' --glob '!tests/**' --glob '!vendor/**'` over the free plugin plus `packages/sek-core/src` gives **31 files**. `rg -n '\berror_log\b'` over them gives **0**.
   - Runtime vendor domain: the non-dev packages in `vendor/composer/installed.json` are `opis/json-schema`, `opis/string`, `opis/uri`, `sek-core`, `symfony/deprecation-contracts`, `symfony/polyfill-ctype` and `symfony/yaml` (**7 packages**). They contain **0** `error_log(` calls.
   - The pro plugin's `error_log` uses are out of scope, since that plugin is not submitted.

---

## Recommendation: APPROVE (review-fix: 6 items, ~small: M1 one-line menu fix + test/browser check; L1–L3 small PHP hardenings, one new test; L4 session-file wording; L5 two token flips)

Phase 1 is coherent and meets its acceptance-criterion slice. All three Appendix A verdicts are MET with enumerated domains. Every `plugin_repo` ERROR in the baseline has an owning task, none is out-of-scope, and nothing was escalated. No annotation reason is false, and the free compiled output has no user-facing Pro teaser. All seven gates and Plugin Check pass reproduce green.

The numbered findings are worth "fix all" because they are cheap. M1 matters most for submission: a reviewer with `WP_DEBUG` on would see deprecation notices on every admin page. The Lows are optional hardening and record-keeping.

### Sign-off points for the human-decision gate

- **AVL.**
  - No row was flipped. `spec.md` is untouched in Phase 1 (`git log` shows no phase commit on it), and all of A1–A7 read `Pending`, which is correct because Phase 1 is no assumption's validating phase.
  - Dev-tree evidence for **A6** (validated at pds-5-2) now exists. There are 39 line-scoped `phpcs:ignore` annotations, and Plugin Check honours them, including on ERROR-type sniffs: B015 `rename`, B032 `OutputNotEscaped`, B034 `NonEnqueuedScript` and B012's chained `$e`. My re-run shows 0 findings from any annotated row.
  - One refinement for pds-5-2 to weigh: A6's "interpolated-table-name warnings" (B039/B040) were *fixed* with `%i`, not annotated. A6's outcome may therefore be "Refined: REST/nonce warnings resolved by annotation; table-name interpolation resolved in code".
  - Recommendation: accept.
- **Prefixing.**
  - Plugin Check 2.1.0 reports no prefixing finding. The check is WARNING-only by construction and vacuous here, because it infers an empty prefix list, so the tool gives no severity signal.
  - Unreported surfaces: the short `sek`/`SEK` prefix (3 characters), the theme-facing functions `sek()`, `sek_text()` and `sek_docs_url()`, and the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta` and siblings).
  - My recommendation: **accept for now, but plan a small rename task for the bootstrap globals before submission.** Wrapping them in a bootstrap function, or prefixing them, is internal, cheap, and a common review-email item. Only the `wp eval` recipe in `commands.json` (`wp-eval-bootstrap-globals`) references them.
  - Leave the theme-facing `sek*` function names to the wp.org review with a prepared rationale (public theme API; renaming breaks every theme). The wp.org review team's guidance is often cited as asking for prefixes of at least four or five characters; verify against the current Plugin Handbook before deciding.
- **Escalated findings.** None. The baseline has 0 `escalate:human` rows, pds-1-4 has 0 `escalated` sweep rows, and the after-run has no prefixing finding.
- **Map residue.** Approved at task creation: enforcement at packaging (pds-3-1 strips every `.map`; pds-3-2 guards). The evidence is unchanged. The free maps carry tokens from exactly the 3 inventoried modules, and no premium token appears in any non-map shipped file (the Appendix A hard-gate sweep returned 0). No need to move the enforcement point.

**Coordination-note dispositions** (from `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`, 9 open):
- **(a) Resolved in phase, token flip routed to review-fix as L5:** `[pds-1-1 → pds-1-4]` (`session-001.md:98`) and `[pds-1-1 → pds-1-3]` (`session-001.md:100`).
- **(c) Re-carried, owned by not-yet-run phases:**
  - `[pds-1-1 → pds-3-1]` strip rows (`session-001.md:102`)
  - `[pds-1-1 → pds-4-2]` B043 (`session-001.md:104`)
  - `[pds-1-2 → pds-3-1]` map residue (`session-002.md:82`)
  - `[pds-1-2 → pds-3-2]` denylist (`session-002.md:84`)
  - `[pds-1-2 → pds-3-2]` placeholder-host allowlist (`session-002.md:86`)
  - `[pds-1-4 → pds-5-2 / A6]` (`session-004.md:108`)
  - The inbound `[ms-6-2 …]` in `spec.md:167`, owned by pds-6-4
- **No `[… → human decision]` notes exist.** The documentation prompt's expected `[pds-1-1 → pds-6-1]` note was never created (0 `defer:pds-6-1` rows).
