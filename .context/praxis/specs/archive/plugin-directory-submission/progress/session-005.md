# Session 005: pds-1-review (iteration 1) — Phase 1 review (Compliance cleanup)

**Task:** pds-1-review — Phase 1 review  
**Status:** passed  
**Type:** review-fix  
**Completed:** 2026-10-02

## Overview

Phase 1 review examined the three acceptance-criterion slices (no hard-gate upsell hits, no CDN font loads, no error_log calls) across the free and premium plugins, and confirmed all three slices are MET with enumerated domains. The review reported 1 medium and 5 low findings, all resolved by the review-fix step. The human approved all findings for remediation and accepted every reviewer recommendation on the sign-off points (AVL, prefixing, escalated findings, map residue). Plugin Check re-runs confirmed the baseline-only outcomes: 3 ERROR / 1 WARNING (all owned by later phases). The phase is now clean and moves to Phase 1.5 (bootstrap-globals prefixing).

## Review Findings and Remediation

The review identified 6 findings spanning code, test corrections, and documentation updates:

- **M1 (Medium):** `add_submenu_page(null, …)` raises PHP 8.1+ deprecations on every admin request. Fixed by passing `'options.php'` as the parent instead, preserving hook names and menu state. Both free (`AdminPages.php:82-95`) and pro (`AdminPages.php:83-96`) were updated. New tests confirm the fix and that the page title resolves. Browser verification showed 0 notices after the fix, where HEAD showed 3 deprecations.

- **L1 (Low):** `PostMeta::save()` stores a JSON scalar verbatim for users without `unfiltered_html`. Fixed by rejecting non-array bodies for those users (the existing value is kept). The B045 `phpcs:ignore` reason was tightened to clarify the per-field sanitisation. New tests cover both the negative (scalar rejection) and positive (admin untouched) paths.

- **L2 (Low):** Template-path exception was double-escaped (throw `esc_html` + catch `htmlspecialchars`). Fixed by using `esc_html` at the catch site. New test runs a path with `&`, `"`, `<`, `>` characters through the classic branch end-to-end and confirms single-encoding only.

- **L3 (Low):** `$initialValues` fallback became `''` instead of `'{}'` when `wp_json_encode` fails. Fixed with a `?: '{}'` ternary. New test feeds `INF` to force `wp_json_encode` to return `false` and verifies the hidden input contains `value="{}"`.

- **L4 (Low):** Three factual slips in `progress/session-004.md` were corrected: "packaged artifact" → "dev tree", "validates A6 exclusively" → clarified that Phase 1 produces evidence only, and A7's validating phase corrected to "wp.org human review gate (pds-6-3)".

- **L5 (Low):** Two coordination notes in `progress/session-001.md` marked as resolved in this phase were flipped to `(closed: phase-1-review)`: `[pds-1-1 → pds-1-4]` and `[pds-1-1 → pds-1-3]`.

Every finding had a negative-control test to confirm it failed against HEAD before the fix.

## Deviations and M1 Details

**Deviation from the literal M1 fix.** The reviewer recommended passing `''` as the parent, but browser verification revealed this leaves the page title unresolved (`get_admin_page_title()` returns `null` because `$admin_page_hooks['']` has no entry, leading to `strip_tags(null)` in core). The fix uses `'options.php'` instead, which has no top-level menu entry (so the page stays hidden), restores `get_admin_page_parent()` to return a non-empty value (so the title resolves), and preserves hook names (`admin_page_<slug>` still works). Browser checks showed the free and premium pages now render titled with 0 notices and all Help tab + menu state intact.

## Human Decisions

The human approved all code findings for remediation ("fix all — M1, L1, L2, L3, L4, L5") and confirmed every sign-off point:

- **AVL validation:** accepted. No row flipped in the spec; dev-tree A6 evidence now exists (39 honoured annotations on ERROR-type findings including B039/B040 fixed via `%i` rather than annotated).

- **Prefixing:** accepted for now, with a small rename task planned for the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta`, siblings). This became sub-phase 1.5 (pds-1.5-1 + pds-1.5-review) before Phase 2. Theme-facing `sek()` / `sek_text()` / `sek_docs_url()` are not renamed; left to the wp.org review with a prepared rationale (public theme API).

- **Map residue:** informational; enforcement stays at packaging (pds-3-1 strip, pds-3-2 guard).

- **Escalated findings:** none presented; none to confirm.

- **D1 (pds-1-4, 8 msgids → numbered placeholders):** confirmed as-is (reviewer recommendation stands).

- **Lessons and templates:** approved all four lesson actions and all six template recommendations.

## Sub-phase 1.5 Created

The prefixing sign-off point triggered the Task Creation Path. Two new tasks were scaffolded in `tasks/index.yaml`:

- **pds-1.5-1:** Fix bootstrap globals by wrapping `section-editor-kit.php` wiring in `sek_bootstrap()` and repairing `sek()` under wp-cli. Includes a reader sweep across both plugins, themes, mu-plugins, docs-site, and commands.json, plus a regression test and hook-parity table.

- **pds-1.5-review:** Phase 1.5 review of the bootstrap-globals prefixing. Both tasks carry dependencies: pds-1.5-1 depends on pds-1-review; pds-1.5-review depends on pds-1.5-1. The pds-1.5-review task was added as a dependency of pds-3-1 (packaging must include the rename) and pds-review-full (spec-level review).

Meta fields updated: `meta.phases` gained phase 1.5 entry; `meta.total_tasks` went from 28 to 30.

## Remediation Applied

The review-fix step applied all six findings inline and completed all four lesson and six template recommendations:

**Code changes:**
- Free/pro `AdminPages.php`: M1 fix (parent parameter)
- Free `PostMeta.php`: L1 fix (reject non-array for non-admin users)
- Free `SectionRenderService.php`: L2 fix (single `esc_html` at catch)
- Free `AdminPages.php`: L3 fix (ternary fallback)
- Free/pro test files: 7 new tests covering M1, L1, L2, L3, and negative controls

**Metadata updates:**
- `progress/session-001.md`: L5 token flips (2 notes)
- `progress/session-004.md`: L4 corrections (3 factual slips)
- `.context/praxis/lessons/index.yaml`: 2 new lessons added, 2 sharpened (total_lessons 86 → 88)
- `.context/praxis/lessons/{phpcs-ignore-on-the-reported-line,prefer-escaping-fix-over-annotation}.md`: new files
- `.context/praxis/lessons/{bundle-rebuild-precondition-for-typescript-regressions,negative-enqueue-assertion-discipline}.md`: sharpened with new paragraphs and updated summaries
- `.context/praxis/templates/`: 6 files updated (composition-diagram, php-evaluator, general, phase-review, two documentation files) + `.frameworks/praxis/routes/create-next-tasks/SKILL.md`

**Tasks created:**
- `tasks/pds-1.5-1.md` (context file) + full folder hierarchy
- `tasks/pds-1.5-1/` and `tasks/pds-1.5-review/` with prompt sets, manifest, handoffs index

All validations passed: `make test` (674 free / 317 premium, 0 Deprecated notices vs. 24 pre-fix), `make check-pot` (green), type-check, lint, both builds, Plugin Check Pass S (3 ERROR / 1 WARNING, unchanged), and browser verification (M1 pages titled, no notices, Help tab present).

## Coordination Notes

Seven open notes re-carried from earlier sessions:

1. `COORDINATION-NOTE (closed: pds-3-1): [pds-1-1 → pds-3-1]` — pcp-baseline 3 strip rows (B004, B005, B044) must be excluded at packaging
2. `COORDINATION-NOTE (closed: pds-4-2): [pds-1-1 → pds-4-2]` — B043 readme.txt needs tested_upto update before submission
3. `COORDINATION-NOTE (closed: pds-3-1): [pds-1-2 → pds-3-1]` — .map sourcesContent cleanup at packaging
4. `COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2]` — pro-only denylist entries for packaging checker
5. `COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2]` — placeholder-URL allowlist entries for packaging checker
6. `COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6]` — Plugin Check annotations verified at dev time; Phase 5 confirms at distribution time
7. (inbound note from another spec, ref: [ms-6-2])

One new note created by the human's Prefixing decision:

8. `COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2]` — wp.org submission runbook must prepare the reviewer-facing rationale for keeping the theme-facing `sek()` / `sek_text()` / `sek_docs_url()` names (public theme API; renaming breaks every theme), per the pds-1-review human decision

Self-grep verification: 8 open notes recorded (7 re-carried, 1 new).

## Lessons Applied

Review-fix applied the following lessons throughout remediation:

- **test-failures-never-out-of-scope:** both the pre-existing `add_submenu_page(null)` deprecation chain and pro deprecations were fixed (not passed through), and the M1 deviation was validated with browser checks to confirm the fix meets the goal.
- **handoff-runtime-read:** review-fix located every source file by identifier and performed live reads to verify line numbers (e.g., PostMeta.php after prior edits).
- **negative-enqueue-assertion-discipline (and new style):** every new test was written with a negative control that failed against HEAD before applying the fix.

## Validation Summary

All gates passed on the final tree:

- `make test`: 674 free (was 668; +6) / 317 premium (was 316; +1), 0 Deprecated notices (was 24). Pre-existing core notices only (10 `wp_is_block_theme` from install subprocess).
- `make check-pot`: pass, no translatable strings changed.
- `npm run type-check` / `npm run lint`: pass.
- `npm run test -- --run`: 135 files, 2123/2123 pass.
- `npm run build:free` / `build:premium`: pass, builds identical to review state.
- Plugin Check Pass S: 3 ERROR / 1 WARNING (unchanged; all owned by pds-3-1 and pds-4-2).
- Browser (free sek-config-edit, premium sek-config-edit + dashboard): titled, 0 notices, Help tab present, menu state intact.

## Next Step

Phase 1 passes; current_phase advances to 1.5. The next task is pds-1.5-1 (bootstrap-globals prefixing), which unblocks Phase 3 packaging. A sub-phase review (pds-1.5-review) will follow before Phase 2 begins.
