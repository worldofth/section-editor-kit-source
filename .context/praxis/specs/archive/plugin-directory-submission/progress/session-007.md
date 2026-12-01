# Session 007: pds-1.5-review (iteration 1) — Phase 1.5 review (Bootstrap-globals prefixing)

**Task:** pds-1.5-review — Phase 1.5 review  
**Status:** passed  
**Type:** review-fix  
**Completed:** 2026-10-02

## Overview

Phase 1.5 review examined the prefixing remediation applied by pds-1.5-1 (wrap `section-editor-kit.php` bootstrap in `sek_bootstrap()`, repair `sek()` under wp-cli, sweep all globals reads for correctness). The review reported 3 low findings covering docblock clarity, plan documentation, and prose accuracy. The human approved all findings for remediation and accepted every reviewer recommendation on the sign-off points (AVL, theme-facing prefix placement, `sek()` null guard). Review-fix applied all three findings inline, added a new lesson on plugin main-file scope rules, and updated three template catalogue entries plus the composition diagram. All validation gates (build, test, Plugin Check, browser, wp-cli probe) passed without behaviour change. The phase is now clean and advances to Phase 2.

## Review Findings and Remediation

The review identified 3 low findings spanning docblock clarity, documentation placement, and comment accuracy:

- **L1 (Low):** `sek()` has no contract docblock, and the `sek_extension_registry()` docblock wrongly claims `sek()` "keeps the call site total". Fixed by documenting `sek()` with its actual contract (returns the one `SectionRenderer` that `sek_bootstrap()` wires into `SectionRenderService`, available once the plugin file loads, deliberately no fallback); amended the sibling sentence to correctly state that the registry "mirrors the shape" but its empty fallback is registry-specific. Also documented `sek_bootstrap()` with the firing window (once at file bottom) and the re-call danger (double-registration). File: `site/web/app/plugins/section-editor-kit/section-editor-kit.php` lines 33–50.

- **L2 (Low):** The `sek*` rationale lived only in a coordination-note register token and would surface only after submission (at pds-6-2 read). Fixed by adding a lettered runbook block to `project-plan.md` § pds-6-2 carrying the rationale and the corrected inventory of six global functions: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). The block cites the coordination-note token and the pcp-baseline, lists consumer files, and arms pds-6-2 with a re-verification command.

- **L3 (Low):** Two prose comments contradicted reality. Fixed: `PostMeta.php:17–18` now correctly says "use this injected instance" (it *is* one); `starterkit-classic/inc/helpers.php:5–12` now correctly says `sek()` is defined in `section-editor-kit.php`, and clarifies that `sek_text()` / `sek_compose_shortcode_value()` are in `includes/helpers.php`.

All findings were comment-only or documentation-only (no behaviour change). The review-fix included a code-move parity proof: `git diff -w` showed only the wrapper and comment edits, and a whitespace-tolerant registration extraction diff confirmed identical counts (26 = 26 lines).

## Sign-Off Points Accepted

- **AVL:** accepted. No row flipped; correct for sub-phase 1.5 (the spec's Assumption Validation Log has no row targeting this phase).
- **Theme-facing prefix placement:** accepted. The rationale is now anchored in `project-plan.md` § pds-6-2 (L2 fix) per the reviewer's recommendation, with the corrected six-function inventory and consumer details.
- **`sek()` null guard:** no guard; documented the contract in a docblock instead (L1 fix), per reviewer recommendation. The window is effectively unreachable (only during plugin file execution before line 90, where no production code runs `sek()`), and a guard would either break instance identity or only reword a fatal case.

## Human Decisions

The human approved all code findings for remediation ("code fix all") and confirmed every sign-off point and all lessons and template recommendations ("lessons and templates approve"):

- **Code findings:** REQUEST_CHANGES — fix all (L1, L2, L3).
- **Lessons:** Approve the new lesson `plugin-main-file-is-not-global-scope` (weight 2, category platform).
- **Templates:** Approve all three recommendations (anchored global-reader sweep in `generator/refactor.md`; code-move parity proof in `evaluator/prompt.md`; mechanical AVL-existence test in `documentation/standard.md`).

## Remediation Applied

Review-fix applied all three findings inline and completed the lesson and template catalogue updates:

**Code changes (comment and documentation only):**
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php`: L1 fix (two docblocks + one clarifying sibling sentence)
- `site/web/app/plugins/section-editor-kit/includes/PostMeta.php`: L3 fix (comment clarification)
- `site/web/app/themes/starterkit-classic/inc/helpers.php`: L3 fix (comment provenance and function clarification)
- `.context/praxis/specs/plugin-directory-submission/project-plan.md` § pds-6-2: L2 fix (new "Reviewer-facing rationale" block with corrected six-function inventory and consumer details)

**Lesson additions:**
- `.context/praxis/lessons/plugin-main-file-is-not-global-scope.md` (new) — documents the scope-shift rule: plugin main files run at global scope only on web requests, and at function scope under wp-cli, PHPUnit bootstrap, and `plugin_sandbox_scrape()`, so `global $x` reads return `null`. Rule: wire services in one prefixed bootstrap function, publish through explicit `$GLOBALS` slots, pin with PHPUnit.
- `.context/praxis/lessons/index.yaml` updated: `total_lessons` went from 88 to 89; new entry appended.

**Template catalogue updates:**
- `.context/praxis/templates/generator/refactor.md`: anchored PHP global-reader sweep `rg -n '\bglobal\s+[^;]*\$<name>\b|\$GLOBALS\[.<name>.\]'` added to "Verify removal is complete", with the false-positive explanation and pds-1.5-1 evidence.
- `.context/praxis/templates/evaluator/prompt.md`: added item 4 (code-move parity proof: `git diff -w` + whitespace-tolerant registration extraction diff with counts), renamed intro from "three-part profile" to "items 1-3, plus item 4 for code-move refactors", clarified the trailing check.
- `.context/praxis/templates/documentation/standard.md` Step 3a: replaced the judgement-call skip with a mechanical `rg -n 'Assumption Validation Log' {spec_path}/spec.md` test, cites the pds-1.5-1 misread.
- `.context/praxis/templates/composition-diagram.md` updated: three subsection descriptions now mention the new patterns with "As of the pds-1.5-review update" labels.

All edits are in the main repo; the theme is monorepo-tracked (not a nested repo).

## Validation Summary

All gates passed on the final tree (comment-only edits + plan documentation; no behaviour change):

- `make test`: 676 free / 317 premium (pre-existing baseline counts, identical)
- `make check-pot`: pass
- `npm run type-check`: pass
- `npm run lint`: pass
- `npm run test -- --run`: 135 files, 2123/2123 pass
- `npm run build:free` / `build:premium`: pass, `git status --short` shows only the edits + pre-existing review artefacts, no build residue
- wp-cli `sek()` probe: both sites printed `SEK\SectionRenderer` / `SEK\ExtensionRegistryImpl` / `bool(true)` (`sek() === sek()`)
- Plugin Check Pass S: exactly 4 findings (B004, B005, B043, B044), nothing new
- Browser render guard (narrow): `/starterkit-showcase/` on both sites returned HTTP 200, rendered 12 (free) / 14 (premium) sections, 0 errors/warnings/notices, `</body>` present

## Coordination Notes

Eight open notes re-carried from earlier sessions; one was updated by the review-fix:

1. `COORDINATION-NOTE (closed: pds-3-1): [pds-1-1 → pds-3-1]` — pcp-baseline 3 strip rows (B004, B005, B044) must be excluded at packaging
2. `COORDINATION-NOTE (closed: pds-4-2): [pds-1-1 → pds-4-2]` — B043 readme.txt needs tested_upto update before submission
3. `COORDINATION-NOTE (closed: pds-3-1): [pds-1-2 → pds-3-1]` — .map sourcesContent cleanup at packaging
4. `COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2]` — pro-only denylist entries for packaging checker
5. `COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2]` — placeholder-URL allowlist entries for packaging checker
6. `COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6]` — Plugin Check annotations verified at dev time; Phase 5 confirms at distribution time
7. `COORDINATION-NOTE (closed: merged into the session-033 closure token): [ms-6-2]` (inbound from marketing-site spec) — starter-kit README wp.org URL swap, re-carried to Phase 6
8. `COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2]` — **UPDATED TEXT:** the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix. It is now anchored as a block in `project-plan.md` § pds-6-2 (added by pds-1.5-review review-fix L2) with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2 (consumed by pds-6-3).

Self-grep verification: 8 open notes recorded (7 re-carried unchanged, 1 re-carried with corrected text per review-fix handoff).

## Lessons Applied

The new lesson `plugin-main-file-is-not-global-scope` was applied to codify the pds-1.5-1 learning and inform future refactors.

## Phase Completion

Phase 1.5 is now complete. Sub-phase tasks pds-1.5-1 and pds-1.5-review both passed. Current phase advances to 2. Next task: pds-2-1 (no dependencies; first task in Phase 2).
