# Session 27 — Documentation: sba-7-2 Voice Rewrite Failure (Three Iterations)

**Task**: sba-7-2 — Expressive-Tier Voice Rewrite  
**Status**: Failed  
**Failure Count**: 3  
**Session Type**: Documentation

## Summary

This task attempted to rewrite expressive-tier copy across five surfaces (toasts, lost-values panel, save validator, reconciliation-adjacent banners, empty states, upsell, and a discovered straggler in migration-failure toasts). Across three iterations, the task exhibited a recurring failure pattern: a completeness-sweep contract requiring exhaustive enumeration of every expressive-tier string, where each iteration's generator used narrower search patterns (toast-call-site regex, `massMigrationStrings.*`-call-site regex) that reliably missed gaps that a later evaluator found, leading to iteration → correction → new gap discovery → iteration cycle until the three-failure guardrail.

## Iteration Breakdown

### Iteration 1: Generator → Evaluator Failure (Completeness Gap)

**Generator work**: Implemented the full voice rewrite across all named surfaces per the spec (toasts, lost-values panel, save validator, reconciliation surfaces, empty states, upsell, plus a pre-approved straggler extraction for migration-failure toasts moved from inline to store functions). Mechanical checks green (type-check, lint, test all passed). Sweep table complete (35+ rows across all surfaces with fix/kept dispositions).

**Evaluator finding**: During completeness-sweep direction-1 (expressive string with no table row), discovered `massMigrationStrings.failedToLoadPreview` and `massMigrationStrings.migrationPreviewFetchFailedFallback` — both reconciliation-adjacent fetch-failure copy in the same file extensively edited under the `reconciliation-surfaces` (ddp-03) citation — had no row in the table, neither fix nor kept. These were structurally identical in kind to `applyAllFailedMessage`/`applyAllFailedFallback` which the generator DID judge two rows away. Verdict: iterate.

### Iteration 2: Generator → Evaluator Failure (Recurrence)

**Generator work**: Closed the iter-1 completeness gap documentation-only (no code changes; recorded rationale for both strings as `kept` in the rewrite table). Mechanical checks remained green. No source edits needed.

**Evaluator finding**: During independent completeness re-sweep across all `massMigrationStrings.*` usage sites, discovered a second, previously unreported instance of the same gap class: `massMigrationStrings.requestFailedWithStatus` and `massMigrationStrings.popupFetchFailedFallback` in `MassMigrationPreviewDialog.tsx`, same dialog / same banner slot / same reconciliation-surfaces scope as the siblings that WERE judged. Verdict: iterate.

### Iteration 3: Generator → Evaluator Failure (Deeper Enumeration Insufficient)

**Generator work**: Fixed the iter-2 named pair as copy changes (not just documentation), then applied the lesson `enumerate-then-reconcile-for-completeness-contracts` by running an inventory-independent enumeration of every key defined in all three in-scope strings files (`src/strings/editor.ts` 92 keys, `src/strings/validation.ts` 9 keys, `src/admin/mass-migration/strings.ts` 63 keys total). This approach found `editorStrings.noSectionsAddedYet`, which neither iter-1 nor iter-2's narrower sweeps (toast-call-site regex, `massMigrationStrings.*`-call-site regex) had reached, because it was rendered plain in `ComponentList.tsx` outside a `toast.*` or `massMigrationStrings.*` call. Mechanical checks remained green. Lockstep test updates applied (9 Vitest test files updated for the `noSectionsAddedYet` literal).

**Evaluator finding**: Despite the exhaustive enumeration approach, two real findings survived, both blocking pass:

1. **Third instance of the gap class**: `editorStrings.noChangesYet` (HistoryPanel's empty state) has no table row across all three iterations. This was in the 92-key inventory from `src/strings/editor.ts` that the generator enumerated, but was blanket-excluded under "HistoryPanel (functional-tier timestamp formatters)" without re-examining that assumption per-key — `noChangesYet` is not a timestamp formatter; it is a caregiver-adjacent zero-state message structurally identical to four already-judged siblings (`noSectionsAddedYet`, `noGlobalSectionsYet`, `noClipboardEntries`, `noSectionsMatchSearch`, all under `empty-states-onboarding`/ddp-06).

2. **Voice-register inconsistency introduced by this iteration's own fix**: `preflightErrorMessage` is now the sole un-reassured holdout in a literal DOM slot among four sibling fetch-error banners. Iter-3 rewrote `requestFailedWithStatus` and `popupFetchFailedFallback` to carry the "pending change itself is unaffected" clause to align their register with `errorFragmentBannerText`. But the same literal `{fetchError}` JSX node renders whichever of the three strings is active (lines 256-258 of `MassMigrationPreviewDialog.tsx`), plus a fourth sibling `errorFragmentBannerText` in an adjacent mutually-exclusive conditional (line 249-251). The original Deviation 3 rationale ("would read as repetitive back-to-back") was written for a 1-of-2 split (only 1 string had the clause); that rationale doesn't survive a 3-of-4 split where the one holdout reads as an inconsistent voice-register switch.

Verdict: fail (iteration 3, no baseline-pass exception exists for voice-judgement findings).

## Deviations from Plan

The task's planned approach was a single-pass voice rewrite of five named surfaces following explicit edit-surface lists in the spec. What actually happened was a three-iteration cycle driven by recurring completeness-sweep gaps in a deliverable whose contract is exhaustive enumeration ("every expressive-tier string has a row, neither rewritten nor kept"). 

The root cause is **methodological** rather than an implementation oversight: narrower search patterns (token-literal grepping, call-site-pattern grepping) are inherently lossy for a completeness contract. The iter-3 generator learned this and applied `enumerate-then-reconcile-for-completeness-contracts` (weight-3 lesson), which surfaced the `noSectionsAddedYet` gap that the prior two iterations' narrower sweeps missed. However, this lesson's application was still incomplete — `noChangesYet` remained because a blanket category-level exclusion (`// HistoryPanel functional-tier`) shadowed the per-key enumeration discipline. The lesson's own framing calls for independent re-derivation rather than reuse of prior assumptions, which iter-3 nominally applied but didn't follow rigorously enough on the HistoryPanel category.

A second deviation is the voice-register inconsistency created by iter-3's own copy fix. The four-banner render-slot pattern was not visible to the iter-1 planner (who wrote Deviation 3's rationale for a 1-of-2 split); the fix for iter-2's `requestFailedWithStatus` / `popupFetchFailedFallback` changed the DOM pattern from "only `errorFragmentBannerText` carries 'unaffected'" to "three-of-four carry it", which exposed the inconsistency. This is a **requirement clarification** in the sense that the voice register at this render point should be homogeneous, which was discovered by closer reading during iter-3's fix rather than being inherent to the original requirement.

## Disposition Shifts

### Reinforced Patterns

- **Completeness contracts require inventory-independent enumeration**: The lesson `enumerate-then-reconcile-for-completeness-contracts` held up across all three iterations. The problem was not the lesson but the application of category-level blanket exclusions (like `// HistoryPanel functional-tier`) shadowing per-key enumeration discipline. Future passes should treat category-level exclusions as unverifiable assumptions unless each key in the category is independently confirmed as functional-tier.

- **Narrower sweep patterns (regex, call-site anchors) are insufficient for completeness verification**: Both iter-1's `toast\.(error|success|...)\(` and iter-2's `massMigrationStrings\.\w+` patterns were well-intentioned but predictably lossy. A `getByText` / plain JSX interpolation / placeholder prop render is invisible to both patterns. Independent per-file key enumeration is the only reliable basis.

- **Voice-register inconsistency is a real voice-judgement defect**: This is not mere polish. The iter-3 evaluator correctly identified that three-of-four siblings carrying a reassurance clause in a shared DOM slot would read as inconsistent depending on which branch fired. The iter-1 Deviation 3 rationale was sound for a 1-of-2 case; the shift to 3-of-4 invalidated it.

### New Patterns

- **Render-context visibility required at plan time**: The four-banner pattern in `MassMigrationPreviewDialog.tsx` (three strings in a single `{fetchError}` interpolation plus one in an adjacent conditional) was not visible to iter-1's planner. Had the render-site read been part of the plan phase, the plan would likely have called for homogeneous register across all four from the start, avoiding the iter-3 inconsistency. The prompt's "the copy must fit its render" principle holds; fuller render-site discovery at plan time preempts register inconsistencies.

- **Blanket category exclusions hide enumeration gaps**: The `// HistoryPanel functional-tier` comment shadowed the per-key check that would have caught `noChangesYet`. Future completeness contracts should avoid category-level blankets; each key should be independently confirmed as excluded or included.

## Lessons Applied

The task explicitly applied the following:

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3, iter-3 generator): Ran per-file key enumeration (`rg -oP '^\s{2}\w+(?=:)' <file>`) against all three in-scope strings files independently of the prior table, then read every render site not already dispositioned. This is the correct shape for a completeness contract; the application was incomplete due to the HistoryPanel category-level blanket, but the lesson itself held throughout.

- **`handoff-runtime-read`** (weight 5, all iterations): The generator (iter-1, iter-3) and evaluator (all iterations) read live source files rather than trusting prior handoff paraphrases. This held the audit trail honest and caught render-site facts (like the `instanceof Error` guard at `MassMigrationPage.tsx:282`, the four-banner pattern at `MassMigrationPreviewDialog.tsx`) that paraphrase-based reasoning would have missed.

- **`test-failures-never-out-of-scope`** (weight 5, all iterations): All three iterations kept mechanical checks green (type-check, lint, test all passed, 131 files / 2053 tests each iteration). No red signal was passed through.

- **`sweep-table-in-handoff`** (weight 3, context from sba-7-1 prior session): The rewrite table is the maker's Phase 8 review surface and the phase review re-walks it. All three iterations carried the full table (all rows, including kept rows) from one iteration to the next, maintaining the artifact's integrity for Phase 8's use.

## Why Three Failures Warranted the Guardrail

The task hit the three-failure guardrail because the pattern was clear and actionable only to a human reviewer:

1. **Iter-1 finding** was closure-able by the generator (document the two strings as kept).
2. **Iter-2 finding** was closure-able by the generator (fix the two strings + document them).
3. **Iter-3 finding** (two issues: a third gap + a register inconsistency) exposed a deeper methodological problem: the task requires exhaustive, homogeneous application of voice principles across a large set of strings under a completeness contract. A generator using narrower heuristics or category-level blankets will continue to miss gaps.

The guardrail exists to escalate such patterns to human judgment. A Phase 8 maker review would have visibility into whether the remaining two issues (the `noChangesYet` gap and the `preflightErrorMessage` inconsistency) warrant a further iteration or whether a simpler approach (e.g., reset the deliverable to iter-2's state and re-scope the work) is preferable. The documentation step does not have that maker judgment authority.

## Assumption Validation Log Audit

The spec file at `.context/praxis/specs/sek-brand-application/spec.md` carries an Assumption Validation Log (A1–A8, spec.md lines 59–71). Reviewed it: A1–A5 and A8 are Confirmed/Validated; A6 and A7 remain Pending (both are Phase 8's live-render brand-review instruments). Phase 7 is a copy-only voice pass and provides no evidence that would change any assumption status — A7's amber-by-absence continues to accrue but no new colour evidence lands here. No assumption row closes this phase; no status change recorded.

## Diagrams

The task's `diagrams` array is empty. This step is skipped.

## Commit Message

Not applicable for a failed task. No commit will be made.

## Process Reflection

Written to `handoffs/process-reflection-documentation.md`.
