# Generator Result — e2e-7.5-6 (Iteration 1): Deliberate-Regression Sanity Test Re-run

## What was implemented

Ran the Phase 7.5 deliberate-regression sanity audit re-run against the kitchen-sink suite. The audit attempted to validate assumption A10: "deliberately introducing a known PHP-WP-React-PHP regression is caught by the kitchen-sink within one run," specifically comparing against the Phase 7 e2e-7-2 audit's MISSED verdict.

**Audit outcome**: **MISSED verdict (second consecutive)** — the kitchen-sink passed against the regressed tree on both environments. The regression (pa-8.5-2 TypeScript safety-net layer, surgical Edit to `src/lib/sectionsDataLayer.ts`) did NOT cause any chain to fail. The Phase 7.5 closure work (C1 + C2 resolved) was confirmed present and functional at baseline, but a new structural gap C3 was identified that prevents the MISSED verdict from becoming a CAUGHT verdict.

**Root cause of C3**: The regressed `else` branch (`values[field.handle] = []`) is only reached when `resolvedSections.length === 0`. Chain 4.3 seeds posts with section handle `kitchen-sink-premium`, which IS resolvable from the `wce_e2e_test.yaml` fixture. `resolveSections()` returns `length=2 > 0` — the `if` branch (`reconcileSections`) is always taken, never the `else` branch where the regression lives.

**Additional structural finding C4**: Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`) BEFORE the kitchen-sink tests run. The surgical Edit was applied after globalSetup completed, so the bundle the tests executed against was compiled from the unregressed source. Even if C3 were addressed (unresolvable handle), the regressed TypeScript would not be in the compiled bundle. A revised audit procedure must include a bundle rebuild step AFTER the surgical Edit and BEFORE dispatching the kitchen-sink.

**Working tree restored**: `git checkout -- src/lib/sectionsDataLayer.ts` restored the file to HEAD. Post-restoration kitchen-sink runs confirm both environments green at baseline counts.

---

## Files changed

**New file (audit deliverable)**:
- `tests/e2e/shared/regression-test-evidence-rerun.md` — the Phase 7.5 re-run audit deliverable per the structure in `generator/audit-procedure.md`. Contains header, summary, full procedure narrative, Regression Catch Verdict block, findings (C3 + C4), recommendations for Phase 7.6, out-of-scope observations, and git status confirmation.

**Modified file (spec.md A10 row)**:
- `.context/praxis/specs/automated-e2e-tests/spec.md` — A10 row updated. Status remains `Invalidated`. `Validated When` updated to `Phase 7.5 (e2e-7.5-6)`. Validation Method and Outcome updated to document the re-run's MISSED verdict with root-cause analysis for C3, confirmation that C1 and C2 are resolved, and the Phase 7.6 follow-up requirement.

**No other files modified**. Confirmed via `git status` (clean except deliverable + spec.md) and `git diff` (empty on all tracked files except spec.md).

Production code, tests/e2e specs, mu-plugin, lifecycle scripts, and fixture files are byte-identical to HEAD.

---

## Verdict

**MISSED** on both environments.

```
Catch verdict: MISSED
Candidate: pa-8.5-2 (TypeScript safety-net layer only — surgical Edit fallback)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — silent data loss when resolvedSections=[]
           with existing currentValue

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    12 passed, 2 skipped (no failures) — wall-clock 16,129 ms
  - kitchen-sink-premium: 14 passed, 0 skipped (no failures) — wall-clock 18,546 ms

Catch chain: NONE
Catch assertion: NONE
Verdict: MISSED (C3: else branch unreachable; C4: bundle pre-built before Edit)
```

---

## Candidate selected + Revert mechanism

- **Candidate**: pa-8.5-2 (mandated per runbook)
- **Revert mechanism**: Surgical Edit fallback (mandated per runbook). Applied to `src/lib/sectionsDataLayer.ts` line 271–276, replacing `Array.isArray(currentValue) ? currentValue : []` ternary with bare `[]`. Located by structural marker: `else` block following `if (resolvedSections.length > 0)` in `field.type === 'sections'` branch of `reconcileFields`.
- **Note**: Same revert mechanism as e2e-7-2 (surgical Edit fallback, same file, same lines). The apples-to-apples comparison holds.

---

## Restoration verified clean

- **Post-restore `git diff src/lib/sectionsDataLayer.ts`**: Empty — file byte-identical to HEAD.
- **Post-restore `git status`**: `nothing to commit, working tree clean` (excluding deliverable + spec.md).
- **Re-run-after-restore, free**: 12 passed + 1 skipped — PASS. Matches Step 0 baseline.
- **Re-run-after-restore, premium**: 14 passed — PASS. Matches Step 0 baseline.
- **Cleanup invariant**: `git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty; `ls site/web/app/mu-plugins/` shows only `bedrock-autoloader.php` and `bedrock-disallow-indexing/`; `git diff tests/e2e/fixtures/` empty.

---

## Recommended downstream tasks

### Phase 7.6 — Chain 4.4: React reconciliation null-config path (CRITICAL)

Author a Chain 4.4 that explicitly targets the `else` branch of `reconcileFields` by:
1. Using a section handle that is NOT resolvable from the post-type's sections list.
2. Re-building the bundle AFTER the surgical Edit and BEFORE dispatch (add `npm run build:free && npm run build:premium` to the audit procedure's Step 2.5).

This addresses both C3 (trigger condition not met) and C4 (bundle pre-built before Edit). Without these two fixes, the pa-8.5-2 TypeScript-layer regression cannot be caught by the kitchen-sink, and A10 remains unvalidated.

**Estimated scope**: Small — one new chain in both spec files, plus a revised audit procedure step.

### Audit procedure revision

The `generator/playwright-deliberate-regression-audit.md` template should be updated to include a mandatory bundle rebuild step between the surgical Edit (Step 2) and the kitchen-sink dispatch (Step 3):

```bash
# Step 2.5 — Rebuild bundle after regression Edit (mandatory for TS layer audits)
npm run build:free && npm run build:premium
```

This ensures the regressed TypeScript is compiled into the JS bundle the tests execute against. Without this step, TypeScript-layer surgical Edits are inert from the browser's perspective.

---

## Deviations

None in procedure execution. The runbook was followed exactly: predecessor handoffs read → baseline confirmed → SHA confirmed → surgical Edit applied → verification → dispatch (free then premium) → restoration → re-run-after-restore → cleanup invariant → spec.md A10 edit → deliverable written.

The MISSED verdict is itself the finding — it is not a deviation. The runbook's MISSED inline summary directed the investigation, which found C3 and C4 as structural causes.

**Notable**: C4 (bundle pre-built before Edit) was not documented in the e2e-7-2 deliverable. This re-run uncovered it by reasoning through the Playwright globalSetup lifecycle. It is possible that e2e-7-2's MISSED verdict was also partly caused by C4, but this cannot be confirmed retroactively without re-reading the e2e-7-2 execution log.

---

## Coordination notes

- **Catch verdict**: MISSED
- **Catch chain + environment**: n/a — neither environment caught
- **Failing assertion**: n/a — no assertion failed
- **Time-to-catch**: n/a
- **Restoration verified clean**: Yes — `git diff` empty post-restore; `git status` shows only deliverable + spec.md
- **Re-run-after-restore both green**: Yes — free 12 passed + 1 skipped; premium 14 passed
- **Spec.md A10 edit applied**: Status remains `Invalidated`; Validated When = `Phase 7.5 (e2e-7.5-6)`; Outcome documents C1+C2 resolved, C3+C4 identified, Phase 7.6 required
- **Comparison to e2e-7-2**: Phase 7 MISSED because C1 (Chain 5 skip) + C2 (Chain 4.2 Layer 3 skip). Phase 7.5 resolved C1 + C2 but revealed C3 (else branch unreachable from Chain 4.3's fixture config) + C4 (bundle pre-built before Edit). Both phases share the same structural surgical-Edit limitation; Phase 7 did not analyse the bundle-lifecycle issue.
- **Phase 7.5 closure work confirmed**: C1 resolved (Chain 5.1 passes on premium at baseline); C2 resolved (Chain 4.2 Layer 3 passes on both environments at baseline); premium baseline count 14/14 (vs. Phase 7's 11/13 passing).

---

## Lessons applied

### `acceptance-criteria` (weight 4)

The audit IS the acceptance test for A10. Applied by treating a MISSED verdict as a rigorous negative result, not a pass. The catch chain is named as NONE, the catch assertion as NONE, and the miss root-cause is traced through two distinct structural causes (C3: trigger condition not met; C4: bundle lifecycle). A vague "kitchen-sink ran and didn't catch it" is not acceptable — the deliverable names specifically why the `else` branch cannot be reached under the current fixture configuration and why the bundle lifecycle makes the surgical Edit inert. The e2e-7-2 comparison is documented explicitly: same candidate, same revert mechanism, Phase 7.5 closure work resolved C1+C2 but a new gap C3+C4 emerged.

### `fixture-isolation-for-round-trip-tests` (weight 5)

The surgical Edit mutation is the tracked-state change requiring isolation. Applied via:
- `git checkout -- src/lib/sectionsDataLayer.ts` in Step 4
- `git diff src/lib/sectionsDataLayer.ts` confirmed empty post-restore
- Re-run-after-restore both green — confirms restoration is byte-identical, not just cosmetically clean
- Cleanup invariant: all four checks clean (mu-plugins, themes, fixtures)
- No committed file outside the deliverable scope was modified

### `browser-crash-fallback-via-analysis` (weight 4)

No browser crash occurred during the audit dispatches. The investigation of the MISSED verdict used code analysis exclusively:
- Read `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` to identify the sections list
- Listed `tests/e2e/fixtures/sections/` to confirm both handles exist
- Read `src/lib/sectionsDataLayer.ts` lines 258–277 to confirm the `if/else` branch structure
- Reasoned through Playwright's globalSetup lifecycle to identify the C4 bundle pre-build issue

These code-analysis evidences are deterministic and do not require browser observation. The lesson's "fallback verdicts grounded in evidence are valid" principle applies — the MISSED verdict is grounded in the structural analysis, not in "it didn't fail so it probably works."
