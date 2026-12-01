# Task Creation Result — e2e-7.5-6

## Task overview

Task e2e-7.5-6 — "Re-run e2e-7-2 audit: re-introduce pa-8.5-2 via surgical Edit fallback, dispatch full kitchen-sink, verify catch within one run on Chain 4.3 or Chain 5; restore byte-identical; update spec.md A10 from Invalidated to Confirmed" — is the load-bearing acceptance test for assumption A10 and the empirical closure of Phase 7.5. Its concrete deliverable is two coupled changes: a NEW markdown audit document at `tests/e2e/shared/regression-test-evidence-rerun.md` recording the catch verdict, plus a `spec.md` edit flipping the A10 row's Status from Invalidated to Confirmed (or PARTIALLY CONFIRMED, or MISSED with new evidence).

The task exists because Phase 7.5's structural-gap closures (Sage activation, view-finder singleton fix, global.yaml fixture, Chain 4.3 React-mode regression-net, M2 audit) need empirical validation that they collectively achieve the spec's central thesis. Phase 7's e2e-7-2 audit verdict was MISSED — the kitchen-sink failed to catch the deliberately introduced pa-8.5-2 regression because Chain 5 was skipped on both environments and Chain 4.2 Layer 3 was skipped on both. Phase 7.5 closed those gaps with chain-authoring work. This audit re-run is the empirical confirmation that the closures landed correctly.

The audit re-uses e2e-7-2's procedure verbatim — same candidate (pa-8.5-2), same surgical-Edit-to-`src/lib/sectionsDataLayer.ts` revert mechanism (the standard `git revert` and `git apply -R` mechanisms produce irreconcilable conflicts in `AdminPages.php` and `AdminPagesTest.php` per e2e-7-2's deviation 2). Where e2e-7-2's verdict was MISSED on a kitchen-sink with Chain 5 + Chain 4.2 Layer 3 both skipped, this re-run expects CAUGHT on Chain 4.3 (the React-mode regression-net authored by e2e-7.5-4) and possibly Chain 5.1 (the CMS-mode regression-net authored by e2e-7.5-3). The exact catch surface depends on whether the surgical-Edit-revertible TypeScript safety-net layer affects the Globals path or only the wce_e2e_test post-edit path.

The deliverable is a NEW file (`regression-test-evidence-rerun.md`), not a destructive update to `regression-test-evidence.md`. The original e2e-7-2 deliverable is preserved as the Phase 7 record; this task adds a sibling document for the Phase 7.5 record. This preserves the audit trail across the spec's lifecycle.

## Template catalogue patterns referenced

The generator prompt uses **`generator/playwright-deliberate-regression-audit.md`** verbatim — exactly the template e2e-7-2 used. This is intentional: re-running an audit is an apples-to-apples comparison, and using the same template ensures the same procedure is applied. The template embeds the four-step procedure (candidate selection → revert → dispatch → restore + verify), the Regression Catch Verdict block as the deliverable's centerpiece, the Conflict-Handling Fallback section that names the surgical-Edit pattern e2e-7-2 used, the Miss-Verdict Integrity Rules, and the discriminator between PHP-WP-React-PHP cycle regressions and PHP-only regressions.

The static context file `generator/audit-procedure.md` is adapted from e2e-7-2's audit-procedure.md with three substitutions per the customisations recorded in the manifest:

1. **Step 1 candidate-selection optionality removed**: pa-8.5-2 is mandated. cef-5-3, pa-9-2, and other candidates from the original procedure's list are explicitly NOT acceptable for this re-run because the comparison's value is apples-to-apples against e2e-7-2's verdict.

2. **Step 2 revert mechanism mandated as surgical Edit**: e2e-7-2's deviation 2 documented that standard `git revert --no-commit` and `git show ... | git apply -R` both produce irreconcilable conflicts. The runbook directs the generator to skip those mechanisms entirely and use the surgical Edit fallback from the start. This avoids wasted iterations on a known-failing approach.

3. **Step 3 catch expectation flipped from MISSED-acceptable to CAUGHT-required**: e2e-7-2's procedure documented MISSED as a valid (if undesired) verdict because the kitchen-sink had structural gaps. Phase 7.5 closed those gaps; this re-run expects CAUGHT. The runbook explicitly names CAUGHT as the primary expectation, PARTIALLY CAUGHT as acceptable with rationale, and MISSED as a structural finding requiring further investigation.

The runbook also adds Step 5 (spec.md A10 edit), which was not in e2e-7-2's original procedure because A10 was Pending at the time (no validation yet attempted). With the audit's verdict in hand, the spec.md update is part of the deliverable.

The evaluator prompt uses `evaluator/prompt.md` as the base, with a narrowed Phase 1 (only type-check + lint per validations array — no test, build, or php-test) and a Phase 2 specifically tuned to the audit's verdict-confirmation pattern. The evaluator does NOT re-execute the audit's regression introduction by default (the audit's evidence is the primary verification surface); only re-introduces if the deliverable's verdict is ambiguous. The qualitative phase audits the deliverable's structural conformance to the parent template's eight required sections plus the spec.md A10 edit consistency check.

The documentation prompt is `documentation/standard.md` straightforwardly. The audit_summary block in documentation-result is populated per the deliverable's verdict + catch chain + comparison to e2e-7-2.

## Validations rationale

The task's `validations` array is `[type-check, lint, browser]` per the global tasks index. The choice rationale:

- **`type-check` included**: the audit mutates `src/lib/sectionsDataLayer.ts` mid-flight and reverts in Step 4. Type-check on the restored tree confirms the file is byte-identical and the codebase is clean. A failure here would mean either restoration was incomplete OR an interleaving change broke the codebase.
- **`lint` included**: same rationale — restored tree should pass lint cleanly. Plus a sanity-pass against the deliverable + spec.md edit.
- **`test` excluded**: no Vitest unit tests cover the audit procedure or the kitchen-sink chains; running them would re-run the unit suite for no signal relevant to this task.
- **`build` excluded**: no source code changes survive in the diff (the surgical Edit is reverted); a build run would be no-op.
- **`browser` included**: the kitchen-sink dispatch IS the audit's primary verification surface. The evaluator's Phase 2 confirms the audit's verdict matches reality.
- **`php-test` excluded**: no PHP touched. Premium PHPUnit suite was already validated by e2e-7.5-3 (no-leakage check); re-running it here adds no signal.

Confirmed against `.context/praxis/config/commands.json`. The kitchen-sink dispatch shape uses `npx playwright test --project=kitchen-sink-{env} --output=test-results-kitchen-sink-{env}` — the same Playwright-Dispatch Variant as other Phase 7.5 tasks.

## Prompt design choices

The generator prompt is optimised against six failure modes:

1. **Wrong candidate selection** — generators sometimes try to pick a different candidate (cef-5-3, pa-9-2) reasoning "more variety is better." The runbook explicitly mandates pa-8.5-2 as the only acceptable candidate; the rationale is the apples-to-apples comparison with e2e-7-2.

2. **Standard git revert attempt** — even with the surgical Edit fallback documented, generators sometimes try `git revert` first "to see if it works this time." The runbook explicitly directs the surgical Edit from the start; the standard revert is documented as known-failing with conflicts in `AdminPages.php` and `AdminPagesTest.php`.

3. **Skipped re-run-after-restore** — once the catch verdict is in hand, generators sometimes skip the re-run-after-restore step assuming the restoration is "obviously" complete. The runbook makes the re-run-after-restore mandatory; the evaluator's Phase 2 also re-dispatches as a verdict-reality-check.

4. **Skipped spec.md A10 edit** — the deliverable focus is the markdown audit document; generators sometimes treat the A10 edit as "documentation work for the documentation step." The runbook makes the A10 edit part of the audit deliverable (Step 5), and the evaluator's Phase 2 verifies the edit landed and is consistent with the verdict.

5. **Modified original `regression-test-evidence.md`** — a destructive-update temptation. The original is the Phase 7 record; this audit's deliverable is a NEW file. The runbook explicitly prohibits modification of the original; the evaluator's Phase 3 scope-containment check verifies it.

6. **Fabricated catch chain** — the audit could claim CAUGHT verdict and name a catch chain that didn't actually fail in the dispatch logs. The Miss-Verdict Integrity Rules from the parent template are explicit: do not fabricate a catch chain. The evaluator's Phase 3 cross-references the deliverable's named catch chain against the dispatch logs (`/tmp/kitchen-sink-*-regressed-rerun.txt`) — a mismatch is a hard fail.

The static context file `generator/audit-procedure.md` carries five distinct load-bearing pieces of context: the four-step procedure (with Phase-7.5-specific substitutions), the catch expectations (CAUGHT primary, PARTIALLY CAUGHT acceptable, MISSED structural finding), the surgical Edit's exact code shape (pre-fix `[]` vs post-fix ternary), the spec.md A10 edit's worked example, the deliverable's eight required sections. Inlining any of these into the prompt body bloats it; the structured static context file makes them rereadable in iter-N+1.

## Concerns and risks

**Surgical Edit code shape may have evolved**. e2e-7-2's deliverable cites the pre-fix code as `values[field.handle] = []` and the post-fix code as `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`. If `src/lib/sectionsDataLayer.ts` has been further edited since `cac305a1`, the current HEAD's code may not match the post-fix shape exactly — perhaps additional checks were added (e.g., a third condition checking for null) that change the surrounding context. The runbook directs the generator to read `git show cac305a1` for the canonical pre/post shapes and locate the current code by structural marker (`field.handle` + `currentValue` + ternary), but the generator may need to adapt the surgical Edit to match HEAD's evolved shape. Document any adaptation as a deviation.

**MISSED verdict possibility (post-review-fix: inline summary added)**. If the audit comes back MISSED, this is a structural finding indicating Phase 7.5's chain authoring did not reach the regression's failure path. After the phase review's REQUEST_CHANGES iteration, the generator prompt's Step 3 now includes an inline summary of MISSED's meaning + four ranked investigation hypotheses (1: surgical Edit incomplete; 2: Chain 4.3 trigger condition not met; 3: Chain 5.1 trigger condition not met; 4: OPcache stale bytecode), plus an explicit recommendation that MISSED routes to a Phase 7.6 sub-phase rather than just "investigate." This eliminates the prior dependency on the runbook's Step 3 ambiguity — generators encountering MISSED have a structured starting point. The most likely root cause remains hypothesis 2 (the test post's data may not satisfy the `resolvedSections.length === 0` AND `currentValue` non-empty trigger), but the structured hypothesis ranking accelerates investigation.

**Wall-clock variability**. The kitchen-sink's per-environment baseline is ~15s post Phase 7. With the new chains (Chain 4.3, Chain 5.1), the per-environment wall-clock should be ~18-22s. The audit's regressed dispatch may differ depending on where the failure occurs (Chain 1 fails fast; Chain 4.3 or 5.1 fails after dependency-chain setup). The deliverable's "Time-to-catch" field captures the wall-clock from dispatch start to first failure; this differs from total dispatch wall-clock. The runbook directs the generator to measure both.

**Restoration verification depth**. The restoration's correctness is verified by `git diff src/lib/sectionsDataLayer.ts` empty + `git status` clean + re-run-after-restore green. Three verification surfaces should be enough — but the most insidious failure mode is "diff is empty but the OPcache holds the regressed bytecode." Docker setups vary on whether OPcache invalidates on file change automatically; a stale OPcache during re-run-after-restore could produce false-positive (suite fails on what looks like the regressed code) or false-negative (suite passes despite some other corruption). The runbook addresses this implicitly via Step 4's re-run-after-restore — if it fails, investigate; if it passes, the restoration is functional regardless of OPcache state.

**Spec.md A10 edit format**. The Assumption Validation Log is a markdown table with specific column headers. The generator's edit must preserve table structure (no broken pipes, correct column count). The static context file gives a worked example for the CAUGHT case; the evaluator's Phase 2 verifies the edit landed via grep + visual diff. A malformed edit would surface as a pipe-count mismatch finding.

**Phase 7.5-review dependency**. e2e-7.5-review depends on this task (e2e-7.5-6) per the index. The review's verdict will be informed by this audit's catch verdict — a CAUGHT verdict means the review can recommend APPROVE; a MISSED verdict means the review may recommend REQUEST_CHANGES (route to Phase 7.6). This task's outcome shapes the phase's overall closure trajectory.
