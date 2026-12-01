# Session 029 — sba-7-review Review-Fix (Phase 7: Voice Pass)

**Type**: review-fix
**Task**: sba-7-review (Phase 7 review remediation)
**Status**: passed
**Date**: 2026-07-14

## Scope

Executed the recorded human-decision scope (`handoffs/human-decision-result-1.md`): code findings — fix all severities; lessons — approve all; templates — approve all. Findings drawn from `reviews/phase-7-review.md`.

## Findings Addressed

- **H1 (High)** — Three premium e2e specs located the add-section button by its pre-rename `/add component/i` regex locator. Updated the locator to `/add a section/i` (and renamed the local variable `addComponentButton` → `addSectionButton`) in `tests/e2e/premium/kitchen-sink.spec.ts`, `spot-check-live-preview-fragment-update.spec.ts`, and `spot-check-relational-dropdown-data-refresh.spec.ts`. sba-7-1 had renamed the button copy to "Add a section"; the specs now assert the shipped value.
- **H2 (High)** — `tests/e2e/free/migrations-per-page.spec.ts:384` hardcoded the pre-rewrite migration-failure toast. Updated `expectedToastText` to the store-driven copy `"Migration failed: target field \`nonexistent_path\` isn't in the current config, so the value stays where it was."` (top-level migration → no section-context suffix; switched to double-quote delimiter to carry the apostrophe in "isn't"). Traced the string via `useMigrationFailureDrain.ts` → `editorStrings.migrationFailedTargetMissing(sectionContext, to)`; the migration at spec line 362 is `{ from: ifm_migrate_fail, to: nonexistent_path }` with empty `sectionPath`, so the rendered toast carries no `in section` clause.
- **M1 (Medium)** — sessions 027 and 028 falsely stated spec.md "has no Assumption Validation Log section." Corrected both AVL-audit blocks to reflect the real log (A1–A8, spec.md lines 59–71): A1–A5 and A8 Confirmed/Validated, A6/A7 Pending as Phase 8 live-render instruments, no row closes this copy-only phase. Matches session-026's correct disposition.
- **L1 (Low)** — no change needed. Verified the sba-7-2 index `deviations` array (2 budget-counted rows) diverging from the handoffs' 6 rows is a deliberate convention (index tracks budget-counted deviations only); the load-bearing `cannotSaveAlert` Phase-8 observation survives into session-028:146 where sba-8-1 will find it. The review deemed the convention correct; a "fix" that added the Phase-8-bound observations as rows would break index-convention consistency.
- **L2 (Low)** — no change needed. `formatFailureReason`'s raw-reason default branch is a deliberate forward-compat fallback; only `target-missing`/`target-is-array` are emitted by the v1 runner, so the raw-string path is unreachable. This is the template's explicit "code path does not exist yet" exclusion — fixing it would mean adding a formatted case for a reason code that does not exist. Flagged for the next reason-code addition.

## Lesson Changes Applied (Decision 2 — approve all)

- **New lesson** `string-rename-breaks-value-asserting-e2e-specs` (category testing, weight 3): wrote `lessons/string-rename-breaks-value-asserting-e2e-specs.md`, appended the index entry, incremented `total_lessons` 66 → 67. Captures the H1/H2 root class (value-asserting e2e specs break on a rename even when un-diff-touched; sweep by changed-value substring, not diff-touched files or source-form literals).
- **Wire-contract exemption note**: added a "Disposition classes" paragraph to `lessons/sweep-table-in-handoff.md` naming `exempt-wire-contract` / `exempt-code-surface` as first-class sweep-table dispositions (Section 2's optional note; the review recommended against a new lesson).

## Template Catalogue Changes Applied (Decision 3 — approve all)

- **Rec 2 (high)** — `templates/evaluator/prompt.md`: added a "Dispatch-Set Determination: Changed-Value Substring Sweep" subsection to the Playwright-Dispatch Variant. Replaces the diff-touched-file / source-form-literal dispatch trigger with a whole-`tests/e2e/`-tree substring sweep of changed string values (placeholders stripped, regex-locator stems searched), forcing a dispatch of every matched spec and overriding "no e2e-asserted string changed" skips.
- **Rec 3 (low)** — `templates/documentation/deviation.md`: rewrote Step 3a's opening to require confirming AVL presence by reading spec.md before recording "no AVL section," and to record the explicit per-phase disposition ("no row closes this phase; A_n accrues/does not") rather than skipping on an absence claim.
- **Rec 1 (low)** — `templates/composition-diagram.md`: added a voice-rewrite-over-stores catalogue-note under the `strings-extraction.md` selection guidance (do NOT create `generator/voice-rewrite.md` yet — first instance, below the three-instance threshold; cite sba-7-2's reshape as the reference shape). Folded in the glyph-vs-prose punctuation-discriminator one-off note (Section 2, below codification threshold).
- **Composition-diagram sync**: no template file was created, renamed, or removed. Rec 2/3 changed existing templates' internal content without altering their purpose/applicability, so no subsection or Template Reference entry changed. Rec 1 is itself a note added to composition-diagram.md. Catalogue reviewed; no further sync needed.

## Validation

- type-check (`npm run type-check`): PASS (exit 0)
- lint (`npm run lint`): PASS (exit 0)
- Bundle freshness: confirmed the shipped bundles already render the new strings (premium `dist/assets/main-CJ0UMhM-.js` carries "Add a section"; free `dist/assets/main-B5t2j_vv.js` carries the new toast stem; old toast copy absent). No source string changed in this fix — only test/doc/template files — so no rebuild was required.
- Playwright `spot-check-free` (full run): **25 passed / 2 skipped / 0 failed** — H2 test (IFM-M2 target-missing toast) now green.
- Playwright `spot-check-premium` (full run): **33 passed / 0 failed** — the three H1 specs now green (previously 30 passed / 3 failed).
- Post-fix re-sweeps clean: no `add component` / old-toast literals remain in `tests/e2e/`; no "no AVL section" claims remain in sessions 027/028. No mu-plugin residue after either dispatch.

Vitest / PHPUnit / CLI unaffected (no `src` / plugin PHP / CLI source touched); the only test surface this fix moved is Playwright, now green on both projects.

## Disposition Shifts

- **Reinforced**: `test-failures-never-out-of-scope` (w5) — the red phase-exit Playwright gate was the fail driver; both projects now green. `string-rename-breaks-value-asserting-e2e-specs` (new) — the H1/H2 class is now codified as both a lesson and an evaluator-template dispatch rule.
- **New**: value-asserting e2e specs must be swept by changed-value substring, not by diff-touched files — now the canonical Playwright-Dispatch trigger.

## Recommendation

Non-trivial remediation (four spec surfaces + three template edits + a new lesson). Recommend a re-review confirming the clean full Playwright run and the applied lesson/template changes.
