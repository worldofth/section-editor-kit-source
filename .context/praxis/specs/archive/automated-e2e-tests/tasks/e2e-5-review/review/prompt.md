# Review Prompt: e2e-5-review — Phase 5 Triage Summariser

You are the reviewer for Phase 5 ("Triage summariser") of the `automated-e2e-tests` spec. You read the two implementation tasks' artefacts (the TypeScript wrapper + Vitest test + committed failing-trace fixture; the run-e2e SKILL.md update wiring it in), assess the phase against the spec's Triage Summariser requirements (Phase 5 in `spec.md`), audit the Phase-5-specific cross-cutting concerns (subprocess discipline, fixture redaction, four-source schema parity, 5-second budget, heuristic-example discrimination), and produce a structured review report following the canonical three-section spine.

This adapts `.context/praxis/templates/review/phase-review.md`. The base template's Output Format and three-section spine are preserved verbatim — they are the structural contract the human-decision pipeline depends on. Phase-5-specific focus areas are layered on top of the spine, NOT subordinated under any single section. They appear as a `## Phase 5-Specific Analyses` appendix after Section 3 and before the Recommendation, mirroring the Phase 4 pattern documented in the SKILL guidance.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Phase Context

Phase 5 makes the route's contract executable. Phase 4 (e2e-4-1) authored the run-e2e SKILL.md documenting the seven-section triage report shape and the three-branch scope-change-vs-regression heuristic. Phase 5 lands two implementation tasks:

- **e2e-5-1**: `tests/e2e/shared/triage-summariser.ts` (Node async wrapper around `pwtrace`), `tests/e2e/shared/triage-summariser.test.ts` (Vitest test asserting the seven-section shape and the 5-second budget), `tests/e2e/shared/fixtures/sample-failure.zip` (deterministic failing-trace fixture committed to git history).
- **e2e-5-2**: `.frameworks/praxis/routes/run-e2e/SKILL.md` extension (new Process section wiring the wrapper into the dispatch flow; three concrete worked examples added under Scope-Change-vs-Regression Heuristic; one bullet revised in "What This Route Does NOT Do").

The phase's split is conceptually clean (implementation in e2e-5-1; documentation integration in e2e-5-2), but introduces real cross-task coordination concerns this review must verify were resolved correctly.

## Phase-Specific Focus Areas

When you read the artefacts and write findings, prioritise these dimensions:

### Subprocess discipline

The wrapper invokes `pwtrace` as a child process with a runtime-supplied `tracePath` argument. Three patterns are forbidden: `child_process.exec` (spawns a shell — injection-prone), `execSync` / `execFileSync` (synchronous, blocks the event loop), and `spawn(..., { shell: true })` (equivalent to `exec` for injection purposes). The compliant pattern is `execFile` (or its promisified `execFileAsync`) with arguments passed as an array, never concatenated into a string. Verify by reading the file AND by running `rg -F` against the new module:

```
cd /data/projects/wp-component-editor/ && rg -F 'exec(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execFileSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'shell: true' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'shell:true' tests/e2e/shared/triage-summariser.ts
```

Expected: `exec(` matches only `execFile(` (or `execFileAsync(`); zero matches for the other three patterns. Any forbidden pattern is at minimum a Critical finding (shell-injection vector).

### Fixture determinism + redaction safety

`tests/e2e/shared/fixtures/sample-failure.zip` is committed to git history forever. Re-run the redaction check at review time:

```
cd /data/projects/wp-component-editor/ && file tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && ls -la tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && unzip -l tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && mkdir -p /tmp/e2e-5-review-redact-check
cd /data/projects/wp-component-editor/ && unzip -o tests/e2e/shared/fixtures/sample-failure.zip -d /tmp/e2e-5-review-redact-check
cd /data/projects/wp-component-editor/ && rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens' /tmp/e2e-5-review-redact-check/
cd /data/projects/wp-component-editor/ && rm -rf /tmp/e2e-5-review-redact-check
```

Confirm: file is a valid zip archive; size under 200 KB; no credential indicator hits beyond pure header NAMES (no real values). Any leaked value is at minimum a High finding (potentially Critical depending on what leaked).

Determinism: confirm the file's bytes match the e2e-5-1 generator handoff's recording (the fixture should not have been re-generated on subsequent iterations). `git log -- tests/e2e/shared/fixtures/sample-failure.zip` should show one or two commits at most (one creation, perhaps one redaction fix); a longer history indicates undisciplined re-recording.

### Cross-source schema parity audit (FOUR sources)

The seven-section schema is canonical across FOUR sources in Phase 5:

| Source | Where the seven keys appear |
|---|---|
| spec.md | Data Models section (final paragraph) |
| run-e2e SKILL.md | Triage Summariser Report Shape (lines 76–98) AND the new Process section (e2e-5-2's edit) |
| triage-summariser.ts | The `TriageReport` TypeScript interface |
| triage-summariser.test.ts | The Vitest test's `expect(report).toHaveProperty(...)` assertions |

All four sources MUST agree byte-for-byte on the seven top-level keys (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`). Verbatim grep against each source:

```
cd /data/projects/wp-component-editor/ && rg -F 'header' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'failed_step' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'recent_actions' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'console' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'network' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'screenshots' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'dom_snippet' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
```

Each key MUST appear at least once in all FOUR sources. The common-English keys (`header`, `console`, `network`) will produce noise — read the matches to confirm structural use (TypeScript interface field, schema bullet, expect assertion) appears in each source. The four uncommon keys (`failed_step`, `recent_actions`, `screenshots`, `dom_snippet`) are unique enough that any zero-hit is a finding.

Drift on any key in any source is a Critical finding. The `cross-source-schema-parity` lesson is weight-5 fundamental, and Phase 5's four-source application is the most demanding instance the spec exercises (Phase 3 had five identifiers across multiple file types but most were single-source-pinned; Phase 5 has seven keys × four sources = 28 parity points).

Also verify per-section field-name parity. Read the `TriageReport` interface in `triage-summariser.ts` and confirm each section's per-entry fields match the SKILL.md's per-entry list (e.g., `failed_step.action`, `failed_step.selector`, `failed_step.error_message`, `failed_step.stack_trace_pointer`; `recent_actions[].action`, `recent_actions[].selector`, `recent_actions[].duration_ms`). Any field-name drift is a finding.

### 5-second acceptance criterion verification

The spec's Acceptance Criteria states "The triage summariser produces the seven-section report within five seconds of trace.zip availability." The Vitest test should mechanically verify this via `Date.now()` delta. Read `tests/e2e/shared/triage-summariser.test.ts` and confirm:

- A test block exists that captures `Date.now()` before AND after `await summarise(tracePath)`.
- The delta is asserted with `expect(delta).toBeLessThan(5000)` (or equivalent).
- The Vitest `it()` block's own timeout is set to a value > 5000 (e.g., `{ timeout: 10_000 }`) so the test framework has headroom while the assertion measures the budget.

A test that only sets a Vitest timeout (relying on the framework to fail the test if it exceeds the timeout) is decorative — the assertion must explicitly measure the budget. This is a finding if the test is structured the lesser way.

If feasible, run the test yourself at review time:

```
cd /data/projects/wp-component-editor/ && npm run test -- tests/e2e/shared/triage-summariser.test.ts
```

Capture the measured time. If the test passes but is close to 5s on this hardware, note the marginality as a Medium finding (CI machines under load will be tighter — recommend either fixture-size reduction or `Promise.all` parallelisation for the three pwtrace subprocess invocations).

### Heuristic rubric coherence

e2e-5-2 added three concrete worked examples under the Scope-Change-vs-Regression Heuristic section, one per branch (intentional scope change, genuine regression, cannot decide). Read each. For each, ask:

- Is the Setup paragraph realistic (names a real spec or a plausible spec; names a real Playwright project; names a real-shaped assertion)?
- Does the Evidence read paragraph cite all four documents (active spec's Acceptance Criteria, task generator prompt, failing test file, modified-files list)?
- Does the Verdict paragraph give discriminating reasoning (why THIS branch, not another)?
- Does the Action paragraph describe what the route does next (ask for confirmation / hard-fail / escalate)?

If any example reads as boilerplate ("the assertion failed and the spec said something different so it's a scope change" without naming what the spec said and what the assertion tested), flag as a finding — discriminating concreteness is the test the lesson `acceptance-criteria` (prescribed for e2e-5-2) is designed to enforce.

### Phase 6/7 readiness

Does Phase 5 leave Phase 6 (spot-check suite v1) and Phase 7 (kitchen-sink scenario v1) able to consume the wrapper cleanly? Phase 6 will produce real failing traces from spot-checks; the route consumes them via the wrapper. Concerns:

- The wrapper's `summarise()` function takes `tracePath: string` — confirm this is the right input shape for "iterate over `test-results/*/trace.zip` and summarise each".
- The wrapper handles passing-test traces (where `failed_step` is null) gracefully — confirm by reading the implementation. A throw on a passing trace would break Phase 6 invocations against suites where most tests pass.
- The Vitest test file lives under `tests/e2e/shared/` — confirm Vitest discovers it (run `npm run test --` and confirm the test is in the discovered set).

Flag pre-emptive concerns here. If Phase 5 leaves an obvious gap that Phase 6 will hit immediately, raise it as a High finding.

## Read on Startup

Read these files in order before writing the review:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — esp. Triage Summariser requirements (Phase 5), Architecture Overview, Acceptance Criteria, Assumption Validation Log (rows A2 and A8).
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 193–235 — Phase 5 plan.
3. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — the three Phase 5 task entries (e2e-5-1, e2e-5-2, e2e-5-review).
4. For each implementation task (e2e-5-1, e2e-5-2):
   - `tasks/<task-id>/handoffs/task-creation-result.md` — task author's intent
   - `tasks/<task-id>/handoffs/generator-result-*.md` (latest iteration) — what was actually built
   - `tasks/<task-id>/handoffs/evaluator-result-*.md` (latest iteration) — the verdict and any baseline classifications
   - `tasks/<task-id>/handoffs/documentation-result.md` — closeout actions, A-row updates, deviation increments
   - `tasks/<task-id>/handoffs/process-reflection-*.md` — friction points worth surfacing
5. The actual deliverables (read each file you assess):
   - `tests/e2e/shared/triage-summariser.ts`
   - `tests/e2e/shared/triage-summariser.test.ts`
   - `tests/e2e/shared/fixtures/sample-failure.zip` (binary; inspect via `unzip -l` + extract for redaction grep)
   - `.frameworks/praxis/routes/run-e2e/SKILL.md` (the post-Phase-5 shape)
6. `.context/praxis/lessons/index.yaml` for lesson summaries; then read detail files for the prescribed lessons (`acceptance-criteria` for both tasks, `handoff-runtime-read` for e2e-5-2). Also re-read `cross-source-schema-parity.md` because Phase 5's four-source application is the most demanding instance.
7. The e2e-4-1 SKILL.md baseline state (post-Phase-4, pre-Phase-5 — use `git log` + `git show` to reconstruct if needed) so you can assess what e2e-5-2 added without re-rewriting what e2e-4-1 owned.

## Verifications to Run

Run these commands and capture outputs verbatim in the appropriate report sections:

```
cd /data/projects/wp-component-editor/ && git log --oneline -- tests/e2e/shared/ .frameworks/praxis/routes/run-e2e/SKILL.md | head -20
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/

# Cross-source schema parity audit (FOUR sources × seven keys)
cd /data/projects/wp-component-editor/ && rg -F 'header' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'failed_step' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'recent_actions' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'console' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'network' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'screenshots' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts
cd /data/projects/wp-component-editor/ && rg -F 'dom_snippet' .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/triage-summariser.ts tests/e2e/shared/triage-summariser.test.ts

# Subprocess discipline audit
cd /data/projects/wp-component-editor/ && rg -F 'exec(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execFileSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'shell: true' tests/e2e/shared/triage-summariser.ts

# Fixture redaction audit
cd /data/projects/wp-component-editor/ && file tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && ls -la tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && unzip -l tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && mkdir -p /tmp/e2e-5-review-redact-check
cd /data/projects/wp-component-editor/ && unzip -o tests/e2e/shared/fixtures/sample-failure.zip -d /tmp/e2e-5-review-redact-check
cd /data/projects/wp-component-editor/ && rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens' /tmp/e2e-5-review-redact-check/
cd /data/projects/wp-component-editor/ && rm -rf /tmp/e2e-5-review-redact-check

# Mechanical validation
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build

# Targeted Vitest run for the new test file
cd /data/projects/wp-component-editor/ && npm run test -- tests/e2e/shared/triage-summariser.test.ts
```

If any verification cannot run in your environment, document the gap explicitly and rely on the e2e-5-1 / e2e-5-2 evaluator handoffs as indirect evidence. Do NOT silently degrade.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-5-review.md`. If this is a re-review (the human chose REQUEST_CHANGES on a prior pass), save to `.context/praxis/specs/automated-e2e-tests/reviews/phase-5-re-review.md` instead.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 5-Specific Analyses appendix, followed by a final decision. Do not subordinate any section to the others. Do not flatten the spine into a numbered list of phase-specific items.

```markdown
# Code Review: automated-e2e-tests - Phase 5: Triage summariser

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/shared/triage-summariser.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/shared/triage-summariser.test.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/shared/fixtures/sample-failure.zip | +N/-0 (binary) | PASS/WARN/FAIL |
| .frameworks/praxis/routes/run-e2e/SKILL.md | +M/-N | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests (full Vitest) | PASS/FAIL | [X/Y passing; baseline carry-forward if any] |
| Tests (triage-summariser.test.ts only) | PASS/FAIL | [measured 5-second-budget time] |
| Build | PASS/FAIL | [details if failed] |
| Subprocess injection grep | CLEAN/FINDING | [exec/execSync/shell:true matches if any] |
| Fixture redaction grep | CLEAN/FINDING | [credential indicator hits if any] |
| Schema parity grep (4 sources × 7 keys) | CLEAN/FINDING | [drift summary if any] |

## What's Good
[Positive aspects — clean separation across two implementation tasks, schema parity discipline, subprocess discipline, redaction discipline, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Subprocess-injection vectors, schema-parity drift, fixture credential leaks, broken module exports.]

### High (H)
[Missing error handling on pwtrace subprocess failure, decorative 5-second budget test, Vitest discovery gaps, cross-source field-name drift in non-key fields.]

### Medium (M)
[Pattern inconsistencies with existing TS modules, marginal 5-second budget on this hardware, weakly discriminating heuristic examples.]

### Low (L)
[Style preferences, missing version-pin comment, minor test-substantiveness gaps.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across e2e-5-1/e2e-5-2]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- e2e-5-1: prescribed `acceptance-criteria`. Generator reported applying it via the Vitest test's mechanical 5-second budget assertion + per-section enumeration. Code confirms (or contradicts).
- e2e-5-2: prescribed `acceptance-criteria` + `handoff-runtime-read`. Generator reported applying acceptance-criteria via the enumerable contract in the Acceptance Reasoning section + handoff-runtime-read via reading e2e-5-1's generator handoff before drafting prose. Code confirms (or contradicts).
- Cross-cutting: `cross-source-schema-parity` (weight 5) was applied across both tasks for the seven section keys. Confirm parity holds across all four sources at review time.
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:
- New lesson candidate: `subprocess-injection-via-args-array` — if Phase 5 surfaced execFile + args-array discipline cleanly, capture it as a lesson for future Node-subprocess work in this codebase.
- New lesson candidate: `committed-binary-fixture-redaction-discipline` — if the redaction protocol proved repeatedly useful, capture it (the discipline of unzip + grep before commit is generalisable beyond Playwright traces).
- Sharpened summary candidate: `cross-source-schema-parity` — Phase 5's four-source application (spec + SKILL + TS interface + test) is novel; the lesson summary could mention "N-source parity audit" explicitly.
- Weight adjustment candidates: which lessons earned weight changes from Phase 5's clean (or messy) application?
- Deprecation suggestions: any lesson that did not surface in Phase 5 that perhaps should be retired?
- Merge suggestions: any two lessons that overlap in Phase 5's application?]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For each task with a task-creation-result.md handoff:
- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
- **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction.
- **Template catalogue usage**: Did the template selection match the task shape? e2e-5-1 used `general.md` for a TS module + Vitest test + binary-fixture commit — did the choice work, or did the generator struggle with a missing template more specific to subprocess wrappers?
- **Validations accuracy**: Were the evaluator validations correct and complete? Did any validation surface a regression that a different validation set would have caught earlier?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-5-1 | templates/base/standard-pipeline.yaml | N customisations (subprocess-discipline, fixture-recording-protocol, cross-source-parity, schema-parity-audit phase) | summary |
| e2e-5-2 | templates/base/standard-pipeline.yaml | N customisations (sections-touch-discipline, heuristic-examples-contract, predecessor-runtime-read, Phase Po skip rationale) | summary |

### Pattern Observations
[Summarize recurring patterns across Phase 5's tasks. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks — e.g., `general.md` adapted for a subprocess wrapper (e2e-5-1) where a `generator/node-subprocess-wrapper.md` template might cleanly capture the discipline; `skill-implementation.md` adapted for a SKILL.md update (e2e-5-2) where a `generator/praxis-route-update.md` variant might capture sections-touch-discipline]
- **Context removal candidates**: [Context files unused by generators in 2+ tasks]
- **Optional step candidates**: [Pipeline steps skipped in 2+ tasks]
- **Handoff format candidates**: [Handoff formats that caused downstream problems]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: e2e-5-1 experienced X, e2e-5-2 experienced Y
- **Rationale**: why this change would prevent the observed problems

---

## Phase 5-Specific Analyses

This appendix covers Phase-5-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-task and cross-deliverable verifications.

### Subprocess discipline outcome
[Document the rg -F output for exec(/execSync(/execFileSync(/shell:true against tests/e2e/shared/triage-summariser.ts. State CLEAN or list each forbidden-pattern hit. Then read summarise() and confirm args are passed as an array, not a concatenated string. Findings here are typically Critical (shell-injection vector).]

### Fixture redaction outcome
[Document the file size, the unzip -l output, and the redaction grep result. State CLEAN or list each credential-indicator hit. Confirm git log shows minimal re-recording history (one or two commits). Findings here are typically High (potentially Critical depending on what leaked).]

### Schema parity audit (4 sources × 7 keys)
[Walk the four-source × seven-key matrix. Document each key's hits across all four sources. Drift on any key in any source is Critical. Per-section field-name parity (failed_step.action et al.) is documented separately — drift there is High.]

### 5-second budget verification
[Document the targeted Vitest run output. Confirm the test measures Date.now() delta explicitly (not just a Vitest timeout). Note the measured time; flag marginality on this hardware as a Medium (CI machines under load will be tighter).]

### Heuristic discrimination assessment
[Read each of the three worked examples in the Scope-Change-vs-Regression Heuristic section. For each: rate the Setup paragraph realism, the Evidence-read completeness (all four documents cited), the Verdict reasoning discrimination, and the Action specificity. Flag any example that reads as boilerplate as a Medium finding (acceptance-criteria lesson is the rationale).]

### Phase 6/7 readiness
[Brief assessment: does Phase 5 leave Phase 6 (spot-check suite v1) and Phase 7 (kitchen-sink scenario v1) able to consume the wrapper cleanly? Flag pre-emptive concerns.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues (Medium/Low) can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Name which findings are in scope.
- **BLOCK**: Critical issues must be resolved immediately. Name which Critical findings are blockers.
```

## What You Do NOT Do

- Do NOT modify any source code — your output is the review report only.
- Do NOT run `git commit` or `git add`.
- Do NOT subordinate Sections 2 or 3 under Section 1.
- Do NOT flatten the three-section spine into a numbered list ("1. Executive Summary, 2. Findings, 3. Lesson Audit, 4. ...") — that is the failure mode the SKILL guidance explicitly catches.
- Do NOT write phase-specific findings as top-level peers of Sections 1–3 — they go either as Section 1 subsections (if code-flavored), Section 2/3 routings (if lesson/catalogue-flavored), or in the `## Phase 5-Specific Analyses` appendix.
- Do NOT skip Section 2 or Section 3 if there is "nothing to recommend" — write "No new lessons recommended" or "No catalogue changes recommended" as valid section content. The headings must still appear.
