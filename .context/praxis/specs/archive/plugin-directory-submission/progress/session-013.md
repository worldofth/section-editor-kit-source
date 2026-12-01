# Session 13 - 2026-10-05

## Task: pds-2-review - Phase 2 review — First-run install
**Status**: passed
**Type**: review-fix

## Summary

Phase 2 is coherent. The initial review gave an APPROVE recommendation with 1 medium and 9 low findings across code, documentation, and configuration. The human approved fixing all findings and accepted four sign-off points for aesthetic, page.php strategy, child-theme handling, and docs-site coverage. The review-fix step applied all 10 findings (M1 + L1-L9) along with the sign-off items, created a sub-phase 2.5 task for docs-site remediation, and validated all changes. Phase 2 advances to completion.

## Review Findings

The review examined code-side implementation of the first-run install flow across five Phase 2 tasks (pds-2-1 through pds-2-5), validated all acceptance criteria via browser testing and PHPUnit, and confirmed the phase's architectural coherence.

**Findings by severity:**
- **Critical**: 0
- **High**: 0
- **Medium**: 1 (M1 — page-template `OutputNotEscaped` reason was false)
- **Low**: 9 (L1–L9 — admin copy/naming/title, docblock deltas, coverage gaps, stray character, AVL cell, coordination note address)

All findings were fixed in the review-fix step. No findings were deferred or skipped.

## Appendix A Verdicts (Acceptance Criteria 3)

The review validated all five Appendix A clauses against the free site on `twentytwentyone`:

- **A_screen_itemises_every_change**: MET — `plan()` returns 8 items and the install screen renders all 8
- **B_writes_and_creates_demo**: MET — 7 files written, 2 dirs created, demo page with 1 attachment created (starter marker = 2 total)
- **C_sections_render**: MET — Both `sek-starter-` roots render 0 errors; live preview `/fragments` routes return 200
- **D_removal_reverses_all**: MET — Theme directory byte-identical after removal (242/242 lines); starter markers and options absent
- **E_read_only_degrades**: MET — Read-only theme (555) blocks writes, shows no Confirm, falls back to create-config form; permissions restored (755)

## Sign-off Points (Human Decisions)

The human confirmed four decision points recorded verbatim:

1. **A4 aesthetic (restyle in starter templates)**: "sure sounds good"
   - Fixed the hero CTA label "Open the editor" → "See how it works" (now matches the `#sek-features` target)
   - Added `id="sek-features"` to the features section via hidden `sectionId` config field
   - Reduced hero desktop padding from 112px to 80px (mobile 48px unchanged)
   - Changed both sections' font from `system-ui` to `inherit` (theme font stack)
   - Tests: `test_hero_cta_links_to_an_anchor_the_demo_page_renders`, `test_starter_sections_use_the_theme_font_stack`

2. **A3 page.php path (keep optional opt-in)**: "sure sounds good"
   - Kept the optional, user-initiated, reversible `page.php` edit for submission
   - A3 validation deferred to wp.org human review (pds-6-3)
   - Template-only fallback stays ready for pds-6-3 if wp.org objects

3. **Child themes**: "sure sounds good"
   - Accept installing into the parent theme directory (via `get_stylesheet_directory()`)
   - Fixed L2 naming issue: install intro uses `targetThemeName()`, remove screens and notices use `installedThemeName()`
   - New code rule: do not offer `page.php` edit when the active child theme has its own `page.php` (WordPress renders from the child's file)
   - Tests: `test_page_php_edit_not_offered_when_a_child_theme_has_its_own_page_php`, `test_page_php_edit_still_offered_for_a_child_theme_without_page_php_or_the_target_itself`

4. **Docs-site notes**: "sure sounds good"
   - Created sub-phase 2.5 task `pds-2.5-1` (docs-site coverage)
   - Covers: `render-pipeline.mdx` stale `'sage'` default and required `fn () => 'sage'` opt-in; `sek_render_sections()` template-tag page; first-run install page; `manifest.yaml:483` stale `mass-migration-test.blade.php` path

## Assumption Validation Log (Phase 2 Disposition)

All four Phase 2 validating assumptions were processed:

- **A1 (WP_Filesystem writes acceptable)**: Confirmed (code-side); closed-with-deferral (human review → Phase 6 pds-6-3). Evidence: every write via `StarterInstaller` only; explicit nonce/capability action; confirmation screen itemises changes; read-only degrades to instructions; removal fully reverses. Plugin Check Pass S yields 4 baseline findings only. Human review is the acceptability gate.

- **A2 (custom page template is safe default)**: Confirmed (terminal). Evidence: agent-browser free-site test on `twentytwentyone` installs via `sek-starter-template.php`, renders both section roots with 0 errors, previews via fragment swap, removes cleanly. No existing theme file touched.

- **A3 (guarded page.php edit passes review)**: Pending, deferred to pds-6-3. Evidence: PHPUnit-only (token-level detection, backup, hash-checked restore). Browser matrix could not exercise the edit because `twentytwentyone` routes page renders through `template-parts/`, so the confirmation correctly did not offer the edit. Validating step is wp.org human review.

- **A4 (two self-contained sections convincing)**: Confirmed (terminal). Evidence: pds-2-5 agent-browser matrix on `twentytwentyone` (no theme config) renders both roots (`SECTION.sek-starter-hero`, `SECTION.sek-starter-features`), hero image loads (1280×), 0 errors, live preview works. Maker sign-off at pds-2-review (human decision, 2026-10-05): ship with starter-only restyle (CTA link agrees, padding trimmed, theme font used).

## Findings Applied

| Finding | Severity | Status | Handoff Section |
|---------|----------|--------|-----------------|
| M1 | Medium | Fixed | page-template `OutputNotEscaped` reason rewarded to match bundled sections' sanitisation model (save-time neutral, output trust to template authors). Pass S still exactly B004/B005/B043/B044. |
| L1 | Low | Fixed | Blocked install screen suppresses intro and item list; renders only blockers and manual setup link. Test: `test_starter_install_blockers_suppress_confirm_and_show_the_create_config_form`. Session-012.md:74 flipped `(closed: phase-2-review)`. |
| L2 | Low | Fixed | `StarterInstaller` gains `targetThemeName()` (target dir via `wp_get_theme(basename, dirname)`) and `installedThemeName()` (reads manifest). Install records `themeName` instead of `stylesheet`. Both `themeDisplayName()` copies (AdminPages, DemoContentHandler) deleted. Tests: manifest shape, targetThemeName logic, removal screen naming. Session-012.md:75 flipped. |
| L3 | Low | Fixed | Remove-mode tab title via `admin_title` filter to `starterRemoveLinkLabel`. No-manifest removal reports `starter_remove_nothing`. Tests: admin-title hook, remove-nothing notice. Session-012.md:76 flipped. |
| L4 | Low | Fixed | `renderPage()` docblock now states three deltas: orphan-skip, config `templatePath` precedence, missing-file error text. Comment only; render logic unchanged. |
| L5 | Low | Fixed | `notOfferedPagePhpProvider` + 4 new rows (wrong-case call, qualified/relative names, function declaration) and symlinked-`page.php` test. All pass at HEAD too (behaviour already correct; regression net added). |
| L6 | Low | Fixed | `install()` records `pagePhp.originalSha1`; `uninstall()` restores only while backup matches `originalSha1`, else leaves both and reports. Test: `test_uninstall_leaves_page_php_and_the_backup_when_the_backup_no_longer_matches_the_original`. |
| L7 | Low | Fixed | Stray `;` in hero CTA annotation (sek-hero.php:79) removed. |
| L8 | Low | Fixed | A3 row `Validated When` cell retargeted from Phase 2 (pds-2-5) to Phase 6 (pds-6-3); Phase 2 evidence remains PHPUnit-only. |
| L9 | Low | Fixed | `session-009.md:76` re-addressed to `[pds-2-2 → docs-site]` (body verbatim). Other four session-009 notes re-carried with proper arrows: `:72/:74` `[pds-2-2 → docs-site]`, `:78` `[pds-2-2 → pds-6-4]`, `:80` `[pds-2-2 → pds-6-2]`. |

## Coordination Notes Disposition

**Closed in place (flipped to `(closed: phase-2-review)`):**
- `session-012.md:74` — L1 fix
- `session-012.md:75` — L2 fix
- `session-012.md:76` — L3 fix

**Re-carried with corrected routing arrows (still open):**
- `session-009.md:72` `[pds-2-2 → docs-site]`
- `session-009.md:74` `[pds-2-2 → docs-site]`
- `session-009.md:76` `[pds-2-2 → docs-site]` (L9 re-address)
- `session-009.md:78` `[pds-2-2 → pds-6-4]`
- `session-009.md:80` `[pds-2-2 → pds-6-2]`
- `session-012.md:72` `[pds-2-5 → docs-site]`
- `session-012.md:73` `[pds-2-5 → pds-6-3]`

**Phase 1 re-carried unchanged (open):**
- `session-001.md:102`, `session-001.md:104`
- `session-002.md:82`, `session-002.md:84`, `session-002.md:86`
- `session-004.md:108`
- `spec.md:171` `ms-6-2` (marketing-site coordination: starter-kit README wp.org URL swap)
- `session-007.md:84`

**Note count:** 15 open coordination notes after Phase 2 review; 3 closed; 8 Phase 1 carried forward.

## Lessons and Templates Applied

**Lessons (total 90; new 1, sharpened 3, weight change 1):**
1. **New**: `wp-insert-post-page-template-rejects-unlisted-template` (weight 2, platform) — `wp_insert_post()` with `$wp_error=true` already inserts the row before rejecting an invalid `page_template`; use `update_post_meta` with `_wp_page_template` instead
2. **Sharpened**: `prefer-escaping-fix-over-annotation` — added reason-audit clause (M1 origin)
3. **Sharpened**: `section-callsites-must-mirror-reconciliations-recursive-descent` — added narrower-visited-set facet (render walk stops at each instance; state delta at callsite)
4. **Sharpened**: `mirror-canonical-persistence-write-not-post-coupled-saver` — cite writes by identifier, not line number
5. **Weight change**: `playwright-concurrent-dispatch-shared-docker-race` 2 → 3 (per reviewer recommendation)

**Template catalogue (10 files changed; 7 recommendations applied):**
1. `config/commands.json` — `sek-preview-payload-capture` snippet uses iframe selector filter
2. `pcp-baseline.md` § 2 — output-shape note with one-liner and owned-row carry check
3. `generator/general.md` § Shell hazards — positive-form separator, host-`php`, container-`rg`
4. `evaluator/php-evaluator.md` — patch round-trip pattern (`git diff --binary` + backup → `git apply -R` → re-run → apply)
5. `evaluator/prompt.md` — same round-trip pattern (never `git stash` in this repo)
6. `evaluator/php-evaluator.md` § State-Bracketed Live Installs — new section + Pass S carry-check snippet
7. `frameworks/praxis/routes/create-plan/SKILL.md` — delegate-target contract read + NO_PRIOR_KNOWLEDGE_TEST checkbox
8. `documentation/deviation.md` § Step 3b — owner-shape format and self-check pattern
9. `documentation/standard.md` § Step 3d — owner-shape register (mirror of deviation.md)
10. `templates/composition-diagram.md` — sync entries (php-evaluator, prompt.md triage, general.md, documentation registers)

## Task Creation: Sub-phase 2.5

The review-fix step created two tasks under a new sub-phase 2.5 (mirrors pds-1.5):

- **`pds-2.5-1`** — Fix: Docs-site content. Edits the nested `docs-site/` repo; owns four routed coordination notes; prompt documents post-review-fix behaviour
- **`pds-2.5-review`** — Phase 2.5 review (review-pipeline). Depends on `pds-2.5-1`

Both `pds-3-1` and `pds-4-1` now also depend on `pds-2.5-review`, advancing it ahead of Phase 3/4 (matches the sub-phase 1.5 pattern). `tasks/index.yaml` `meta.total_tasks` increased from 30 to 32; `meta.phases` includes phase 2.5.

## Diagram Updates

The first-run-install-flow diagram (`.context/praxis/diagrams/architecture/first-run-install-flow.md`) was created at pds-2-5 and updated by the review-fix step's changelog:
- Manifest records `themeName` (target dir's own theme name via `wp_get_theme`)
- Manifest records `pagePhp.originalSha1` (for integrity-checked restore on removal)
- Blocked branch shows only blockers and manual setup (no Confirm)
- Page.php edit not offered when child theme has its own `page.php`
- No-manifest removal that deletes nothing redirects to `starter_remove_nothing`

The diagram remains current with no further updates required. The mermaid markup matches the post-review-fix code state.

## Validation Summary

All gates passed. The review-fix step ran the full validation suite and negative controls (HEAD source → updated files → test → restore → retest to confirm each finding was blocking):

- **PHP tests**: Free 798 (782 + 16 new), Premium 317; pre-existing skip retained
- **Pot check**: msgid-set identity confirmed; .pot diff comment-only
- **Type-check / Lint / Build:free / Build:premium**: all exit 0
- **Playwright spot-check**: Free 25 passed + 2 skipped; Premium 33 passed
- **Plugin Check Pass S**: exactly B004/B005/B043/B044 (baseline)
- **Browser (free, 20 minute state-bracketed matrix)**: install, front-end render, live preview, remove, read-only degrade, child-theme install all succeeded; state dump diff → STATE-IDENTICAL; theme restoration confirmed

## Issues Encountered and Fixed

**Negative control incident (recovered):** During the swap of files to validate negative controls, a first zsh attempt failed before writing (no word-splitting), leaving a directory in the scratchpad. The bash rerun's restore of `StarterInstaller.php` failed. The file was restored from the saved copy, diff stat confirmed identical, and all affected tests rerun green (191 tests) before continuing.

## Next Action

Phase 2 is complete. Update task index to `pds-2-review: passed`, advance `current_phase` to 3, and set `next_task` to `pds-2.5-1` (sub-phase 2.5 precedes Phase 3; pds-3-1 now depends on pds-2.5-review).
