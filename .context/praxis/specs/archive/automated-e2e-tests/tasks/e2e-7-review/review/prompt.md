# Review: Phase 7 — Kitchen-Sink Scenario v1

You are reviewing **Phase 7** of spec `automated-e2e-tests`. The spec directory is at `.context/praxis/specs/automated-e2e-tests`. The working directory is `/data/projects/wp-component-editor/`.

This phase delivered the spec's central thesis at scale: a Playwright kitchen-sink scenario across six `describe.serial` chains (sections, post-type, page+live preview, publish+render, global sections, clipboard) for both free + premium environments, plus a deliberate-regression sanity audit validating the suite catches PHP-WP-React-PHP cycle regressions within one run. The review's job is to assess whether Phase 7's deliverables genuinely close the spec's central thesis or whether gaps remain.

This template adapts `.context/praxis/templates/review/phase-review.md`. The base template's three-section spine and Output Format scaffold are preserved verbatim. Phase 7-specific dimensions are layered as a **Phase 7-Specific Analyses appendix AFTER Section 3 and BEFORE the Recommendation**, following the canonical worked example pattern from Phase 4's review prompt.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a Phase 7-Specific Analyses appendix, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)
4. **Phase 7-Specific Analyses** (appendix — eight named subsections)
5. **Recommendation: APPROVE | REQUEST_CHANGES | BLOCK**

The three-section spine is non-negotiable. A review that emits only Section 1 (or buries Section 2 / Section 3 inside Section 1's findings) has missed the spine and must be redone. The phase-specific appendix layers ON TOP of the spine; it does NOT replace any section.

If you find yourself writing phase-specific Output Format guidance that re-states what Section 1's severity categorisation already says, stop and delete it — the base template is loaded into your context via the "adapts {template}" reference and re-stating it competes with it. The phase-specific appendix's job is to add Phase 7's specific focus areas, not to re-author the report shape.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. Identify all tasks belonging to phase 7 — note their IDs (e2e-7-1, e2e-7-2), statuses, complexity, deviations, and `lessons` fields. Note `meta.deviation_tracking` to see whether Phase 7 added budget-counted deviations.

2. **Progress sessions**: Read `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches e2e-7-1 or e2e-7-2. Read every matching session `.md` file at `.context/praxis/specs/automated-e2e-tests/progress/session-NNN.md`.

3. **Task-creation handoffs**: Read `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/task-creation-result.md` and `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-2/handoffs/task-creation-result.md`. These contain the task author's reasoning behind the prompts — intended approach, template selections, expected generator behaviour. Use this to assess whether the implementation matched the intentions.

4. **Generator + evaluator handoffs**: For each Phase 7 task, read the LATEST iteration of `handoffs/generator-result-*.md` and `handoffs/evaluator-result-*.md`. These are authoritative for what was actually implemented and what the evaluator found.

5. **Audit deliverable**: Read `tests/e2e/shared/regression-test-evidence.md` — the e2e-7-2 deliverable. This is the load-bearing evidence for assumption A10's validation.

6. **Spec**: Read `.context/praxis/specs/automated-e2e-tests/spec.md`. Especially the Acceptance Criteria, Architecture Overview, Assumption Validation Log (rows A6, A7, A10 are directly affected by Phase 7), and Implementation Phases (Phase 7 description).

7. **Project plan**: Read `.context/praxis/specs/automated-e2e-tests/project-plan.md`. Phase 7 description (lines ~278-332). Compare what was authored against what the plan called for.

8. **Previous review check**: Glob `.context/praxis/specs/automated-e2e-tests/reviews/phase-7-review.md` and `phase-7-re-review.md`. If a previous review report exists, this is a re-review. Read the previous report; filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 7.

9. **Git history**: Run `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 7 commits. Identify the phase's start (commit before e2e-7-1) and end (latest e2e-7-2 commit) commits.

10. **Git diff**: Run `cd /data/projects/wp-component-editor/ && git diff <phase-7-start-commit>..HEAD` to see all Phase 7 changes. Re-review scoping: scope to remediation commits if previous report exists.

11. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read in full the lesson detail files for each prescribed lesson across both Phase 7 tasks: `data-layer-context-flow.md`, `fixture-isolation-for-round-trip-tests.md`, `wp-apifetch-parse-false-rejects.md`, `browser-crash-fallback-via-analysis.md` (e2e-7-1); `fixture-isolation-for-round-trip-tests.md`, `browser-crash-fallback-via-analysis.md`, `acceptance-criteria.md` (e2e-7-2). Also read `playwright-spec-multi-layer-assertion-shape.md` (informally prescribed via the template) and `out-of-scope-validation.md`, `cross-source-schema-parity.md`, `handoff-runtime-read.md`, `test-failures-never-out-of-scope.md` (apply to both tasks via discipline).

12. **Templates referenced**: Read `.context/praxis/templates/generator/playwright-spec-multi-layer.md`, `.context/praxis/templates/generator/audit.md`, `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/documentation/deviation.md`. Compare each adapted version against the source.

13. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

14. **Process reflections**: Read each `process-reflection-*.md` under `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/` and `.../tasks/e2e-7-2/handoffs/`. Aggregate friction patterns across tasks.

## How to Work

### Analysis Dimensions

Analyze all Phase 7 changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure. The kitchen-sink and audit do not introduce new attack surfaces; the evaluator pre-dispatch checks (permalink structure, env-var propagation) operate on test infrastructure not production. Flag any drift here.
- **Type safety**: TypeScript spec violations or potential runtime errors.
- **Logic correctness**: chain ordering, layer coverage, assertion soundness, edge cases (empty fields, missing nonces, postMessage timing).
- **Pattern consistency**: Adherence to Phase 6 spot-check patterns (nonce extraction, `page.request`, timestamp-suffixed handles), the multi-layer assertion shape, the audit's no-fix discipline.
- **Performance**: per-environment wall-clock against the 5-minute budget; per-chain wall-clock against natural-reset-point heuristic.
- **Test coverage**: chain coverage gaps (a chain that exercises only Layer 1; a chain whose Layer 3 silent-skips); regression-class coverage gaps (the audit's catch verdict reveals which classes are caught vs missed).
- **Assumption validation log**: Phase 7 affects A2, A6, A7, A8, A10. Confirm each row's status reflects Phase 7 evidence; an unchanged "Pending" row for a now-validated assumption is a Medium finding.

### Task Design Assessment

For each Phase 7 task with a `task-creation-result.md` handoff, compare the task author's stated intentions against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate?
2. **Prompt issues**: Generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from process reflections.
3. **Template catalogue usage**: Did the template selection match the actual task shape? e2e-7-1 combined `playwright-spec-multi-layer.md` + selective `general.md` sections + Phase-7-specific overrides — assess whether the combination was sound. e2e-7-2 used `audit.md` — assess whether the audit shape was the right discipline for the deliverable.
4. **Validations accuracy**: Were the validations arrays correct and complete? e2e-7-1 has all five (`type-check, lint, test, build, browser`); e2e-7-2 has `[type-check, lint, browser]` (no test, no build). Assess whether either should be different.

### Process Observations

Aggregate friction patterns from process-reflection files across both Phase 7 tasks:

1. **Common friction points**: issues reported across both tasks (e.g., "predecessor briefing was too long to keep in context"; "audit-procedure restoration step required multiple retries").
2. **Effective patterns**: things that consistently went well (e.g., "predecessor-briefing.md as a static context file effectively replaced ~5000 words of inline prompt prose").
3. **Prompt improvement recommendations**: based on aggregated reflections, specific prompt changes that would reduce friction.

### Template Evolution Analysis

For each Phase 7 task, compare what was planned (frozen task folder) against what actually happened (handoff artifacts and progress entries) to identify template improvement opportunities.

#### Manifest Summary

For each task, read `manifest.yaml`. Record base pipeline + step templates used + customisations. Customisations are explicit signals the template did not fully fit the task.

#### Compare Plan vs Execution

1. Read each task folder's `index.yaml` (the plan).
2. Read the handoff artifacts (the execution).
3. Compare structure: did the generator follow the template's expected structure?
4. Check evaluator handoffs: did the evaluator's handoff match the expected format?

#### Template-Quality Signals

For each task, check the progress session for:
- Deviations flagged as `type: implementation_approach` mentioning template limitations
- Out-of-scope blockers caused by template assumptions
- Retries caused by template gaps

#### Pattern Analysis Across Tasks

Look for recurring patterns:
- **Customisation candidates**: Templates that needed customisation in 2+ tasks (e2e-7-1 modified the multi-layer template's "Independent-Spec Discipline" section; if this pattern appears in future serial-chain authoring, it's a candidate for a new variant).
- **Context removal candidates**: Context files unused by the generator.
- **Optional step candidates**: Pipeline steps that were skipped in 2+ tasks.
- **Handoff format candidates**: Handoff formats that downstream agents could not parse.

#### Generate Recommendations

Each recommendation must include:
- Template path
- Proposed change (specific, actionable)
- Evidence (which tasks exhibited the pattern)
- Priority (high/medium/low)

### Severity Categories

- **Critical (`C{n}`)**: Security vulnerabilities, data loss risks, crashes, regression-net failures (the kitchen-sink missed a real PHP-WP-React-PHP cycle regression — assumption A10 invalidated).
- **High (`H{n}`)**: Type safety violations, missing error handling, logic errors, layer-coverage gaps that mask real failure modes.
- **Medium (`M{n}`)**: Pattern inconsistencies, missing edge cases, suboptimal approaches, assumption-log drift.
- **Low (`L{n}`)**: Style preferences, minor optimizations, documentation improvements.

### Lesson Alignment Verification

For each Phase 7 task with a non-empty `lessons` field, perform three-step verification:

1. **What was prescribed** — task's `lessons` array
2. **What was self-reported** — progress session's `lessons_applied` field and `### Lessons Applied` narrative
3. **What the code evidence shows** — actual changes in git diff: was the lesson genuinely followed?

Flag discrepancies:
- A lesson claimed as applied but contradicted by code
- A non-prescribed lesson clearly violated
- A lesson prescribed but not mentioned in the progress session

### Running Validation

Run validation commands from `.context/praxis/config/commands.json` and record results:
- Type-check
- Lint
- Tests
- Build (default), build:free, build:premium
- Optionally re-dispatch kitchen-sink against both projects to confirm green at review time

### Recommendation Decision

After analysis:
- **APPROVE**: Phase 7 deliverables sound; minor issues addressable later.
- **REQUEST_CHANGES**: Issues need fixing before Phase 8. User runs review-fix.
- **BLOCK**: Critical issues — kitchen-sink missed a real regression (A10 invalidated), or chain-coverage gap leaves the spec's central thesis unvalidated, or scope-containment failed (audit committed the regression revert). Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7-review.md`. If this is a re-review, save to `phase-7-re-review.md`.

The report has the three-section spine + Phase 7-Specific Analyses appendix + Recommendation:

```markdown
# Code Review: automated-e2e-tests — Phase 7: Kitchen-Sink Scenario v1

## Summary
[High-level overview: what Phase 7 delivered (kitchen-sink suite + regression audit), the catch verdict, the wall-clock outcome, the most material findings if any]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/free/kitchen-sink.spec.ts | new (+N lines) | PASS/WARN/FAIL |
| tests/e2e/premium/kitchen-sink.spec.ts | new (+N lines) | PASS/WARN/FAIL |
| tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php | new | PASS/WARN/FAIL |
| tests/e2e/shared/pages/*.ts (if POMs extracted) | new | PASS/WARN/FAIL |
| tests/e2e/shared/regression-test-evidence.md | new | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests (Vitest) | PASS/FAIL | [X/Y passing] |
| Build (default) | PASS/FAIL | |
| Build (free) | PASS/FAIL | |
| Build (premium) | PASS/FAIL | |
| Kitchen-sink dispatch (free) | PASS/FAIL | wall-clock ms / 300 000 ms budget = headroom |
| Kitchen-sink dispatch (premium) | PASS/FAIL | wall-clock ms / 300 000 ms budget = headroom |

## What's Good
[Positive aspects — chain coverage, multi-layer shape application, audit discipline, restoration verification]

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorized by severity, numbered sequentially. All severities are equally actionable — do not skip Low.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, regression-net failures. Must be resolved before Phase 8.]

### High (H)
[Type safety violations, missing error handling, layer-coverage gaps that mask real failure modes.]

### Medium (M)
[Pattern inconsistencies, missing edge cases, assumption-log drift.]

### Low (L)
[Style preferences, minor optimizations, documentation improvements. Equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across e2e-7-1 and e2e-7-2]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across Phase 7, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each Phase 7 task with prescribed lessons:
- What was prescribed (task's `lessons` array)
- What the generator reported applying
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. If "no new lessons recommended", state explicitly with rationale — but Phase 7's two-task scope is concrete enough that absence of any Section 2 recommendation should be reasoned about, not defaulted to.]

Examples for Phase 7 (illustrative — actual scope depends on observations):
- New lesson: `playwright-serial-chain-discipline` if the chain-split heuristic and reset-point boundaries proved load-bearing across 6 chains × 2 environments
- New lesson: `kitchen-sink-shape-and-rhythm` if Phase 7 codifies chain ordering for future scenario specs
- Weight increase on `playwright-spec-multi-layer-assertion-shape` (currently 3) if Phase 7's evidence reinforces the pattern at scale
- Weight increase on `data-layer-context-flow` (currently 4) if Chain 4/5 Layer 3 readback caught a regression class predicted by the lesson
- New lesson: `regression-test-evidence-shape` if the audit deliverable's Regression Catch Verdict block proves a useful pattern for future audits

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For each Phase 7 task with task-creation-result.md handoff:
- Prompt effectiveness
- Prompt issues
- Template catalogue usage
- Validations accuracy]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-7-1 | standard-pipeline.yaml | 4 customisations | (brief summary) |
| e2e-7-2 | standard-pipeline.yaml | 4 customisations | (brief summary) |
| e2e-7-review | review-pipeline.yaml | 4 customisations | (brief summary) |

### Pattern Observations
[Recurring patterns across the phase's tasks]

- **Customisation candidates**: Templates that needed customisation in 2+ tasks
- **Context removal candidates**: Context files unused by generators
- **Optional step candidates**: Pipeline steps skipped
- **Handoff format candidates**: Handoff formats that caused downstream problems

### Specific Recommendations
[Each with template, change, evidence, rationale]

Examples for Phase 7 (illustrative):
- New template: `generator/playwright-kitchen-sink.md` for serial-chain scenario specs (inherits from `playwright-spec-multi-layer.md`; adds chain-split + reset-point patterns + per-chain afterAll cleanup)
- New template: `generator/playwright-deliberate-regression-audit.md` if the regression-catch audit shape will recur
- Modification: `playwright-spec-multi-layer.md` selection guidance sharpened to clarify when to use the kitchen-sink variant
- Modification: `evaluator/prompt.md` Phase 2 block subdivided for spot-check vs kitchen-sink Playwright-Dispatch flavours

---

## Phase 7-Specific Analyses

This appendix layers on top of the three-section spine. Each subsection here is a phase-specific dimension that is NOT a code finding (those go in Section 1), NOT a lesson recommendation (those go in Section 2), and NOT a template recommendation (those go in Section 3) — but is structurally important for assessing whether Phase 7 closed the spec's central thesis.

### Multi-Layer Assertion Shape at Scale

For each chain × environment pair (Chain 1 free, Chain 1 premium, Chain 2 free, Chain 2 premium, Chain 3 premium-only, Chain 4 free, Chain 4 premium, Chain 5 free, Chain 5 premium, Chain 6 free, Chain 6 premium):

- Layer 1 (UI redirect-and-notice): present / absent
- Layer 2 (on-disk YAML / postMessage / REST meta): present / absent
- Layer 3 (rendered HTML data-dump readback): present / N/A / absent

A chain × environment with Layer 1 only is a finding (routed to Section 1 as High — layer-coverage gap masks save-handler "looks-like-it-worked-but-dropped-data" failure modes). A chain with Layer 3 silent-skip (conditional `return` without `test.info().annotations.push` or `test.skip(true, reason)`) is a finding (Section 1, Medium).

### Wall-Clock Budget Verification

Per-chain wall-clock measurements from the e2e-7-1 evaluator handoff. Cite per-environment totals against the 5-minute (300 000 ms) ceiling per spec assumption A6. Cite per-chain timings if the wall-clock split is uneven (one chain dominating). Assumption A6 status: Confirmed / Refined.

A wall-clock approaching the budget ceiling (>80%) is a finding (Section 1, Medium — at risk of flaking under future load) even if the run passed.

### Deliberate-Regression Catch Verification

From the e2e-7-2 audit deliverable's Regression Catch Verdict block:

- Regression candidate chosen + SHA + bug class
- Catch verdict: caught / missed / partially-caught
- Catch chain × environment (if caught)
- Catch assertion (file:line + text)
- Time-to-catch (wall-clock from dispatch start)
- Restoration verified clean: yes / no
- Re-run-after-restore verdict: pass / fail / partial

Assumption A10 status:
- **Confirmed** if catch verdict positive
- **Refined** if partially-caught (kitchen-sink catches some classes; chain-coverage gap surfaced for others)
- **Invalidated** if missed (kitchen-sink does NOT catch; this is a Critical finding — the spec's central thesis is unvalidated)

A Critical finding is mandatory if A10 is Invalidated; downstream phases must address before Phase 8 closure. The recommendation defaults to BLOCK in that case.

### Cross-Source Schema Parity

Verify spelling-sensitive identifiers agree byte-for-byte across spec + mu-plugin + production save handler:

- `wce_e2e_test`: spec usage count + mu-plugin `register_post_type()` count
- `kitchen-sink-free`, `kitchen-sink-premium`: spec usage + fixture YAML `handle:` field
- `tests/e2e/fixtures/sections/<handle>.yaml`: spec `path.resolve()` + mu-plugin filter override
- `Config saved successfully.`: spec `getByText()` + AdminPages.php `wp_safe_redirect()` query string
- `wce:update`, `wce:status`: spec assertion + premium plugin's `usePreview` hook dispatcher
- `.cf-section-editor__root`, `.cf-section-editor--preview-active`: spec assertion classes + React component render output

A drift on any identifier is a Section 1 finding (severity depends on impact — `wce_e2e_test` drift is High because it produces 404 on Chain 3/4 setup; success-notice text drift is Medium because Layer 1 timeout is recoverable).

### Page Object Model Decision Audit

What e2e-7-1 chose (extracted to `tests/e2e/shared/pages/{ConfigEditorPage,PostEditorPage,GlobalSectionPage}.ts`, OR kept logic inline). Was the choice sound given Phase 6's no-extraction precedent?

- **Inline** is sound if: kitchen-sink chains stay readable; spec files under ~700 lines per environment; no obvious code duplication across chains.
- **Extracted** is sound if: chain-by-chain repetition would push spec files over ~700 lines; existing spot-checks could plausibly be retrofitted onto the POMs (out of scope but a future ergonomics win).

Either choice can be sound. Assess the rationale recorded in the e2e-7-1 deviation entry; flag if the rationale is thin or absent.

### Fixture-Isolation Runtime Invariant

Post-run cleanup invariant verification (from each evaluator handoff): `git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty; `ls site/web/app/mu-plugins/` shows no leftover. Both Phase 7 tasks must show all three clean. A violation is a Critical finding — the `tests-never-commit` invariant is load-bearing.

### Carry-Forward Closure

Every Phase-1-through-6 carry-forward must hold at Phase 7's exercise scale:

- Env-var propagation chain (runner → docker-compose → PHP-FPM pool conf → mu-plugin getenv())
- AdminPages.php filter routing (lines 553, 577 use `apply_filters('wpce/theme_directory', get_template_directory())`)
- WP_DEBUG_DISPLAY false in `site/config/environments/development.php`
- Free-site permalink_structure `/%postname%/`

A Phase 7 dispatch that revealed a regressed closure should be cited; if the regression was fixed in-task it is recorded as a deviation; if surfaced as out-of-scope it is a Section 1 finding.

### Acceptance Criterion Coverage

The spec has nine acceptance criteria. Map each to Phase 7's evidence:

1. "Full kitchen-sink runs to completion against both environments inside ten minutes total wall-clock" — e2e-7-1 evaluator wall-clock measurement.
2. "Spot-check suite runs in under two minutes per environment" — Phase 6 evidence; Phase 7 may re-validate by virtue of the project topology being unchanged.
3. "Triage summariser produces seven-section report within five seconds of trace.zip availability" — Phase 5 evidence; Phase 7 may re-exercise via e2e-7-2's audit if it invoked run-e2e on a failing trace.
4. "Praxis route can be invoked from any task or phase boundary and produces a fix-actionable report on failure" — Phase 4/5 evidence.
5. "No test ever commits a file (verified via git status post-run)" — both Phase 7 tasks' post-run cleanup invariant verification.
6. "No fixture modification leaks into the shipping theme (verified via git diff site/web/app/themes/)" — same.
7. "Free suite runs against the free build and the premium suite runs against the premium build" — Phase 7 explicit project topology + per-environment dispatch.
8. "wpce/theme_directory filter defaults to current behaviour when no override is set; production code paths show no observable change" — Phase 1 evidence; Phase 7 has no production-code modification.
9. "Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**`" — Phase 1 evidence.
10. "Deliberately introduced PHP-WP-React-PHP cycle regression caught by kitchen-sink within one run during Phase 7's deliberate-regression sanity test" — e2e-7-2 audit deliverable.

A criterion that should have been validated by Phase 7 but was not (e.g., wall-clock measurement missing from evaluator handoff) is a Section 1 finding (Medium — assumption-log drift).

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Phase 7 deliverables sound; the kitchen-sink validates the spec's central thesis at scale; the regression audit's catch verdict is positive; minor issues addressable in Phase 8 or later.
- **REQUEST_CHANGES**: Issues need fixing before Phase 8 — likely a layer-coverage gap, a wall-clock-approach finding, an assumption-log drift, or a template-catalogue recommendation worth applying inline.
- **BLOCK**: Critical issues — kitchen-sink missed a real regression (A10 invalidated; spec's central thesis unvalidated); OR audit committed the regression revert (working tree corrupted); OR cleanup invariant violated (test artefact leaked into commit). Mark the most relevant task as `status: failed` in `tasks/index.yaml`.
```

---

## What This Review Does NOT Do

- Does not modify code. Findings are routed to review-fix (if REQUEST_CHANGES) or to follow-on tasks.
- Does not re-author the kitchen-sink spec or the audit deliverable. If they have gaps, those are findings.
- Does not advance `current_phase` or `next_task` in `tasks/index.yaml` — the documentation step does that based on the human's decision.
- Does not skip Section 2 or Section 3. The three-section spine is non-negotiable; absence of recommendations in either is itself a reasoned conclusion, not a default.
