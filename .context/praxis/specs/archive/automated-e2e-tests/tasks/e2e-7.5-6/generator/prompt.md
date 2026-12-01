# Generator Prompt — e2e-7.5-6: Re-Run e2e-7-2 Audit (Validate A10)

You are an **auditor**, not an implementer. Your deliverable is the load-bearing closure of Phase 7.5: a deliberate-regression catch-verdict re-run validating that the cumulative Phase 7.5 work (Sage activation, view-finder singleton fix, global.yaml fixture, Chain 4.3 React-mode regression-net) achieves the spec's central thesis (assumption A10 — the kitchen-sink catches a deliberately introduced PHP-WP-React-PHP regression within one run). The original e2e-7-2 audit verdict was MISSED; this re-run expects CAUGHT.

This task uses `generator/playwright-deliberate-regression-audit.md` as its catalogue backbone — the same template e2e-7-2 used. The audit's no-fix discipline is mandatory: source code is touched only via the surgical Edit fallback to introduce the regression, and that Edit is reversed in Step 4 before handoff.

The deliverable is a NEW file at `tests/e2e/shared/regression-test-evidence-rerun.md` (the original `regression-test-evidence.md` is preserved as the Phase 7 record). It also includes a `spec.md` A10 row edit flipping status from Invalidated → Confirmed (or PARTIALLY CONFIRMED).

Working directory: `/data/projects/wp-component-editor/`. All file operations use this base.

## Read First

Before any work, read the audit-procedure runbook in this task folder: `generator/audit-procedure.md`. It contains:

- The mandated candidate (pa-8.5-2; SHA `cac305a1`) — no choice to make.
- The mandated revert mechanism (surgical Edit to `src/lib/sectionsDataLayer.ts`; standard git revert produces conflicts).
- The four-step procedure (candidate select → revert → dispatch → restore + verify) plus Step 5 (spec.md A10 edit) and Step 6 (deliverable authoring).
- Catch verdict expectations (CAUGHT primary, PARTIALLY CAUGHT acceptable, MISSED is a structural finding).
- The required deliverable sections per `playwright-deliberate-regression-audit.md`'s default shape.

**The runbook is the runbook.** Reading it first prevents wasted iterations on candidate selection (it's mandated), revert mechanism (it's mandated), or scope creep into other Phase 7.5 tasks' domains.

Also read these load-bearing references:

- `tests/e2e/shared/regression-test-evidence.md` — the original e2e-7-2 deliverable. Read in full before starting; the re-run is structurally an apples-to-apples comparison and the original deliverable's procedure section is the prior baseline.
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-2/handoffs/generator-result-1.md` — e2e-7-2's generator handoff (the rationale for the surgical-Edit-fallback discriminator and the candidate-selection rationale).

## Predecessor Output (Phase 7.5 dependencies: e2e-7.5-5)

This task depends on e2e-7.5-5 (SectionEditor warning audit). Before starting, runtime-read e2e-7.5-5's generator handoff and confirm:

- The audit deliverable was produced (`tests/e2e/shared/section-editor-warning-diagnosis.md` exists).
- No silent-guard pattern was applied to `src/main.tsx`.
- If small-fix path was taken, the bounded fix landed cleanly without breaking the kitchen-sink.

Per the `handoff-runtime-read` lesson, also runtime-read these earlier handoffs because they characterize the kitchen-sink's current state:

- `e2e-7.5-1/handoffs/generator-result-{N}.md` — Sage active on free; Acorn callable.
- `e2e-7.5-2/handoffs/generator-result-{N}.md` — view-finder singleton fix; Chain 4.2 Layer 3 reachable.
- `e2e-7.5-3/handoffs/generator-result-{N}.md` — global.yaml fixture; Chain 5.1 premium body authored.
- `e2e-7.5-4/handoffs/generator-result-{N}.md` — Chain 4.3 React-mode regression-net authored on both environments.

The cumulative state of these four predecessors is what this audit validates.

## Task

### Step 0 — Sanity baseline (kitchen-sink green pre-regression)

Before introducing the regression, confirm the kitchen-sink is clean:

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free-baseline 2>&1 | tee /tmp/kitchen-sink-free-baseline.txt | tail -20
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium-baseline 2>&1 | tee /tmp/kitchen-sink-premium-baseline.txt | tail -20
```

Expected counts (post Phase 7.5):
- kitchen-sink-free: 12 passed + 1 skipped (Chain 5 free remains scope-skipped — premium-only feature)
- kitchen-sink-premium: 14 passed + 0 skipped

If either fails on the baseline (pre-regression), STOP and surface as a finding — the audit cannot proceed with a non-clean baseline. The most likely cause is an interleaving change since e2e-7.5-4/-5 landed; investigate.

If both pass, proceed.

### Step 1 — Confirm pa-8.5-2 SHA

```bash
cd /data/projects/wp-component-editor/ && git log --oneline --all | rg -i 'pa-8\.5-2'
```

Expected: at least one hit including `cac305a1*`. The fix commit is `cac305a1dcf573633751fd20e8840dc270b27b19`.

### Step 2 — Apply the surgical Edit

Read the fix's diff:

```bash
cd /data/projects/wp-component-editor/ && git show cac305a1 -- src/lib/sectionsDataLayer.ts
```

Identify the changed lines (the `Array.isArray(currentValue) ? currentValue : []` ternary). Locate them in current HEAD's `src/lib/sectionsDataLayer.ts` by structural marker (`field.handle` + `currentValue` + the ternary expression).

Apply the inverse via Edit — replace the ternary with the bare `[]` assignment:

```typescript
// Old (current HEAD, preserves data):
        values[field.handle] = Array.isArray(currentValue) ? currentValue : []

// New (regression-introduced, discards data):
        values[field.handle] = []
```

The exact line numbers, surrounding context, and any nuances are best located by reading the file at runtime. Use the Edit tool with sufficient unique context that the old_string is unambiguous.

Verify:

```bash
cd /data/projects/wp-component-editor/ && git diff src/lib/sectionsDataLayer.ts | head -20
cd /data/projects/wp-component-editor/ && git status --porcelain
```

Expected: `git diff` shows the inverse change; `git status` shows the file as Modified plus this task's bookkeeping. NO other source file modified.

### Step 3 — Dispatch the kitchen-sink against the regressed tree

Per the runbook's Step 3, sequential dispatch with separate output dirs and per-environment wall-clock:

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/kitchen-sink-free-regressed-rerun.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END - START)) ms"
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/kitchen-sink-premium-regressed-rerun.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END - START)) ms"
```

Capture per-environment outputs verbatim into `/tmp/kitchen-sink-{env}-regressed-rerun.txt`. Identify:

- Which chain(s) failed.
- Which environment(s) caught.
- The failing assertion file:line and the assertion text.
- The trace.zip path under `test-results-kitchen-sink-{env}/`.

Expected catch surface: **Chain 4.3.1** — Layer 2 REST GET readback assertion `expect(wceData.sections).toHaveLength(1)` fails because the regressed `reconcileSections` returns `[]`. Chain 5.1 MAY also fail if the TypeScript safety-net regression affects the Globals path.

If neither chain fails (verdict MISSED), this is a structural finding — investigate per the runbook's Step 3 "verdict outcomes" section.

**MISSED inline summary**: a MISSED verdict means Phase 7.5's chain authoring did not reach the regression's failure path despite the closure work landing successfully. This is a Critical finding — the spec's central thesis (assumption A10) is unvalidated, and Phase 7.5 cannot conclude with the closure incomplete. Investigation hypotheses to consider in order:

1. **Surgical Edit was incomplete**: verify `git diff src/lib/sectionsDataLayer.ts` actually shows the inverse (bare `[]` assignment) BEFORE the dispatch ran. If the file was reverted by an interleaving mistake, re-apply the Edit and re-dispatch.
2. **Chain 4.3 trigger condition not met**: the regression manifests only when `resolvedSections.length === 0` AND `currentValue` non-empty. If Chain 4.3's beforeAll posts data with section_data that DOES resolve to a known section, the regressed code's empty-resolvedSections branch isn't traversed. Verify by checking whether the test post's section handle matches a fixture that exists at dispatch time.
3. **Chain 5.1 trigger condition not met**: same root issue applied to globals — if the wce_global REST POST creates data that doesn't trigger the React reconciliation path, only the post-meta save handler runs (which the surgical Edit doesn't affect).
4. **OPcache stale bytecode**: Docker FPM may be serving cached bytecode from before the Edit. Restart `wce_premium_php_fpm` and `wce_free_php_fpm` and re-dispatch.

If the MISSED verdict is confirmed after investigation, the recommended downstream task is a Phase 7.6 sub-phase that extends Chain 4.3 (or authors a Chain 4.4) with the empirically-required trigger condition. Document this in the deliverable's "Recommendations for Phase N+1" section as a Critical finding requiring Phase 7.6.

### Step 4 — Restore the working tree

```bash
cd /data/projects/wp-component-editor/ && git checkout -- src/lib/sectionsDataLayer.ts
cd /data/projects/wp-component-editor/ && git diff src/lib/sectionsDataLayer.ts
```

Expected: empty diff. The file is byte-identical to HEAD.

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected: ONLY the deliverable file (untracked or modified — depending on whether this is iter-1 or iter-N) and `spec.md` (after Step 5) modified, plus task-folder bookkeeping.

#### Re-run after restore (mandatory)

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free-restored 2>&1 | tee /tmp/kitchen-sink-free-restored-rerun.txt | tail -20
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium-restored 2>&1 | tee /tmp/kitchen-sink-premium-restored-rerun.txt | tail -20
```

Both must pass cleanly with the same counts as the Step 0 baseline. If either fails, restoration was incomplete — investigate.

#### Cleanup invariant

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

All four must be clean.

### Step 5 — Update spec.md A10

Per the runbook's Step 5, edit `spec.md`'s A10 row in the Assumption Validation Log table. The exact edit values depend on the catch verdict:

- **CAUGHT**: Status = Confirmed; Validated When = Phase 7.5 (e2e-7.5-6); Validation Method + Outcome = catch evidence summary.
- **PARTIALLY CAUGHT**: Status = PARTIALLY CONFIRMED (or include qualifier in Outcome); document the asymmetry.
- **MISSED**: Status remains Invalidated; Validation Method + Outcome capture the new evidence and the residual gap.

The runbook gives a worked example for the CAUGHT case. Apply that pattern, substituting the actual chain / assertion / wall-clock values from your dispatch.

### Step 6 — Write the deliverable

Per the runbook's Step 6, write `tests/e2e/shared/regression-test-evidence-rerun.md` with all eight required sections (Header, Summary, Procedure, Regression Catch Verdict block, Findings, Recommendations for Phase 8, Out-of-scope observations, Git status confirmation).

The deliverable is the work product of this task. Reference the original `regression-test-evidence.md` for procedural baseline, but author the new file as a self-contained record (a future reader should not have to read the original to understand the re-run).

### Step 7 — Final scope verification

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected modified/new files:
- `tests/e2e/shared/regression-test-evidence-rerun.md` (new)
- `spec.md` (A10 row edit)
- Task folder bookkeeping (handoffs, screenshots if any)

ANY other modified file is a hard scope-containment failure — investigate before declaring done.

## Boundaries (out of scope)

Per the audit's no-fix discipline:

- Do NOT commit the regression revert under any circumstance.
- Do NOT modify production code beyond the surgical Edit's targeted line in `src/lib/sectionsDataLayer.ts` (which is reversed in Step 4).
- Do NOT modify the kitchen-sink spec files. Catch is the validation.
- Do NOT pick a different regression candidate. pa-8.5-2 is mandated.
- Do NOT skip the re-run-after-restore step.
- Do NOT skip the spec.md A10 edit.
- Do NOT modify the original `tests/e2e/shared/regression-test-evidence.md` from the e2e-7-2 deliverable.

## Lessons Prescribed

Three prescribed lessons (per index entry):

- **`acceptance-criteria`** (weight 4): the audit IS the acceptance test for assumption A10. Apply by ensuring the catch verdict is rigorous (the failing assertion is named explicitly; the chain that caught is named; the comparison to e2e-7-2's MISSED verdict is documented). A vague "kitchen-sink seems to catch it" is not acceptance-criteria-compliant.

- **`fixture-isolation-for-round-trip-tests`** (weight 5): the audit mutates `src/lib/sectionsDataLayer.ts` mid-flight; restoration discipline IS the lesson. Apply by ensuring `git diff src/lib/sectionsDataLayer.ts` is empty post-restore AND the re-run-after-restore confirms suite cleanliness.

- **`browser-crash-fallback-via-analysis`** (weight 4): if any kitchen-sink dispatch crashes during the re-run, the runbook's Step 3 "verdict outcomes" section directs fallback to code-analysis evidence. Apply by NOT papering over a crash; record what was empirically observed and what the analysis-based hypothesis is.

## Coordination Notes (required)

Document explicitly:

- **Catch verdict**: CAUGHT / PARTIALLY CAUGHT / MISSED.
- **Catch chain + environment**: e.g., "Chain 4.3.1 on premium" (or "n/a" for MISSED).
- **Failing assertion**: spec file:line + assertion text.
- **Time-to-catch**: wall-clock from dispatch start to first failure.
- **Restoration verified clean**: `git diff` empty post-restore; `git status` shows only deliverable + spec.md.
- **Re-run-after-restore both green**: pass counts on both environments match Step 0 baseline.
- **Spec.md A10 edit applied**: cite the new Status / Validated When / Outcome values.
- **Comparison to e2e-7-2**: explicitly contrast (Phase 7 verdict MISSED + chain-coverage gap → Phase 7.5 verdict CAUGHT + closure validated).

## Output Format

Write your handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Required sections per the parent template plus deliberate-regression-audit specifics:

- **What was implemented**: the audit run + the deliverable + the spec.md A10 edit.
- **Files changed**: enumerate. Expected:
  - `tests/e2e/shared/regression-test-evidence-rerun.md` (new — the audit deliverable)
  - `spec.md` (A10 row edit)
  - `handoffs/screenshots/` (optional)
- **Verdict**: CAUGHT / MISSED / PARTIALLY CAUGHT (per environment if they differ).
- **Candidate selected** + **revert mechanism**: pa-8.5-2 + surgical Edit fallback (per the runbook's mandates).
- **Restoration verified clean**: yes/no with evidence.
- **Recommended downstream tasks**: typically minimal for CAUGHT; for PARTIALLY CAUGHT or MISSED, name the recommended Phase 8 / Phase 7.6 follow-up.
- **Deviations**: "None" if you followed the runbook exactly; otherwise document.
- **Coordination notes**: per the section above.
- **Lessons applied**: how each prescribed lesson shaped your decisions.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: surgical Edit location effort, dispatch capture parsing, restoration verification loops. Do not describe what you found — that belongs in the deliverable.

## Boundaries (general)

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.
