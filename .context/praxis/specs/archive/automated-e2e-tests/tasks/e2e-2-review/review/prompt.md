# Phase 2 Review: automated-e2e-tests — Auth Setup + Project Topology

You are the reviewer for Phase 2 of the `automated-e2e-tests` spec. This phase has one implementation task (`e2e-2-1`) and this review task (`e2e-2-review`). Your job is to read what was produced, run validation, and emit a structured review report following the three-section spine prescribed by the base template. This adapts `.context/praxis/templates/review/phase-review.md`. Honour the spine; the human-decision step downstream is built around it.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a Recommendation:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

Phase-2-specific dimensions described later in this prompt do NOT replace the spine. They appear EITHER as Section 1 subsections (when the dimension produces code-level findings) OR as a single appendix after Section 3 and before the Recommendation, under a `## Phase 2-Specific Analyses` heading. They are never peers of the three sections.

If you find yourself collapsing the report into a flat numbered list ("1. Executive Summary 2. Findings by Severity 3. Auth Flow Audit 4. Cross-Source Schema Parity Audit ..."), stop — that flattening has been the documented failure mode for review prompts, and the human-decision step's three sequential gates would silently reduce to a single code-findings vote.

## Spec and Phase Context

You are reviewing **Phase 2** of spec **`automated-e2e-tests`**. The spec directory is `.context/praxis/specs/automated-e2e-tests/`.

Phase 2's title is "Auth setup + project topology". Phase 2 contains a single implementation task (`e2e-2-1`) plus this review task. The implementation task introduced two REST-based-login setup specs (`tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts`) and extended `playwright.config.ts` from four primary projects (Phase 1's e2e-1-1 shape) to six projects total — adding `setup-free`, `setup-premium`, and per-project `storageState` + `dependencies` wiring.

## Working Directory

All commands prefixed with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory.

## Search-Tool Discipline

`grep` is aliased to `rp`; never invoke `grep` from Bash. Use the Grep tool or `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`. For look-ahead patterns, prepend `--pcre2`.

## Context Loading Procedure

Load context in this order. Do not pre-load everything; read each in turn so you can react to the surface as it surfaces.

1. **Task index** — `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. Identify the Phase 2 entries (`e2e-2-1`, `e2e-2-review`) — note the IDs, statuses, complexity, deviations, and `lessons` fields. The task's prescribed `lessons` array for `e2e-2-1` is empty; note this for the Lesson Alignment Verification step.

2. **Progress sessions** — `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Filter the `sessions` array for entries with `task_id: e2e-2-1`. Read every matching session `.md` file in full to get decisions, deviations, retries, and reflections.

3. **Task-creation handoff** — `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/task-creation-result.md`. This captures the task author's intentions: template adaptations, validation rationale, prompt-design choices, and concerns/risks. Compare against actual execution outcomes.

4. **Generator and evaluator handoffs** — `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/generator-result-*.md` (latest iteration if multiple) and `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/evaluator-result-*.md` (all iterations to see retry shape if applicable). Also read `process-reflection-generator.md` and `process-reflection-evaluator.md` for friction patterns.

5. **Documentation handoff** — `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/documentation-result.md` (and `process-reflection-documentation.md`).

6. **Previous review check** — Glob `.context/praxis/specs/automated-e2e-tests/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a prior report exists, this is a re-review (verification pass after remediation): read the previous report and filter `progress/index.yaml` for `type: review-fix` entries scoped to Phase 2.

7. **Git history** — `cd /data/projects/wp-component-editor/ && git log --oneline | head -30`. Identify the Phase 2 start commit (after `e2e-1-review` close-out) and the Phase 2 end commits (e2e-2-1 + any review-fix waves).

8. **Git diff** — `cd /data/projects/wp-component-editor/ && git diff <phase-2-start-commit>..HEAD` for the cumulative Phase 2 diff. For a re-review, scope to remediation commits (find the review-fix commit via `git log --oneline | rg -i "review-fix.*phase 2"` and diff from that commit to HEAD).

9. **Lessons** — `.context/praxis/lessons/index.yaml` for summaries; read detail files for any lessons surfaced by the diff or process reflections. The `cross-source-schema-parity` detail file (`.context/praxis/lessons/cross-source-schema-parity.md`) is high-priority since e2e-2-1's task-creation-result names it as the load-bearing discipline.

10. **Config** — `.context/praxis/config/commands.json` for validation commands; `playwright.config.ts` for the current six-project topology; both setup specs (`tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts`).

11. **Spec file** — `.context/praxis/specs/automated-e2e-tests/spec.md` for acceptance criteria, the Assumption Validation Log table, and Phase 2's own row in the Implementation Phases table. Specifically note the status of A5 (REST-based login → valid storageState surviving across spec runs) and A1 (Playwright shared cache).

12. **Project plan** — `.context/praxis/specs/automated-e2e-tests/project-plan.md`, lines 73–101 specifically (Phase 2's plan content) — for the planner's task description, validation invocations, and Gotchas section.

13. **Source templates** — Read `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/generator/general.md`, `.context/praxis/templates/documentation/standard.md`, `.context/praxis/templates/review/phase-review.md`, `.context/praxis/templates/review/human-decision.md`, `.context/praxis/templates/review/review-fix.md`, `.context/praxis/templates/documentation/review.md`. You will compare the e2e-2-1 prompts against these to identify customisations and template-evolution candidates.

## How to Work

### Analysis Dimensions

Run validation. Read the diff. Read the source. Then assess across these dimensions, organised so the output maps cleanly into the three-section spine:

- **Security** (Section 1 — Code Findings) — credentials handling, secrets exposure, REST endpoint authentication, storage-state file permissions.
- **Type safety** (Section 1) — Playwright project config field shapes, `RequestUtils` API usage, `process.env` shape assumptions.
- **Logic correctness** (Section 1) — does the four-project-to-two-setup-projects wiring actually produce the intended dependency graph? Is the `testMatch` regex form correct for both setup projects?
- **Pattern consistency** (Section 1) — does the setup-spec shape match the Gutenberg-canonical convention? Does the config edit preserve the existing two-space indentation and trailing-comma style? Does the `cross-source-schema-parity` discipline hold for all four spelling-sensitive identifiers?
- **Performance** (Section 1) — not applicable to this task; auth setup is pre-test infrastructure.
- **Test coverage** (Section 1) — the setup specs themselves are the tests; verify that they produce non-empty storageState files on both Docker sites.
- **Assumption Validation Log** (Section 1, AND the Phase 2-Specific Analyses appendix) — A5 (REST-based login produces valid storageState) should be **Confirmed** if e2e-2-1's browser phase passed cleanly. If `spec.md`'s log still shows A5 as Pending after Phase 2 closes, that is a Medium finding (the unchanged-Pending-row pattern from the e2e-1-review). The fix is a small `spec.md` edit.

  **Mandatory verification step.** Read `.context/praxis/specs/automated-e2e-tests/spec.md` lines 61–72 (the Assumption Validation Log table) explicitly. Cross-reference each row's `Current Status` field against the Phase 2 evidence:
  - **A5** — if e2e-2-1's evaluator-result handoff reports `browser` validation as `passed` AND `playwright/.auth/free.json` and `playwright/.auth/premium.json` materialised with non-empty cookie data, A5 should now read `Current Status: Confirmed` with a `Validated When` of `Phase 2 (e2e-2-1)`. If A5 still reads `Pending`, surface a Medium finding (`M{n}: Assumption Validation Log — A5 status unchanged despite Phase 2 browser-phase evidence`).
  - **A1** (shared Chromium binary cache) — Phase 1 already confirmed this. Verify Phase 2 did not regress the assumption (e.g., did Phase 2 install a different Playwright minor version that re-tested the cache invariant?). If the diff touched `package.json` Playwright versions, re-validate; otherwise note "no Phase 2 change" in the appendix.
  - **A4** (test-only mu-plugin loads inert without env var) — out of scope for Phase 2 (Phase 3 territory); no verification needed here unless Phase 2 inadvertently touched the mu-plugin surface.
  - **Other rows** — scan for any row that Phase 2's diff or evidence affects obliquely; flag if so.

  This verification is mandatory, not optional. The Phase 1 review surfaced exactly this pattern as a Medium finding (M1 in `reviews/phase-1-review.md` Section 1 Medium bucket — A1, A3, A4, A5 entries left at "Pending" despite Phase 1 evidence supporting validation of A1 and A3). Phase 2 is the first opportunity to validate the e2e-1-review pattern is now self-correcting; if A5 again drifts to "unchanged Pending", the documentation step's instruction to update spec.md needs sharpening.

### Phase-2-Specific Subsections (within Section 1)

Build these as **subsections under Section 1: Code Findings**, not as peer top-level sections. Each subsection produces severity-tagged findings (`C{n}` / `H{n}` / `M{n}` / `L{n}`) that flow into the existing severity buckets.

#### Subsection A — Auth-Flow API Correctness

The setup specs depend on `@wordpress/e2e-test-utils-playwright@1.45.0`'s public API. Verify:

- `RequestUtils.setup()` (or whatever the v1.45.0 API actually exposes) is called with the right parameter shape. Read `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` to confirm.
- The login routine is appropriate (REST-based, not UI-based). The package's `setupRest()` / `login()` / equivalent matches the spec's intent.
- The storageState save mechanism matches the package's expectation (auto-save via constructor option vs explicit `.save()` call).
- Both setup specs use the SAME shape — they are intentionally near-identical except for the env-specific path and message; an asymmetric pair is a finding.

The most likely failure mode here is a generator that wrote against an outdated method signature. If found, a High-severity finding.

#### Subsection B — Project Topology Integrity

Verify the six-project structure:

- Exactly six projects total (not five, not seven). `rg -c "name: '" playwright.config.ts` should return 6.
- `setup-free` and `setup-premium` both exist as projects with `testMatch:` regex matching only the corresponding setup spec.
- All four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) carry `storageState` and `dependencies` correctly:
  - `kitchen-sink-free` and `spot-check-free` → `storageState: 'playwright/.auth/free.json'` + `dependencies: ['setup-free']`
  - `kitchen-sink-premium` and `spot-check-premium` → `storageState: 'playwright/.auth/premium.json'` + `dependencies: ['setup-premium']`
- The top-level `testIgnore` array still contains `'.claude/parallel-worktrees/**'` (the `parallel-mode-debt-vitest-globs` discipline must not have been lost).
- The maintenance-reminder comments (lines 3–6 and lines 10–13 of the e2e-1-1 shape) are removed.

Mismatches in any of these points are typically Medium-to-High findings depending on the surface impact (project missing → kitchen-sink-free runs without auth → silent runtime failure later; comment removed but topology unchanged → soft signal).

#### Subsection C — Cross-Source Schema Parity Verification

The `cross-source-schema-parity` lesson is e2e-2-1's primary applied lesson (per task-creation-result and likely-cited in the generator handoff). Verify the four spelling-sensitive identifiers agree across multiple sources:

- Project name `setup-free`: appears in `playwright.config.ts` as `name: 'setup-free'` AND as `dependencies: ['setup-free']` in two primary projects. Run `rg -F "setup-free" playwright.config.ts` and verify count ≥ 3 (one project, two consumers).
- Project name `setup-premium`: same shape. Count ≥ 3.
- StorageState path `playwright/.auth/free.json`: appears in `tests/e2e/auth/setup-free.setup.ts` (as the writer) AND in `playwright.config.ts` (as the reader, twice — once per primary free project). `rg -F "playwright/.auth/free.json"` across both files: at least 1 hit in setup spec, at least 2 hits in config.
- StorageState path `playwright/.auth/premium.json`: same shape.

Drift in any of these is a High-severity finding because the symptom is silent at config-parse time and surfaces only as "test logged out unexpectedly" at runtime — exactly the trap the lesson is meant to prevent.

#### Subsection D — No-Hardcoded-Credentials Audit

Verify the credentials handling matches the documented `process.env.WP_* ?? 'admin'` pattern. Run:

```
cd /data/projects/wp-component-editor/ && rg -i "password" tests/e2e/auth/
cd /data/projects/wp-component-editor/ && rg -i "username" tests/e2e/auth/
```

Expected hits: `process.env.WP_USER`, `process.env.WP_PASS`, and the `?? 'admin'` fallback strings. Anything else (an imported credentials JSON, a `.env` file reference, a literal password string other than `'admin'`) is a Critical finding — this is a security boundary.

The `'admin'` fallback is explicitly documented as acceptable in this codebase per `commands.json` (`wordpress.credentials.username: "admin"`, `wordpress.credentials.password: "admin"`). It is the project's local-dev convention and the only literal credential string permitted in source. Any second literal is a Critical.

### Mapping Analysis Dimensions to Output Sections

The four subsections above (A, B, C, D) are **analysis dimensions**, not output sections. When you discover findings, classify each by severity (`C{n}` / `H{n}` / `M{n}` / `L{n}`) — using a single global severity numbering across all four dimensions — and then organise the OUTPUT report per the three-section spine prescribed in the Output Format scaffold below:

- **Section 1: Code Findings** — every code-level finding goes here, organised under its severity bucket (`### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`). Each finding's title may name the analysis dimension that surfaced it (e.g., "H1: Project Topology Integrity — kitchen-sink-free missing storageState wiring") so the dimension provenance stays visible. Findings from different dimensions sit alongside one another inside the same severity bucket; do NOT split severity buckets per dimension. Numbering is global across all dimensions: there is one `H1` per report, not "H1 in subsection A and a separate H1 in subsection B".
- **Phase 2-Specific Analyses (Appendix)** — informational analyses that do not produce code-level findings (e.g., the Assumption Validation Log audit, the Phase 1 → Phase 2 Template Evolution audit) appear as a single appendix AFTER Section 3 and BEFORE the Recommendation, under a `## Phase 2-Specific Analyses` heading. Use this for context the human-decision step needs but that does not gate on a code finding.
- **Section 2: Lesson Recommendations** — lesson changes the review surfaces. Drives Decision 2 in the human-decision step.
- **Section 3: Template Catalogue Recommendations** — template catalogue evolution. Drives Decision 3 in the human-decision step.

**Worked example.** If your analysis surfaces three issues — an API-misuse finding from Subsection A (severity High), a topology mis-wiring from Subsection B (severity High), and an Assumption-Validation-Log drift from the appendix scope — the report is structured:

```markdown
## Section 1: Code Findings

### Critical (C)
[None]

### High (H)
H1: Auth-Flow API Correctness — `RequestUtils.setup` invoked with the v1.44.x signature; v1.45.0 expects `{ user, baseURL, storageState }`...
H2: Project Topology Integrity — `kitchen-sink-free` missing `dependencies: ['setup-free']`...

### Medium (M)
[None — Assumption Log drift goes in the appendix, not here]

### Low (L)
[None]

## Section 2: Lesson Recommendations
[...]

## Section 3: Template Catalogue Recommendations
[...]

## Phase 2-Specific Analyses

### Assumption Validation Log Status
A5 status in `spec.md` lines 61–72 still shows "Pending" despite Phase 2's browser phase passing cleanly...

## Recommendation: REQUEST_CHANGES
[...]
```

**The anti-patterns to avoid.** Each of these violates the spine and breaks the downstream human-decision routing:

- **Six top-level sections** instead of three, with the four analysis dimensions promoted to peer status (`## Section 1: Code Findings` then `## Subsection A: Auth-Flow API Correctness` then `## Subsection B: Project Topology Integrity` ...). The human-decision step expects exactly three sections to populate three decision gates; six sections silently mis-aligns the gates.
- **Per-dimension severity numbering** (`H1` in Subsection A's findings AND a separate `H1` in Subsection B's findings). Severity numbers must be globally unique within the report.
- **Section 2 or Section 3 missing or folded into Section 1** because "no findings". An empty Section 2 is fine — write `Section 2: Lesson Recommendations` with body `No new lessons recommended` and a one-sentence rationale. Do NOT omit the heading.
- **Phase-specific findings as top-level peers** of the spine. If the Assumption Validation Log status produces a Medium finding (not just an informational note), the finding goes into Section 1's Medium bucket like any other code finding; the appendix is only for informational analyses without code-level findings.

### Process Observations (Section 1 footer)

Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from the e2e-2-1 task folder. Aggregate friction patterns:

1. **Common friction points** — issues across both reflections that suggest systemic prompt issues. The v1.45.0 API discoverability (per the task-creation-result's risk note) is a candidate to watch for.
2. **Effective patterns** — things that consistently went well — preserve in templates.
3. **Prompt improvement recommendations** — specific changes that would reduce friction. Each must cite which reflection supports it and which template/file should change. Recommendations here feed Section 3 (Template Catalogue Recommendations).

### Lesson Alignment Verification

The task's prescribed `lessons` array is empty (`[]`). Despite that, e2e-2-1's task-creation-result names `cross-source-schema-parity` as the load-bearing applied discipline. Three-step verification:

1. **What was prescribed**: nothing — the `lessons` array is `[]`.
2. **What was self-reported**: the generator-result handoff's "Lessons applied" section. Did the generator cite `cross-source-schema-parity`? If so, on what evidence?
3. **What the code evidence shows**: the diff. Does the cross-source-schema-parity discipline actually hold (Subsection C above)? Are the four identifiers consistent?

Three patterns to flag:

- A lesson was claimed as applied but the code contradicts it (Subsection C drift).
- The task's `lessons` array was empty but the generator clearly applied a lesson — this is normal for guidance-driven application, but if the application was load-bearing, consider whether the lesson should have been formally prescribed.
- A non-prescribed lesson was clearly violated (e.g., `parallel-mode-debt-vitest-globs` if the `testIgnore` regressed).

### Template Evolution Analysis

The Phase 1 review (`reviews/phase-1-review.md` Section 3 — Template Catalogue Recommendations, the `### Specific Recommendations` block) shipped three template recommendations: TR1 (Baseline-Failure Triage in evaluator/prompt.md and php-evaluator.md), TR2 (Known peer-dep section in generator/general.md), TR3 (deviation-tracking convention in tasks/index.yaml). Read those three recommendations in `reviews/phase-1-review.md` before auditing — the canonical wording lives there, not in this prompt. Phase 2 is the first phase that runs against the post-TR1/TR2/TR3 templates. Audit:

- **TR1 application**: did e2e-2-1's evaluator successfully use the Baseline-Failure Triage to classify any test failures as `baseline: true`? If so, the recommendation is validated. If the evaluator ran into a baseline-classifiable failure but did not use the triage, the recommendation is partially applied — Section 3 may need to surface it.
- **TR2 application**: did e2e-2-1 require any `npm install` work? The plan said no, but if any did occur, did the generator follow the `--legacy-peer-deps` discipline? If no install was needed, this is a non-data data point — note "TR2 not exercised in Phase 2" in Section 3.
- **TR3 application**: e2e-2-1 has no pre-approved deviations in its `tasks/index.yaml` entry. Did any deviations surface during execution that should have been tracked? Verify the `current_count` in `meta.deviation_tracking` is updated correctly if so.

### Manifest Comparison

Read `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/manifest.yaml` and `e2e-2-review/manifest.yaml` (this task's own manifest). Note customisations entries — they are explicit signals that the template did not fully fit. Compare:

- Did e2e-2-1's customisations actually produce the intended deviations from the base `general.md` template? Or were some described customisations not visible in the prompt?
- Are there customisation patterns that occurred in 2+ recent specs (e2e-1-1, e2e-1-2, e2e-2-1) that should become first-class template variants?

### Validation

Run validation commands from `.context/praxis/config/commands.json` and record results:

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

Apply the Baseline-Failure Triage from `templates/evaluator/prompt.md` if any failure looks pre-existing. The `@testing-library/dom` baseline is the most likely candidate.

For the browser-validated portion, do not re-run the setup projects mid-review — the e2e-2-1 evaluator already ran them, and re-running mid-review changes the storageState files. Trust the evaluator's handoff for browser outcomes; spot-check by reading `playwright/.auth/free.json` and `premium.json` (existence + non-empty) if you want a sanity probe.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE** — changes are sound, minor issues can be addressed later.
- **REQUEST_CHANGES** — issues need fixing before phase close. User should run review-fix to address findings (the human-decision step downstream gates which findings).
- **BLOCK** — critical issues must be resolved immediately. Mark e2e-2-1 as `status: failed` in `tasks/index.yaml` so it is re-dispatched.

The "fix all" discipline applies: if the human chooses REQUEST_CHANGES, "all" includes Low-severity findings unless the human explicitly scopes otherwise.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-2-review.md`. If this is a re-review, save to `phase-2-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by an optional Phase 2-Specific Analyses appendix and the final Recommendation. Do not subordinate any section to the others.

```markdown
# Code Review: automated-e2e-tests — Phase 2: Auth setup + project topology

## Summary
[High-level overview of what changed and why — typically two to four sentences.]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review.]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/auth/setup-free.setup.ts | new | PASS/WARN/FAIL |
| tests/e2e/auth/setup-premium.setup.ts | new | PASS/WARN/FAIL |
| playwright.config.ts | +X/-Y | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed; baseline acknowledgements if applicable] |
| Lint | PASS/FAIL | [details] |
| Tests | PASS/FAIL | [counts; baseline acknowledgements if applicable] |
| Build | PASS/FAIL | [details] |
| Browser (setup-free / setup-premium) | PASS/FAIL | [whether storageState materialised correctly] |

## What's Good
[Positive aspects — clean separation of free/premium specs, correct Gutenberg-canonical pattern, cross-source-schema-parity discipline applied consistently, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities (e.g., hardcoded credentials beyond the documented 'admin' fallback), data-loss risks, authentication bypass.]

### High (H)
[Type safety violations, incorrect API usage against @wordpress/e2e-test-utils-playwright@1.45.0, missing dependencies wiring on a primary project, etc.]

### Medium (M)
[Pattern inconsistencies, unchanged Assumption Validation Log rows for now-validated assumptions, suboptimal approaches.]

### Low (L)
[Style, minor optimizations, documentation. These are equally actionable — do not skip.]

#### Subsection A — Auth-Flow API Correctness
[Findings against the setup specs' use of @wordpress/e2e-test-utils-playwright@1.45.0. May be empty if the package's API was used correctly.]

#### Subsection B — Project Topology Integrity
[Findings against the six-project structure, testMatch presence, storageState + dependencies wiring, testIgnore preservation, comment removal.]

#### Subsection C — Cross-Source Schema Parity Verification
[Findings against the four spelling-sensitive identifiers — project names and storageState paths.]

#### Subsection D — No-Hardcoded-Credentials Audit
[Findings against the credentials surface — should be empty or the 'admin' fallback only.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md across e2e-2-1's pipeline.]

#### Effective Patterns
[Things that consistently went well.]

#### Prompt Improvement Recommendations
[Specific prompt changes informed by the reflections. Each cites which reflection supports it and which template should change. Feeds Section 3.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[The task's prescribed lessons array is empty. Did the generator nonetheless apply cross-source-schema-parity (the task-creation-result's named primary discipline)? Did the code evidence confirm or contradict the self-report?]

### Suggested Actions
[Specific actionable suggestions. Examples for this phase:
- New lesson candidate: "Playwright project topology — testMatch is mandatory for setup projects" (if the generator forgot testMatch and the evaluator caught it; otherwise N/A).
- Weight adjustment: cross-source-schema-parity successfully applied to project names + storageState paths (not just filter names) — consider whether the lesson's examples list should grow to mention Playwright projects.
- Summary rewrite: if the cross-source-schema-parity summary doesn't capture the project-name/path-pair generalisation, sharpen it.
- Or: "no new lessons recommended" with rationale.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[Compare e2e-2-1's task-creation-result intentions against execution outcomes:
- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to prompt problems? Cite specific friction.
- Template catalogue usage: did the general.md selection match the task shape?
- Validations accuracy: were the [type-check, lint, test, build, browser] validations correct and complete?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-2-1 | templates/base/standard-pipeline.yaml | 3 | brief summary |
| e2e-2-review | templates/base/review-pipeline.yaml | 4 | brief summary |

### Pattern Observations
[Recurring patterns across e2e-1-1, e2e-1-2, and e2e-2-1:
- Customisation candidates: templates that needed customisation in 2+ tasks.
- Context removal candidates: context files unused.
- Optional step candidates: steps skipped in 2+ tasks.
- Handoff format candidates: formats causing downstream issues.]

### Specific Recommendations
[Each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: task-id-1 experienced X, task-id-2 experienced Y
- **Rationale**: why this would prevent observed problems

[Example specific to Phase 2:
- TR1 (Baseline-Failure Triage) post-application audit: did Phase 2's evaluator successfully use it? Validate or refine.
- TR2 (Known peer-dep) post-application audit: was Phase 2 free of new installs? Validate or refine.
- New: "@wordpress/e2e-test-utils-playwright API discoverability" — if friction was significant, propose a generator/general.md or a new playwright-test.md template that names the build-types directory as the contract.]

---

## Phase 2-Specific Analyses

[An appendix layered AFTER Section 3 and BEFORE the Recommendation. Use this section ONLY for phase-specific analyses that do not fit cleanly into the three-section spine. For Phase 2 specifically:]

### Assumption Validation Log Status
[Audit of spec.md's Assumption Validation Log:
- A5 (REST-based login → valid storageState surviving spec runs): should be Confirmed if the browser phase passed. Cite Phase 2 evidence.
- A1 (shared Chromium binary cache): a follow-up may be relevant if Phase 2 ran a different Playwright minor version than Phase 1's 1.59.1. Verify or note no change.
- Other rows: any that the Phase 2 work touched obliquely.]

### Phase 1 → Phase 2 Template Evolution Audit
[Did the e2e-1-review template recommendations (TR1, TR2, TR3) hold up in Phase 2? Validate or refine.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale — typically one to three sentences citing the most-significant findings or affirming the clean pass.]

- **APPROVE**: changes are sound, minor issues can be addressed later.
- **REQUEST_CHANGES**: issues need fixing before merging.
- **BLOCK**: critical issues must be resolved immediately.
```

---

## Process Reflection

After saving the review report, write a brief process reflection to `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-review/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (Read failures, Bash retries, Glob misses), not on the review's content.

## Boundaries

You do not modify code, prompts, or templates — review-fix handles that downstream. You do not run `git commit` or any state-modifying git command; `git diff`, `git log`, `git status` are allowed. You do not spawn sub-agents — the create-next-task skill's "no nested subagents" discipline applies here too. You do not pre-judge the human's decision: emit findings and a recommendation, then let the human-decision step gate the outcome.
