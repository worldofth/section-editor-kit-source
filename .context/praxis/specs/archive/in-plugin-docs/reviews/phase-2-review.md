# Code Review: in-plugin-docs - Phase 2: Free admin help tabs + inline links

## Summary

Phase 2 attaches in-plugin orientation to the four free Section Editor Kit admin screens and the two PHP-rendered echo sites the free plugin owns. Two implementation tasks landed:

- **ipd-2-1** (commit `abb0f356`): a new `\SEK\DocsHelpTabs` registrar that hooks `admin_menu` and wires one `load-{suffix}` callback per screen (Sections list, Post Types list, hidden Config Edit, Google Maps settings), each adding a single WordPress Help tab — one orienting paragraph plus a `Full guide →` link. Six new `Strings.php` help-copy methods, service-bootstrap wiring in `section-editor-kit.php`, and a new 14-test `DocsHelpTabsTest`.
- **ipd-2-2** (commit `123a01d6`): two inline `Learn more` links appended to `AdminPages::renderEmptyState()` (the empty-state onboarding panel) and `Settings::renderSectionDescription()` (the Google Maps settings section description), plus two new `Strings.php` label methods and three new tests split across `AdminPagesTest` / `SettingsTest`.

Every docs link routes through the ipd-1-1 substrate (`sek_docs_url(\SEK\DocsLinks::x())`); the domain literal `localhost:4321` appears in production source only at the `SEK_DOCS_BASE_URL` definition. The phase is PHP-only: no `.ts`/`.tsx`, no `dist/`, no build config touched. Both tasks passed on iteration 1 with no deviations.

This is a clean, small, well-isolated phase. The implementation faithfully consumed an already-shipped substrate, followed the codebase's established screen-gating and `Strings.php` conventions, and produced disciplined paired-assertion test coverage. No code findings of any severity survived verification beyond one defensible-by-design Low observation.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `includes/DocsHelpTabs.php` | +81 (new) | PASS |
| `includes/Strings.php` | +68 | PASS |
| `includes/AdminPages.php` | +3/-1 | PASS |
| `includes/Settings.php` | +3/-1 | PASS |
| `section-editor-kit.php` | +2 | PASS |
| `tests/DocsHelpTabsTest.php` | +280 (new) | PASS |
| `tests/AdminPagesTest.php` | +55 | PASS |
| `tests/SettingsTest.php` | +26 | PASS |
| `dist/**` | 0 | PASS (byte-identical) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript touched (PHP-only phase) |
| Lint | N/A | No JS/TS lint surface in the diff |
| Tests | PASS | Independently re-ran `make test`: free 586 tests / 1842 assertions / 1 pre-existing skip / 0 failures; premium 262 tests / 1349 assertions / 0 failures |
| Build | N/A | No bundle rebuild; `dist/` byte-identical (`git diff --stat dd55523b..123a01d6 -- '**/dist'` empty, exit=0) |

The independent test run reproduced both evaluators' claimed counts exactly (free +3 over the ipd-2-1 583 baseline; the delta is ipd-2-2's three new tests).

## What's Good

- **The known-literal `load-{suffix}` attach strategy is the right call.** Rather than thread `add_submenu_page` return values through `AdminPages`/`Settings` (a novel coupling), `DocsHelpTabs::register()` hooks `admin_menu` and registers four `add_action('load-{literal-suffix}', ...)` callbacks. This mirrors the codebase's existing enqueue-gating convention and makes the registrar self-contained and order-independent of menu registration — it never depends on another service's page having been registered first.
- **Exemplary negative-assertion discipline.** `DocsHelpTabsTest` pairs a positive (`test_*_registers_on_target_screen`) and negative (`test_*_absent_on_non_target_screen`) test for all four screens, adds a fifth cross-screen isolation test firing all four hooks against `dashboard`, and correctly handles the `WP_Screen::get()` static-registry caching hazard: `setUp`/`tearDown` reset to `dashboard` and call `remove_help_tabs()`, and a `freshScreen()` helper clears help-tab state before every assertion so a negative case can never be false-passed by a tab leaked from a sibling test. This is `negative-enqueue-assertion-discipline` applied precisely.
- **By-parts escaping is correct at every anchor site.** Both inline links and the shared `DocsHelpTabs::addTab()` helper apply `esc_url()` to the href and `esc_html()` to the label independently, never wrapping the whole `<a>` markup in a single `esc_html()`. The `DocsHelpTabs.php` docblock even documents why. In-browser evidence confirms markup renders as markup, not escaped text.
- **Zero hardcoded docs URLs.** Every one of the six link sites routes through `sek_docs_url(DocsLinks::x())`. The greppable acceptance criterion holds with exactly one production hit (the constant).
- **Slug choices fit their surfaces and are grounded.** Each consumed `DocsLinks` slug re-verified present in the live `astro.config.mjs` sidebar (see Appendix A). The empty-state → `sekYml()` choice over `configAndYaml()` is well-reasoned (the `.sek.yml` page is the narrative walkthrough of exactly what the empty-state form does).
- **Clean runs throughout.** Both tasks landed on iteration 1 with no deviations, no retries, and PSR-4 autoload picked up the new class with zero wiring changes.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

The Phase 2 focus areas each name a High-severity trap; every one was checked and cleared:
- Screen-gate correctness (paired positive/negative + reset in `setUp`): present for all four tabs plus a cross-screen isolation test — CLEAR.
- Attach-point grounding (`load-{suffix}` against real screen ids, not broad `screen->id` matching): all four suffixes confirmed against source and live `document.body.className`; registrar uses `load-{suffix}` hooks — CLEAR.
- Inline-link escaping (by-parts, not whole-markup `esc_html()`): confirmed at both anchor sites and the shared helper — CLEAR.
- Voice bans / em dash in new copy: independent re-grep clean (Appendix A) — CLEAR.

### Medium (M)

None.

Assumption-log dimension checked: A1 and A3 — the two rows this phase produces evidence for — were both dispositioned with partial-evidence updates (A3 by ipd-2-1, A1 by ipd-2-2), with `Validated When` / `Validation Method` / `Outcome` cells populated and Current Status correctly held at **Pending** (not overclaimed to the full MetaBox/hub/premium lifecycle). No un-updated or over-claimed row for this phase's evidence. No finding.

### Low (L)

**L1 — Two identical-literal `Learn more` label methods where a shared method would also be defensible.** `Strings::learnMoreConfigSetupLabel()` and `Strings::learnMoreMapFieldLabel()` both return the identical literal `__('Learn more', self::DOMAIN)`. This is a minor internal inconsistency with the same file's help-tab additions, where the shared `Full guide →` label and `Documentation` title are each a single shared method (`docsFullGuideLabel()` / `docsHelpTabTitle()`) consumed by all four tabs.

*Failure scenario*: none at runtime — both render identically. The only cost is a future translator/maintainer updating one label site and missing the other.

*Assessment*: **Acceptable by design, no action required.** The task brief explicitly asked for "two new link-label methods," and keeping each output call site its own translatable string is idiomatic WordPress i18n (it lets the two surfaces diverge — e.g. gain distinct translator context — without a later refactor). The generator documented this rationale in its handoff. Recorded for completeness per the "do not skip lows" discipline; not routed to review-fix.

### Process Observations

#### Common Friction Points

Two low-cost agent-browser friction points surfaced in the evaluator reflections, neither affecting output correctness:

1. **agent-browser locator-command argument order** (ipd-2-1 evaluator): `agent-browser find role button Help click` returned a Zod validation error; the fix was the documented `snapshot -i` then `click @ref` pattern. One-time, resolved immediately.
2. **zsh glob-expansion of unquoted query-string URLs** (ipd-2-2 evaluator): `agent-browser open admin.php?page=sek-config` triggered zsh `no matches found` because the bare `?` glob-expanded; quoting the URL fixed it. Not previously called out in `commands.json`'s agent-browser notes for query-string URLs.

#### Effective Patterns

- **Live-file-over-handoff reads.** Both generators read the live substrate source (`DocsLinks.php`, `helpers.php`, `section-editor-kit.php`) directly rather than trusting predecessor handoff prose, and ipd-2-2 re-read `Strings.php` live before editing because ipd-2-1 had shifted its line numbers (`handoff-runtime-read`). Both Edit calls matched first-try; no stale-offset failures.
- **Sibling-test precedent reuse.** ipd-2-2 mirrored `DocsHelpTabsTest`'s inline `sek_docs_url(DocsLinks::x())` assertion shape, avoiding trial-and-error on the assertion form.
- **Config-enablement predicted correctly.** ipd-2-2's generator flagged up front that both Docker sites ship configured themes, so the empty-state branch is unreachable live; the evaluator went straight to the PHPUnit-render fallback (`browser-crash-fallback-via-analysis`) with a single confirmatory screenshot rather than burning a navigate-and-screenshot cycle.

#### Prompt Improvement Recommendations

- **Carry the "no unconfigured Docker theme" note forward to config-gated browser checkpoints.** ipd-2-2's evaluator suggests the empty-state instruction should note up front that neither default Docker site ships an unconfigured theme, so evaluators go straight to the PHPUnit-fallback path. This is directly relevant to **ipd-3-1** (MetaBox tips tab gated on `hasConfig()`) and **ipd-5-1** (hub), which will hit the same config-enablement precondition. Land it in those task briefs (see Section 3, Recommendation 2). Supported by both ipd-2-2 process reflections.
- **Point the evaluator browser phase at the `snapshot -i` + `@ref` idiom for admin-chrome buttons.** The Help-dropdown locator friction (ipd-2-1) repeats an already-known pattern (MEMORY.md records "always `snapshot -i` first, then use `@ref` — NEVER pass label text"); surfacing it in the evaluator template's browser section would pre-empt the trial-and-error (see Section 3, Recommendation 3).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ipd-2-1** — prescribed `lessons: [negative-enqueue-assertion-discipline, detector-must-not-contain-its-own-token]`.

- *negative-enqueue-assertion-discipline* — self-reported as paired positive/negative per screen plus a cross-screen leak test with explicit `WP_Screen` cache reset. **Code confirms**: `DocsHelpTabsTest` implements exactly this (8 paired tests + `test_no_docs_tab_leaks_onto_dashboard_when_all_hooks_fire`; `setUp`/`tearDown`/`freshScreen()` reset help-tab state). Genuinely and effectively applied — this lesson is the load-bearing reason the phase's screen gates are provably correct rather than positive-only.
- *detector-must-not-contain-its-own-token* — self-reported as: the committed suite contains no em-dash detector, and the one-off manual verification grep used the literal glyph only because it is not a committed detector; the evaluator's confirmatory sweep encoded the em dash as `\x{2014}`. **Confirmed**: no committed detector carries a literal U+2014; the diff introduces no self-polluting token. Correctly applied in spirit.

**ipd-2-2** — prescribed `lessons: [detector-must-not-contain-its-own-token, config-enablement]`.

- *detector-must-not-contain-its-own-token* — same disposition as above; correct.
- *config-enablement* — self-reported: the empty-state renders only when `isConfigured()` is false, so the browser check needs a genuinely unconfigured theme; the PHPUnit test mocks `isConfigured()` false and drives `renderSectionsPage()`. **Confirmed** in `AdminPagesTest::test_render_empty_state_includes_sek_yml_docs_link`, and the evaluator honoured the fallback honestly (it did not false-pass against a configured screen). Effective — this lesson prevented a wasted or misleading browser checkpoint.

No discrepancies: every prescribed lesson is both self-reported and code-confirmed. No prescribed lesson was silently dropped, and no non-prescribed lesson was violated by the diff.

### Suggested Actions

- **New lessons: none recommended.** This phase is a clean application of established patterns (substrate consumption, `Strings.php` convention, `load-{suffix}` gating, by-parts escaping). Nothing novel emerged that is not already captured by `negative-enqueue-assertion-discipline`, `config-enablement`, `handoff-runtime-read`, or `wp-cross-plugin-hook-contract`.
- **Weight adjustment (optional, low-confidence): `config-enablement` 1 → 2.** Currently weight 1 ("emerging"). It was applied effectively here — correctly predicting the empty-state render precondition and steering the evaluator to a valid fallback verdict — and is prescribed again for ipd-3-1. A bump to 2 ("repeated") is defensible on this second effective application. Not urgent; flag for the human decision gate rather than asserting it.
- **No summary rewrites, deprecations, or merges warranted.** The prescribed lessons' one-liners guided implementation accurately.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ipd-2-1** (`task-creation-result.md` present):
- *Prompt effectiveness*: High. The generator produced exactly the intended shape — a self-contained `DocsHelpTabs` registrar using the known-literal `load-{suffix}` strategy the task author pre-selected — with no iterations and no deviations. The author's single most important design decision (attach strategy) was carried through faithfully.
- *Prompt issues*: None traceable to prompt ambiguity. The one friction (agent-browser locator command order) is a tool-idiom gap, not a prompt gap.
- *Template catalogue usage*: `generator/general.md` was the correct backbone for PHP class + hook-wiring + strings work (not React, not a refactor). Selection matched task shape.
- *Validations accuracy*: `[php-test, browser]` was correct and complete; the bespoke evaluator gates (dist-unchanged, no-hardcoded-URL, voice-ban, text-domain, negative-enqueue) caught exactly what the standard tokens could not express. No gate was too strict or too loose.

**ipd-2-2** (`task-creation-result.md` present):
- *Prompt effectiveness*: High. Two surgical echo-site edits produced as specified; the one point of latitude (empty-state slug choice between `sekYml()` and `configAndYaml()`) was resolved with sound reasoning.
- *Prompt issues*: None. The `handoff-runtime-read` warning about ipd-2-1's `Strings.php` line-number drift pre-empted the one real hazard.
- *Template catalogue usage*: `generator/general.md` + `documentation/standard.md` (correctly chosen over the deviation variant, since no plan divergence was anticipated and none occurred).
- *Validations accuracy*: Correct. The evaluator's explicit handling of the empty-state config-enablement nuance (reach an unconfigured theme or state honestly that the PHPUnit path was used) is a model of an accurate, non-false-passing validation.

Cross-task: both tasks selected the same generator backbone and both landed iteration-1 green. The task author's template selections matched the actual task shapes with no mismatch-driven deviation.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ipd-2-1 | `templates/base/standard-pipeline.yaml` | 5 (general.md for PHP registrar; known-literal attach strategy; static-context declined for canonical files; evaluator adapted to PHP+browser with voice/domain/dist gates; documentation deviation.md) | None structural — generator/evaluator/documentation handoffs all matched expected format |
| ipd-2-2 | `templates/base/standard-pipeline.yaml` | 5 (general.md for two echo-site edits; by-parts escaping discipline; static-context declined + handoff-runtime-read for Strings.php; evaluator PHP+browser with config-enablement fallback; documentation standard.md) | None structural — handoffs matched expected format |

### Pattern Observations

- **Customisation candidates**: None. The two tasks share the "static-context declined for canonical project files" customisation, but that is the correct, deliberate general.md pattern for editing stable canonical files, not a template gap. It does not warrant a template change.
- **Context removal candidates**: None — both tasks staged zero static context (runtime-read), so there is no unused-context file to prune.
- **Optional step candidates**: None — no pipeline step was skipped in either task.
- **Handoff format candidates**: None — every downstream agent parsed its predecessor's handoff without friction; the generator/evaluator/documentation handoffs all matched expected formats.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/config/commands.json` § `browser-testing` → `screenshot` sibling note (add an `admin-url-quoting` key alongside the existing `absolute-path-required` guidance)
- **Change**: Add a note that agent-browser `open` targets containing a query string (`admin.php?page=...`) must be quoted, because zsh glob-expands the bare `?` and fails with `no matches found`.
- **Evidence**: ipd-2-2 evaluator process reflection recorded exactly this friction (`open admin.php?page=sek-config` → zsh `no matches found`, fixed by quoting).
- **Rationale**: Every remaining in-plugin-docs browser checkpoint (ipd-3-1, ipd-4-1, ipd-5-1) navigates to `admin.php?page=...` URLs; a one-line config note removes a repeatable first-try failure.

**Recommendation 2** (priority: medium)
- **Change**: When authoring the ipd-3-1 and ipd-5-1 task briefs (both config-gated / enablement-sensitive surfaces), pre-state in the evaluator prompt that neither default Docker site ships an unconfigured/eligible theme for the gated branch, so the evaluator goes straight to the PHPUnit-render fallback with one confirmatory screenshot instead of a navigate-and-fail cycle. This is a per-task-brief carry-forward rather than a base-template edit, so route it via the task-creation step for those tasks.
- **Template**: task-creation guidance for `ipd-3-1` / `ipd-5-1` (their forthcoming `evaluator/prompt.md` adaptations under each task folder), not a shared base template.
- **Evidence**: ipd-2-2 both process reflections; the evaluator successfully used `browser-crash-fallback-via-analysis` for the empty-state but only after independently discovering the configured-theme fact.
- **Rationale**: ipd-3-1's MetaBox tips tab gates on `hasConfig()` and ipd-5-1's hub touches the same config surfaces; pre-stating the environment fact prevents re-discovery cost in two downstream phases.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § the browser-phase / agent-browser instructions
- **Change**: When the browser phase must click a WordPress admin-chrome control (the Help dropdown toggle, screen-options, etc.), point directly at the `snapshot -i` then `click @ref` idiom rather than leaving locator-command discovery to trial and error.
- **Evidence**: ipd-2-1 evaluator process reflection (`agent-browser find role button Help click` → Zod error; resolved by the snapshot/@ref pattern). MEMORY.md already records the `@ref`-not-label rule, so this is surfacing an existing project idiom into the evaluator template.
- **Rationale**: Removes a repeatable one-cycle friction on every Help-dropdown checkpoint across the remaining phases.

---

## Phase 2-Specific Analyses

### Appendix A — Phase 2 Content Acceptance Closure

Operationalises the spec's content-phase review triggers and acceptance criteria as explicit MET/UNMET closure. All greps re-run independently by this review, not trusted from the evaluator handoffs.

**A.1 Slug re-verification (spec review trigger: "re-verify every registry slug against `astro.config.mjs`").** Every `DocsLinks` method the four tabs and two links consume, re-checked against the live `docs-site/astro.config.mjs` sidebar:

| Surface | `DocsLinks` method | Returned slug | In live sidebar? |
|---|---|---|---|
| Sections list tab | `configAndYaml()` | `defining-sections/config-and-yaml` | Y (line 36) |
| Post Types list tab | `configuration()` | `reference/configuration` | Y (line 71) |
| Config Edit tab | `configEditor()` | `defining-sections/config-editor` | Y (line 46) |
| Google Maps tab | `fieldTypeAnchor('map')` | `reference/field-types-catalogue/#map` | Y — base slug present (line 72); `#map` is the schema-stable per-field anchor verified against built HTML in ipd-1-1 |
| Empty-state inline link | `sekYml()` | `defining-sections/sek-yml` | Y (line 39) |
| Google Maps inline link | `fieldTypeAnchor('map')` | `reference/field-types-catalogue/#map` | Y (as above) |

All six resolve to live sidebar entries. **MET.** Slug fitness also assessed: empty-state → `.sek.yml` opt-in page (tight fit); Google Maps → the `map` field type (tight fit); no tab points at an off-topic page.

**A.2 Four Help tabs present-on-target / absent-on-non-target.**

| Screen | Present-on-target | Absent-on-non-target | Status |
|---|---|---|---|
| Sections list (`toplevel_page_sek-config`) | `test_sections_list_tab_registers_on_target_screen` + evaluator checkpoint-01 | `test_sections_list_tab_absent_on_non_target_screen` + dashboard negative checkpoint-05 | MET |
| Post Types list (`config-editor_page_sek-config-content-types`) | `test_post_types_list_tab_registers_on_target_screen` + checkpoint-02 | `test_post_types_list_tab_absent_on_non_target_screen` + checkpoint-05 | MET |
| Config Edit (`admin_page_sek-config-edit`) | `test_config_edit_tab_registers_on_target_screen` + checkpoint-03 | `test_config_edit_tab_absent_on_non_target_screen` + checkpoint-05 | MET |
| Google Maps (`config-editor_page_sek-config-settings`) | `test_google_maps_settings_tab_registers_on_target_screen` + checkpoint-04 | `test_google_maps_settings_tab_absent_on_non_target_screen` + checkpoint-05 | MET |

Plus `test_no_docs_tab_leaks_onto_dashboard_when_all_hooks_fire` proves `addTab()` has no current-screen-ignoring fallback. **MET** for all four.

**A.3 Two inline links resolve.**
- Empty-state (`AdminPages::renderEmptyState()`): `sek_docs_url(DocsLinks::sekYml())` asserted by `test_render_empty_state_includes_sek_yml_docs_link` (href + `target="_blank" rel="noopener"` + escaped label). Live render unreachable on both configured Docker sites; PHPUnit-render fallback used honestly per `config-enablement` / `browser-crash-fallback-via-analysis`.
- Google Maps (`Settings::renderSectionDescription()`): `sek_docs_url(DocsLinks::fieldTypeAnchor('map'))` asserted by `test_render_section_description_includes_map_docs_link` and confirmed live in-browser (checkpoint-01, renders as a real anchor).
- By-parts escaping (`esc_url` href / `esc_html` label, surrounding description keeps its own `esc_html`) confirmed at both sites and in `DocsHelpTabs::addTab()`. **MET.**

**A.4 Voice-ban closure (independent re-grep).**
- Em dash: `rg -n '\x{2014}' includes/Strings.php includes/DocsHelpTabs.php` → hits only in pre-existing/new section-header comments (the file's `// File.php — section` convention) and two pre-existing translated strings (lines 449, 521); **zero inside any of the eight new `__()` literals**.
- Banned terminology: `sed -n '549,620p' includes/Strings.php | rg -ni 'component|block|\bcustom|content type|solution|page builder|seamless|frictionless|effortless|\beasy\b|\bsimple\b|powerful|robust|disrupt|revolutionary|game-changing|innovative|\bsmart\b|\bclever\b'` → exit=1, **zero matches**. (`Full guide →` uses U+2192 rightwards arrow, not the banned U+2014 em dash; the spec prescribes this affordance.) **MET.**

**A.5 Correct per-plugin text domain.** All eight new `Strings` methods return `__('...', self::DOMAIN)` with `self::DOMAIN = 'section-editor-kit'` — no bare `__()`, no wrong domain. Asserted by `DocsHelpTabsTest::test_docs_help_strings_use_section_editor_kit_domain` and `AdminPagesTest::test_learn_more_link_labels_use_section_editor_kit_domain` via `gettext` filter spies. **MET.**

**A.6 Zero hardcoded docs URLs.** `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!**/tests/**'` → exactly one production hit: `section-editor-kit.php:29 define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` (the single source of truth, not a finding). No other production occurrence in the help copy, the registrar, or either inline anchor. **MET.**

**A.7 `dist/` unchanged.** `git diff --stat dd55523b..123a01d6 -- '**/dist'` → empty output, exit=0. No compiled asset touched; PHP-only phase confirmed (diff name-only shows zero `.ts`/`.tsx`/`.js`/build-config files outside `.context/`). **MET.**

---

## Recommendation: APPROVE

Phase 2 is sound and complete. Both implementation tasks landed on iteration 1 with no deviations; both PHPUnit suites are independently green (free 586/1842/1-skip, premium 262/1349, 0 failures); `dist/` is byte-identical; and every Phase 2 acceptance criterion is MET (Appendix A). The three named High-severity traps — broken screen gates, wrong/silent hook suffixes, and whole-markup-escaped anchors — were each specifically checked and cleared, backed by exemplary paired-assertion test coverage and in-browser evidence. Substrate routing is clean (one production domain literal, at the constant), voice bans hold, the text domain is correct, and the AVL rows this phase produced evidence for (A1, A3) were dispositioned accurately without overclaiming.

There are no Critical, High, or Medium findings. The single Low (L1, two identical `Learn more` label methods) is defensible-by-design, matches the task brief, and requires no action. Section 3's three recommendations are process/prompt improvements for the remaining phases, not blockers for this one. No open coordination notes exist to disposition.

Approve and proceed to Phase 3 (ipd-3-1).
