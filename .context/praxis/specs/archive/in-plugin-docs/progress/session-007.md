# Session 007: ipd-2-review Phase 2 Review Documentation

Completed 2026-09-21. Type: review. Status: passed.

## Summary

Phase 2 review of the free admin help tabs and inline links (ipd-2-1, ipd-2-2) closed with an **APPROVE** verdict carrying zero Critical, zero High, zero Medium, and one defensible-by-design Low finding. The human-decision gate recorded "approve all": no code remediation, one lesson weight bump (`config-enablement` 1→2), and three template-catalogue recommendations (commands.json admin-url-quoting note, evaluator admin-chrome idiom, and carry-forward preconditions for ipd-3-1/ipd-5-1). Review-fix successfully applied all lesson and template edits, validating YAML/JSON parse correctness. Phase 2 is now complete and clean: all acceptance criteria are MET, no open findings remain, and all lesson/template remediations have been applied and validated.

## Review Verdict and Scope

The phase review examined two implementation tasks at commits abb0f356 (ipd-2-1) and 123a01d6 (ipd-2-2), identifying zero Critical and zero High findings. Every load-bearing acceptance criterion was independently re-verified against the live source (astro.config.mjs for slug verification, live in-browser link confirmation for both inline links and Help tabs, test coverage for screen-gate isolation and by-parts escaping, voice-ban glyph sweeps with Unicode literals not self-referential, per-plugin text-domain assertions, zero hardcoded URLs at a single truth source, and dist/ byte-parity). Both implementation tasks landed on iteration 1 with no deviations; both PHPUnit suites passed independently (free 586/1842/1-skip, premium 262/1349).

## Review Findings (by Severity)

**Critical:** None.

**High:** None. Four High-risk trap areas were independently re-verified by the reviewer:
- Screen-gate correctness (paired positive/negative per tab plus cross-screen leak test with explicit `WP_Screen` cache reset): present for all four tabs in `DocsHelpTabsTest` (8 paired tests plus `test_no_docs_tab_leaks_onto_dashboard_when_all_hooks_fire`; `setUp`/`tearDown`/`freshScreen()` reset help-tab state). MET.
- Attach-point grounding (`load-{suffix}` hooks against real screen ids, not broad `screen->id` matching): all four suffixes confirmed against source and live `document.body.className`; registrar uses `load-{suffix}` hooks. MET.
- Inline-link escaping (by-parts `esc_url` href / `esc_html` label, not whole-markup `esc_html()`): confirmed at both anchor sites (`AdminPages::renderEmptyState()`, `Settings::renderSectionDescription()`) and the shared `DocsHelpTabs::addTab()` helper. MET.
- Voice bans (no em dash U+2014 inside new copy): independent re-grep with Unicode literal `\x{2014}` clean, zero hits in the eight new `__()` literals (pre-existing file conventions and translated strings unaffected). MET.

**Medium:** None. The Assumption Validation Log rows this phase produces evidence for (A1 empty-state link, A3 help-tab gating) were both dispositioned with partial-evidence updates: A3 by ipd-2-1 (all four tabs render and gate correctly on target screens per `DocsHelpTabsTest`), A1 by ipd-2-2 (empty-state link renders via PHPUnit fallback per `browser-crash-fallback-via-analysis` + config-enablement lesson). Both rows remain at Current Status **Pending** (not overclaimed to the full MetaBox/hub/premium lifecycle). No discrepancies or over-claimed evidence.

**Low:** One finding, L1 (two identical-literal `Learn more` label methods where a shared method would also be defensible).
- **Location:** `Strings::learnMoreConfigSetupLabel()` and `Strings::learnMoreMapFieldLabel()` both return the identical literal `__('Learn more', self::DOMAIN)`.
- **Failure scenario:** none at runtime — both render identically. The only cost is a future translator/maintainer updating one label site and missing the other.
- **Assessment:** **Acceptable by design, no action required.** The task brief explicitly asked for "two new link-label methods," and keeping each output call site its own translatable string is idiomatic WordPress i18n (it lets the two surfaces diverge — e.g. gain distinct translator context — without a later refactor). The generator documented this rationale in its handoff. Recorded for completeness per the "do not skip lows" discipline; not routed to review-fix, per human decision.

## Human Decisions

**Decision 1 — Code findings:** APPROVE (no code remediation). The single Low (L1, two identical `Learn more` label methods) is acceptable by design and explicitly acceptable per the task brief. No code changes required.

**Decision 2 — Lesson recommendations:** APPROVE with modification. No new lessons recommended by the review. One existing lesson approved for weight adjustment: `config-enablement` weight **1 → 2** (second effective application; prescribed again for ipd-3-1). Decision received and honoured by review-fix.

**Decision 3 — Template catalogue:** APPROVE all three recommendations.
1. Add an `admin-url-quoting` note to `.context/praxis/config/commands.json` § `browser-testing`: agent-browser `open` targets containing a query string (`admin.php?page=...`) must be quoted or zsh glob-expands the bare `?` and fails with `no matches found`.
2. Carry the "neither default Docker site ships an unconfigured/eligible theme for the config-gated branch" precondition forward into the **ipd-3-1** and **ipd-5-1** task briefs (their forthcoming evaluator prompts) so evaluators go straight to the PHPUnit-render fallback for config-gated branches. A per-task-brief carry-forward rather than a base-template edit.
3. Add a Patterns bullet to `.context/praxis/templates/evaluator/prompt.md` § browser phase pointing at the `snapshot -i` then `click @ref` idiom for WordPress admin-chrome controls (Help dropdown toggle, Screen Options), warning that label/role locators return Zod errors.

All three decisions received and honoured by review-fix.

## Remediation Applied by Review-Fix

Review-fix addressed the settled scope without re-scoping: no code remediation (Decision 1 APPROVE), one lesson weight bump (Decision 2), and three template-catalogue edits (Decision 3).

**Lesson:** `config-enablement` weight **1 → 2** in `.context/praxis/lessons/index.yaml`. The detail file carries no weight field (weight lives only in the index), so no mirror edit was required. `total_lessons` unchanged at 81 (no new lesson per Decision 2).

**Template Rec 3.1:** Added `admin-url-quoting` key under `.context/praxis/config/commands.json` § `browser-testing`: zsh glob-expands bare `?` in query strings, requiring quotes for URLs like `admin.php?page=sek-config`.

**Template Rec 3.3:** Added a Patterns bullet to `.context/praxis/templates/evaluator/prompt.md` § browser phase (immediately after the wp-admin page-body ref scoping bullet): WordPress admin-chrome controls (Help dropdown, Screen Options) use the `snapshot -i` then `click @ref` idiom; a label/role locator such as `agent-browser find role button Help click` returns a Zod error. Synced `.context/praxis/templates/composition-diagram.md` with a matching "As of the ipd-2-review update (Phase 2, Recommendation 3)" ledger entry under the `evaluator/prompt.md` section.

**Template Rec 3.2 — carry-forward (no base-template edit):** Recorded the "neither default Docker site ships an unconfigured/eligible theme for the config-gated branch → go straight to the PHPUnit-render fallback" precondition as a `carry_forward` note on **both** the `ipd-3-1` and `ipd-5-1` entries in `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`. Those task folders are not yet authored (`folder:` empty), so the note lives where the task-creation step reads the task's index entry — exactly where it will be consumed.

## Deferrals

None. Decision 1 was APPROVE with no code remediation; every approved lesson and template edit was applied by review-fix.

## Follow-On Tasks

None. Remediation scope was settled and complete. No additional work emerged.

## Lessons Applied

The review made no recommendations for new lessons (Section 2 found zero discrepancies in the lesson applications prescribed during ipd-2-1 and ipd-2-2). Both implementation tasks' prescribed lessons were confirmed applied:
- ipd-2-1: `negative-enqueue-assertion-discipline` (paired positive/negative tests + screen-gate cache reset), `detector-must-not-contain-its-own-token` (no literal em dash in new `__()` strings, manual grep used Unicode literal).
- ipd-2-2: `detector-must-not-contain-its-own-token` (same), `config-enablement` (correct prediction of empty-state render precondition, PHPUnit-fallback fallback used honestly).

One existing lesson approved for weight adjustment (Decision 2): `config-enablement` 1 → 2 (second effective application; prescribed again for ipd-3-1).

## Validation

Review-fix ran no make test (no PHP source under plugins changed — every edit was documentation/config only: lessons/index.yaml, commands.json, templates/evaluator/prompt.md, templates/composition-diagram.md, tasks/index.yaml). The Phase 2 PHP gate remains green (free 586/1842/1-skip, premium 262/1349 tests; 0 failures). Git diff --stat on '**/dist' is empty (no compiled assets, TypeScript, build config, or composer.json touched). YAML/JSON parse validation on edited files all passed.

## Appendix A — Acceptance Closure Verification

The review independently re-verified every Appendix A acceptance-closure criterion (the spec's named review trigger for Phase 2):

**A.1 Slug re-verification:** All six `DocsLinks` methods the four Help tabs and two inline links consume, re-checked against the live `docs-site/astro.config.mjs` sidebar:

| Surface | `DocsLinks` method | Returned slug | In live sidebar? |
|---|---|---|---|
| Sections list tab | `configAndYaml()` | `defining-sections/config-and-yaml` | Y (line 36) |
| Post Types list tab | `configuration()` | `reference/configuration` | Y (line 71) |
| Config Edit tab | `configEditor()` | `defining-sections/config-editor` | Y (line 46) |
| Google Maps tab | `fieldTypeAnchor('map')` | `reference/field-types-catalogue/#map` | Y — base slug present (line 72); `#map` is the schema-stable per-field anchor verified against built HTML in ipd-1-1 |
| Empty-state inline link | `sekYml()` | `defining-sections/sek-yml` | Y (line 39) |
| Google Maps inline link | `fieldTypeAnchor('map')` | `reference/field-types-catalogue/#map` | Y (as above) |

All six resolve to live sidebar entries. Slug fitness: empty-state → `.sek.yml` opt-in page (tight fit); Google Maps → the `map` field type (tight fit); no tab/link points at an off-topic page. **MET.**

**A.2 Four Help tabs present-on-target / absent-on-non-target:**

| Screen | Present-on-target | Absent-on-non-target | Status |
|---|---|---|---|
| Sections list (`toplevel_page_sek-config`) | `test_sections_list_tab_registers_on_target_screen` + evaluator checkpoint-01 | `test_sections_list_tab_absent_on_non_target_screen` + dashboard negative checkpoint-05 | MET |
| Post Types list (`config-editor_page_sek-config-content-types`) | `test_post_types_list_tab_registers_on_target_screen` + checkpoint-02 | `test_post_types_list_tab_absent_on_non_target_screen` + checkpoint-05 | MET |
| Config Edit (`admin_page_sek-config-edit`) | `test_config_edit_tab_registers_on_target_screen` + checkpoint-03 | `test_config_edit_tab_absent_on_non_target_screen` + checkpoint-05 | MET |
| Google Maps (`config-editor_page_sek-config-settings`) | `test_google_maps_settings_tab_registers_on_target_screen` + checkpoint-04 | `test_google_maps_settings_tab_absent_on_non_target_screen` + checkpoint-05 | MET |

Plus `test_no_docs_tab_leaks_onto_dashboard_when_all_hooks_fire` proves `addTab()` has no current-screen-ignoring fallback. **MET** for all four.

**A.3 Two inline links resolve:**
- Empty-state (`AdminPages::renderEmptyState()`): `sek_docs_url(DocsLinks::sekYml())` asserted by `test_render_empty_state_includes_sek_yml_docs_link` (href + `target="_blank" rel="noopener"` + escaped label). Live render unreachable on both configured Docker sites; PHPUnit-render fallback used honestly per `config-enablement` lesson and `browser-crash-fallback-via-analysis` pattern.
- Google Maps (`Settings::renderSectionDescription()`): `sek_docs_url(DocsLinks::fieldTypeAnchor('map'))` asserted by `test_render_section_description_includes_map_docs_link` and confirmed live in-browser.
- By-parts escaping (`esc_url` href / `esc_html` label) confirmed at both sites and in `DocsHelpTabs::addTab()`. **MET.**

**A.4 Voice-ban closure (independent re-grep):**
- Em dash: `rg -n '\x{2014}' includes/Strings.php includes/DocsHelpTabs.php` → hits only in pre-existing/new section-header comments (the file's `// File.php — section` convention) and two pre-existing translated strings (lines 449, 521); **zero inside any of the eight new `__()` literals**. **MET.**
- Banned terminology: `sed -n '549,620p' includes/Strings.php | rg -ni 'component|block|\bcustom|content type|solution|page builder|seamless|frictionless|effortless|\beasy\b|\bsimple\b|powerful|robust|disrupt|revolutionary|game-changing|innovative|\bsmart\b|\bclever\b'` → exit=1, **zero matches**. (`Full guide →` uses U+2192 rightwards arrow, not the banned U+2014 em dash per spec design.) **MET.**

**A.5 Correct per-plugin text domain:** All eight new `Strings` methods return `__('...', self::DOMAIN)` with `self::DOMAIN = 'section-editor-kit'` — no bare `__()`, no wrong domain. Asserted by `DocsHelpTabsTest::test_docs_help_strings_use_section_editor_kit_domain` and `AdminPagesTest::test_learn_more_link_labels_use_section_editor_kit_domain` via `gettext` filter spies. **MET.**

**A.6 Zero hardcoded docs URLs:** `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!**/tests/**'` → exactly one production hit: `section-editor-kit.php:29 define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` (the single source of truth, not a finding). No other production occurrence in help copy, registrar, or either inline anchor. **MET.**

**A.7 `dist/` unchanged:** `git diff --stat dd55523b..123a01d6 -- '**/dist'` → empty output, exit=0. No compiled asset touched; PHP-only phase confirmed (diff covers zero `.ts`/`.tsx`/`.js`/build-config files outside `.context/`). **MET.**

All acceptance criteria pass. Phase 2 is closed.

## Coordination-Note Sweep

Independent sweep of `.context/praxis/specs/in-plugin-docs/progress/` and `tasks/*/handoffs/` for open coordination notes (the token `COORDINATION-NOTE (open)`) found no open notes attributable to this phase. Session-001.md (ipd-1-1), session-002.md (ipd-1-review review-fix), and session-003.md (ipd-1-review documentation) contain no coordination notes. Sessions-004 and -005 (ipd-2-1 and ipd-2-2) and handoffs in their respective task folders contain no coordination notes. This phase introduced no open dependencies or deferred decisions requiring cross-phase tracking.
