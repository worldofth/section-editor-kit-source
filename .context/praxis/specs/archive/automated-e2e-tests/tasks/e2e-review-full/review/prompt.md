# Full-Spec Review — e2e-review-full

You are conducting the full-spec review for `automated-e2e-tests`. This is the spec's exit gate — a holistic cross-phase assessment of how all ten implementation phases fit together, not a re-litigation of individual phase outcomes (each phase has its own `phase-N-review.md` for that). Your output is the canonical full-spec review report at `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. The base template's methodology — context loading procedure, nine holistic analysis dimensions, severity rubric, output structure — is loaded by reference. Do not re-state it here. E2E-specific focus areas appear as an appendix after Section 3 (canonical pattern; see pa-review-full and Phase 4's review prompt for the worked example of correctly-layered phase-specific dimensions).

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Spec scope

Ten implementation phases shipped (Phase 999 is this review's own phase):

- **Phase 1** — Infrastructure scaffold (`@playwright/test` + `@wordpress/e2e-test-utils-playwright` + `pwtrace` install; `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/` tree; `vite.config.ts` + `playwright.config.ts` excludes; `wpce/theme_directory` filter on free plugin entry threading through `ConfigLoader` and `ConfigFileManager`)
- **Phase 2** — Auth setup + project topology (REST-based `setup-free.setup.ts` / `setup-premium.setup.ts` via `RequestUtils.setupRest()`; six-project Playwright topology; per-environment storageState writers)
- **Phase 3** — Fixture infrastructure (test-only mu-plugin `wce-e2e-fixtures.php` env-gated on `WCE_E2E_FIXTURES=1`; `wce_e2e_test` post type; `wpce/theme_directory` filter override; Acorn `FileViewFinder::addLocation()` injection; fixture tree with `.wce.yml` + sections + post-types + `_test-data-dump.blade.php`; globalSetup/globalTeardown TS lifecycle scripts)
- **Phase 4** — Praxis route authoring (`.frameworks/praxis/routes/run-e2e/SKILL.md` + registration in `routes.md`)
- **Phase 5** — Triage summariser (`triage-summariser.ts` `pwtrace` wrapper + Vitest tests + committed known-failing trace fixture; integration into `run-e2e` SKILL.md plus the scope-change-vs-regression heuristic prose)
- **Phase 6** — Spot-check suite v1 (4–6 spot-checks across free + premium covering save round-trip, live-preview fragment update, clipboard between pages)
- **Phase 7** — Kitchen-sink scenario v1 (six `describe.serial` chains across both environments; deliberate-regression sanity test e2e-7-2)
- **Phase 7.5** — Chain-coverage gap closure (Sage activation on free; mu-plugin view-finder singleton fix; `global.yaml` fixture; Chain 4.3 React-mode regression-net; SectionEditor warning audit; A10 audit re-run e2e-7.5-6)
- **Phase 7.6** — Bundle-rebuild + Chain 4.4 (audit-procedure template update for bundle rebuild; Chain 4.4 with unresolvable handle to exercise the regressed else-branch; third A10 audit attempt e2e-7.6-3)
- **Phase 8** — Documentation + lessons capture (six new lessons authored; A2 / A8 / A10 spec.md row updates; Phase 7.6 carry-forward closure; defer-with-rationale on optional run-e2e route reference docs)

The review covers all ten. Phase numbering is non-contiguous (7.5, 7.6) — both are first-class phases produced by review-fix sub-phase creation, not afterthoughts.

## Three-Section Spine — Preserved Verbatim

Your output report at `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` MUST use these three section headings, in order, each at equal prominence:

```
## Section 1: Code Findings
## Section 2: Lesson Recommendations
## Section 3: Template Catalogue Recommendations
```

Within Section 1, organise findings under the standard severity buckets: `### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`. Number sequentially within each (C1, C2, H1, H2, …). Empty subsections still keep their heading — "No medium-severity findings" is a valid M-bucket outcome but the heading must appear.

Within Section 1, also include the seven base-template subsections after the severity buckets: `### End-to-End Data Flow Analysis`, `### Cross-Phase Consistency`, `### Completeness Check`, `### Component Boundary Analysis`, `### Previous Review Integration`, `### Spec Fidelity`, `### Process Observations`. These are the holistic-dimensions output requirements from the base template — preserve them. The Process Observations subsection nests four sub-subsections (Systemic Friction Points, Phase-over-Phase Improvement, Step-Specific Patterns, Prompt Improvement Recommendations) per the base template.

After Section 3 closes (i.e. after Section 3's last subsection ends), add a new **H2-level heading** `## Automated-E2E-Tests-Specific Analyses` as a peer section to the three above — not nested under Section 3. The appendix lists the dimensions D1–D9 below, with each dimension as an H3 (`### Dimension N — ...`). Each appendix dimension's findings, if any, route back into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

After the appendix closes, add `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` (H2, peer to the spine and appendix) with a brief justification.

Do not collapse the three-section spine into a flat severity-only report. Do not subordinate Section 2 or Section 3 to Section 1. Do not list the section requirements in a flat numbered list of "things the report must include" that erases the spine. The downstream `human-decision.md` is built around the three sections — each drives one of three sequential decision gates, so a report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate.

## Context Loading

Load context in the order prescribed by the base template (`templates/review/full-spec-review.md` §"Context Loading Procedure"). Load all of it — this is the spec's exit gate, not a phase review. Specifically:

1. **Spec and plan**: `.context/praxis/specs/automated-e2e-tests/spec.md` and `.context/praxis/specs/automated-e2e-tests/project-plan.md`. Note that `spec.md` contains an Assumption Validation Log (A1–A10) plus an A1 supplement (Phase 1 cache-versioning observation). Read each Current Status as the source of truth for D3 below.

2. **Task index**: `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. Note `meta.deviation_tracking` records 8 budget-counted deviations across 6 tasks: e2e-2-1 (×3), e2e-3-2, e2e-3-3, e2e-5-1, e2e-7-2, e2e-7.5-6. Read each task entry's `deviations` array — most are richer objects with `description`, `pre_approved`, `budget_counted`, `rationale`, `notes` fields.

3. **Task-creation handoffs**: For each task across all phases that has `handoffs/task-creation-result.md`, read it. Use these to assess cross-phase task design quality (Section 3 / Dimension 8 of the base template).

4. **All progress sessions**: `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` and ALL `progress/session-NNN.md` files. Do not filter by phase. Read for the full implementation arc — every decision, deviation, retry, reflection. Sessions surrounding e2e-6-1's eight iterations and e2e-7.5 / 7.6 carve-outs are particularly load-bearing for understanding the deviation cluster.

5. **Previous phase reviews**: All ten review reports under `.context/praxis/specs/automated-e2e-tests/reviews/phase-*-review.md` (`phase-1`, `2`, `3`, `4`, `5`, `6`, `7`, `7.5`, `7.6`, `8`). Read each fully. They are your record of what was already caught and addressed at phase boundaries — Section 1's "Previous Review Integration" subsection summarises across them.

6. **All changed files via git**: From the working directory, run `git log --oneline --reverse -- .context/praxis/specs/automated-e2e-tests/spec.md | head -1` to find the spec's first commit, then `git diff <first-commit>~1..HEAD --name-only` to get the full file list. Read each changed file in its current state. Do not skip this — the diff is what the spec actually shipped.

7. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries; read all `.context/praxis/lessons/*.md` detail files. Pay particular attention to lessons added during this spec — Phase 7.6 (`audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`) and Phase 8 (six new entries: `static-context-briefing-inaccuracy-as-iter-1-signal`, `regression-audit-fixture-reachability-preflight`, `regression-net-layer-2-surfaces-real-production-bugs`, `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`, `docker-exec-container-name-hardcoding-coupling`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`). They encode the reasoning that emerged.

8. **Config**: `.context/praxis/config/commands.json` for validation commands.

## Automated-E2E-Tests-Specific Analyses (Appendix)

The nine dimensions below extend the base template's nine holistic dimensions with concerns specific to this spec. Each appendix dimension's findings route into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

### Dimension 1 — Acceptance Criteria coverage

The spec lists ten acceptance criteria in `spec.md` §"Acceptance Criteria" (lines ~240–258). Cross-reference each against shipped state with concrete evidence (test name, runtime measurement, git diff output, file path) and a per-criterion verdict (Met / Partially Met / Unmet / Out of Scope at Closure):

1. Full kitchen-sink runs against both free and premium under 10 minutes total wall-clock — verify against e2e-7-1 evaluator handoff measurements (kitchen-sink-free 15.4s, kitchen-sink-premium 15.4s per A6) and the Phase 7.6 final post-restoration measurements (free 12 passed + 1 skipped, premium 14 passed + 0 skipped per A10's audit notes). Cite exact measurements.

2. Spot-check suite runs in under two minutes per environment — verify against e2e-6-1 / e2e-6-review evaluator measurements (spot-check-free 9148ms, spot-check-premium 9745ms vs 120,000ms budget per A9). Cite exact measurements.

3. Triage summariser produces the seven-section report within five seconds of trace.zip availability — verify against e2e-5-1 Vitest test measurements; A2 status is Pending (not exercised against a real failure). Likely outcome: structurally Met for synthetic trace, semantic sufficiency unproven.

4. Praxis route invokable from any task or phase boundary, fix-actionable failure report on failure — verify route registration in `.frameworks/praxis/routes.md`; verify SKILL.md presence and structural completeness; A8 status is Pending (heuristic not exercised against a real failure).

5. No test ever commits a file (`git status` post-run empty) — verify via the tests-never-commit invariant grep below.

6. No fixture modification leaks into the shipping theme (`git diff site/web/app/themes/` empty) — verify via the same grep.

7. Free suite runs against free build, premium suite runs against premium build — verify the four-project topology in `playwright.config.ts` (kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium) and the `dependencies: ['setup-<env>']` arrows.

8. `wpce/theme_directory` filter defaults to current behaviour — verify A3 status (Confirmed at Phase 1 e2e-1-2). Re-grep `wp-component-editor.php:24,30` for the exact `apply_filters('wpce/theme_directory', get_template_directory())` invocation.

9. Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**` — verify by reading both config files.

10. Deliberate-regression catch within one run during Phase 7's deliberate-regression sanity test — this is the binding criterion that drove three consecutive carve-outs (Phase 7 e2e-7-2, Phase 7.5 e2e-7.5-6, Phase 7.6 e2e-7.6-3). All three produced MISSED verdicts. The closure question is whether this criterion is Met (no — three MISSEDs is unambiguous), Partially Met (pa-8.5-2 was the wrong candidate but the suite would catch a different regression class), Unmet (the spec's primary acceptance criterion is unsatisfied), or rerouted (the Invalidated A10 status with C5 architectural finding routes the question to D2 below, and the closure verdict on D2 determines the verdict here).

Aggregate into a single coverage table:

| Criterion (verbatim) | Phase responsible | Evidence | Verdict |
|---|---|---|---|

If a criterion has no concrete evidence — only narrative claims — flag as a Medium audit-trail finding. The risk is that the criterion was assumed to be met without being measured.

### Dimension 2 — A10 / C5 architectural verdict (LOAD-BEARING)

The spec's primary regression-net function is acceptance criterion 10. Three consecutive deliberate-regression audits (e2e-7-2, e2e-7.5-6, e2e-7.6-3) against pa-8.5-2 produced MISSED verdicts. The Phase 8 audit (e2e-8-1) updated A10's Current Status to **"Invalidated — Phase 9 architectural review required"** with the C5 finding named explicitly:

> PHP `ConfigLoader::resolveHandles()` resolves all section-handle strings to inline SectionConfig objects before emitting the data-config JSON to the browser. At React mount time, field.sections is an array of inline objects (never string handles), so resolveSections() always returns resolvedSections.length >= 1 and the else branch (resolvedSections.length === 0) is architecturally unreachable from the browser.

This carry-forward names this review as the binding architectural-verdict step. You must produce ONE of three verdicts on D2:

**(a) Retire pa-8.5-2 as a regression candidate** — the else-branch is architecturally unreachable in production (PHP pre-resolution guarantees all configured handles resolve before the browser mount), so the TypeScript safety-net layer cannot fire in any realistic production scenario. The spec's primary acceptance criterion (criterion 10) is satisfied vacuously: the suite cannot catch pa-8.5-2 because pa-8.5-2 cannot occur in production. Closure verdict: APPROVE with retirement rationale captured in spec.md follow-up note.

**(b) Redesign chain to reach a different code path** — the C5 finding only invalidates pa-8.5-2 as a candidate; the regression class (PHP-WP-React-PHP cycle silent data loss) still exists. Author a successor spec that introduces a different deliberate-regression candidate reachable from the browser AND demonstrates the kitchen-sink catches it within one run. Closure verdict: BLOCK with explicit successor-spec scope; criterion 10 remains Unmet at closure of this spec.

**(c) Accept Invalidated with rationale** — the C5 finding is documented; A10 stays Invalidated; criterion 10 is Partially Met (the suite demonstrably catches Layer-2 production bugs surfaced during Phases 6 / 7.5 / 7.6 — see `regression-net-layer-2-surfaces-real-production-bugs` lesson — but does not catch the specific pa-8.5-2 regression class). Closure verdict: APPROVE with the partial-match qualifier captured in the closure note; carry-forward to a future spec is optional, not required.

Cite which verdict you recommend and why. The human-decision step has the final say; the review's job is to produce a substantive recommendation grounded in the C5 finding, not to defer the architectural question further.

### Dimension 3 — Assumption Validation Log final-status sweep

The Assumption Validation Log has ten rows A1–A10 (`spec.md` lines ~62–72) plus an A1 supplement (Phase 1 cache-versioning observation, ~line 87). Final-status sweep at full-spec scope: every row MUST have a final status by closure time. Walk each row as an explicit checklist (per `templates/documentation/standard.md` Step 3a discipline applied at full-spec scope):

- **A1** (Playwright shared cache via `~/.cache/ms-playwright/`) — Confirmed at Phase 1 (e2e-1-1). No action expected.
- **A2** (`pwtrace` sufficient as trace consumer) — Pending — carry forward to Phase 9 per Phase 8 audit. Final disposition options: keep Pending (carry forward to a successor spec if one is authored), or close as Refined-with-deferred-validation (synthetic-trace shape Confirmed; semantic sufficiency unverified at closure).
- **A3** (`wpce/theme_directory` filter default-preserves-behaviour) — Confirmed at Phase 1 (e2e-1-2). No action expected.
- **A4** (test-only mu-plugin loads inert without env var) — Confirmed at Phase 3 (e2e-3-1, e2e-3-3) with Phase 6 reinforcement (e2e-6-review). No action expected.
- **A5** (`@wordpress/e2e-test-utils-playwright` REST-based login storageState survives across spec runs) — Confirmed at Phase 2 / Phase 6. No action expected.
- **A6** (kitchen-sink runs under 5 minutes per environment) — Confirmed at Phase 7 (e2e-7-1). No action expected.
- **A7** (chain-split heuristic produces useful diagnostic granularity) — Confirmed at Phase 7. No action expected.
- **A8** (scope-change-vs-regression heuristic reliability) — Pending — carry forward to Phase 9 per Phase 8 audit. Final disposition options: keep Pending (carry forward), or close as Refined-with-deferred-validation (heuristic exists in SKILL.md prose but unexercised against a real failure during the spec).
- **A9** (pre-build both dist artefacts once per session is acceptable) — Confirmed at Phase 6. No action expected.
- **A10** (deliberate-regression catch validates regression-net function) — Invalidated — Phase 9 architectural review required per Phase 8 audit. Final disposition determined by D2 above (retire / redesign / accept-Invalidated).

For each row whose Current Status is currently Pending or Invalidated, propose a final closure status. The actual updates to `spec.md` happen in the review-fix step IF the human approves; the review's job is to propose the updates. List proposed status updates in this dimension's findings as Low-severity documentation updates (or as Medium if a Pending row's closure has substantive ambiguity, e.g., A2 / A8).

### Dimension 4 — Deliberate-regression catch outcome

Three consecutive MISSED verdicts is itself the empirical record. Aggregate:

- **e2e-7-2** (Phase 7) — MISSED. Critical findings C1 (Chain 5 skipped because globals are premium-only and global.yaml fixture missing) and C2 (Chain 4.2 Layer 3 skipped because mu-plugin view-finder singleton bug). Both addressed in Phase 7.5 (e2e-7.5-3 + e2e-7.5-2 respectively).
- **e2e-7.5-6** (Phase 7.5) — MISSED. Critical findings C3 (Chain 4.3 fixture provides resolvable handles, never reaches else branch) and C4 (TypeScript surgical Edit modified source only — kitchen-sink ran against pre-built bundle, regression never reached production). C3 addressed in Phase 7.6 (e2e-7.6-2 Chain 4.4 with unresolvable handle); C4 addressed in Phase 7.6 (e2e-7.6-1 audit-procedure template update with bundle-rebuild step).
- **e2e-7.6-3** (Phase 7.6) — MISSED. Critical finding C5 (PHP `ConfigLoader::resolveHandles()` pre-resolves all handles, making the else branch architecturally unreachable from the browser). The carry-forward landed in Phase 8 (A10 update); D2 above is the binding architectural verdict.

The progressive narrowing from "fixture configuration" (C1/C2) to "test-fixture coverage" (C3) to "build artefact lifecycle" (C4) to "PHP architectural pre-emption" (C5) is the spec's most informative epistemic arc. Document this in D4's narrative — the three MISSED verdicts collectively produced a deeper architectural insight than any single CAUGHT verdict would have, per the `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` lesson the spec authored. Whether that arc satisfies criterion 10 is the D1/D2 question; this dimension's job is to characterise the arc faithfully.

If you find the arc was not characterised faithfully somewhere (e.g., a phase review's recommendation was APPROVE despite a MISSED verdict that should have escalated), flag as a High audit-trail finding.

### Dimension 5 — Fixture-isolation invariant verification (tests-never-commit)

The spec's hardest-to-violate invariant is `tests-never-commit`: no test artefact may land in the commit diff (storageState, test-results, fixture mutations to shipping theme, mu-plugin copy-mount residue). Run from the working directory:

```
cd /data/projects/wp-component-editor && git diff site/web/app/themes/
cd /data/projects/wp-component-editor && git diff site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git status playwright/.auth/ tests/e2e/test-results/ test-results/
```

Expected: empty diffs and clean status. Any non-empty output is a Critical finding (the invariant is broken at HEAD).

Also verify the `.gitignore` entries the spec added are still present:

```
cd /data/projects/wp-component-editor && rg -n "playwright/\.auth/|tests/e2e/test-results/|test-results/" .gitignore
```

Expected: at least three matches (the `.auth/` entry plus both `test-results/` paths per the spec's defensive-precaution note in `spec.md` Data Models section). Missing `.gitignore` entries are a Critical finding (future test runs would commit).

Verify the mu-plugin copy-mount lifecycle's roll-back invariant per the `playwright-globalsetup-failure-skips-globalteardown` lesson:

```
cd /data/projects/wp-component-editor && rg -n "try.*catch|finally" tests/e2e/global-setup.ts tests/e2e/global-teardown.ts
```

Expected: the rollback discipline is present — globalSetup wraps copy-mount + env-var assignments in try/catch with unlink rollback; globalTeardown uses a finally block for unconditional env-var deletion. Missing rollback is a High finding (a globalSetup throw could leave the mu-plugin mounted).

### Dimension 6 — Dependency-risk audit

The spec introduces three new devDependencies (`@playwright/test`, `@wordpress/e2e-test-utils-playwright`, `pwtrace`) plus the new public-API filter `wpce/theme_directory`. Audit each for closure-time risk:

**`pwtrace`** — single-maintainer indie tool. Spec assumption A2 acknowledges this and Phase 5 includes a fallback spike. Verify:
- `package-lock.json` has `pwtrace` pinned to a specific version (lockfile pin discipline)
- The Vitest test in e2e-5-1 asserts the seven-section report shape, so a future schema drift on upgrade would be caught
- An unscheduled-trigger review is documented in `spec.md` §"Review Triggers" (read the section to confirm)

**`@wordpress/e2e-test-utils-playwright`** — pre-1.0 versioning. Verify:
- `package-lock.json` has the package pinned
- An unscheduled-trigger review is documented in `spec.md` §"Review Triggers"

**`wpce/theme_directory` filter** — newly public API surface. Verify:
- The filter is documented in spec.md as "documented public API surface"
- The filter has a default-preserves-behaviour invariant (A3 Confirmed)
- No production code path bypasses the filter (i.e., raw `get_template_directory()` calls in `wp-component-editor.php` outside the filter)

Run:
```
cd /data/projects/wp-component-editor && rg -n "get_template_directory" site/web/app/plugins/wp-component-editor/wp-component-editor.php
cd /data/projects/wp-component-editor && rg -n "wpce/theme_directory" site/web/app/plugins/wp-component-editor/
```

Expected: every `get_template_directory()` call inside the free plugin entry is wrapped by `apply_filters('wpce/theme_directory', get_template_directory())` (or the result is consumed downstream of the filter). Bypasses are High findings.

Note: e2e-6-1's deviation 4 added `apply_filters('wpce/theme_directory', get_template_directory())` routing in `AdminPages.php:553,577` — verify these are still in place per the iter-5 fix.

### Dimension 7 — Spec-fidelity audit (carve-out phases)

The spec's original plan listed Phases 1–9 with Phase 9 as the full-spec review. Implementation produced ten phases plus this Phase 999 closure phase, with two carve-outs:

- **Phase 7.5** — created post-Phase-7 review via review-fix sub-phase creation, scoped at "Chain-coverage gap closure (free→Sage; singleton fix; global.yaml fixture; Chain 4.3 React reconciliation; SectionEditor warning; A10 audit re-run)"
- **Phase 7.6** — created post-Phase-7.5 review, scoped at "Bundle-rebuild + Chain 4.4 (close C3+C4 from Phase 7.5 review; achieve A10 CAUGHT)"

Both carve-outs were created against the project-memory's general carve-out conservatism (the project-memory says "Phase 9.5 carve-outs forbidden" — a constraint that emerged AFTER Phase 7.6 — but Phases 7.5 and 7.6 predated that constraint; they are first-class phases produced by review-fix following the procedure documented at carve-out time).

Verify:
- `spec.md` Implementation Phases table has been amended to include Phases 7.5 and 7.6 OR the original table is preserved with carve-out phases captured in `tasks/index.yaml` only — confirm which is the case and flag if the spec table claims phases that don't exist in the task index, or vice versa
- `project-plan.md` either has a Phase 7.5 / 7.6 section OR the original 9-phase plan is preserved with no realignment — confirm and flag any mismatch
- The deviation_tracking carve-out adjustment is captured (current_count: 8, expected_per_10_tasks: 4 — with 34 tasks, expected ~13.6, actual 8, so the carve-outs did not blow the deviation budget)

Spec-fidelity drift (the implementation deviated from the plan AND the spec / plan was not realigned) is a Medium finding. Consistency between spec.md, project-plan.md, and tasks/index.yaml is the operational invariant.

### Dimension 8 — Predecessor-deviations review

Eight budget-counted deviations recorded across six tasks. Read each `tasks/<task-id>/deviations` array entry. For each, assess:

- **e2e-2-1** (3 deviations): `storageStatePath` API parameter (v1.45.0 contract clarification), `/wp/` baseURL trailing slash (WHATWG URL resolution), `WP_BASE_URL` env var ordering (module-level constant in upstream package). Plus an orchestrator-level deviation about per-site Docker env overrides (not budget-counted). All are upstream-package contract clarifications resolved cleanly; no carry-forward debt expected.

- **e2e-3-2** (1 deviation): `.wce.yml` sections key value (`sections` vs `views/blocks`). Static-context briefing inaccuracy — same class as the `static-context-briefing-inaccuracy-as-iter-1-signal` lesson Phase 8 codified. Resolved cleanly in iter-1.

- **e2e-3-3** (1 deviation): mu-plugin path-parity at mounted location (`getenv('WCE_E2E_FIXTURES_PATH')` with `dirname(__FILE__)` fallback). Modification scoped to the e2e-3-1 artefact; the `host-vs-container-path-discipline` lesson (Phase 6) and `docker-runner-env-var-propagation-is-three-layers` lesson (Phase 3) jointly codify the wider class.

- **e2e-5-1** (1 deviation): `unzip -p` shell-out vs `adm-zip` parsing. Subprocess-discipline alignment (`subprocess-injection-via-args-array` lesson). Resolved cleanly in iter-1; recorded retroactively per Phase 5 review M2.

- **e2e-7-2** (1 deviation, budget-counted): MISSED catch verdict. Runtime-discovered regression-net gap; not a planner divergence. The audit's value is surfacing the gap; the fix is downstream (Phases 7.5 / 7.6 carve-outs). The deviation flagged correctly via `out-of-scope-validation` discipline; cascaded into Phase 7.5 carve-out as designed.

- **e2e-7.5-6** (1 deviation, budget-counted): Second consecutive MISSED verdict. Two newly-surfaced root causes (C3 fixture-resolvability gap, C4 bundle-rebuild gap). Both addressed in Phase 7.6.

For each, verdict on resolution: Clean-resolved (no carry-forward debt) / Cascaded-into-carve-out (carry-forward absorbed by a successor phase) / Amendment-captured (spec.md amended where appropriate) / Carry-forward-to-successor-spec (open at closure). The deviation cluster is concentrated on Phase 6 / 7 / 7.5 (driven by the `discovery-first-scope-expansion-vs-phase-boundary-deferral` pattern Phase 8 codified). The deviation count is well under budget (8 actual vs ~14 expected at 34 tasks) — note in the appendix whether the cluster represents healthy exploration (the codified lesson says yes) or runaway scope (no evidence).

A deviation that cascades silently into later phases without amendment-capture is a High finding; a deviation correctly absorbed and amendment-captured is a Pass.

### Dimension 9 — Deferred-work capture into reviews/follow-up.md

The spec explicitly defers six items in Phase 9's plan:
- Custom trace heuristics (beyond the seven-section report shape)
- Per-field-type spot-checks
- Visual regression
- Performance metrics
- Flaky-test reporter
- CI artefact upload

Plus carry-forwards from phase reviews:
- **Phase 7.5 review M4** — `docker-exec-container-name-hardcoding-coupling` lesson (already authored at Phase 8; the architectural fix — extracting container names to a shared config module or env var — remains open)
- **Phase 7.6 review-fix carry-forwards** — three were named for Phase 8: pa-8.5-2 verify-or-retire (now D2 above), A2 + A8 carry-forward audit (resolved at Phase 8), review-driven phase carve-out lesson candidate (deferred at Phase 8 with rationale: 2 carve-outs from 1 spec is too thin an evidence base; trigger when a third carve-out occurs)
- **Phase 8 deferrals** — three optional run-e2e route reference docs (`report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`) deferred with explicit rationale; the architecture diagram update (five-layer testing-ecology row) deferred with no-op rationale

Also items that surfaced during implementation and should be captured:
- Whether to author successor regression-net candidates if D2's verdict is "redesign chain"
- A2 / A8 closure handling (if D3 keeps them as carry-forward to a successor spec rather than closing as Refined)

Propose a follow-up spec stub at `.context/praxis/specs/automated-e2e-tests/follow-up.md` capturing each deferred item with: title, source (spec line / phase review / session number), priority, and rough scope. The stub is a placeholder for a future `create-spec` invocation — not a full plan.

The review prompt only PROPOSES the stub's content; the review-fix step writes it IF the human approves. Include the proposed content as an appendix sub-section (`### Deferred-work follow-up stub (proposed content)`) so the human can read it inline before approving.

## Mechanical Verification at HEAD

Run from `/data/projects/wp-component-editor`:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && make test
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
```

Each must exit 0. Capture verbatim output (test count, type-check warning count, lint count, build artefact list). Failures are Critical findings — the spec is not closeable while the canonical validation gates fail per the `test-failures-never-out-of-scope` lesson.

`make test` runs both free and premium PHPUnit suites unconditionally per the `premium-suite-default-test` lesson. If you observe `make test` skipping the premium suite, that's a Critical regression of the lesson.

Do NOT run the Playwright suites (`npx playwright test --project=...`) as part of mechanical verification — Playwright dispatch is the `run-e2e` route's job, not the review's. The full-spec review reads kitchen-sink and spot-check measurements from prior task evaluator handoffs (Phases 6 / 7 / 7.5 / 7.6) rather than re-running the suites. If you have reason to suspect a regression in the suite itself between Phase 8 and now (e.g., new commits since Phase 8 closed), flag as a High finding and recommend the human invoke `run-e2e` before approving closure.

## Tests-Never-Commit Invariant Grep

Per Dimension 5. The grep is mandatory and documented inline in D5 above.

## Severity Rubric

Verbatim from `templates/review/full-spec-review.md`:

- **Critical (C)** — Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved.
- **High (H)** — Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium (M)** — Pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.
- **Low (L)** — Style inconsistencies, documentation improvements, minor refinements. Equally actionable — do not skip.

Number sequentially within each severity (C1, C2, H1, H2, …).

Examples in this spec's surface:

- **Critical**: `make test` skips the premium suite (lesson regression); `git diff site/web/app/themes/` non-empty (theme-leak invariant broken); `.gitignore` missing test-results entry (would commit on next run); A10/C5 architectural verdict not produced; mechanical verification gates red.
- **High**: D2 verdict produced but ungrounded in C5 evidence; deviation cascaded into a later phase un-captured; carry-forward not addressed; spec-fidelity drift between spec.md and tasks/index.yaml; mu-plugin globalSetup lacking try/catch rollback.
- **Medium**: Stylistic drift in evaluator handoff shapes; assumption-validation-log entry lacking final-status proposal; deferred-work item not captured in follow-up stub.
- **Low**: Documentation typo; comment referencing pre-amendment text; missing diagram update.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md`. This is a NEW file; do not overwrite existing `phase-*-review.md` reports.

The report MUST contain, in order:

1. `# Full-Spec Review: automated-e2e-tests` (H1)
2. `## Executive Summary` (2–3 sentences, anchored on the D2 verdict)
3. `## Changes Overview` (file table per the base template)
4. `## What's Good` (positive aspects of the overall implementation)
5. `## Section 1: Code Findings` — three-section spine; severity buckets + holistic dimension subsections per the base template
6. `## Section 2: Lesson Recommendations` — three-section spine; "No new lessons recommended — Phase 8 e2e-8-1 was the lesson-capture phase" is a likely valid output but the section must appear
7. `## Section 3: Template Catalogue Recommendations` — three-section spine; "No template recommendations" is valid output but the section must appear
8. `## Automated-E2E-Tests-Specific Analyses` — appendix; D1–D9 as H3 subsections; findings route back into Section 1 / 2 / 3 by severity
9. `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` — final verdict, brief justification grounded in D2

Section 2 candidates likely to surface (cite specific cases from progress sessions where a new lesson would have prevented a known mistake):

- "Architectural-pre-emption-discovered-via-deliberate-regression" — the C5 finding (PHP pre-resolution making the else branch unreachable) is itself a meta-pattern: deliberate-regression audits can surface architectural findings at a depth unit tests cannot. Possibly already covered by `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`; check before recommending.
- "Three-cycle-progressive-narrowing-as-audit-pattern" — the e2e-7-2 → e2e-7.5-6 → e2e-7.6-3 sequence narrowed from fixture configuration to PHP architectural pre-emption across three audits. If this generalises to other multi-cycle audit patterns, a new lesson may be warranted. Likely thin evidence base (single spec); defer recommendation.

If no new lessons surface, write "No new lessons recommended — proceeding." Section 2 must still appear with that content.

Section 3 candidates: cross-phase template usage analysis (per the base template's `### Cross-Phase Template Usage` subsection) may surface customisations that recur across phases and should become template defaults. Likely candidates:

- The orchestrator-research-briefing pattern Phase 8 used (`generator/lessons-candidate-briefing.md`) — Phase 8's task-creation-result already surfaced this as a template-catalogue recommendation. Verify whether it should be codified as a sibling generator template (e.g., `generator/lessons-capture.md`) or remains a customisation pattern documented in the phase-review note.
- The dual-write discipline that emerged in Phase 7.6 review (`reviews/phase-N-review.md` AND `tasks/X-review/handoffs/review-result-1.md`) — codify in the review pipeline base template if it has held across two consecutive review tasks (Phase 7.6 and Phase 8).
- The `playwright-deliberate-regression-audit.md` template's bundle-rebuild precondition section — Phase 7.6 e2e-7.6-1 added it. Verify the template now has a Preconditions section naming bundle-build as load-bearing for any TypeScript-layer regression.

If no template catalogue recommendations surface, write "No template recommendations — proceeding." Section 3 must still appear.

After completing the report, write a brief process reflection to `tasks/e2e-review-full/handoffs/process-reflection-review.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading across 30+ tasks, lesson detail file scanning, briefing-vs-actual comparisons). Do not describe what you found — that belongs in the review report. The process reflection stays in the per-task `handoffs/` directory only — it is NOT subject to the dual-write discipline below (which applies to the review report itself).

## Dual-Write Discipline

After completing the review, write the **review report** to BOTH:

1. `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` — the canonical reviews/ directory location
2. `tasks/e2e-review-full/handoffs/review-result-1.md` — the per-task handoff path

The dual-write discipline was codified by e2e-7.6-review after Phase 7.5 review's missing-doc gap. Both paths must contain identical content (or near-identical — the handoff version may include a brief one-line header).

The dual-write applies to the review report only. The process-reflection-review.md file (written above) lives only at the handoffs/ path and is NOT duplicated to reviews/ — process reflections are operational meta-content for the orchestrator's audit trail, not artefacts for the spec's reviews/ directory.

## What you do NOT do

- You do not modify production code or tests. You evaluate.
- You do not commit. The orchestrator handles git after the documentation step.
- You do not write to `spec.md` directly. Proposed amendments (e.g., A1–A10 final-status closures, follow-up note additions) go into the report; the review-fix step applies them IF the human approves.
- You do not write the `follow-up.md` stub directly. The proposed content goes into the appendix; the review-fix step writes the file IF the human approves.
- You do not skip the tests-never-commit invariant grep (Dimension 5). The invariant is the spec's hardest-to-violate operational requirement.
- You do not collapse the three-section spine into a flat severity-only report.
- You do not stop at "phase reviews already covered this." Phase reviews are inputs; the full-spec review is what they cumulatively miss.
- You do not scaffold a Phase 9.5 carve-out. Project-memory codifies the prohibition.
- You do not autonomously invoke create-spec for a successor spec. If D2's verdict is "redesign chain" and warrants a successor spec, flag to the human in the Recommendation; let the human invoke create-spec at their judgement.
