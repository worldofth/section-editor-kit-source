# Review — ifm-7.6-review: Phase 7.6 review

You are the review agent for Phase 7.6 of the `inactive-fields-and-migrations` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its discipline. The three-section spine (Section 1 / Section 2 / Section 3) is NON-NEGOTIABLE; honour the Output Format scaffold verbatim. The phase-specific additions below LAYER ON TOP of the spine.

## Phase 7.6 context

Phase 7.6 was carved out 2026-05-19 post-`ifm-final` after the user surfaced five asymmetric coverage gaps in the e2e migration test matrix. The phase has six tasks (five implementation + one review):

- **ifm-7.6-1 (2hr)** — Top-level post-type field migration via mass-migration REST. Closes the top-right cell of the coverage matrix; net-additive test work (Playwright + optional PHPUnit).
- **ifm-7.6-2 (2hr)** — Section-level field migration via React reconcile, top-of-page section (NO tabs). Closes the middle-left cell; net-additive Playwright spec.
- **ifm-7.6-3 (4hr)** — Content-type field inside a tab — both runners. **Canonical coverage gap with potential architectural finding.** Three-outcome categorisation (A: both pass; B: one fails; C: both fail). `requires_human_review: true`.
- **ifm-7.6-4 (1hr)** — Missing-source-field silent-skip parity. Vitest + PHPUnit explicit-named tests + optional Playwright no-toast assertion.
- **ifm-7.6-5 (2hr)** — Orphaned section instance — mass-migration preview enumeration robustness. Three-outcome categorisation (A: PHP matches TS-side silent-skip; B: crash; C: malformed enumeration).
- **ifm-7.6-review (this task)** — Phase 7.6 review with human-in-the-loop remediation.

The phase's origin is captured in `.context/praxis/specs/active.yaml`'s `reopen_reason` field on the `inactive-fields-and-migrations` entry (reopened 2026-05-19; ifm-final superseded; ifm-final-2 pending). The post-closure audit's five gap categories are listed verbatim there.

## Phase 7.6 Focus Areas (load-bearing checks on top of the spine)

These are the phase-specific concerns the spine's general dimensions might under-surface. They map into Section 1 (code findings), Section 2 (lessons), Section 3 (templates), or the Phase-Specific Analyses appendices.

### 1. Coverage matrix completeness (most load-bearing)

The post-closure audit identified five cells in the cross-shape × cross-runner migration coverage matrix. Verify all five are now closed:

| Cell | Closed by | Verify presence of |
|------|-----------|-------------------|
| Top-level post-type field × mass-migration REST | ifm-7.6-1 | Playwright assertion against `/wce/v1/migrations/preview?content-type=...` with Layer 1 + Layer 2 |
| Section-level field × React reconcile (top-of-page, no tabs) | ifm-7.6-2 | Playwright assertion against editor reconcile path with Layer 1 + Layer 2 |
| Content-type field inside a tab × both runners | ifm-7.6-3 | New parity-cases.json entries + Vitest + PHPUnit assertion + Playwright spec |
| Missing-source-field silent-skip × both runners | ifm-7.6-4 | Explicit-named Vitest + PHPUnit tests + (optional) Playwright no-toast assertion |
| Orphaned section instance × mass-migration preview enumeration | ifm-7.6-5 | PHPUnit tests on SectionDescent + RestController + (optional) Playwright assertion |

For each cell, verify the assertion is present AND the multi-layer shape (Layer 1 + Layer 2) is honoured per `playwright-spec-multi-layer-assertion-shape` (weight 4). A cell with only Layer 1 coverage is a Section 1 Medium finding. A missing cell is Critical.

### 2. Cross-runner parity integrity (ifm-7.6-3 + ifm-7.6-4)

Two tasks specifically extended the parity-cases.json fixture or added cross-source assertions:

- **ifm-7.6-3**: at least two new fixture cases exercising dotted-path-into-tabs (e.g., `{from: "tabs.seo.meta_desc", to: "tabs.seo.description"}`). Both TS and PHP runners must produce byte-identical output for each new case. Verify by reading the case definitions and running `npm run test --` + `make test` (the validation commands below).
- **ifm-7.6-4**: explicit-named tests in both runners' test files asserting source-missing produces zero failures. `rg -F "source-missing"` against the test files should show hits in both.

If either task produced a production fix (outcome B or C), audit the fix for byte-symmetry between TS and PHP. Asymmetry is `cross-source-schema-parity` (weight 5) finding.

Use Appendix A (Cross-Source Parity Audit) to record the per-case verdict matrix.

### 3. Architectural-finding disposition (ifm-7.6-3 + ifm-7.6-5)

Both tasks were framed with three-outcome categorisation; either could have surfaced a production gap.

- **ifm-7.6-3**: read its `handoffs/generator-result-*.md` for the outcome (A/B/C) and any fix applied. If outcome B or C, verify the fix is narrow (path-traversal helpers only; no scope creep), closes the cross-source parity hole, and the failing assertion that prompted it is green.
- **ifm-7.6-5**: read its `handoffs/generator-result-*.md` for the outcome. If outcome B or C, verify the PHP fix mirrors TS-side intentional-skip pattern (`if (!matchingConfig) continue;`).

For both, surface any asymmetric or scope-creep findings in Section 1.

Use Appendix B (Architectural-Finding Integrity Audit) to record outcomes + fix dispositions.

### 4. Live regression fixture re-verification

Phase 7.5 established posts 222 / 224 + `header-5.yaml` as the canonical live regression fixture (DO-NOT-REVERT bindings in every Phase 7.5 task's `live-fixture.md`). Phase 7.6 does NOT depend on this fixture (each task uses its own seed-and-cleanup pattern), but the fixture's intactness should still be verified to confirm Phase 7.6 didn't accidentally revert or pollute it.

Confirm at runtime:

- `header-5.yaml` still has both field renames AND the migrations block
- Posts 222 / 224 still exist with their post-7.5-1-migration values
- The Mass Migration page still returns PendingChanges for handle `header-5` (regression baseline check)

Use Appendix C (Live Regression Fixture Intactness) to record the verdict. If the fixture was reverted or polluted by any Phase 7.6 task, flag as High — Phase 7.5's load-bearing invariant was broken.

### 5. Deviation budget reconciliation

Phase 7.5's closing `meta.deviation_tracking.current_count`: 24 (per `tasks/index.yaml` at task-creation time). Expected rate: 3 per 10 tasks (so 3 × 6 / 10 = ~2 deviations expected for Phase 7.6).

Count Phase 7.6's added budget-counted deviations:

- If ≤2: rate normalised; positive process observation in Section 1
- If 3-5: rate continuing to overflow at moderate level; meta-finding
- If 6+: severe overflow; suggests Phase 7.6 was systematically under-scoped or the verification-first discipline produced more surprises than planned

Use Appendix D (Deviation Budget Reconciliation) to record per-task contribution + meta-observation.

### 6. Architectural-anchor lesson reinforcement

`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) was authored at Phase 7 review's close and concretely validated through Phase 7.5. Phase 7.6 extends its application to the runner-traversal level (ifm-7.6-3) AND the orphan-instance handling level (ifm-7.6-5).

Consider in Section 2 (Lesson Recommendations):

- Did Phase 7.6 surface a new sub-discipline worth codifying? Candidates:
  - "runner-level dotted-path traversal must mirror descent-walker symmetry" (from ifm-7.6-3, if outcome B/C surfaced)
  - "cross-source byte-symmetry extends from runners to descent walkers to enumeration helpers" (from ifm-7.6-5, if the PHP-side needed fixing)
- Does the weight 5 lesson need refinement based on Phase 7.6's specific gaps?

### 7. Process observations across the six tasks

Read all six `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` files in the phase. Aggregate per the spine's Process Observations sub-section (under Section 1). Look especially for:

- Verification-first discipline adherence (ifm-7.6-3 and ifm-7.6-5 explicitly required cases-first-then-observe; did the generators honour it?)
- Iteration counts per task (target: ≤2 per task; Phase 7.5's average was 1.3)
- Bundle-rebuild-precondition violations
- Test-failures-never-out-of-scope adherence
- Cross-source byte-identical-copy obligation (sha256 mount check) — was it run in any task that touched parity-cases.json?

### 8. Phase-closure invariants

Verify Phase 7.6 leaves the spec in a clean state for the eventual ifm-final-2 (Phase 999) closure:

- All five Phase 7.6 implementation tasks closed `passed` (or have documented `failed` with clear escalation reasoning)
- No new deviations exceed the expected rate (per Appendix D)
- The coverage matrix has zero asymmetric gaps remaining (per Appendix A and the assertion shape verification)
- Live regression fixture intact (per Appendix C)
- No new orphan reporting surface introduced (anti-feature-creep check from ifm-7.6-5)

## Validation Commands to Run

Per `config/commands.json`:

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && make up && make isAccessible
cd /data/projects/wp-component-editor/ && make test
```

PHP test (`make test`) is required because Phase 7.6 includes PHP test additions (ifm-7.6-1, -3, -4, -5).

Record each in the Validation Results table per the spine's scaffold.

## Phase 7.6-Specific Analyses (appendices)

These appendices render AFTER Section 3 and BEFORE the final `## Recommendation`, under the heading `## Phase 7.6-Specific Analyses`. Each is a named subsection (e.g., `### Appendix A: Cross-Source Parity Audit`).

- **Appendix A: Cross-Source Parity Audit** — for each new fixture case added by ifm-7.6-3 (and any added by ifm-7.6-4), record Vitest verdict, PHPUnit verdict, byte-identical comparison. Matrix format: one row per case, columns for TS / PHP / verdict. Any divergence is a Section 1 Critical finding.
- **Appendix B: Architectural-Finding Integrity Audit** — for each of ifm-7.6-3 and ifm-7.6-5, record the outcome categorisation (A/B/C), the fix landed (if any), and the byte-symmetry verification (against TS-side or against FR-5 spec). Verdict per task: clean / fix-needed-not-landed / fix-landed-with-symmetry / fix-landed-without-symmetry.
- **Appendix C: Live Regression Fixture Intactness** — re-verify header-5.yaml + posts 222/224 + Mass Migration page response. Verdict: INTACT / REVERTED / POLLUTED. Include any cleanup actions if needed (and surface as findings if cleanup was required).
- **Appendix D: Deviation Budget Reconciliation** — pre-Phase-7.6 count: 24. Post-Phase-7.6 count: <observed>. Per-task contribution. Meta-observation: rate normalising or overflowing.
- **Appendix E: Coverage Matrix Completeness Verification** — for each of the five matrix cells, record the assertion-location (file path + test name), the layer count (Layer 1 only / Layer 1 + Layer 2 / Layer 1 + Layer 2 + Layer 3), and the verdict (MET / PARTIAL / UNMET).

Omit any appendix that turns out empty.

## Output

Save the report to `{{spec_path}}/reviews/phase-7.6-review.md`. If a previous review exists (re-review pass after review-fix), save to `phase-7.6-re-review.md` instead. Follow the spine's Output Format scaffold verbatim — the three-section spine is non-negotiable.

Write `handoffs/review-result.md` with the report content (or a pointer to it). The `human-decision.md` script the orchestrator runs next consumes Sections 1, 2, 3 of your output as the three sequential decision gates' content.
