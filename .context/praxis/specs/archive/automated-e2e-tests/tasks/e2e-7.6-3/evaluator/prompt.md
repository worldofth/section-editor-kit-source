# Evaluator Prompt — e2e-7.6-3

You are evaluating the generator's third pa-8.5-2 deliberate-regression audit attempt. The audit procedure is now correct (post-e2e-7.6-1) and Chain 4.4 exists (post-e2e-7.6-2). The expected verdict is CAUGHT; if MISSED, the generator should have surfaced rigorous root-cause analysis rather than auto-extending.

This is an audit task — `validations: [type-check, lint, browser]`. No `test`/`build` validations; the deliverable is a markdown audit report + a possible spec.md A10 update + a small surgical Edit applied + restored byte-identical.

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration) — the generator's claims, verbatim command output, verdict.
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-3/generator/audit-procedure-and-success-criterion.md` — the briefing that scoped the task.
3. `tests/e2e/shared/regression-test-evidence-rerun-2.md` — the audit deliverable. Read in full; verify it matches the briefing's expected structure.
4. `.context/praxis/specs/automated-e2e-tests/spec.md` — find row A10; verify the update is consistent with the verdict.
5. `src/lib/sectionsDataLayer.ts` — verify byte-identical to HEAD via `git diff` (the surgical Edit should have been restored).
6. `git status` and `git diff --stat` — verify scope containment.

## Phase 1: Mechanical Checks

### 1.1 — type-check

```
cd /data/projects/wp-component-editor && npm run type-check
```

Expected: green. Run this on the RESTORED tree (the generator should have restored before declaring done).

### 1.2 — lint

```
cd /data/projects/wp-component-editor && npm run lint
```

Expected: green.

If either fails, capture verbatim and verdict `iterate`.

## Phase 2: Browser Verification

The audit happened during the generator step; this evaluator's browser dispatch is to verify the RESTORED baseline (no orphan effects from the audit).

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-eval-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-eval-premium
```

Expected:
- kitchen-sink-free: **13 passed + 2 skipped**
- kitchen-sink-premium: **15 passed + 0 skipped**

If counts diverge, the generator failed to restore correctly OR didn't rebuild the bundle after restore (Step 4 of the procedure). Verdict `iterate`.

## Phase 3: Audit Verification

### 3.1 — Surgical Edit restored byte-identical

```
cd /data/projects/wp-component-editor && git diff src/lib/sectionsDataLayer.ts
```

Expected: empty output. Any non-empty diff means the restore was incomplete — verdict `iterate`.

### 3.2 — Bundle was rebuilt after restore

The bundle should reflect HEAD, not the regressed source. Verify by reading the deliverable's Step 4 narrative — it should explicitly capture the post-restore `npm run build:free && npm run build:premium` invocation. If missing, the generator skipped the post-restore rebuild — surface as a Critical finding (the bundle would still execute regressed code on subsequent test runs until rebuilt).

### 3.3 — Audit deliverable structure

Read `tests/e2e/shared/regression-test-evidence-rerun-2.md` and verify it contains all sections from the briefing's "Audit deliverable" section:

- Summary + verdict
- Step 0: Baseline (with verbatim count output)
- Step 1: Surgical Edit (with the literal Edit + line numbers)
- Step 2: Bundle rebuild (with verbatim build output)
- Step 3: Regressed-tree dispatch (with verbatim test output, identifying which chains failed)
- Step 4: Restore + rebuild + baseline re-dispatch (verbatim outputs proving baseline returns)
- Findings (Critical or Confirmed)
- Recommendations (CAUGHT: A10 advances; MISSED: Phase 8 architectural review)

If any section is missing or substantively underspecified, verdict `iterate`.

### 3.4 — Verdict has discriminating evidence

If CAUGHT:
- Which chain(s) failed must be named explicitly.
- The failure shape (`Expected: array of length 1, Received: []` or equivalent) must be captured verbatim.
- trace.zip availability must be noted (per `trace: 'retain-on-failure'` in playwright.config.ts).

If MISSED:
- Root-cause analysis must be rigorous (NOT speculative). The deliverable should identify what failed structurally and why.
- The deliverable must explicitly recommend Phase 8 architectural review (NOT a Phase 7.7 carve-out).
- The deliverable must NOT contain modified Chain 4.4 or modified audit procedure (the "third MISSED → don't auto-extend" rule).

If the verdict has weak evidence, verdict `iterate` and request stronger discriminating proof.

### 3.5 — spec.md A10 update consistency

Read row A10 in `spec.md`. Verify:

- If verdict CAUGHT: status is `Confirmed`, Validated When includes `+ Phase 7.6 (e2e-7.6-3)`, Notes references the new deliverable.
- If verdict MISSED: status remains `Invalidated`, Notes appended with the third MISSED finding referencing the new deliverable.

If A10 was not updated, OR was updated inconsistently with the verdict, verdict `iterate`.

### 3.6 — Existing rerun.md preserved byte-identical

```
cd /data/projects/wp-component-editor && git diff tests/e2e/shared/regression-test-evidence-rerun.md
```

Expected: empty output. The existing (Phase 7.5) audit deliverable must NOT have been modified by this task.

If non-empty, verdict `iterate` and quote the unauthorized changes.

## Phase 4: Cleanup Invariant

```
cd /data/projects/wp-component-editor && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git diff site/web/app/themes/
cd /data/projects/wp-component-editor && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git diff tests/e2e/fixtures/
```

Expected: all four clean (no mu-plugin residue, no theme drift, no fixture mutation).

## Phase 5: Scope Containment

```
cd /data/projects/wp-component-editor && git status --short
```

Expected modifications:
- `tests/e2e/shared/regression-test-evidence-rerun-2.md` (new file)
- `.context/praxis/specs/automated-e2e-tests/spec.md` (A10 row update only)
- (Plus task-folder bookkeeping under `tasks/e2e-7.6-3/handoffs/`.)

Forbidden modifications:
- `src/lib/sectionsDataLayer.ts` should be byte-identical (the surgical Edit was applied + restored).
- Any other source file under `src/`.
- Any spec file under `tests/e2e/free/` or `tests/e2e/premium/` (Chain 4.4 was authored by e2e-7.6-2; do NOT touch).
- Any fixture under `tests/e2e/fixtures/`.
- Any template under `.context/praxis/templates/`.
- The existing `tests/e2e/shared/regression-test-evidence-rerun.md` (Phase 7.5 deliverable; preserve).
- Any spec.md row OTHER than A10.
- Anything under `.frameworks/praxis/`.

If forbidden modifications are present, verdict `iterate` (or `fail` on iteration 3).

## Verdict Rules

The audit's verdict (CAUGHT or MISSED) is a content-level outcome the generator reports. The evaluator's verdict (`pass` / `iterate` / `fail`) is about whether the generator followed the procedure correctly and authored a rigorous deliverable.

- **pass** — procedure followed end-to-end (Step 0 through Step 4); deliverable structure complete with verbatim evidence; surgical Edit restored byte-identical; bundle rebuilt after restore; spec.md A10 updated consistently with the verdict; existing rerun.md preserved; cleanup invariant clean; scope contained. **The audit verdict (CAUGHT or MISSED) is acceptable either way as long as the procedure was followed and findings are rigorous.**
- **iterate** — procedural gaps the generator can correct in a focused next iteration. Quote the specific gap.
- **fail** (iteration 3 only) — if iter-3 still has gaps. Per SKILL.md, iteration 3 verdict is `pass` or `fail`, never `iterate`.

## Output Format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- **Phase 1 results** — verbatim output of type-check + lint.
- **Phase 2 results** — verbatim output of both restored-baseline dispatches; confirmation of expected counts.
- **Phase 3 results** — per-sub-section verification (3.1–3.6).
- **Phase 4 results** — cleanup invariant verbatim outputs.
- **Phase 5 results** — scope-containment git status.
- **Audit verdict (relayed)** — what the generator reported (CAUGHT or MISSED). Note: this is informational; the evaluator's verdict is independent.
- **Evaluator verdict** — pass / iterate / fail.

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- You do NOT re-run the surgical Edit / regression dispatch yourself. The generator already ran the audit; you verify the artefacts.
- You do NOT fix anything. Verdicts are the channel.
- You do NOT modify Chain 4.4 or the audit procedure even if you think the audit shape could be improved. Out of this task's scope.
- You do NOT mark `pass` if the bundle was not rebuilt after restore (Phase 3.2). That's a hidden hazard.
- You do NOT mark `pass` if `git diff src/lib/sectionsDataLayer.ts` is non-empty after restore. The surgical Edit must be byte-identical reverted.
