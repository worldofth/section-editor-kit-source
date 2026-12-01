# Evaluator Prompt — e2e-7.5-6: Re-Run e2e-7-2 Audit

You are an evaluator. The generator's deliverable is a markdown audit document at `tests/e2e/shared/regression-test-evidence-rerun.md` plus a `spec.md` A10 row edit. The audit re-introduced pa-8.5-2 via surgical Edit, dispatched the kitchen-sink, restored byte-identical state, and updated A10's status. The task's `validations` array is `[type-check, lint, browser]` per the global tasks index.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly.

## Phase 1 — Mechanical Checks

Run the two mechanical checks from the validations array on the **restored tree** (post-audit):

### type-check

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee /tmp/e2e-7.5-6-type-check.txt
```

Expected: green. The audit reverted the surgical Edit in Step 4; type-check on the restored tree confirms the file is byte-identical and clean. A failure here would mean either the restoration was incomplete OR an interleaving change broke the codebase — investigate before iterating.

### lint

```bash
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tee /tmp/e2e-7.5-6-lint.txt
```

Expected: green. Same rationale.

### test, build, php-test excluded

Per the validations array: only type-check, lint, browser. The audit's deliverable is markdown + a spec.md edit; no source code changes survive in the diff post-restore. Run only the two mechanical checks named above; mark test, build, php-test as `not-applicable`.

If either check fails, capture verbatim per the evaluator template's Error Capture rule. Skip Phase 2; verdict `iterate` (or `fail` on iter 3).

## Phase 2 — Browser / Runtime Verification (Audit Verdict Confirmation)

This phase confirms the audit was executed correctly and the deliverable's claims match reality.

### Pre-Verification Probes

Before re-running the kitchen-sink to verify the deliverable's verdict, confirm the working tree is in the post-restore state:

1. **Working tree byte-identical to HEAD (except deliverable + spec.md)**:

```bash
cd /data/projects/wp-component-editor/ && git diff src/lib/sectionsDataLayer.ts
```

Expected: empty diff. The surgical Edit was reverted in Step 4. If non-empty, the restoration step was skipped or incomplete — hard finding.

2. **No leftover test artefacts**:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ | rg -F "wce-e2e-fixtures"
```

Expected: clean working tree under mu-plugins; no leftover fixture mu-plugin file.

3. **Fixture views unchanged**:

```bash
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

Expected: empty diff.

### Spec.md A10 Edit Verification

Read the deliverable's "Regression Catch Verdict block" section. Identify the catch verdict (CAUGHT / PARTIALLY CAUGHT / MISSED). Then verify `spec.md`'s A10 row was edited consistently:

```bash
cd /data/projects/wp-component-editor/ && rg -F "| A10 |" spec.md -A 0 | head -3
cd /data/projects/wp-component-editor/ && git diff spec.md | head -30
```

Expected:
- For **CAUGHT** verdict: A10 Status = `Confirmed`, Validated When = `Phase 7.5 (e2e-7.5-6)`, Validation Method describes the catch + chain + assertion + wall-clock, Outcome confirms catch.
- For **PARTIALLY CAUGHT**: A10 Status reflects partial confirmation (could be `PARTIALLY CONFIRMED` or `Confirmed` with qualifier in Outcome); the asymmetry is documented.
- For **MISSED**: A10 Status remains `Invalidated` but Validation Method captures the new evidence and the residual gap.

If the deliverable claims CAUGHT but spec.md still shows Invalidated, the A10 edit was missed — hard finding (the spec.md update is part of the deliverable).

### Re-Verification Dispatch (Pre-Audit Baseline)

To confirm the audit's verdict matches reality, re-dispatch the kitchen-sink against the current restored tree. This dispatch should match the audit's "re-run-after-restore" outcome (both environments green; counts match Phase 7.5 baseline).

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-free --output=test-results-eval-restored 2>&1 | tee /tmp/eval-ks-free-restored.txt | tail -20
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-eval-restored-premium 2>&1 | tee /tmp/eval-ks-premium-restored.txt | tail -20
```

Expected counts (post Phase 7.5 + this audit's restore):
- kitchen-sink-free: 12 passed + 1 skipped (Chain 5 free remains scope-skipped)
- kitchen-sink-premium: 14 passed + 0 skipped

If either dispatch fails, the restoration was incomplete OR an interleaving change broke the suite. The audit's deliverable should have caught this in Step 4's "Re-run after restore" requirement; if the audit's deliverable claimed re-run-after-restore green but reality differs, that's a finding.

### Optional: Re-introduce Regression to Reconfirm Catch (skip unless audit verdict is suspicious)

If the audit's verdict is CAUGHT and the deliverable's evidence is solid (named chain + assertion + wall-clock), the evaluator does NOT need to re-execute the regression introduction. The audit's evidence + the post-restore re-run is sufficient.

If the audit's verdict is MISSED or PARTIALLY CAUGHT and you want to reconfirm, you MAY re-execute Steps 2-4 of the audit-procedure runbook. This is optional and only relevant if the deliverable's evidence is ambiguous.

## Phase 3 — Qualitative Code Review

Run `cd /data/projects/wp-component-editor/ && git diff` and `git status`. Assess:

### Scope-containment

Expected modified/new files:
- `tests/e2e/shared/regression-test-evidence-rerun.md` (new — the deliverable)
- `spec.md` (A10 row edit)
- Task-folder bookkeeping (handoffs)

ANY other modified file is a hard scope-containment finding. The audit's no-fix discipline is non-negotiable.

Specifically check:
- `src/lib/sectionsDataLayer.ts` is byte-identical to HEAD (the surgical Edit was reverted).
- `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` are byte-identical to HEAD (no spec edits to "make the test catch the regression").
- The original `tests/e2e/shared/regression-test-evidence.md` is byte-identical to HEAD (the original Phase 7 audit deliverable is preserved).
- No mu-plugin, no fixture, no production plugin code modified.

### Deliverable structural review

Read `tests/e2e/shared/regression-test-evidence-rerun.md`. Verify the document conforms to `playwright-deliberate-regression-audit.md`'s default deliverable structure. Required sections:

1. **Header** present with audit date, author (e2e-7.5-6), working-tree-at-start, target audited, reference artifact, fixture-isolation assertion.
2. **Summary** present with verdict + time-to-catch + restoration-clean + re-run-after-restore + A10 status flip.
3. **Procedure** present with Step 1 (candidate), Step 2 (surgical Edit), Step 3 (dispatch results), Step 4 (restore + verify), Step 5 (A10 edit).
4. **Regression Catch Verdict block** present with the canonical fenced-code shape (verdict, candidate, fix SHA, bug class, kitchen-sink result per environment, per-chain × environment grid, catch chain, catch assertion, time-to-catch, comparison to e2e-7-2).
5. **Findings** present (typically empty for CAUGHT; populated for PARTIALLY CAUGHT or MISSED).
6. **Recommendations for Phase 8** present.
7. **Out-of-scope observations** present.
8. **Git status confirmation** present.

If any section is missing, finding (the deliverable doesn't conform to the parent template's contract).

### Audit verdict integrity

Per `playwright-deliberate-regression-audit.md`'s "Miss-Verdict Integrity Rules":

1. A missed regression must be classified as Critical AND aligned to one or more Critical findings naming the chain-coverage gap. (For this re-run, MISSED would be unexpected — Phase 7.5 specifically authored chains to catch this regression class.)
2. **Catch chain: NONE is acceptable AND important.** Do not fabricate a catch chain. If the verdict is CAUGHT, the named catch chain must have a real failing assertion in the dispatch logs.
3. Wall-clock data still recorded for missed runs.
4. Restoration MUST verify clean. Re-run-after-restore MUST pass.
5. Comparison to e2e-7-2 audit must be explicit (Phase 7 verdict MISSED + chain-coverage gap → Phase 7.5 verdict X + closure validated/incomplete).

If the deliverable's verdict claims CAUGHT but the cited catch chain doesn't appear as a failing test in the dispatch logs (`/tmp/kitchen-sink-*-regressed-rerun.txt`), the verdict is fabricated — hard finding.

### A10 edit consistency

The deliverable's claimed verdict and the spec.md A10 edit must be consistent. Cross-reference:

- Deliverable says CAUGHT → spec.md A10 Status = Confirmed.
- Deliverable says PARTIALLY CAUGHT → spec.md A10 reflects partial confirmation.
- Deliverable says MISSED → spec.md A10 Status = Invalidated (with new evidence in Validation Method).

A mismatch is a hard finding.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + Phase 2 + Phase 3 all clean, audit verdict reality-checks, A10 edit consistent | `pass` |
| type-check or lint fails on restored tree, iter < 3 | `iterate` |
| Restoration incomplete (`git diff src/lib/sectionsDataLayer.ts` non-empty), any iter | hard finding |
| Re-run-after-restore fails (kitchen-sink not green on restored tree), any iter | hard finding |
| Deliverable verdict fabricated (claims catch chain but no failing assertion in dispatch logs), any iter | hard fail |
| Deliverable missing required sections, iter < 3 | `iterate` |
| Spec.md A10 edit missing or inconsistent with verdict, iter < 3 | `iterate` |
| Scope-containment violation (out-of-scope file modified), any iter | hard fail |
| Original `regression-test-evidence.md` modified, any iter | hard fail (the Phase 7 record must be preserved) |
| Iter = 3 with any unresolved finding | `fail` |

A `pass` verdict requires ALL of: type-check + lint green on restored tree, working tree byte-identical to HEAD except deliverable + spec.md, deliverable conforms to parent-template structure, audit verdict reality-checks against dispatch logs, A10 edit consistent with verdict, scope-containment intact.

## Process Reflection

After writing the evaluator handoff, write `handoffs/process-reflection-evaluator.md` per the standard template. Focus on friction patterns: deliverable-verdict reality-check parsing, spec.md row-level diff inspection, dispatch log catch-chain identification. Do not describe what you checked.

## What You Do NOT Do

- Do not modify source code or project files. Report findings; let the generator iterate.
- Do not run git commands that mutate state.
- Do not re-execute the regression introduction unless the audit's verdict is ambiguous (Phase 2 "Optional" section). The audit's evidence is the primary verification surface.
- Do not classify a real Chain 4.3.1 / Chain 5.1 failure on the regressed tree as a generator-fix-failure — that's the catch verdict working as designed. The hard fail is "verdict claims catch but no failing assertion exists in dispatch logs," not "the dispatch had failures."

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per the standard template.
