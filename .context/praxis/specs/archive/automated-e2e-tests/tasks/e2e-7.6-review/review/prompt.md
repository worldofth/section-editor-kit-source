# Review Prompt — e2e-7.6-review

This prompt adapts `.context/praxis/templates/review/phase-review.md` for the Phase 7.6 review. Phase 7.6 is a small carve-out (3 implementation tasks + this review) that closes C3 + C4 from the Phase 7.5 review and runs the third pa-8.5-2 deliberate-regression audit attempt expecting a CAUGHT verdict.

## Your Task

Review Phase 7.6's three implementation tasks (e2e-7.6-1, e2e-7.6-2, e2e-7.6-3) and the resulting state of the spec's central thesis (A10). Use the parent template's three-section spine (Code Findings / Lessons / Templates) plus a Phase 7.6-specific appendix focused on:

1. **A10 closure verification** — does `spec.md` row A10 now read `Confirmed` (CAUGHT verdict in e2e-7.6-3) or does it read `Invalidated` with a third MISSED finding? Both are valid task outcomes; only one validates the spec.
2. **C3 + C4 closure verification** — Chain 4.4 must exist in both spec files and exercise the regressed `else` branch; the audit-procedure template must have the bundle-rebuild step. Verify both empirically.
3. **The five-site `--output` sweep** from e2e-7.6-1 — verify the `rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` returns zero matches.
4. **Predecessor-pattern reuse** — Chain 4.4 should reuse Chain 4.3's helpers + selectors directly. Verify no duplication of `postJson`, `readNonce`, `CreatedPost`, container names, or REST routes.

## Read first

1. `.context/praxis/templates/review/phase-review.md` — the canonical phase-review methodology. This task adapts that template; read it in full to understand the methodology before writing.
2. `.context/praxis/specs/automated-e2e-tests/spec.md` — find row A10 and verify the current status against the audit verdict from e2e-7.6-3.
3. `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` — the parent review whose findings (C1=A10, C3, C4) Phase 7.6 closes. Verify each is closed.
4. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — read sessions related to Phase 7.6 (sessions 27, 28, 29 likely).
5. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — verify all three implementation tasks have `status: passed` and `next_task` is `e2e-7.6-review` (i.e., this task).
6. **All Phase 7.6 implementation handoffs** — read every generator-result + evaluator-result + documentation-result + process-reflection under:
   - `tasks/e2e-7.6-1/handoffs/`
   - `tasks/e2e-7.6-2/handoffs/`
   - `tasks/e2e-7.6-3/handoffs/`
7. The audit deliverable — `tests/e2e/shared/regression-test-evidence-rerun-2.md` (authored by e2e-7.6-3). Verify its structure matches the existing `regression-test-evidence-rerun.md` (the e2e-7.5-6 deliverable).

## Validation dispatch (dispatch yourself, don't infer from handoffs)

Per the parent template's review methodology, the reviewer runs an independent validation pass:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm test
cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/phase-7.6-review-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/phase-7.6-review-premium
```

(Note `--output test-results/<name>` form per `feedback_playwright_output_dirs.md`.)

Expected:
- type-check, lint, test, build:free, build:premium: green
- kitchen-sink-free: **13 passed + 2 skipped** (Chain 4.4 added in Phase 7.6)
- kitchen-sink-premium: **15 passed + 0 skipped**

If counts diverge from expected, capture and surface as a finding.

## Phase 7.6-Specific Findings to Look For

The parent template's Code Findings section uses C/H/M/L severity. Phase 7.6 specific concerns:

### A10 outcome scrutiny

If verdict was **CAUGHT**:
- Verify A10's "Notes" actually references the new deliverable (`regression-test-evidence-rerun-2.md`).
- Verify Chain 4.4 was the catching chain (or cite which chain caught and why).
- Cross-check the deliverable's discriminating evidence (assertion shape, trace.zip).
- Severity Critical if A10 status is `Confirmed` but Notes are vague — the validation chain breaks if downstream consumers can't trace back the evidence.

If verdict was **MISSED**:
- Verify the Phase 8 architectural review recommendation is captured rigorously (NOT speculative).
- Verify the deliverable does NOT contain modified Chain 4.4 or modified procedure (the "third MISSED → don't auto-extend" rule).
- Severity Critical regardless — three MISSED verdicts is a turning point in the spec's testing strategy.

### C3 + C4 closure verification

- Run `rg -n "Chain 4.4" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` — Chain 4.4 must exist in both.
- Run `rg -n "## Preconditions" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — must return one match.
- Run `rg -n "npm run build:free && npm run build:premium" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — must return at least one match.
- If any of these checks fail, the Phase 7.5 closure is incomplete — Critical finding.

### `--output` sweep verification

```
cd /data/projects/wp-component-editor && rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
```

Expected: zero matches. If any remain, e2e-7.6-1 sweep was incomplete — High finding (this was the load-bearing acceptance criterion for that task).

### Predecessor-pattern reuse

- Read Chain 4.4 in both spec files.
- Verify it reuses Chain 4.3's helpers (`postJson`, `readNonce`, `CreatedPost` interface). If duplicated, Medium finding (DRY violation).
- Verify it uses the same container names, REST routes, field handle (`content`), hidden-input selector. If diverged, High finding.

### Predecessor-correction reuse

Per the e2e-7.6-2 generator's predecessor-output discipline, Chain 4.4 should have applied Chain 4.3's three context corrections directly:

- WP-CLI shell-out for `_wce_data` seeding (NOT REST meta).
- Envelope keyed by field handle `content` (NOT literal `sections`).
- `form#post.submit()` for publish (NOT `page.click('#publish')`).

Spot-check via grep. If any correction was rediscovered (i.e., the generator went through an iter-1 → iter-2 boundary to apply it), flag in process observations as a friction signal worth capturing for Phase 8 lessons.

## Verdict criteria

Per the parent template:

- **APPROVE**: all Phase 7.6 implementation work delivered cleanly; A10 is `Confirmed`; sweep returned zero matches; no critical or high findings.
- **REQUEST_CHANGES**: A10 is `Confirmed` BUT one or more high/medium findings need remediation before Phase 7.6 closes; OR A10 is `Invalidated` (third MISSED) with a rigorous deliverable + Phase 8 recommendation (the "third MISSED" rule allows this verdict).
- **BLOCK**: A10 is `Invalidated` AND the third-MISSED finding is weakly-grounded (speculation rather than rigorous root cause); OR Phase 7.5 findings (C3, C4) regressed during Phase 7.6 work; OR critical sweep gaps remain.

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.6-review.md` AND to `handoffs/review-result-1.md`. Both paths must exist (the Phase 7.5 review skipped the `reviews/` write — review-fix had to retroactively copy. Don't repeat that mistake.).

## Output format

Per the parent template. Standard sections:

- Summary
- Re-Review Status
- Changes Overview
- Validation Results (verbatim)
- What's Good
- Section 1: Code Findings (C/H/M/L per the criteria above)
- Section 2: Lesson Recommendations (Phase 7.6 has new lesson candidates: `audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`)
- Section 3: Template Catalogue Recommendations
- Phase 7.6-Specific Analyses (A10 closure verification, C3/C4 closure verification, --output sweep verification, predecessor-pattern reuse)
- Recommendation: APPROVE / REQUEST_CHANGES / BLOCK

After writing the review, save a brief process reflection to `handoffs/process-reflection-review.md` using `.context/praxis/templates/handoff/process-reflection.md`.
