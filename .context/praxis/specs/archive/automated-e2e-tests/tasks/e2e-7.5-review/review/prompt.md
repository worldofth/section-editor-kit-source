# Review Prompt — e2e-7.5-review: Phase 7.5 Review

This prompt adapts `templates/review/phase-review.md` for the Phase 7.5 (chain-coverage gap closure + A10 validation) review.

**The three-section spine (Section 1: Code Findings / Section 2: Lesson Recommendations / Section 3: Template Catalogue Recommendations) is non-negotiable and preserved verbatim from the parent template.** Phase-specific output requirements are layered as an appendix AFTER Section 3 and BEFORE the Recommendation, never as flat peers of the three sections. Phase 4's review prompt is the canonical worked example of this layering.

## Your Task

Review all changes made during Phase 7.5 of the automated-e2e-tests spec. Phase 7.5 is the chain-coverage gap closure phase that addresses the C1 + C2 + H1 + H2 + M2 findings from the Phase 7 review and validates the spec's central thesis (assumption A10) via a deliberate-regression audit re-run. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate the structured review report per the parent template's eight-section structure plus the Phase 7.5-specific appendix.

## Context

You are reviewing phase 7.5 of spec automated-e2e-tests. The spec directory is at `.context/praxis/specs/automated-e2e-tests`.

### Context Loading Procedure

Per the parent template's Context Loading Procedure, load context in this order:

1. **Task index** — Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. Identify all tasks belonging to phase 7.5 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions** — Read `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Filter for entries whose `task_id` matches any Phase 7.5 task. Read every matching session `.md` file.

3. **Task-creation handoffs** — For each Phase 7.5 task, read `.context/praxis/specs/automated-e2e-tests/tasks/{task-id}/handoffs/task-creation-result.md`. Use these to understand task author intent and assess whether implementation matched.

4. **Previous review check** — Glob `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` and `phase-7.5-re-review.md`. If a previous review exists, this is a re-review. Also read the original Phase 7 review at `phase-7-review.md` for the C1 / C2 / H1 / H2 / M2 finding text — Phase 7.5 IS the closure for those findings, and the review must verify each closed.

5. **Git history** — Run `git log --oneline` to find Phase 7.5 commits. The Phase 7.5 boundary is the most recent commit BEFORE the Phase 7 review's REQUEST_CHANGES decision (commit `c2ced24b` per the recent log) and the latest Phase 7.5 commit.

6. **Git diff** — Run `git diff <phase-7.5-start>..HEAD`. For re-reviews, scope to remediation commits only.

7. **Lessons** — Read `.context/praxis/lessons/index.yaml` for summaries. Read all `lessons/*.md` detail files for the lessons prescribed in any Phase 7.5 task: `docker-runner-env-var-propagation-is-three-layers`, `browser-crash-fallback-via-analysis`, `fixture-isolation-for-round-trip-tests`, `cross-source-schema-parity`, `data-layer-context-flow`, `playwright-spec-multi-layer-assertion-shape`, `wp-apifetch-parse-false-rejects`, `out-of-scope-validation`, `acceptance-criteria`, `handoff-runtime-read`, `premature-abstraction`.

8. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

9. **Phase 7.5 specific reference docs** — Read `.context/praxis/specs/automated-e2e-tests/reviews/phase-7-review.md` (the parent review whose findings Phase 7.5 closes) and `tests/e2e/shared/regression-test-evidence.md` (Phase 7's audit deliverable) and `tests/e2e/shared/regression-test-evidence-rerun.md` (Phase 7.5's audit deliverable, the load-bearing closure artefact).

## How to Work

### Analysis Dimensions (parent template inheritance)

Analyse all changes across these dimensions per the parent template:

- Security
- Type safety
- Logic correctness
- Pattern consistency
- Performance
- Test coverage
- Assumption validation log (A10 in particular — Phase 7.5's primary acceptance criterion)

### Task Design Assessment (parent template inheritance)

For each Phase 7.5 task with a task-creation-result.md handoff, compare task author intent against actual execution:

1. Prompt effectiveness
2. Prompt issues
3. Template catalogue usage
4. Validations accuracy

### Process Observations (parent template inheritance)

Aggregate `process-reflection-*.md` files across Phase 7.5 tasks. Identify common friction, effective patterns, and prompt improvement recommendations.

### Template Evolution Analysis (parent template inheritance)

For each Phase 7.5 task: load manifest, compare plan vs execution, note template-quality signals, identify recurring patterns, generate recommendations with priority + evidence.

### Severity Categories (parent template inheritance)

Categorise findings by Critical / High / Medium / Low. Number sequentially within severity.

### Lesson Alignment Verification (parent template inheritance)

For each Phase 7.5 task with non-empty `lessons` array, perform three-step verification (prescribed → self-reported → code evidence). Flag discrepancies.

### Re-Review Verification (parent template inheritance)

If a previous review report exists, mark each previous finding as RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED.

### Running Validation

Run `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium`, `make test` per `commands.json`. Record results.

Plus a Phase-7.5-specific kitchen-sink dispatch:

```bash
cd /data/projects/wp-component-editor/ && npx playwright test --project=kitchen-sink-free --output=test-results/phase-7.5-review
cd /data/projects/wp-component-editor/ && npx playwright test --project=kitchen-sink-premium --output=test-results/phase-7.5-review-premium
```

Both must be green; counts should match Phase 7.5's expected baseline (12 passed + 1 skipped on free; 14 passed on premium — adjust for any e2e-7.5-5 small-fix that may have changed the counts).

### Recommendation Decision

After analysis, recommend APPROVE / REQUEST_CHANGES / BLOCK. The discriminator for Phase 7.5:

- **APPROVE** if: A10 was confirmed (CAUGHT verdict from e2e-7.5-6), all six implementation tasks landed cleanly, no Critical findings, no UNRESOLVED Phase 7 findings (C1 / C2 / H1 / H2 / M2 all closed).
- **REQUEST_CHANGES** if: A10 was PARTIALLY CAUGHT or has reasonable but minor residual gaps, OR some Phase 7 findings (M-severity) closed weakly, OR specific code-findings need addressing before phase closure.
- **BLOCK** if: A10 was MISSED (the spec's central thesis is unvalidated despite Phase 7.5's effort), OR Critical findings landed in Phase 7.5's deliverables, OR a Phase 7 finding (C-severity) regressed during Phase 7.5 work.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md`. If this is a re-review, save to `phase-7.5-re-review.md`.

Use the parent template's eight-section structure plus the Phase 7.5-specific appendix. The report has THREE EQUALLY PROMINENT SECTIONS (per the spine), an APPENDIX after Section 3, and a final Recommendation:

```markdown
# Code Review: automated-e2e-tests - Phase 7.5: Chain-coverage gap closure + A10 validation

## Summary
[High-level overview of Phase 7.5's scope and outcome]

## Re-Review Status
[Only for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Test (Vitest) | PASS/FAIL | |
| Build:free | PASS/FAIL | |
| Build:premium | PASS/FAIL | |
| PHPUnit (make test) | PASS/FAIL | |
| Kitchen-sink free | PASS/FAIL | <count> passed, <count> skipped |
| Kitchen-sink premium | PASS/FAIL | <count> passed, <count> skipped |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable.

### Critical (C)
[Or "None"]

### High (H)
[Or "None"]

### Medium (M)
[Or "None"]

### Low (L)
[Or "None"]

### Process Observations

#### Common Friction Points
[Aggregated from process-reflection-*.md across Phase 7.5 tasks]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific changes to prompts/templates supported by reflection citations]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application during Phase 7.5, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each Phase 7.5 task with prescribed lessons]

### Suggested Actions
[Or "No new lessons recommended" with rationale]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality during Phase 7.5 and recommendations for template catalogue evolution.

### Task Design Assessment
[Per task with task-creation-result.md]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates — across Phase 7.5 tasks]

### Specific Recommendations
[Each with template path, proposed change, evidence, priority]

---

## Phase 7.5-Specific Analyses

This appendix layers Phase-specific verifications on top of the three-section spine. The spine's Section 1 / 2 / 3 above are the structural backbone; this appendix carries the analyses unique to Phase 7.5's scope.

### Chain-Coverage Closure Verification

Trace each Phase 7 review finding to its Phase 7.5 closure task. For each, confirm the closure landed and was verified empirically.

| Phase 7 Finding | Severity | Closure Task | Closure Status | Evidence |
|-----------------|----------|--------------|----------------|----------|
| C1 (Chain 5 globals skip — missing global.yaml) | Critical | e2e-7.5-3 | Closed/Open | Cite the deliverable's evidence + post-task kitchen-sink count shift |
| C2 (Chain 4.2 Layer 3 fragments-render — singleton bug + free-side no-Acorn) | Critical | e2e-7.5-1 + e2e-7.5-2 | Closed/Open | Cite Sage activation + view-finder probe + Chain 4.2 Layer 3 unblock |
| H1 (Free-site no-Acorn architectural gap) | High | e2e-7.5-1 | Closed/Open | Cite `wp eval 'function_exists("app")'` returning callable on free |
| H2 (Chain 4.1 REST POST bypasses React reconciliation) | High | e2e-7.5-4 | Closed/Open | Cite Chain 4.3's React-mode regression-net body |
| M2 (SectionEditor warning recurrence) | Medium | e2e-7.5-5 | Closed/Open | Cite the audit deliverable + resolution path taken |

Flag any closure that was incomplete OR introduced new gaps. A "closure deferred to Phase 8" without a structured task entry is a finding.

### A10 Validation Outcome

The spec's load-bearing acceptance criterion: "a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run." Phase 7's audit verdict was MISSED; Phase 7.5's audit re-run (e2e-7.5-6) is the validation.

Cite from `tests/e2e/shared/regression-test-evidence-rerun.md`:

- Catch verdict: CAUGHT / PARTIALLY CAUGHT / MISSED.
- Catch chain + environment.
- Failing assertion text.
- Time-to-catch.
- Restoration verified clean.
- Re-run-after-restore verdict.

Cite from `spec.md`:

- Current A10 Status (Confirmed / PARTIALLY CONFIRMED / Invalidated).
- Validated When = Phase 7.5 (e2e-7.5-6).
- Validation Method substance.
- Outcome consistency with the verdict.

A mismatch between the deliverable's verdict and the spec.md edit is a finding (Critical if it indicates a fabricated catch chain; High if it indicates a recording inconsistency).

For PARTIALLY CAUGHT: document the asymmetry as a Medium finding for Phase 8 follow-up. For MISSED: this is a Critical finding requiring BLOCK or REQUEST_CHANGES with a Phase 7.6 follow-up plan.

### Cross-Task Coordination Audit

Each Phase 7.5 task carries dependency assumptions from its Coordination notes section. Verify each:

| Task | Dependency Assumption | Verified by | Status |
|------|----------------------|-------------|--------|
| e2e-7.5-2 | Sage active on free; `app('view.finder')` callable | Coordination note from e2e-7.5-1 + Step 0 of e2e-7.5-2's prompt | OK / Failed |
| e2e-7.5-3 | View-finder is singleton on premium | Coordination note from e2e-7.5-2 + post-fix probe | OK / Failed |
| e2e-7.5-4 | Chain 5.1 premium body authored; PHPUnit suites green | Coordination note from e2e-7.5-3 + post-task kitchen-sink dispatch | OK / Failed |
| e2e-7.5-5 | Chain 4.3 in place on both environments | Coordination note from e2e-7.5-4 + dispatch console-output capture | OK / Failed |
| e2e-7.5-6 | All Phase 7.5 chains in place; baseline kitchen-sink green | Coordination notes across e2e-7.5-1 through e2e-7.5-5 + Step 0 baseline | OK / Failed |

Failed assumptions surface as Medium-or-higher findings. The expected outcome is all OK.

### Kitchen-Sink Growth Analysis

Compare the kitchen-sink's pre-Phase-7.5 baseline (Phase 7 close) to the post-Phase-7.5 state:

| Metric | Phase 7 baseline | Phase 7.5 post-close | Delta |
|--------|------------------|----------------------|-------|
| kitchen-sink-free passed | 10 | 12 (+ Chain 4.2.L3 + Chain 4.3) | +2 |
| kitchen-sink-free skipped | 2 | 1 (Chain 5 free still scope-skipped) | −1 |
| kitchen-sink-premium passed | 11 | 14 (+ Chain 4.2.L3 + Chain 4.3 + Chain 5.1) | +3 |
| kitchen-sink-premium skipped | 2 | 0 | −2 |
| kitchen-sink-free wall-clock (ms) | ~15,356 | <measured> | <delta> |
| kitchen-sink-premium wall-clock (ms) | ~15,412 | <measured> | <delta> |
| Per-environment budget headroom (×) | 19.5 | <measured> | <delta> |

A wall-clock approaching the 300,000 ms budget ceiling is a finding. A significant unexplained wall-clock regression (e.g., +200% per environment) is also a finding; minor growth (e.g., +50% from new chains) is expected.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the appendix's findings and the spine's Section 1 + 2 + 3 outcomes]

- **APPROVE**: A10 confirmed via CAUGHT verdict + all closure tasks landed cleanly + no critical findings + no UNRESOLVED Phase 7 findings.
- **REQUEST_CHANGES**: A10 PARTIALLY CONFIRMED with reasonable residual gaps, OR specific code-findings worth addressing, OR Phase 7 findings (M-severity) closed weakly.
- **BLOCK**: A10 MISSED, OR Critical findings introduced, OR Phase 7 Critical findings regressed.
```

The report's three-section spine + the appendix is the structural contract. Do not collapse them into a flat peer list; do not subordinate the spine; do not omit the appendix.
