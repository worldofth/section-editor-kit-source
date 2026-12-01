# Review Prompt: e2e-6-review — Phase 6 (Spot-Check Suite v1)

You are reviewing Phase 6 of the `automated-e2e-tests` spec — the spot-check suite v1. The phase produced a single implementation task (`e2e-6-1`) authoring six independent Playwright spot-check spec files distributed across `tests/e2e/free/` and `tests/e2e/premium/`. The spot-checks pin contracts the historical PHP-WP-React-PHP cycle regressions revealed (config-editor save round-trip on both environments, premium-only live preview, clipboard between pages). This is the first phase to exercise Phase 3's mu-plugin filter override and `WCE_E2E_FIXTURES_PATH` env-var propagation in real test-driven save flows, AND the first phase to apply the multi-layer assertion shape (UI → on-disk YAML → optional REST meta) that the kitchen-sink scenario in Phase 7 will reuse.

This adapts `.context/praxis/templates/review/phase-review.md` for the Phase 6 context. The base template owns the universal review discipline — context loading procedure, analysis dimensions, severity categories, the lesson-alignment three-step verification, the manifest summary, and (most importantly) **the three-section spine that is non-negotiable**. The Phase 6-specific notes below add focus areas that layer ON TOP OF the spine, never UNDER it.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not ornamental, they are not optional, and they must not be subordinated to one another. Each drives one of three sequential decision gates in the human-decision step: a report missing Section 2 silently reduces Decision 2 to "no recommendations to consider", and a report missing Section 3 does the same to Decision 3.

The Phase 6-specific dimensions below are **NOT peers of the three sections**. They are layered on top:

- Dimensions that produce code-level findings → routed into **Section 1** (with the appropriate severity).
- Dimensions that produce lesson-shaped insights (the multi-layer assertion shape worth codifying as a lesson, weight increases on existing lessons proven load-bearing in Phase 6) → routed into **Section 2**.
- Dimensions that produce template-shape insights (a new `playwright-spec-multi-layer.md` template if the pattern recurs, sharpening on `playwright-spec.md` for spot-check vs setup-spec contexts) → routed into **Section 3**.
- Dimensions that produce phase-specific analysis without naturally landing in 1/2/3 → rendered as a **Phase 6-Specific Analyses appendix after Section 3 and before the Recommendation**, under a single `## Phase 6-Specific Analyses` heading. Phase 4's review prompt is the canonical worked example of this appendix pattern; Phase 5's review followed the same pattern.

If you find yourself writing Output Format guidance that re-states what the base template already says (severity categories, finding numbering, recommendation values), stop and delete it — the base template is loaded into your context and re-stating competes with it.

## Your Task

Review all changes made during Phase 6 of the `automated-e2e-tests` spec. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report following the three-section spine plus the Phase 6-Specific Analyses appendix.

## Context

You are reviewing phase `6` of spec `automated-e2e-tests`. The spec directory is at `.context/praxis/specs/automated-e2e-tests`.

### Context Loading Procedure

Load context in this order (per the base template):

1. **Task index**: Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. Phase 6 contains exactly two tasks: `e2e-6-1` (the spot-check authoring task) and `e2e-6-review` (this task). Note their statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `e2e-6-1`. Read every matching session `.md` file for the full narrative — decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read `.context/praxis/specs/automated-e2e-tests/tasks/e2e-6-1/handoffs/task-creation-result.md` (the authoring rationale this very review will assess against).

4. **Previous review check**: Glob `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md` and `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation); read the previous report and filter `progress/index.yaml` for `type: review-fix` entries related to Phase 6.

5. **Git history**: Run `git log --oneline` to find Phase 6 commits. The phase-start commit is the `e2e-5-review` close (current HEAD at task creation) or the most recent commit before the first `[e2e-6-1]` commit. The phase-end commit is the latest `[e2e-6-1]` commit (or `[e2e-6-1.X]` iterations).

6. **Git diff**: Run `git diff <phase-start-commit>..HEAD` to see all changes. Re-review scoping: scope the diff to remediation commits if a previous review exists.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read in full the three prescribed lessons for this phase — `data-layer-context-flow.md`, `fixture-isolation-for-round-trip-tests.md`, `wp-apifetch-parse-false-rejects.md` — to verify lesson application.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Spec acceptance criteria**: Read the Acceptance Criteria section of `.context/praxis/specs/automated-e2e-tests/spec.md`. Phase 6's evidence directly informs three criteria: "the spot-check suite runs in under two minutes per environment", "no test ever commits a file (verified via `git status` post-run)", and "no fixture modification leaks into the shipping theme (verified via `git diff site/web/app/themes/`)". Verify each criterion against the evaluator's wall-clock measurements and post-run cleanup verification output.

10. **Project plan**: Read the Phase 6 section of `.context/praxis/specs/automated-e2e-tests/project-plan.md` for the named initial spot-check set. Verify each named spot-check is present in the diff (or, if absent, the deviation is justified in the task's progress session).

## Phase 6-Specific Focus Areas

These dimensions guide your reading. Each finding from these dimensions is routed into Section 1 (code), Section 2 (lessons), Section 3 (templates), or the Phase 6-Specific Analyses appendix per the routing rules above.

### 1. Multi-Layer Assertion Completeness

The save-path spot-checks (section-free, section-premium, post-type-free, post-type-premium) MUST apply UI assertion + on-disk YAML assertion. Check each spec for both layers. A save-path spec missing the on-disk YAML assertion is a HIGH finding (the regression-net mechanism is broken — UI alone replicates the failure mode `data-layer-context-flow` was authored against).

For the live-preview spec and the clipboard spec, multi-layer is not applicable as a YAML round-trip. Verify each has at least one assertion verifying the observable side effect (live-preview iframe updates, clipboard paste produces expected destination data).

### 2. Independent-Spec Discipline

`rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` should return zero matches in the new files. Each spec must have its own `beforeEach`/`afterEach` (or per-test inline) cleanup. Cross-spec state sharing is a HIGH finding (defeats the point of spot-checks vs. kitchen-sink).

### 3. Cross-Source Schema Parity Audit

Run `rg -F` for each spelling-sensitive identifier and verify the count matches the topology:

- `kitchen-sink-free` and `kitchen-sink-premium` (section handles) — appearing across fixture YAML, post-type YAML, and any spot-check spec that asserts on them. Drift = silent failure.
- `wce_e2e_test` (post-type slug, underscore form) — must NOT drift to `wce-e2e-test`.
- Any new handle a spot-check creates (e.g., `spot-check-section-yaml-${Date.now()}` or similar) — must be referenced consistently within the spec across creation, assertion, and teardown.
- Fixture file path: any spec that reads from disk must read from `tests/e2e/fixtures/sections/<handle>.yaml` (NOT `tests/e2e/fixtures/views/blocks/<handle>.yaml` — that's Blade templates only, per e2e-3-2's deviation; NOT `site/web/app/themes/sage/...` — that's the shipping theme).

A drift finding is HIGH (silent project-skip or fixture-not-found at runtime). Cite the file and line.

### 4. Acceptance Criterion Measurement

The spec acceptance criterion is "spot-check suite runs in under two minutes per environment". The evaluator's handoff should report per-environment wall-clock for `npx playwright test --project=spot-check-free` and `--project=spot-check-premium`. Verify:

- Both wall-clocks were measured and recorded (an evaluator handoff that ran the dispatch but did not record wall-clock is a MEDIUM finding — the criterion was not verified).
- Both wall-clocks are under 120000ms. A wall-clock at 121000–130000ms is a MEDIUM finding (criterion failed but close); over 130000ms is HIGH (criterion clearly missed).
- The pre-build durations (`npm run build:free`, `npm run build:premium`) were captured. The Assumption Validation Log row A9 ("pre-building both is acceptable wall-clock cost") depends on these.

### 5. Fixture-Isolation Invariant Verification

The post-run cleanup verification from the evaluator's handoff is the load-bearing check:

- `git status site/web/app/mu-plugins/` — must be empty.
- `git diff site/web/app/themes/` — must be empty.
- `ls site/web/app/mu-plugins/` — must NOT contain `wce-e2e-fixtures.php`.

If the evaluator's handoff reports any of these as non-clean, this is a CRITICAL finding (the `tests-never-commit` invariant is violated; the spec's central fixture-isolation premise has not held; downstream phases cannot proceed). Inspect the failure mode interpretation: modified shipping theme = filter override broken; leftover runtime mu-plugin = `globalTeardown` skipped; drifted fixture YAML = save-without-restore violation. Each interpretation has different remediation paths.

If the evaluator's handoff reports clean state, the invariant holds for this phase — this is direct evidence the e2e-3-3 carry-forward S7 propagation chain works end-to-end (the mu-plugin's `WCE_E2E_FIXTURES_PATH` getenv() resolves correctly inside the container) and is a candidate for an Assumption Validation Log update on A4.

### 6. Premium-Only Spec Project Resolution

Verify the live-preview spec lives at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` (NOT under `tests/e2e/free/`). The project topology routes `tests/e2e/premium/` only to `spot-check-premium` and `kitchen-sink-premium`; a misplaced premium-only spec under `tests/e2e/free/` would silently run against the free build (where `__FEATURE_LIVE_PREVIEW__` is false) and either skip silently or fail unhelpfully. A misplacement is a HIGH finding.

### 7. Phase 7 Readiness

The project plan states: "Pattern: Page Object Model split into helpers under `tests/e2e/shared/pages/` … Multi-layer assertion shape proven in Phase 6 carries forward." Phase 6 is intentionally simpler (no POM); Phase 7 is where POM and serial chains land. Assess whether:

- The spot-check primitives the generator authored (fixture loading, multi-layer assertions, `requestUtils` REST teardown) are reusable as Phase 7's substrate. Any pattern that worked here and would NOT generalise to a kitchen-sink chain is a finding (not severity-blocking, but flagged for Phase 7 awareness).
- The deferral of POM was sound. If a single spec in Phase 6 felt awkward without POM, that's a signal for Phase 7's authoring; surface as a Section 3 template recommendation if the awkwardness suggests a `playwright-spec-multi-layer.md` template variant might warrant authoring before Phase 7 starts.

### 8. Carry-Forward S7 Resolution

The e2e-3-3 review carry-forward S7 documented that `WCE_E2E_FIXTURES_PATH` is set on the runner's `process.env` but the env-var-to-PHP-FPM-container propagation half was unverified at task-creation time. Phase 6 is the first phase where this propagation is exercised end-to-end. The generator's smoke verification protocol (in the e2e-6-1 prompt) and the evaluator's post-run cleanup verification jointly close this carry-forward — IF both pass.

If the evaluator's handoff shows the cleanup invariant holds AND the generator's handoff confirms env vars were verified inside the FPM container during the smoke check, S7 is closed. Note this in the Phase 6-Specific Analyses appendix and recommend the corresponding Assumption Validation Log update.

If S7 was NOT verified or revealed a broken propagation chain, this is a CRITICAL finding for this phase and a HIGH finding for Phase 7 readiness — Phase 7's kitchen-sink depends on the same propagation working over a longer-running scenario.

## Severity Categories

(Per base template — preserved.)

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, authentication/authorization bypass, fixture-isolation violations.
- **High** (`H{n}`): Multi-layer-assertion gaps in save-path specs, cross-source schema parity drift, type safety violations, missing error handling at system boundaries, premium-only spec misplacement.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches, wall-clock budget over but close.
- **Low** (`L{n}`): Style preferences, minor optimizations, documentation improvements.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

## Lesson Alignment Verification

Per the base template's three-step verification:

For each task in Phase 6 with a non-empty `lessons` field in `tasks/index.yaml`, verify:

1. **What was prescribed**: e2e-6-1's `lessons: [data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects]`.
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the code evidence shows**: The actual changes in the git diff.

Flag discrepancies. Note effective applications.

For `data-layer-context-flow` specifically: the multi-layer assertion shape in save-path specs is the regression-net mechanism. Verify each save-path spec has both layers; verify the on-disk YAML assertion is meaningful (asserts handle, label, AND at least one field — not a minimal `expect(yaml).toBeTruthy()` which would pass on any non-empty file).

For `fixture-isolation-for-round-trip-tests`: verify no spot-check uses a committed shipped fixture as a save target without restoring it in teardown. Inspect each spec's `afterEach` for the cleanup pattern.

For `wp-apifetch-parse-false-rejects`: typically `not-applicable` for spot-checks (they don't mock apiFetch). If any spec asserts on production-code behaviour with non-2xx responses and the assertion shape suggests the spec works around mishandling rather than surfacing it as a finding, that's a violation.

## Running Validation

Run the validation commands and record results:

- Type-check, Lint, Tests, Build (per `commands.json`).
- Spot-check dispatch: `npx playwright test --project=spot-check-free` and `--project=spot-check-premium`. Capture wall-clock per environment.
- Post-run cleanup verification: `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`. Capture all three.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before Phase 7 starts.
- **BLOCK**: Critical issues must be resolved immediately. Mark `e2e-6-1` as `status: failed` in `tasks/index.yaml` (the documentation step handles this on BLOCK).

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md`. If this is a re-review, save to `phase-6-re-review.md`.

The report has three equally prominent sections — Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations — followed by the Phase 6-Specific Analyses appendix and the Recommendation. Do not subordinate any section to the others.

```markdown
# Code Review: automated-e2e-tests — Phase 6: Spot-Check Suite v1

## Summary
[High-level overview: six spot-checks authored, multi-layer assertion shape applied, fixture-isolation invariant verified end-to-end, wall-clock per environment.]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/free/spot-check-section-yaml-save.spec.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/premium/spot-check-section-yaml-save.spec.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/free/spot-check-post-type-yaml-save.spec.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/free/spot-check-clipboard-between-pages.spec.ts | +N/-0 | PASS/WARN/FAIL |
| (any shared helpers) | +N/-0 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | |
| spot-check-free dispatch | PASS/FAIL | wall-clock: Xms |
| spot-check-premium dispatch | PASS/FAIL | wall-clock: Xms |
| Cleanup invariant | PASS/FAIL | git status site/web/app/mu-plugins/ + git diff site/web/app/themes/ + ls |

## What's Good
[Positive aspects — multi-layer pattern correctly applied, fixture-isolation verified, etc.]

---

## Section 1: Code Findings

### Critical (C)

### High (H)

### Medium (M)

### Low (L)

### Process Observations

#### Common Friction Points
[Aggregated from process-reflection-*.md files in tasks/e2e-6-1/handoffs/]

#### Effective Patterns

#### Prompt Improvement Recommendations

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[Per-lesson three-step verification for each of data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects.]

### Suggested Actions
[Each with rationale. Possible Phase 6 candidates:
- New lesson: a `multi-layer-assertion-shape` lesson if all four save-path specs applied the pattern cleanly and the mechanism is worth codifying as transferable beyond this spec.
- New lesson: a `playwright-fixture-isolation-runtime-verified` lesson if Phase 6 closes the e2e-3-3 carry-forward S7 — the lesson would document the three-layer env-var propagation chain (runner → docker-compose → FPM pool conf → mu-plugin getenv()) and the smoke verification protocol.
- Weight increase on `cross-source-schema-parity` (already at ceiling at weight 5; the spot-check application across six specs is a reinforcing data point but does not warrant further increase).
- Weight increase on `data-layer-context-flow` (currently weight 4) if Phase 6 surfaces the regression-net function across THREE distinct surfaces (load-time reconciliation in load, mutation-wiring in save, compound storage transparency) in a single phase — but Phase 6 most likely exercises only surface 2 (mutation-wiring); deferral to Phase 7 is appropriate.
- Weight adjustment or summary rewrite if a lesson was prescribed but the application revealed a gap.
- Empty section ("no new lessons recommended" with rationale) is a valid outcome for a phase where the prescribed lessons applied cleanly without surfacing new patterns — but the section MUST be present.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per the e2e-6-1 task-creation-result handoff: assess prompt effectiveness, prompt issues from process-reflection, template catalogue usage (playwright-spec.md as backbone + task-specific layered sections), validations accuracy.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| e2e-6-1 | templates/base/standard-pipeline.yaml | N customisations | (e.g., evaluator's Phase 2 rewrite from agent-browser to Playwright dispatch) |

### Pattern Observations
[Recurring patterns across the phase's tasks. Phase 6 has only one implementation task, so most "across tasks" observations defer to Phase 7. Phase-specific observations:
- Customisation candidates: did playwright-spec.md need significant adaptation for spot-check authoring? If yes (and the task-creation manifest's customisations text confirms), recommend a `generator/playwright-spec-multi-layer.md` template variant for spot-check / kitchen-sink contexts.
- Context removal candidates: was the predecessor-briefing static context file genuinely useful, or did the generator re-read live files anyway? If the briefing was not consumed, recommend dropping the static-context pattern for future Phase 7 tasks (or consolidating with other predecessors).
- Optional step candidates: not applicable (all three pipeline steps ran).
- Handoff format candidates: did the generator's handoff format support the evaluator's verification needs cleanly?]

### Specific Recommendations
[Possible Phase 6 candidates:
- A `generator/playwright-spec-multi-layer.md` template (priority: medium) — codifies the multi-layer assertion shape for save-path Playwright specs. Would inherit from `generator/playwright-spec.md`'s four invariants and add the multi-layer-assertion + fixture-isolation-runtime-invariant + apiFetch-rejection-shape + independent-spec-discipline sections this task layered on top. Phase 7's kitchen-sink will reuse the same shape; codifying now reduces Phase 7's authoring burden.
- A sharpened `generator/playwright-spec.md` selection guidance block clarifying when to use `playwright-spec.md` (setup specs + project topology) vs. the new multi-layer variant (test bodies asserting save round-trips).
- A sharpened `evaluator/prompt.md` Phase 2 block on Playwright-dispatch-flavoured browser testing (the agent-browser-flavoured shape was rewritten in this task; if the rewrite is reusable beyond this spec, codify it).
- An empty Section 3 ("no template recommendations") is valid IF the catalogue genuinely has no gaps — but the section MUST be present.]

---

## Phase 6-Specific Analyses

### Subprocess discipline outcome
[N/A for Phase 6 — no subprocess wrappers authored. Carry forward Phase 5's discipline as still applicable.]

### Multi-Layer Assertion Application
[Per-spec verification: each of the four save-path specs has both UI assertion (citing line) and on-disk YAML assertion (citing line + asserted fields). Each non-save-path spec has at least one observable-side-effect assertion. Aggregate: pattern applied cleanly OR pattern broken in N specs (cite which).]

### Fixture-Isolation Runtime Invariant
[Direct evidence from the evaluator's post-run cleanup verification: git status site/web/app/mu-plugins/ output, git diff site/web/app/themes/ output, ls site/web/app/mu-plugins/ output. State whether the invariant held end-to-end or was violated. If held: the e2e-3-3 carry-forward S7 propagation chain is verified working — direct evidence for an Assumption Validation Log update on A4. If violated: severity-categorise the violation and identify the failure mode (filter override broken, globalTeardown skipped, save-without-restore violation).]

### Wall-Clock Budget Verification
[Per-environment: spot-check-free wall-clock and spot-check-premium wall-clock from the evaluator's handoff. Each compared against the 120000ms acceptance criterion. Pre-build durations recorded to inform the A9 assumption row.]

### Cross-Source Schema Parity Audit
[Each spelling-sensitive identifier and its rg -F count: kitchen-sink-free, kitchen-sink-premium, wce_e2e_test, fixture path tests/e2e/fixtures/sections/, plus any new handles introduced by spot-checks. Drift findings flagged with file + line.]

### Premium-Only Project Resolution
[Verify spot-check-live-preview-fragment-update.spec.ts lives under tests/e2e/premium/ and only that path; verify rg -F live-preview tests/e2e/free/ returns empty.]

### Phase 7 Readiness
[Assessment: are the spot-check primitives reusable as kitchen-sink substrate? Was POM deferral sound? Identify any Phase 6 patterns that would not generalise to Phase 7's serial chains. State explicit go/no-go for Phase 7.]

### Carry-Forward S7 Resolution Status
[Closed (clean cleanup invariant + verified env-var propagation in FPM container) OR still open (and what the residual gap is).]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale.]

- **APPROVE**: Changes are sound, minor issues can be addressed later. Phase 7 ready.
- **REQUEST_CHANGES**: Issues need fixing before Phase 7 starts.
- **BLOCK**: Critical issues — fixture-isolation invariant violated, OR carry-forward S7 broken — must be resolved immediately.
```
