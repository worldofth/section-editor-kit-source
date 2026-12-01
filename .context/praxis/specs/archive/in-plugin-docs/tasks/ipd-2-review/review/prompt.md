# Phase 2 Review: Free admin help tabs + inline links (ipd-2-review)

You are reviewing Phase 2 of the `in-plugin-docs` spec. The phase has two implementation tasks: `ipd-2-1` (the free help-tab registrar `DocsHelpTabs` + four admin Help tabs on the Sections, Post Types, Config Edit, and Google Maps screens) and `ipd-2-2` (the two inline `Learn more` links on the empty-state panel and the Google Maps settings description). Both are PHP-only; `dist/` must be unchanged. Every docs link routes through the ipd-1-1 substrate (`sek_docs_url()` + `\SEK\DocsLinks`), and all new copy obeys the SEK `docs` voice register.

Spec name: `in-plugin-docs`. Spec path: `.context/praxis/specs/in-plugin-docs`. Phase number: `2`. Phase title: `Free admin help tabs + inline links`.

## Governing methodology — adapt, do not re-author

This review **adapts `.context/praxis/templates/review/phase-review.md`**. Read that template in full and follow it exactly: its Context Loading Procedure, its analysis dimensions, the Lesson Alignment Verification, the Template Evolution Analysis, and — critically — its **Output Format**. The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) and the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) are non-negotiable and carry through verbatim, with the sub-headers the template prescribes inside Sections 2 and 3. Use the `C{n}` / `H{n}` / `M{n}` / `L{n}` severity-prefix numbering.

Do not restate the report shape here — the base template owns it, and re-stating it competes with it. This prompt adds only Phase 2's specific focus areas (below) and one phase-specific appendix.

Save the report to `.context/praxis/specs/in-plugin-docs/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report exists).

## Phase 2 focus areas (layer these into the spine, do not make them top-level sections)

These are what to prioritise when reviewing the diff and populating Section 1 findings; they are not new report sections.

- **Screen-gate correctness (paired positive/negative).** Each of the four Help tabs must register on its target screen AND be absent on a representative non-target screen, proven by paired PHPUnit assertions (`negative-enqueue-assertion-discipline`). A positive-only test set cannot see a broken gate; a missing negative case for any of the four tabs is a High finding. Confirm the tests reset `get_current_screen()` / help-tab state in `setUp()` so a negative assertion isn't false-passed by a tab leaked from a sibling test.
- **Attach-point grounding.** The four `load-{suffix}` hooks must target the real screen ids: `toplevel_page_sek-config` (Sections), `config-editor_page_sek-config-content-types` (Post Types), `admin_page_sek-config-edit` (Config Edit, hidden), `config-editor_page_sek-config-settings` (Google Maps). Confirm each resolved in-browser (the evaluator's Help-dropdown checks) and that the registrar uses `load-{suffix}` hooks, not broad `screen->id` string-matching. A tab that silently never fires because its suffix is wrong is a High finding.
- **Substrate routing (no hardcoded URLs).** Every Help-tab link and both inline links must be `sek_docs_url(\SEK\DocsLinks::x())`; the domain literal `localhost:4321` must appear only at the `SEK_DOCS_BASE_URL` definition in production source. Re-grep (`rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!**/tests/**'`) and exclude `tests/` (the substrate suite legitimately asserts the literal as an expected value). Expect exactly one production hit — the `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` line in `section-editor-kit.php`; that hit is the single source of truth, not a finding. Any OTHER production occurrence (a docs URL literal in the new help copy, the registrar, or either inline anchor, rather than a `sek_docs_url(DocsLinks::x())` call) is a finding (spec acceptance criterion, greppable).
- **Slug fitness + ground-truth re-verification (review trigger).** For every `DocsLinks` method the four tabs and two links consume, independently re-verify its returned slug against the live `docs-site/astro.config.mjs` sidebar (do not trust the frozen list or the generators' claims — re-grep). Also assess whether each chosen slug actually fits its surface (empty-state → getting-started/`.sek.yml`; Google Maps → the `map` field type). A tab pointing at an off-topic page is a Medium finding.
- **Inline-link escaping.** Both inline anchors must be built by parts — `esc_url()` on the href, `esc_html()` on the label — NOT by wrapping the whole markup in a single `esc_html()` (which renders the tags as visible text). Confirm the surrounding description keeps its own `esc_html()`. A whole-markup-escaped anchor is a High finding (broken output).
- **Voice compliance (`docs` register).** Every new help string and link label must obey `voice.yaml`'s `terminology-bank.banned` (read the live list) and carry no em dash (U+2014). Independently re-grep the new strings in `includes/Strings.php` for banned words and the em dash (encode the em dash by codepoint `\x{2014}`, never the literal glyph — `detector-must-not-contain-its-own-token`). Confirm the copy is orient-and-point (one short paragraph + link), not reference material inlined into the plugin. A banned word or em dash in new copy is a High finding; reference-grade prose that belongs on the docs-site is a Medium finding.
- **Per-plugin text domain.** All new free-plugin strings use `self::DOMAIN` (`section-editor-kit`), not a bare `__()` or a wrong domain.
- **PHP-only boundary.** Confirm the diff touches no `.ts`/`.tsx`, no `dist/`, no build config.
- **Assumption Validation Log.** Check whether the ipd-2-1 / ipd-2-2 documentation steps dispositioned spec.md's A1 (docs-slug provisionality absorbed by the registry) and A3 (help-tab prose describing behaviours/concepts won't drift badly) rows — these are the rows this phase produces evidence for. An un-updated (or over-claimed) row for evidence this phase produced is a Medium finding per the template's assumption-log dimension.

## Appendix A — Phase 2 Content Acceptance Closure

Add exactly one phase-specific appendix under the `## Phase 2-Specific Analyses` header, placed AFTER Section 3 and BEFORE the final `## Recommendation`. Do not let it balloon into a pseudo-spine section. It operationalises the spec's content-phase review triggers and acceptance criteria as an explicit MET/UNMET closure:

- **Slug re-verification (review trigger).** A short table of every `DocsLinks` method the four tabs and two links consume: method → returned slug → present in the live `astro.config.mjs` sidebar? Y/N. This is the spec's named trigger ("re-verify every registry slug against `astro.config.mjs`"); record it landing here.
- **Four Help tabs present-on-target / absent-on-non-target.** MET/UNMET per screen, citing the paired PHPUnit assertions and the evaluator's in-browser Help-dropdown evidence.
- **Two inline links resolve.** MET/UNMET, citing the empty-state (unconfigured-theme) and Google Maps evidence, and the by-parts escaping.
- **Voice-ban closure.** MET/UNMET with your independent re-grep command and output over the new strings (em dash + banned words).
- **Correct per-plugin text domain.** MET/UNMET.
- **Zero hardcoded docs URLs.** MET/UNMET with the sweep command and output.
- **`dist/` unchanged.** MET/UNMET, citing `git diff --stat -- '**/dist'`.

## Recommendation

Close with the standard `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale.

## Output

Write the report to the path above. Return the report (or a faithful summary) as your handoff so the human-decision step can present the three-section decision gates.
