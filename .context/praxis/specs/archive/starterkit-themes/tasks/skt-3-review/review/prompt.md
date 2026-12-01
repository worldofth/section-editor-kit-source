# Review — skt-3-review: Phase 3 (Theme-agnostic live preview)

You are conducting the single-phase code review for Phase 3 of the `starterkit-themes` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-3-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

This is a spec-designated review trigger: the spec's Review Triggers list "After Phase 3 (theme-agnostic preview — load-bearing plugin surgery)". Treat it with the weight that implies — this phase performs branch surgery on a heavily-tested render/preview subsystem.

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `3`
- `{{phase_title}}` = `Theme-agnostic live preview`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior Phase 3 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-3 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 3 warrants ONE phase-specific analysis rendered as a `## Phase 3-Specific Analyses` appendix AFTER Section 3 and before the Recommendation (per the canonical Phase 4 appendix pattern the base template describes): a **Preview Seam Parity table** — rows are the two seams (`SectionRenderService::callView` per-section; `PreviewController::renderTemplate` full-page), columns are the Sage contract point and the classic contract point (`$sekAttr` threading, error decoration, `_sek_data`/override reach, injector interaction, path safety). The table makes the parity audit legible at a glance; the per-cell findings still live in Section 1. Do not let the appendix absorb spine content.

## Tasks in scope

skt-3-1 (the `sek/render_mode` filter + the hardened `templatePath`→`.php` resolver on `SectionRenderer` — PHP), skt-3-2 (branch `SectionRenderService::callView` to `include` a resolved PHP file in classic mode — PHP), skt-3-3 (branch `PreviewController::renderTemplate` full-page to WP-native `locate_template`/`load_template` in classic mode — PHP). Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure. Run the open-coordination-note sweep across the Phase 3 progress sessions (`rg 'COORDINATION-NOTE \(open\)'`): skt-3-1 → skt-3-2/skt-3-3 (the primitive contract), and skt-3-3 → skt-6-1 (the classic `page.php` obligations). Disposition each — the skt-3-1 note should be closed once skt-3-2/skt-3-3 consumed the primitives; the skt-3-3 → Phase 6 note stays `(open)` (its target task hasn't run).

## Phase-3-specific focus areas (fold into the spine)

Validate these against the diff and the live tree; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Render mode is selected by the theme-registered filter, not by `view()`-sniffing.** The spec's explicit decision (Architecture Overview, Alternatives Considered) is that the branch is selected by an overridable `sek/render_mode` filter, NOT by `function_exists('view')` (ambiguous when Acorn loads under a classic theme). Confirm `rg -n "function_exists\(['\"]view['\"]\)" site/web/app/plugins/section-editor-kit/` returns zero, and that both seams route through `SectionRenderer::renderMode()` (via each class's overridable protected seam). A `view()`-sniff selection is a High finding.

2. **Traversal hardening is complete and exercised (A2, security boundary).** The classic `include` loses Blade's view-finder sandbox, so `SectionRenderer::resolveTemplateFile()` must enforce all five: allow-prefix gate, reject `..`/leading-slash/null-byte, `realpath()`-under-theme-base (matched on base dir + separator, so `/theme-evil` cannot pass `/theme`), `is_file`, `.php`-only — returning `null` on any rejection. Confirm a distinct passing PHPUnit test exists for EACH rejection vector (not a single catch-all). A dropped/merged check, or a missing rejection test, is a High finding — this is the phase's security surface.

3. **Classic↔Sage byte-parity of the render contract (`cross-source-schema-parity`, weight 5).** The classic branch (both seams) must be observationally equivalent to the Sage branch to their consumers: identical `$sekAttr` threading (the fragments `data-section-id` needle is satisfiable by a migrated classic template exactly as by Sage; point-B `renderSectionInstance` stays id-free with `$sekAttr=''` in classic mode); identical `sek-preview-error` decoration on a bad path (no second error shape); the classic full-page path returns HTML the unchanged injectors can still anchor on (`</body>`), and the popup path skips preview-script injection in both modes. Run the confirmatory greps across `SectionRenderService.php`, `PreviewController.php`, and the two test files. A parity break is a finding at the severity its consumer impact warrants — this is the phase's highest-value correctness check.

4. **Blast radius is covered in tests.** `callView` also serves the REST `/render-content` (Yoast) route via `render()`→`renderSectionInstance()` — confirm a `render()`-level classic test, not only a fragments test. `renderTemplate` is called by BOTH `renderFullPage` AND `renderPopupPage` — confirm the popup path is tested under classic mode and proven to still skip `injectPreviewScripts`. An uncovered blast-radius caller is a Medium/High finding (the spec's Architecture "Blast radius" note makes this explicit).

5. **No Sage-path regression.** Every pre-existing Sage-path test in `SectionRenderServiceTest.php` and `PreviewControllerTest.php` must still pass unchanged, and the Sage branches (`view($templatePath, $viewData)->render()`, `view()->share(...)` + `view($template)->render()`) must be byte-identical to their pre-phase form. The risk register calls Sage-path regression the phase's top risk — verify it directly.

6. **Both PHPUnit suites run (`premium-suite-default-test`, weight 2).** Confirm the default `make test` exercised BOTH free and premium suites for all three tasks (the classic branch sits on the render/descent path premium tests exercise), and that no new test is gated behind an env var or `@group`. A premium-suite skip is a Medium finding.

7. **Live conformance is correctly deferred, not claimed.** Phase 3 lands with UNIT tests only; its true validation is Phase 6 against a real classic theme (spec "How We'll Learn"). Confirm no task's handoff or documentation overclaims live conformance, and that the browser validation was correctly `not-applicable` this phase (no browser in any task's `validations`). A task claiming live preview works is an over-claim finding; flag it Low/Medium.

## Assumption disposition (A1, A2)

Confirm the documentation steps recorded honest dispositions: A1 ("render-mode selected by a theme-registered filter without regressing the Sage path") is strongly advanced (both seams branch on the filter, Sage-path tests green) but its full closure — and A2's ("`realpath()`-under-theme-base is sufficient hardening") — belongs to Phase 6's live crucible. Flag over-claiming (either flipped to `Confirmed` on unit-test evidence alone) or under-recording (left `Pending` despite the landed, tested primitives) as a Low/Medium finding.

## Lesson alignment

skt-3-2 and skt-3-3 both prescribe `cross-source-schema-parity` (weight 5) and `premium-suite-default-test` (weight 2). Run the three-step lesson-alignment verification (prescribed vs self-reported vs code evidence) per the base template: the classic/Sage parity points (and the confirmatory greps) are the evidence for the first; the both-suites `make test` runs are the evidence for the second. skt-3-1 has no prescribed lessons (its `lessons` array is empty) — note that and do not invent an alignment finding for it.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
