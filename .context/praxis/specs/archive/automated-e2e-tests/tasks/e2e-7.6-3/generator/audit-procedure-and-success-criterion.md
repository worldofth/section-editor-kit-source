# Audit Procedure + Success Criterion — Context for e2e-7.6-3

This file is the static-context briefing for the e2e-7.6-3 generator. It captures the surgical Edit details from e2e-7.5-6 (so the generator doesn't rediscover them), the expected CAUGHT-verdict assertion shape, the spec.md A10 update template, and the "third MISSED → surface, don't auto-extend" rule from the Phase 7.5 review.

## Background

Phase 7.6 closes the two structural gaps (C3, C4) surfaced by Phase 7.5's audit re-run:

- **C4 (audit procedure)**: closed by `e2e-7.6-1`. The `playwright-deliberate-regression-audit.md` template now includes a Preconditions section + bundle-rebuild step between Step 2 (surgical Edit) and Step 3 (kitchen-sink dispatch).
- **C3 (chain coverage)**: closed by `e2e-7.6-2`. Chain 4.4 now exists in both kitchen-sink spec files; it seeds a post with section handle `unresolvable-section-handle` (NOT in `wce_e2e_test.yaml`'s sections list), so `resolveSections()` returns `length=0` at request time, exercising the regressed `else` branch in `src/lib/sectionsDataLayer.ts`.

This task — `e2e-7.6-3` — is the third audit attempt. With both C3 and C4 closed, the audit should produce a **CAUGHT** verdict.

## Surgical Edit (lifted from e2e-7.5-6 — apply directly)

The pa-8.5-2 regression lives in `src/lib/sectionsDataLayer.ts` `reconcileFields`, lines ~263–277. Verify the current line numbers via `rg "reconcileFields" src/lib/sectionsDataLayer.ts` before editing.

### The current (correct) code

```typescript
// Sections field with no section configs defined — preserve loaded data as-is
// rather than discarding it...
values[field.handle] = Array.isArray(currentValue) ? currentValue as Section[] : []
```

### The surgical Edit (revert pa-8.5-2 fix; re-introduce regression)

```typescript
// Sections field with no section configs defined - create empty array
values[field.handle] = []
```

This is the exact Edit e2e-7.5-6 used. Apply it via the Edit tool with surrounding context to disambiguate (the file has multiple `values[field.handle] = ...` assignments).

### Restore (byte-identical)

After the audit dispatch completes, restore the file to byte-identical HEAD via:

```bash
cd /data/projects/wp-component-editor && git checkout -- src/lib/sectionsDataLayer.ts
```

Verify the restore:

```bash
cd /data/projects/wp-component-editor && git diff src/lib/sectionsDataLayer.ts
```

Expected: empty output. If the diff is non-empty, the restore failed — investigate before declaring done.

## Audit procedure (NEW, post-e2e-7.6-1)

Read `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` IN FULL before starting. This task is the FIRST consumer of the updated procedure (with the new Preconditions section + bundle-rebuild step), so following the template carefully is load-bearing.

The procedure (paraphrased — read the template for the canonical wording):

1. **Step 1 — Candidate selection**: pa-8.5-2 is pre-selected for this task. The discriminator (PHP-WP-React-PHP cycle, TypeScript layer cleanly revertible) is satisfied; e2e-7.5-6 already audited this candidate.
2. **Step 2 — Apply surgical Edit**: revert the `else` branch's `Array.isArray(currentValue) ? currentValue : []` to bare `[]` (see "Surgical Edit" above).
3. **Step 2.5 (NEW) — Rebuild bundle** (since the regression target is TypeScript):
   ```bash
   cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
   ```
   This step is what e2e-7.5-6 was missing — without it, the regressed source never reaches the bundle the browser executes.
4. **Step 3 — Dispatch kitchen-sink** on both environments:
   ```bash
   cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-regressed-free
   cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-regressed-premium
   ```
   Note the `--output test-results/<name>` form (subdirectory of `test-results/`, NOT sibling). Per `feedback_playwright_output_dirs.md`.
5. **Step 4 — Restore + verify baseline**:
   - `git checkout -- src/lib/sectionsDataLayer.ts`
   - `npm run build:free && npm run build:premium` (REBUILD the bundle to bring it back to current HEAD; otherwise the bundle still contains the regressed code).
   - Re-dispatch kitchen-sink to confirm baseline returns: free 13 passed + 2 skipped (per Chain 4.4 added by e2e-7.6-2); premium 15 passed + 0 skipped.

## Expected CAUGHT verdict

A CAUGHT verdict requires **at least one chain failing on the regressed source**. Chain 4.4 is the chain that SHOULD catch (it's authored specifically for this regression class). Other chains may also catch collaterally — that's not a problem; surface all failing chains in the deliverable for completeness.

### Chain 4.4 expected failure shape

On the regressed source, Chain 4.4's Layer 2 assertion will fail:

```
Expected: array of length 1
Received: []
```

Specifically: `wceData['content']` after the regressed save will be `[]` instead of `[{ _handle: 'unresolvable-section-handle', ... }]`. The `expect(sections).toHaveLength(1)` assertion fires.

If Chain 4.4 PASSES on the regressed source, that's a serious finding — it means either (a) the regression didn't reach the bundle (rebuild step skipped or broken), or (b) the unresolvable handle is somehow still resolvable (fixture state changed since e2e-7.6-2), or (c) the assertion shape is too weak. Investigate before declaring MISSED.

### Other chains that may collaterally catch

- Chain 4.3 should NOT catch (its handle is resolvable; `if` branch is taken; regression is in `else` branch).
- Chain 5.1 (premium globals) may catch if the regression affects the globals reconciliation path — verify in the deliverable.
- Chains 1, 2, 3, 4.1, 4.2, 6 are unlikely to catch (they exercise different code paths).

## "Third MISSED → surface, don't auto-extend" rule

Per the Phase 7.5 review's recommendation:

> If Phase 7.6's audit re-run produces CAUGHT, A10 advances to Confirmed and the spec's central thesis is validated. **If it produces MISSED a third time, the spec's testing strategy needs deeper architectural review** — but Phase 7.5's pattern of "each iteration surfaces deeper structural insight" suggests the convergence is approaching.

If this task's audit produces MISSED:

1. **Do NOT auto-extend** to Chain 4.5 / 4.6 / etc. The pattern of "each MISSED surfaces a deeper finding to fix in the next attempt" cannot continue indefinitely; three MISSED verdicts is a signal that the testing strategy itself needs review.
2. **Do NOT modify Chain 4.4 or the audit procedure further** within this task. Both were authored deliberately by sibling tasks; a same-task fix would obscure the audit trail.
3. **Surface the MISSED verdict** with rigorous root-cause analysis in the deliverable. Identify what failed structurally and recommend a Phase 8 architectural review (NOT a Phase 7.7 carve-out).
4. The task itself can still pass (the audit followed the procedure correctly; the verdict is what it is). The spec.md A10 update reflects the new finding rather than CAUGHT.

This rule is about preserving signal: if the testing strategy is fundamentally insufficient, surfacing that is more valuable than another tactical patch.

## spec.md A10 update template

Read `.context/praxis/specs/automated-e2e-tests/spec.md` and find row A10 in the assumption validation log.

### CAUGHT verdict update

Change A10's:
- **Status**: `Invalidated` → `Confirmed`
- **Validated When**: append `+ Phase 7.6 (e2e-7.6-3)` to the existing entry
- **Notes**: append a brief CAUGHT-verdict summary referencing this task and the regression-test-evidence-rerun-2.md deliverable

Example wording (adapt to match the row's existing prose style):

> Phase 7.6 (e2e-7.6-3) re-run with C3 + C4 closed produced CAUGHT verdict on Chain 4.4. The unresolvable section handle exercises the regressed `else` branch; bundle rebuild between Edit and dispatch ensures the regressed source reaches the browser. See tests/e2e/shared/regression-test-evidence-rerun-2.md.

### MISSED verdict update

Keep status at `Invalidated`. Append the third MISSED finding to the Notes:

> Phase 7.6 (e2e-7.6-3) re-run with C3 + C4 closed STILL produced MISSED. Root cause: [...]. Recommendation: Phase 8 architectural review of testing strategy. See tests/e2e/shared/regression-test-evidence-rerun-2.md.

## Audit deliverable

Write the audit deliverable to `tests/e2e/shared/regression-test-evidence-rerun-2.md` (NOT overwriting the existing `regression-test-evidence-rerun.md` — keep both files for clean audit-trail discoverability; both the second-run MISSED and the third-run outcomes are inspectable side-by-side).

The deliverable structure should match the existing `regression-test-evidence-rerun.md` (which was corrected by Phase 7.5 review-fix — read it for shape reference). Standard sections:

- Summary + verdict (CAUGHT or MISSED)
- Step 0: Baseline (kitchen-sink dispatch on current correct source — confirmation of expected counts)
- Step 1: Surgical Edit applied (the literal Edit + line numbers)
- Step 2: Bundle rebuild (Step 2.5 from the new procedure — capture the build output)
- Step 3: Regressed-tree dispatch (kitchen-sink on both environments — capture which chains failed, what the failures were, trace.zip availability)
- Step 4: Restore + bundle rebuild + baseline re-dispatch (confirm baseline returns)
- Findings — at minimum a Critical or Confirmed finding for the verdict; additional findings if other chains collaterally caught or if any environmental quirks surfaced
- Recommendations (CAUGHT: A10 advances to Confirmed; MISSED: Phase 8 architectural review)

## Out of scope

- Modifying `src/lib/sectionsDataLayer.ts` for any reason OTHER than the surgical Edit + restore (e.g., do NOT "improve" the code while you're there).
- Modifying Chain 4.4 or any other chain in either spec file (the chains are authored; if Chain 4.4's assertion shape is wrong, that's an e2e-7.6-2 finding, not for this task to fix).
- Modifying the audit-procedure template (e2e-7.6-1's scope; the template is now correct).
- Modifying any fixture (the seeded handle was authored by e2e-7.6-2; the fixture state is stable).
- Modifying spec.md anything OTHER than the A10 row.
- Re-attempting if MISSED (per the "third MISSED" rule above).

## Acceptance criteria

1. The audit followed the updated four-step procedure (Step 1 candidate selection / Step 2 surgical Edit / Step 2.5 bundle rebuild / Step 3 kitchen-sink dispatch / Step 4 restore + rebuild + baseline re-dispatch).
2. The surgical Edit was applied byte-identically to the e2e-7.5-6 attempt (revert `else` branch to bare `[]`).
3. Bundle was rebuilt between Edit and Dispatch (Step 2.5 — the new step).
4. Kitchen-sink was dispatched on BOTH environments on the regressed tree.
5. Restore was byte-identical (`git diff src/lib/sectionsDataLayer.ts` returns empty).
6. Bundle was REBUILT after restore (so the bundle reflects HEAD again, not the regressed source).
7. Baseline re-dispatch confirms expected counts (free 13 passed + 2 skipped; premium 15 passed + 0 skipped).
8. Audit deliverable written to `tests/e2e/shared/regression-test-evidence-rerun-2.md` (new file; do NOT overwrite the rerun.md).
9. spec.md A10 updated per the verdict (Confirmed if CAUGHT; Invalidated with new finding if MISSED).
10. No source code, fixtures, templates, Chain authoring, or other infrastructure modified outside the surgical Edit + its restore.
