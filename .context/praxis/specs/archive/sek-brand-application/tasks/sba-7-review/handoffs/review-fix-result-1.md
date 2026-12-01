# Review Fix Result — sba-7-review (Phase 7: Voice Pass)

Executed the recorded human-decision scope (`handoffs/human-decision-result-1.md`): code — fix all severities; lessons — approve all; templates — approve all. Scoping was not re-opened. Orchestrator owns git; no commits made here.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: three premium e2e specs locate the add-section button by `/add component/i` | High | Fixed | Locator → `/add a section/i` (and `addComponentButton` → `addSectionButton`) in `tests/e2e/premium/kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, `spot-check-relational-dropdown-data-refresh.spec.ts:142`. Now assert the shipped "Add a section" copy. |
| H2: free spec hardcodes pre-rewrite migration-failure toast | High | Fixed | `tests/e2e/free/migrations-per-page.spec.ts:384` `expectedToastText` → `"Migration failed: target field \`nonexistent_path\` isn't in the current config, so the value stays where it was."` (top-level migration = no section suffix; verified via `useMigrationFailureDrain.ts` + spec line 362 `to: nonexistent_path`, empty `sectionPath`). Double-quote delimiter for the "isn't" apostrophe. |
| M1: sessions 027/028 falsely claim spec.md has no AVL section | Medium | Fixed | Corrected both AVL-audit blocks to reflect A1–A8 (spec.md 59–71): A1–A5/A8 Confirmed/Validated, A6/A7 Pending (Phase 8 instruments), no row closes this copy-only phase. Matches session-026's correct shape. |
| L1: sba-7-2 index `deviations` (2 rows) diverges from handoffs (6 rows) | Low | No change needed | Verified deliberate convention (index tracks budget-counted deviations only); load-bearing `cannotSaveAlert` observation survives into session-028:146 for sba-8-1. Adding rows would break index-convention consistency; review deemed it correct. |
| L2: `formatFailureReason` raw-reason default branch | Low | No change needed | Deliberate forward-compat fallback; raw path unreachable in v1 (only `target-missing`/`target-is-array` emitted). Template's "code path does not exist yet" exclusion — no formatted case to add until a new reason code ships. |

## Deferred Findings

None. No finding was scoped to task creation or forwarded to Phase 8 as a hand-forward (the `cannotSaveAlert` behaviour-vs-copy observation the review noted for Phase 8 was already preserved by sba-7-2 in session-028:146 / generator-result Deviation 2; it needed no new action here).

## Lesson Changes Applied (Decision 2)

- **New lesson** `string-rename-breaks-value-asserting-e2e-specs` (testing, weight 3): wrote `lessons/string-rename-breaks-value-asserting-e2e-specs.md`, appended index entry, `total_lessons` 66 → 67 (two-step pattern).
- **`sweep-table-in-handoff.md`**: added a "Disposition classes" note codifying `exempt-wire-contract` / `exempt-code-surface` as first-class sweep dispositions (Section 2's optional note; review recommended no new lesson for the wire-contract exemption — applied as the note). No weight changes, no deprecations/merges (none suggested).

## Template Catalogue Changes Applied (Decision 3)

- **Rec 2 (high)** — `templates/evaluator/prompt.md`: new "Dispatch-Set Determination: Changed-Value Substring Sweep" subsection in the Playwright-Dispatch Variant. Whole-`tests/e2e/`-tree substring sweep of changed string values (placeholders stripped; regex-locator stems searched); a non-empty match set forces dispatch, overriding "no e2e-asserted string changed" skips. This is the mechanical fix that would have caught H1/H2 at task time.
- **Rec 3 (low)** — `templates/documentation/deviation.md`: Step 3a now requires confirming AVL presence by reading spec.md before recording "no AVL section," and recording the explicit per-phase disposition instead of skipping on an absence claim.
- **Rec 1 (low)** — `templates/composition-diagram.md`: voice-rewrite-over-stores catalogue-note added under `strings-extraction.md` selection guidance (template NOT created — first instance, below three-instance threshold; sba-7-2's reshape cited as reference shape). Glyph-vs-prose discriminator one-off noted alongside.
- **Composition-diagram sync**: no template file created/renamed/removed; Rec 2/3 changed existing templates' internal content without altering purpose/applicability, so no subsection or Template Reference entry changed. Rec 1 is itself the composition-diagram note. Catalogue reviewed — no further sync needed.

## Validation

- type-check `npm run type-check`: PASS (exit 0)
- lint `npm run lint`: PASS (exit 0)
- Bundle freshness: shipped bundles already render the new strings (premium `main-CJ0UMhM-.js` = "Add a section"; free `main-B5t2j_vv.js` = new toast stem; old toast copy absent). No source string changed in this fix (test/doc/template files only), so no rebuild required.
- Playwright `spot-check-free` (full): **25 passed / 2 skipped / 0 failed** (H2 test green).
- Playwright `spot-check-premium` (full): **33 passed / 0 failed** (the three H1 specs green; was 30/3).
- Post-fix re-sweeps clean: no `add component` or old-toast literals in `tests/e2e/`; no "no AVL section" claims in sessions 027/028. No mu-plugin residue after either dispatch.
- Vitest / PHPUnit / CLI unaffected (no `src`/PHP/CLI source touched); Playwright was the only test surface this fix moved, now green on both projects.

Progress session recorded: `progress/session-029.md` (type: review-fix); progress index bumped to 29.

## Recommended Next Step

**Recommend re-review.** Remediation was non-trivial (four e2e spec surfaces, three template edits, one new lesson). A re-review should confirm the clean full Playwright run on both projects and verify the applied lesson/template-catalogue changes. No shipped behaviour, copy, or wire contract changed — the fix updated stale test assertions to the already-shipped strings, corrected two documentation blocks, and applied the approved lesson/template metadata.
