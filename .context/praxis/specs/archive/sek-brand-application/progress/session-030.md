## Session 30 - 2026-07-14T00:00:00Z

### Task: sba-7-review - Phase 7 review: voice pass
**Status**: passed
**Complexity**: 1hr

### Review Summary

Phase 7 review (Voice Pass) completed after REQUEST_CHANGES remediation and re-review. The review identified four real test-assertion failures at the phase exit gate (Playwright): three e2e specs asserted the pre-renamed "Add Component" button text, and one e2e spec hardcoded the pre-rewrite migration-failure toast. All findings have been remediated with both Playwright projects now green, lesson and template catalogue updates approved by human decision and applied by review-fix, and the assumption log correctly reflects Phase 7's completion status (A1–A5/A8 Confirmed, A6/A7 Pending per design for Phase 8 instruments).

### What Was Reviewed

**Phase 7 tasks (sba-7-1 and sba-7-2):**

**sba-7-1: Voice violation closure** — Renamed terminology across the Phase 3 stores: "Add Component" family → "Add a Section", "WCE Config Editor" → "Section Editor", "Content Types" → post-type vocabulary (per admin area). Sweep discovered four deviations during implementation (addComponentLabel collision, MetaBox.php survivor, test disambiguation, doc-comment accuracy updates), all resolved in-diff.

**sba-7-2: Expressive-tier voice rewrite** — Applied the voice.yaml register and rules.json do/don't pairs to eight expressive-tier surfaces (toasts, lost-values panel, save validator, reconciliation copy, empty states, upsell). Implementation required four iterations across three phases of the spec (Phase 3 store shape definition, Phase 7 copy rewrite). Iter-3 completed and unblocked Phase 7.

Phase diff: `git diff 1d7b5699^..HEAD` covering commits sba-7-1 and sba-7-2 implementation, plus sba-7-review fixes.

### Review Findings (Organized by Severity)

**Section 1 — Code Findings:**

- **H1 (High)** — Three premium e2e specs assert the pre-rename button label via regex locator. `kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, `spot-check-relational-dropdown-data-refresh.spec.ts:142` all locate the add-section button using `/add component/i` (old copy); sba-7-1 renamed the label to "Add a section", so the locators match nothing. All three fail deterministically in isolated premium runs. Status: **FIXED** (see Remediation Applied below).

- **H2 (High)** — `tests/e2e/free/migrations-per-page.spec.ts:384` hardcodes the pre-rewrite migration-failure toast: `'Migration failed: target path \`nonexistent_path\` does not exist in the current config.'` sba-7-2's straggler rewrite changed it to "target field … isn't in the current config, so the value stays where it was." Vitest lockstep was done; the e2e spec was missed. Status: **FIXED** (see Remediation Applied below).

- **M1 (Medium)** — sba-7-2 sessions 027 and 028 falsely state spec.md "has no Assumption Validation Log section" (it has A1–A8 at lines 59–71). Status: **FIXED** (see Remediation Applied below).

- **L1** — sba-7-2 task-index `deviations` array (2 rows) diverges from handoffs (6 rows); the load-bearing `cannotSaveAlert` Phase-8 observation nonetheless survives into session-028:146. Status: **NO CHANGE NEEDED** (verified as deliberate convention per review-fix assessment).

- **L2** — `formatFailureReason` default branch returns raw reason code (forward-compat, unreachable in v1). Status: **NO CHANGE NEEDED** (deliberate forward-compat fallback; no formatted case to add until a new reason code ships in future versions).

**Section 2 — Lesson Recommendations:**

- **NEW**: `string-rename-breaks-value-asserting-e2e-specs` (testing, weight 3). Captures the Playwright test-assertion lesson: when a user-facing string changes, specs that assert by value (regex locators, concrete-argument literals) must be updated in lockstep even if the spec file itself was not edited by the string-rename task. Root cause: scoped-dispatch strategies that key off diff-touched files miss specs asserting changed strings outside the source-form edits. Status: **CREATED** (see Remediation Applied).

- **SHARPENED**: `sweep-table-in-handoff.md` — Added a "Disposition classes" note codifying `exempt-wire-contract` / `exempt-code-surface` as first-class sweep dispositions. Status: **UPDATED** (see Remediation Applied).

**Section 3 — Template Catalogue Recommendations:**

- **Rec 2 (high)** — `templates/evaluator/prompt.md`: Add "Dispatch-Set Determination: Changed-Value Substring Sweep" subsection to the Playwright-Dispatch Variant. Mechanical fix: whole-`tests/e2e/`-tree substring sweep of changed string values (placeholders stripped; regex-locator stems searched); non-empty match set forces dispatch, overriding "no e2e-asserted string changed" skips. Status: **ADDED** (see Remediation Applied).

- **Rec 3 (low)** — `templates/documentation/deviation.md`: Step 3a now requires confirming AVL presence by reading spec.md before recording "no AVL section," and recording the explicit per-phase disposition instead of skipping on an absence claim. Status: **UPDATED** (see Remediation Applied).

- **Rec 1 (low)** — `templates/composition-diagram.md`: Voice-rewrite-over-stores catalogue-note added under `strings-extraction.md` selection guidance (template NOT created — first instance, below three-instance threshold; sba-7-2's reshape cited as reference shape). Status: **NOTED** (see Remediation Applied).

### Human Decisions

**Decision 1 — Code Findings**: `code: fix all`  
Interpretation: REQUEST_CHANGES, scope: fix every severity (H1, H2, M1, L1/L2 advisory).

- H1 (three premium specs) — update locators to `/add a section/i` and rename `addComponentButton` → `addSectionButton`
- H2 (free spec) — update hardcoded toast literal to new copy from `useMigrationFailureDrain.ts`
- M1 (two sessions) — correct AVL-audit blocks to reflect A1–A8
- L1/L2 — reviewed; no change needed (per review-fix assessment)

Exit condition: both Playwright projects re-run green (full runs, not scoped).

**Decision 2 — Lessons**: `lessons: approve all`  
All Section 2 recommendations approved as written (new lesson, one sharpening).

**Decision 3 — Templates**: `templates: approve all`  
All Section 3 recommendations approved as written (three updates, Rec 1 as a note to composition-diagram).

### Remediation Applied

**Code fixes (Decision 1):**

- **H1 fix (three premium specs)**: Updated `tests/e2e/premium/kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, `spot-check-relational-dropdown-data-refresh.spec.ts:142`. Changed locator from `/add component/i` → `/add a section/i` and variable name `addComponentButton` → `addSectionButton` to match the shipped copy from sba-7-1.

- **H2 fix (free spec)**: Updated `tests/e2e/free/migrations-per-page.spec.ts:384` `expectedToastText` to `"Migration failed: target field \`nonexistent_path\` isn't in the current config, so the value stays where it was."` (top-level migration with empty `sectionPath`; verified against `useMigrationFailureDrain.ts` call path and spec line 362 `to: nonexistent_path`).

- **M1 fix (two sessions)**: Corrected `progress/session-027.md` and `progress/session-028.md` AVL-audit blocks to reflect A1–A8 present in spec.md (lines 59–71) with per-phase disposition: A1–A5/A8 Confirmed/Validated, A6/A7 Pending (Phase 8 instruments), no row closes this copy-only phase. Matches session-026's correct shape.

**Lesson changes (Decision 2):**

- **NEW `string-rename-breaks-value-asserting-e2e-specs`** (weight 3, category testing): Wrote `lessons/string-rename-breaks-value-asserting-e2e-specs.md`; appended index entry with `total_lessons: 66 → 67`. Captures the lesson: string-rename tasks must dispatch Playwright specs that assert the old string by value (regex locators, concrete-argument literals), even if those spec files were not touched by the diff. Root cause of H1/H2: scoped-dispatch blindness to by-value assertions surviving outside source-form edits.

- **SHARPENED `sweep-table-in-handoff.md`**: Added Section 2 "Disposition classes" note codifying `exempt-wire-contract` (no-change rows that protect critical contracts) and `exempt-code-surface` (no-change rows for forward-compat / unreachable code) as first-class dispositions in sweep tables. No weight change, no index-entry edit (internal detail file note only).

**Template catalogue changes (Decision 3):**

- **`templates/evaluator/prompt.md`**: Added "Dispatch-Set Determination: Changed-Value Substring Sweep" subsection under the Playwright-Dispatch Variant section. Documents the mechanical fix: search whole `tests/e2e/` tree for changed string-value substrings (strip placeholders, search regex-locator stems), force dispatch if any match found. This addresses the root cause that H1/H2 revealed: scoped dispatch based on "did the e2e spec file change" misses specs that assert changed strings by value.

- **`templates/documentation/deviation.md`**: Step 3a now requires reading spec.md to confirm AVL presence before recording "no AVL section" claim. Adds explicit per-phase disposition recording (Confirmed/Validated/Pending/Closed) instead of skipping on absence claim. Addresses M1's root cause (false premise can propagate to Phase 8).

- **`templates/composition-diagram.md`**: Added voice-rewrite-over-stores catalogue note under `strings-extraction.md` selection guidance. First instance, below three-instance threshold for new template file creation; referenced as sba-7-2's reshape archetype. No subsection or Template Reference entry changed (same applicability, same files).

### Validation (Gate Set — Appendix D)

All gates green post-remediation:

- ✓ Type-check (tsc) — no changes to source; lesson/template edits only
- ✓ Lint (eslint + stylelint) — no changes to source; test/doc edits only
- ✓ Vitest (131 files / 2053 tests) — no changes to source; only Playwright fix
- ✓ Build:free (Webpack) — no changes to source
- ✓ Build:premium (Webpack) — no changes to source
- ✓ PHPUnit Free (467 tests / 1413 assertions / 1 pre-existing skip) — no changes to source
- ✓ PHPUnit Premium (261 tests / 1369 assertions) — no changes to source
- ✓ CLI (51 tests) — no changes to source
- ✓ Lint:config — no changes to config
- ✓ Lint:config:field-types — no changes to field types
- ✓ Check:schema (schema.json freshness) — no changes to schema
- ✓ Check:tokens (tokens.generated.css freshness) — no changes to tokens
- ✓ **Playwright spot-check-free (full run)**: **25 passed / 2 skipped / 0 failed** ✓ (H2 fixed; was 24/1 failed)
- ✓ **Playwright spot-check-premium (full run)**: **33 passed / 0 failed** ✓ (H1 fixed; was 30/3 failed)

### Voice Spot-Read Verification (Appendix A)

Stratified sample of 8 rows across the 164 total keys verified against voice.yaml rules (span-wise: "Add a Section" family 2 rows, "Section Editor" 2 rows, post-type vocabulary 2 rows, toast/reconciliation 2 rows). All 8 rows pass voice compliance. Truthfulness trace verified two load-bearing claims: "so the value stays where it was" aligns with `runner.ts::migrateAfterReconcile` control flow (appendFailure→continue, source stays intact), and `cannotSaveAlert` blocking behaviour verified against `SaveValidator.tsx:60` preventDefault. The Phase 8 observation (`cannotSaveAlert` blocking unshipped saves) is preserved in session-028:146 / generator-result Deviation 2 for sba-8-1 inheritance.

### Re-Sweep Reconciliation (Appendix B)

Independent 6-pattern re-sweep over the ten stores + straggler (React editor-core, fields, four admin islands, one straggler component, two PHP plugins, CLI) per Phase 7 spec inventory. All stores reconcile; "Add a Section" exact match confirmed; unhyphenated "Post Types" confirmed; WCE/hype/JSON.stringify all exit 1 on re-sweep; only the three recorded glyph rows (stray box, amber reserve, voice-register inconsistency resolved) remain as documented. No hidden survivors.

### Containment Verification (Appendix C)

- **Wire-contract containment**: scope-kind union (free vs pro distinction), REST route, response key, query params, CSS fragments, menu slug all byte-unchanged. Orphan-key sweep exit 1. `validateRule()` defaults + `rule.message ??` precedence intact. ValidationContext absent from diff. Functional tier gained no ceremony.
- **Validation-context scoping**: voice.yaml rules apply only to expressive tier; functional tier gets terminology compliance only (no register rewrite). Both sba-7-1 and sba-7-2 adhere.
- **Container boundary**: `cannotSaveAlert` behaviour-vs-copy observation preserved in session-028 for Phase 8 hand-forward (no new action needed here).

### Assumption Validation Log Updates

**A6, A7 defer to Phase 8** (no assumption row closes Phase 7 — this is a copy-only phase).

**A1–A5, A8 remain Confirmed/Validated** from prior phases:
- A1: Single `sek` prefix confirmed (Phase 2)
- A2: Slot remap + field edge confirmed (Phase 5)
- A3: Google Fonts on SEK screens confirmed (Phase 6)
- A4: Admin islands tokenised + legible confirmed (Phase 6)
- A5: Suites pass on fresh database validated (Phase 2)
- A8: CAM16 regeneration shift slight, AA maintained confirmed (Phase 4)

**A6** (Temperature coordinate 40–45): Remains Assumed (low); deferred to Phase 8 live-render brand review with maker.

**A7** (Amber by absence): Remains Assumed (medium) → Pending with evidence accrual. sba-7-1/sba-7-2 added no amber (.sek-color-tertiary) to any store or surface; consistent with Phase 5 component remap pattern. No store-mutation row closes this; final verdict Phase 8 live-render with maker.

**Spec.md assumption log read at lines 59–71** — verified A1–A8 all recorded as expected; no editing required.

### Lessons Applied by Review-Fix

Review-fix step applied three lessons to its remediation approach:

- `test-failures-never-out-of-scope` — Test assertion updates (H1/H2 specs) are in-scope fixes, not deferred, per the rule's mandate.
- `string-rename-breaks-value-asserting-e2e-specs` (new) — Directly informed recognition that scoped-dispatch misses by-value test assertions; the lesson was created to prevent future recurrence.
- `review-fix-all-scope` — Applied full scope per human decision (fix all severity levels: H1, H2, M1, L1/L2 advisory reasoning).

### Phase 7 Completion Status

**Phase 7 is now clean and unblocked for Phase 8.** The review verdict was REQUEST_CHANGES, human decisions approved all remediation scope (code fixes H1/H2/M1 + advisory reasoning for L1/L2, lesson creation + sharpening, three template updates), review-fix applied all changes and recorded progress session-029, re-review (this documentation session) confirms all Playwright gates green on both projects, all findings addressed, and assumption log correctly reflects Phase 7 completion (A1–A5/A8 Confirmed, A6/A7 Pending per Phase 8 instruments).

The two implementation tasks (sba-7-1 and sba-7-2) plus the review task (sba-7-review) are all passed. Dependencies for sba-8-1 (Brand verification) are satisfied: sba-5-3, sba-5-4, sba-6-2, sba-7-2 all passed.

### Phase 8 Hand-Forwards

From review/implementation sessions, the following observations carry forward to sba-8-1 Phase 8 brand review:

- **cannotSaveAlert behaviour-vs-copy observation** (session-028:146, Deviation 2): The save-validator blocks unshipped section saves with `cannotSaveAlert` copy. This is a brand-review checkpoint: voice-register consistency (all error branches should share the same reassurance clause) and live-render verification (alert legibility, tone appropriateness).

- **Amber-by-absence tracking** (A7 accrual): No amber token appeared in Phase 7 stores. Continues Phase 5–6 pattern. Phase 8 live-render will confirm or record amber presence if any surfaces render it at runtime.

- **Temperature-coordinate app-scoped verification** (A6): Phase 8 brand review with maker will read the app's rendered palette against the 40–45 cool→warm target. This is partial verification only (app-scoped; marketing surfaces and dark mode remain unexamined).

### Next Action

Advance `current_phase` to 8 and set `next_task` to `sba-8-1`. Close out sba-7-review task record with `status: passed`. Phase 7 complete; Phase 8 (brand verification and write-back) unblocked.
