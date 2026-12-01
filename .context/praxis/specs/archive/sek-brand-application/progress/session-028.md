# Session 028: sba-7-2 Recovery (Iteration 4 Pass)

**Date**: 2026-07-14

**Task**: sba-7-2 — Expressive-tier voice rewrite

**Iteration**: 4 (extended cap: raised from 3 to 10 at human discretion after guardrail)

**Outcome**: Pass

## Context

Session 027 documented task failure at the three-failure guardrail after three consecutive evaluator failures. The pattern was recurring: incomplete application of the enumerate-then-reconcile-for-completeness-contracts lesson, allowing category-level blanket exclusions to hide expressive-tier strings. Iteration 3 also created a voice-register inconsistency (iter-3's own fixes left one string un-reassured in a shared DOM slot).

The human raised the iteration cap to 10 and directed a retry focusing on these two specific findings.

## Generator Iteration 4

Generator iteration 4 addressed the two named failures from evaluator-result-3.md:

### Finding 1 — `editorStrings.noChangesYet`

**The gap**: HistoryPanel's empty-state string was category-blanket-excluded as "functional tier" (grouped with timestamp formatters) but structurally belongs with empty-states-onboarding like its four siblings.

**The fix**: Added a new row under empty-states-onboarding:
- Key: `editorStrings.noChangesYet`
- Old: `'No changes yet'`
- New: `'No changes yet. Edits you make appear here, so you can jump back to any point.'`
- Render site: HistoryPanel popover zero-entry state (HistoryPanel.tsx:35)
- Surface: empty-states-onboarding, ddp-06 ("show the full shape up front so the learning cost is predictable")

Generator verified both claims independently:
- "Edits you make appear here" — HistoryContext.tsx's _onMutationRef callback pushes every field/section mutation, sole path producing HistoryEntry
- "jump back to any point" — every rendered entry wires onClick → goToEntry(actualIndex), and goToEntry applies patches for selected index

**Test update**: HistoryPanel.test.tsx assertion updated to new literal (exact-match getByText, same matcher strength, no loosening)

### Finding 2 — `massMigrationStrings.preflightErrorMessage`

**The gap**: Iter-3 fixed `requestFailedWithStatus` and `popupFetchFailedFallback` to carry "pending change itself is unaffected" clause, creating 3-of-4 siblings sharing the literal `{fetchError}` DOM slot with the clause. Iter-1's Deviation 3 left `preflightErrorMessage` un-reassured on a repetition-avoidance rationale (1-of-2 siblings at that time). The shift to 3-of-4 invalidates that rationale.

**The fix**: Added the same clause to `preflightErrorMessage`:
- Key: `massMigrationStrings.preflightErrorMessage`
- Old: `'Preview unavailable: this change is missing its section id or template path.'`
- New: `'Preview unavailable: this change is missing its section id or template path. The pending change itself is unaffected.'`
- Render site: MassMigrationPreviewDialog pre-flight guard (shared `{fetchError}` JSX slot)
- Surface: reconciliation-surfaces, ddp-03

Generator verified the claim independently: preflight guard fires before fetch() is attempted (lines 136-141), so no network round-trip touches the pending change — the claim is at least as strong here as the three siblings, making its omission the least defensible of the four.

**Test impact**: MassMigrationPreviewDialog.test.tsx:256 uses unanchored substring regex (`/missing its section id or template path/i`) that still matches — no assertion change needed. Verified no other test hardcodes this literal.

Iter-1's Deviation 3 is now closed and superseded by this iteration's fix.

### Re-audit of Blanket-Exclusion Language

Per the retry brief's explicit instruction, generator re-examined every category-level blanket-exclusion statement from generator-result-3.md to detect a third hidden instance of the same gap class.

**Independent full-file enumeration**:
- src/strings/editor.ts: 92 keys
- src/strings/validation.ts: 9 keys
- src/admin/mass-migration/strings.ts: 63 keys
- **Total: 164/164 keys accounted for** (164/164 after adding noChangesYet row this iteration)

**Specific re-audit of blanket catch-all**: 
- `acceptFailedFallback` / `deleteValueFailedFallback` / `submitFailedFallback` (table-cell status words beside terse siblings in MassMigrationPendingChangeList, genuinely different render context from modal banners) — re-confirmed `kept` via live render-site read, not category-label inheritance
- `noPendingChanges`, `scopeHandleEmptyMessage`, `scopeHandleErrorMessage` — already individually dispositioned in iter-3
- All other keys in the blanket sentence (column headers, tab labels, button labels, aria-labels, placeholders, glyphs, loading strings) — re-verified each is genuinely functional-tier on inspection of render site

**Result**: No third hidden gap found. Zero additional blanket-exclusion instances surfaced.

### E2E Decision Rows

Re-swept for both this iteration's new literals:
- `rg -Fn 'No changes yet' tests/e2e/` → no hits
- `rg -Fn 'section id or template path' tests/e2e/` → no hits

**e2e specs touched: none** (confirmed per iteration 4 specifically, superseding iter 1/2/3 baseline)

## Files Changed

| File | Change |
|------|--------|
| src/strings/editor.ts | noChangesYet rewritten |
| src/admin/mass-migration/strings.ts | preflightErrorMessage rewritten with "unaffected" clause; Deviation 3 comment superseded |
| src/components/HistoryPanel.test.tsx | noChangesYet assertion updated to new copy |

No test file changed for preflightErrorMessage (regex-match assertion still validates).

## Verification

All commands passed:
- `npm run type-check` → clean
- `npm run lint` → clean
- `npm run test --` → 131 test files, 2053 tests (identical to iter 1/2/3, zero regressions)

All deterministic tripwires:
- No em dash reintroduced (code comments and pre-approved glyphs only)
- No banned terms
- No JSON.stringify or orphaned-data/stale-fields patterns
- ValidationContext.tsx byte-identical (zero diff)
- useMigrationFailureDrain.ts unchanged
- Update-don't-weaken holds on all test changes

## Evaluator Iteration 4

Evaluator result-4.md issued **verdict: pass** with the following justification:

**Mechanical checks**: All green (type-check, lint, test with 131/2053 identical counts, no baseline exception needed)

**E2e dispatch**: Correctly skipped (no e2e-asserted string changed)

**Voice judgement** (Phase 3):
- Both rows independently re-verified against live code and voice sources
  - `noChangesYet` claim-first, equip clause consistent with four sibling empty states, both sub-claims verified: edits genuinely appear via HistoryContext callback, jump-back affordance verified in goToEntry implementation
  - `preflightErrorMessage` claim-first, unaffected clause at least as strong as three siblings, register alignment correct now at 3-of-4, Deviation 3 rationale correctly retired

**Completeness sweep** (both directions):
- Direction 1 (expressive string with no table row): 164/164 keys enumerated independently, `acceptFailedFallback`/`deleteValueFailedFallback`/`submitFailedFallback` re-derived disposition against live render site (table-cell status word, not modal banner), no third hidden gap found
- Direction 2 (rewritten string outside expressive tier): Only three source files touched (editor.ts, mass-migration/strings.ts, HistoryPanel.test.tsx), ValidationContext.tsx byte-identical, no functional label/placeholder/aria-label leak, tripwire holds

**Deterministic tripwires**: All pass (no em dash, no banned terms, no JSON.stringify)

**Verdict rationale**: Mechanical checks green, dispatch correctly skipped, both findings from iter-3 correctly closed with independent verification of sub-claims, completeness sweep re-run both directions finding zero gaps, no voice-judgement finding survives verification. **Pass**.

## Disposition Shifts

This recovery illustrates the corrective power of the enumerate-then-reconcile lesson when applied fully:

- **Reinforced**: Category-level blanket exclusions are insufficient for completeness contracts. Independent per-key enumeration is the only method that certifies exhaustiveness. Narrower heuristics (token-literal grepping, call-site-pattern grepping, category-level handwaving) each failed silently to miss individual gaps.
- **Challenged**: Iteration-count heuristics. Three iterations of failure did not reveal the root cause (incomplete lesson application) until the evaluator's explicit feedback forced a re-audit. The guardrail was the right escalation point — human judgment was needed to decide whether to retry with a different approach.
- **New**: The voice-register consistency pattern (when iter-3's own fix creates a 3-of-4 split in a shared DOM slot, the iter-1 rationale written for a 1-of-2 split becomes stale and must be re-examined per the new state). This pattern is now visible as a recurring edge case in voice tasks.

## Lessons Applied

Carry-forward:
- `handoff-runtime-read` (weight 5) — generator re-read all prior handoffs and live-verified HistoryContext/HistoryPanel/MassMigrationPreviewDialog at HEAD rather than trusting prior prose
- `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — applied fully this iteration: independent per-file key enumeration (164/164 keys), re-examination of every blanket-exclusion row against live render sites, zero additional gaps found
- `test-failures-never-out-of-scope` (weight 5) — ran full gate set after implementation, all green, no red signal passed

New this iteration:
- Pattern lesson: Voice-register consistency across siblings in shared DOM slots (when a fix creates a new split state, all sibling rationales must be re-examined for staleness)

## No Deviations Recorded

Iteration 4 closed the two named findings from evaluator-result-3. No new deviations emerged. The pre-existing deviations from iter-1/2/3 (format-failure-reason straggler extraction, cannotSaveAlert truthfulness-pin, scopeHandleErrorMessage register judgment) remain carried forward unchanged.

## Assumption Validation Log Audit

The spec's sek-brand-application/spec.md carries an Assumption Validation Log (A1–A8, spec.md lines 59–71). Reviewed it: A1–A5 and A8 are Confirmed/Validated; A6 and A7 remain Pending (both are Phase 8's live-render brand-review instruments). Iteration 4 is a copy-only voice rewrite and provides no evidence that would change any assumption status — A7's amber-by-absence continues to accrue but no new colour evidence lands here. No assumption row closes this phase; no status change recorded.

## Commit Message

```
[sba-7-2]: feat - Expressive-tier voice rewrite: recovery iteration 4, both findings closed

Iter-4 closes the two evaluator findings from iter-3. (1) noChangesYet empty state added to
empty-states-onboarding table with full equip clause, independent verification of claims
("Edits you make appear here", "jump back to any point"). (2) preflightErrorMessage aligned
to the "pending change itself is unaffected" clause carried by three literal/adjacent
siblings in the shared {fetchError} DOM slot, retiring Deviation 3's iter-1 repetition-avoidance
rationale which was written for 1-of-2 siblings and no longer applies at 3-of-4.

Independent re-audit of all category-level blanket-exclusion language from iter-3 performed per
retry brief; 164/164 string keys accounted for, zero additional gaps found. Both findings verified
independently against live code (HistoryContext callback, goToEntry implementation,
MassMigrationPreviewDialog preflight guard) rather than trusting handoff prose. All mechanical
checks green (type-check, lint, test 131/2053 identical), all deterministic tripwires pass.
Evaluator issued pass verdict on iter-4.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Summary

Task sba-7-2 recovery successful. The human's decision to extend the iteration cap and focus the retry on the two named findings proved correct: the issue was incomplete lesson application (category-blanket-exclusion missing from enumerate-then-reconcile discipline), not insufficient effort across all three iterations. Iteration 4's explicit re-audit of blanket-exclusion language with independent per-key enumeration found zero additional gaps, confirming the two named findings were the only instances of this task's recurring gap class. Both findings are closed with independently-verified claims. Phase 7 is now unblocked for sba-7-review.
