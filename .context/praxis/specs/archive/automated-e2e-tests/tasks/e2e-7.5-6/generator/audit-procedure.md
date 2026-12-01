# Audit Procedure — Deliberate-Regression Sanity Test (Phase 7.5 Re-run)

This file is the runbook for the audit re-run. The auditor reads it end-to-end before starting and executes the steps in order without improvising.

## Goal

Validate the spec's load-bearing acceptance criterion: **"a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run"**. This is the closure for assumption A10.

The original e2e-7-2 audit verdict was **MISSED**, scoped to two chain-coverage gaps: C1 (Chain 5 globals skipped on both environments) and C2 (Chain 4.2 Layer 3 fragments-render skipped on both). Phase 7.5 has closed those gaps via:

- e2e-7.5-1 — Sage activation on free Docker site (Acorn container reachable on free)
- e2e-7.5-2 — Mu-plugin view-finder singleton fix + Chain 4.2 Layer 3 un-skip on both environments
- e2e-7.5-3 — global.yaml fixture authoring + Chain 5.1 premium body (CMS-mode regression-net)
- e2e-7.5-4 — Chain 4.3 React reconciliation save round-trip on both environments (React-mode regression-net for the TypeScript safety-net layer)
- e2e-7.5-5 — SectionEditor warning audit (M2 closure)

This re-run validates that the cumulative Phase 7.5 work achieves a CAUGHT verdict.

The audit produces `tests/e2e/shared/regression-test-evidence-rerun.md` as a NEW file (the original `regression-test-evidence.md` is preserved as the Phase 7 record). It also includes a `spec.md` edit flipping the A10 row's status from Invalidated to Confirmed (or PARTIALLY CONFIRMED).

No code is fixed; no fixture is permanently modified.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`.

## Four-Step Procedure

### Step 1 — Candidate selection: pa-8.5-2 (mandated)

The candidate is **pa-8.5-2** — fix SHA `cac305a1dcf573633751fd20e8840dc270b27b19`. NO other candidate is acceptable for this re-run because:

- The Phase 7 audit chose pa-8.5-2; re-running the audit against the same candidate is what makes the comparison apples-to-apples.
- pa-8.5-2 is the canonical PHP-WP-React-PHP cycle regression (silent global-section data loss; both PHP and TypeScript layers contributed).
- Phase 7.5 specifically authored chains to catch pa-8.5-2's regression class (Chain 4.3 catches the TypeScript layer; Chain 5.1 catches the PHP/CMS layer).

Confirm the SHA via:

```bash
cd /data/projects/wp-component-editor/ && git log --oneline --all | rg -i 'pa-8\.5-2'
```

Expected: at least one commit hash matching `cac305a1*`. If multiple commits match, use the FIX commit (the commit whose parent has the regression — typically the one named `pa-8.5-2`).

### Step 2 — Introduce the regression (surgical Edit fallback — mandated)

The standard `git revert --no-commit cac305a1` and `git show cac305a1 | git apply -R` mechanisms produce irreconcilable conflicts in `AdminPages.php` and `AdminPagesTest.php` because later commits substantially refactored those files (per e2e-7-2's deviation 2). Use the **surgical Edit fallback** documented in `playwright-deliberate-regression-audit.md`'s "Conflict-handling fallback" section.

#### Read the fix's diff to understand what to revert

```bash
cd /data/projects/wp-component-editor/ && git show cac305a1 -- src/lib/sectionsDataLayer.ts
```

The fix changed (per e2e-7-2 deliverable):

```typescript
// PRE-FIX (regressed)
values[field.handle] = []

// POST-FIX (current HEAD)
values[field.handle] = Array.isArray(currentValue) ? currentValue : []
```

Locate the changed lines in current HEAD's `src/lib/sectionsDataLayer.ts` by structural marker (search for `field.handle` and `currentValue` together, and find the `values[field.handle] =` assignment that uses the `Array.isArray` ternary).

#### Apply the inverse via Edit

Replace the post-fix code with the pre-fix code:

```typescript
values[field.handle] = []
```

Use the Edit tool with sufficient context that the old_string is unique. A typical anchor:

```typescript
// Old (current HEAD):
        values[field.handle] = Array.isArray(currentValue) ? currentValue : []

// New (regression-introduced):
        values[field.handle] = []
```

Verify the change is in place and ONLY in the expected file:

```bash
cd /data/projects/wp-component-editor/ && git diff src/lib/sectionsDataLayer.ts | head -20
cd /data/projects/wp-component-editor/ && git status --porcelain
```

Expected: `git diff` shows the inverse change in `src/lib/sectionsDataLayer.ts`; `git status` shows that file as Modified plus this task's bookkeeping artefacts. No other file modified.

**Note: this regression covers only the TypeScript safety-net layer of pa-8.5-2.** The PHP layer (in `AdminPages.php`) was not revertible per e2e-7-2's analysis; the surgical Edit covers the TypeScript layer alone. The miss/catch verdict applies to the TypeScript-layer regression specifically — Chain 4.3 is the most direct catch surface.

### Step 3 — Dispatch the kitchen-sink against the regressed tree

Sequential dispatch with separate output dirs per the evaluator template's Sequential-Dispatch Artefact Preservation:

```bash
cd /data/projects/wp-component-editor/ && \
  START_FREE=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/kitchen-sink-free-regressed-rerun.txt ; \
  END_FREE=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END_FREE - START_FREE)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START_PREM=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/kitchen-sink-premium-regressed-rerun.txt ; \
  END_PREM=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END_PREM - START_PREM)) ms"
```

#### Catch expectations

The kitchen-sink is **expected to fail on Chain 4.3 (and possibly Chain 5.1)** on at least one environment. The failure shape:

- **Chain 4.3.1**: Layer 2 REST GET readback assertion `expect(wceData.sections).toHaveLength(1)` fails because the regressed `reconcileSections` overwrites with `[]`. The failing assertion text should be unambiguous: "Expected length: 1 / Received length: 0".
- **Chain 5.1**: Layer 2b CMS-mode re-save round-trip MAY fail if the regression's TypeScript layer affects the Globals path (depends on whether the wce_global post type's React mount goes through the same `reconcileFields` path). Verify empirically.

Capture per-environment output verbatim. Record:

- Which chain caught the regression (Chain 4.3 / Chain 5.1 / both / neither).
- Which environment caught it first (free / premium / both).
- The failing assertion's spec file:line and assertion text.
- The trace.zip path under `test-results-kitchen-sink-{env}/`.
- Optional: triage-summariser report on the failing trace (`summarise(tracePath)` from `tests/e2e/shared/triage-summariser.ts`).

#### Verdict outcomes

- **CAUGHT**: at least one chain failed on at least one environment with the expected assertion failure pattern. The Phase 7.5 closure work succeeded.
- **PARTIALLY CAUGHT**: catch on one environment but not the other (e.g., catch on premium but not free). Still validates A10 in principle but reveals a residual asymmetry.
- **MISSED**: kitchen-sink passes against the regressed tree. This would be a structural finding — Phase 7.5's chain authoring did not reach the regression's failure path. Investigate before declaring; the surgical Edit may have been incomplete, or the test post may not have been mounted by Playwright in a state that triggers the regressed code path (e.g., the post's existing data may be missing on the second navigation).

### Step 4 — Restore the working tree to byte-identical pre-audit state

#### Restore the inverted file

```bash
cd /data/projects/wp-component-editor/ && git checkout -- src/lib/sectionsDataLayer.ts
```

#### Verify byte-identical restoration

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected: ONLY the deliverable file (`tests/e2e/shared/regression-test-evidence-rerun.md`) and `spec.md` (for the A10 edit, which can be applied EITHER before or after restoration — recommend after, so the audit captures the final A10 status accurately) and the task-folder bookkeeping show as modified or untracked. All other files byte-identical to HEAD.

```bash
cd /data/projects/wp-component-editor/ && git diff src/lib/sectionsDataLayer.ts
```

Expected: empty diff.

```bash
cd /data/projects/wp-component-editor/ && git diff
```

Expected: empty EXCEPT for the deliverable file and spec.md A10 edit.

#### Re-run the kitchen-sink against the restored tree

This is mandatory — confirms the catch-and-restore cycle did not leave residue and that the restored tree passes the suite cleanly with all Phase 7.5 chains intact.

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free-restored 2>&1 | tee /tmp/kitchen-sink-free-restored-rerun.txt
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium-restored 2>&1 | tee /tmp/kitchen-sink-premium-restored-rerun.txt
```

Both must pass cleanly. Expected counts after Phase 7.5 closure:
- kitchen-sink-free: 12 passed + 1 skipped (Chain 5 free remains scope-skipped)
- kitchen-sink-premium: 14 passed (no skips)

If either fails, the restoration was incomplete OR an interleaving change broke the suite. Investigate before declaring done.

#### Verify post-run cleanup invariant

Per the kitchen-sink cleanup contract:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

All four must be clean.

### Step 5 — Update spec.md A10 (after restoration, before deliverable finalisation)

Locate the A10 row in `spec.md`'s Assumption Validation Log table. Edit:

- `Current Status`: change from `Invalidated` to `Confirmed` (CAUGHT) or `PARTIALLY CONFIRMED` (PARTIALLY CAUGHT) or leave at `Invalidated` with new evidence (MISSED).
- `Validated When`: change to `Phase 7.5 (e2e-7.5-6)`.
- `Validation Method`: write the catch verdict + evidence summary (chain name, environment, assertion text, wall-clock).
- `Outcome`: write a one-sentence confirmation citing the catch verdict.

Example for the CAUGHT case:

```
| A10 | Deliberately introducing a known PHP-WP-React-PHP regression and confirming the kitchen-sink catches it within one run validates the suite's regression-net function | Assumed (high confidence) | Confirmed | Phase 7.5 (e2e-7.5-6) | Audit re-introduced pa-8.5-2 (TypeScript safety-net layer via surgical Edit to src/lib/sectionsDataLayer.ts); kitchen-sink dispatched against both environments; Chain 4.3.1 (React reconciliation save round-trip) failed on premium with assertion `expect(wceData.sections).toHaveLength(1)` — Received length: 0. Catch verdict: CAUGHT. Restoration verified clean; re-run-after-restore both green. | Confirmed: kitchen-sink catches the deliberately introduced pa-8.5-2 regression within one run on Chain 4.3 (premium); Phase 7.5 closure work achieved the spec's central thesis. |
```

For PARTIALLY CONFIRMED, document which environment caught + which didn't and why.

For MISSED, document the unexpected outcome — this would be a structural finding indicating Phase 7.5's chains don't reach the regression's failure path, requiring further investigation.

### Step 6 — Write the deliverable

Per `playwright-deliberate-regression-audit.md`'s default deliverable structure, with the Regression Catch Verdict block as the centerpiece. Write to `tests/e2e/shared/regression-test-evidence-rerun.md`.

#### Required sections

1. **Header** — audit date, author (e2e-7.5-6), working tree at start (`git rev-parse HEAD`), target audited (kitchen-sink scenario suite, both environments, after Phase 7.5 closure work), reference artifact (Phase 7 e2e-7-2 deliverable + Phase 7.5 closure tasks), fixture-isolation assertion, autonomous-vs-live boundary (N/A — kitchen-sink is autonomously dispatchable).

2. **Summary** — regression candidate (pa-8.5-2 TypeScript safety-net layer), catch verdict (CAUGHT / PARTIALLY CAUGHT / MISSED), time-to-catch (chain + assertion + wall-clock), restoration verified clean, re-run-after-restore verdict, A10 status flip applied.

3. **Procedure** — Step 1 (candidate confirmation, SHA), Step 2 (surgical Edit applied — file:line of the change), Step 3 (kitchen-sink dispatch results: per-environment per-chain pass/fail), Step 4 (restoration command, post-restore git diff empty, re-run-after-restore both green, cleanup invariant clean), Step 5 (A10 edit applied to spec.md).

4. **Regression Catch Verdict block** (per the parent template's centerpiece shape):

```
Catch verdict: <CAUGHT | MISSED | PARTIALLY CAUGHT>
Candidate: pa-8.5-2 (TypeScript safety-net layer only — surgical Edit fallback)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — silent data loss when resolvedSections=[] with existing currentValue

Kitchen-sink result (regressed tree):
  - kitchen-sink-free: <pass count> passed, <skip count> skipped (<failure count> failures)
  - kitchen-sink-premium: <pass count> passed, <skip count> skipped (<failure count> failures)

Per-chain × environment grid:
  | Chain | Free | Premium |
  | ... etc ... |

Catch chain: <e.g., Chain 4.3 on premium>
Catch assertion: <spec file:line> — `<assertion text>`
Time-to-catch: <wall-clock from dispatch start to first failure>
Triage-summariser report: <path to trace.zip if available>

Comparison to e2e-7-2 audit:
  - Phase 7 verdict: MISSED (chain-coverage gap on Chain 5 + Chain 4.2 Layer 3)
  - Phase 7.5 closure: C1 + C2 + H1 + H2 resolved via e2e-7.5-1 / -2 / -3 / -4
  - Phase 7.5 verdict: <CAUGHT | PARTIALLY CAUGHT | MISSED> on <chain> (<env>)
  - Net: Phase 7.5 closure work achieved A10 confirmation
```

5. **Findings** — typically empty for a CAUGHT verdict (the audit succeeded; no findings to surface). For PARTIALLY CAUGHT, document the asymmetry as a Medium finding. For MISSED, document the structural gap as a Critical finding routing to a Phase 7.6 or Phase 8 follow-up task.

6. **Recommendations for Phase 8** — typically minimal for CAUGHT (lessons capture material; possibly a template catalogue addition if the surgical-Edit fallback's re-application revealed pattern-extraction opportunities). For PARTIALLY CAUGHT, recommend the asymmetry be addressed in Phase 8. For MISSED, recommend a Phase 7.6 (or whatever) closure of the residual gap.

7. **Out-of-scope observations** — anything noticed during dispatch that's not regression-related (e.g., flakiness on a chain, unexpected log output, cleanup invariant near-violations).

8. **Git status confirmation** — final `git status` snippet showing only the deliverable + spec.md A10 edit + task-folder bookkeeping.

## What You DO NOT Do

- Do NOT commit the regression revert under any circumstance. Step 4's restoration is non-negotiable; verify byte-identical state before declaring done.
- Do NOT modify any production code beyond the surgical Edit's targeted line in `src/lib/sectionsDataLayer.ts`. The Edit is reversed in Step 4.
- Do NOT modify the kitchen-sink spec to make it catch the regression. The catch IS the validation; Phase 7.5's chain authoring is what makes the catch possible.
- Do NOT pick a different regression candidate. pa-8.5-2 is mandated; the TypeScript safety-net layer is the surgical-Edit-revertible component.
- Do NOT skip the re-run-after-restore step. It is the byte-identical-restoration verification.
- Do NOT skip the spec.md A10 edit. The status flip is part of the deliverable.
- Do NOT modify the original `tests/e2e/shared/regression-test-evidence.md` from the e2e-7-2 deliverable. The original is the Phase 7 record; this audit's deliverable is a NEW file at `regression-test-evidence-rerun.md`.
