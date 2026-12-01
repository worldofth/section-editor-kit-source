# Code Review: automated-e2e-tests - Phase 5: Triage summariser

## Summary

Phase 5 made the run-e2e route's contract executable. Two implementation tasks landed cleanly:

- **e2e-5-1** — `tests/e2e/shared/triage-summariser.ts` (Node async wrapper around `pwtrace`), `tests/e2e/shared/triage-summariser.test.ts` (14 Vitest assertions), two committed binary trace fixtures (`sample-failure.zip`, `sample-failure-with-noise.zip`), plus a surgical `vite.config.ts` exclude-list refactor enabling Vitest discovery. Two iterations: iteration 1 passed all mechanical checks but evaluator flagged `console`/`network` per-entry assertions as dead code (about:blank fixture has no console/network traffic); iteration 2 added the noise fixture + unconditional per-entry assertions and passed.
- **e2e-5-2** — three targeted edits to `.frameworks/praxis/routes/run-e2e/SKILL.md`: a new `## Process` section (5-step dispatch flow), a new `### Worked Examples` sub-section under Scope-Change-vs-Regression Heuristic (one example per branch), and one revised bullet under "What This Route Does NOT Do". Single iteration, passed clean.

Both deliverables exhibit strong cross-source schema parity discipline (the seven section keys are byte-for-byte consistent across spec.md, SKILL.md, the TypeScript interface, and the test assertions). Subprocess discipline is exemplary (execFile with args-array, never exec/execSync/shell:true). Fixture redaction is clean (zero credential leakage; only the structural `"cookies":[]` HAR field name appears, with empty-array values).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/shared/triage-summariser.ts` | +423/-0 (new) | PASS |
| `tests/e2e/shared/triage-summariser.test.ts` | +215/-0 (new) | PASS |
| `tests/e2e/shared/fixtures/sample-failure.zip` | +5.8 KB (new binary) | PASS |
| `tests/e2e/shared/fixtures/sample-failure-with-noise.zip` | +11 KB (new binary) | PASS |
| `vite.config.ts` | broad `tests/e2e/**` exclude replaced with surgical exclude list | PASS |
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | +118/-2 (Process section, Worked Examples, one bullet revision) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean. |
| Lint | PASS | `eslint .` clean. |
| Tests (full Vitest) | PASS | 111 test files, 1775 tests passing. |
| Tests (triage-summariser.test.ts only) | PASS | 14/14 passing; 5-second budget assertion measured 913ms (run 1) / 717ms (run 2). |
| Build | PASS | Vite build completed in 2.58s (free + premium dist artefacts). |
| Subprocess injection grep | CLEAN | `exec(`, `execSync(`, `execFileSync(`, `shell:true` all return zero matches in executable code (one match for `shell:true` is inside a documentation comment at line 185). |
| Fixture redaction grep | CLEAN | Only structural `"cookies":[]` (empty array, key-name-only) hits in the noise fixture's HAR network entry. No credential values. |
| Schema parity grep (4 sources × 7 keys) | CLEAN | All 28 parity points covered (every key present in every source). |

## What's Good

- **Clean two-task split**. e2e-5-1 owns the implementation (TypeScript module, tests, fixtures, Vitest config); e2e-5-2 owns the documentation integration (SKILL.md prose). Neither task contaminates the other's scope. The git diff for the SKILL.md edit is exactly three hunks (Process insertion, Worked Examples insertion, one-bullet revision); no stray edits to Dispatch Arguments, Triage Summariser Report Shape, Cleanup Contract, Working Directory, or the YAML frontmatter.
- **Layered cross-source-schema-parity defence**. Three layers are visible: (1) the prompt directive pinning the seven keys, (2) the static `predecessor-briefing.md` quoting canonical text, (3) the evaluator's grep audit against all four sources. All seven keys appear in all four sources (28/28 parity points covered).
- **Subprocess discipline is textbook clean**. `runPwtrace()` uses `execFileAsync('npx', ['--no', 'pwtrace', ...args], ...)`; `extractMetadataFromZip()` uses `execFileAsync('unzip', ['-p', tracePath, 'trace.trace'], ...)`. No string concatenation. No shell. Inline comment at lines 184-188 reads as the canonical "subprocess discipline" reference for downstream Node-subprocess work in this codebase.
- **5-second budget assertion is substantive, not decorative**. The test wraps `summarise()` in `Date.now()` deltas and asserts `expect(elapsed).toBeLessThan(5000)`. The Vitest timeout is set to 10,000ms specifically to give the framework headroom while the explicit `toBeLessThan(5000)` measurement tests the contract. Measured times across two runs are 913ms and 717ms — well under budget on this hardware. No marginality concern.
- **Iteration discipline working as designed**. Evaluator iteration 1 surfaced a real correctness gap (console/network field-shape assertions guarded by `if (length > 0)` over a fixture that always produced empty arrays — a regression in the pwtrace JSON parsing path would have passed all 12 tests undetected). Iteration 2 chose the stronger of two suggested fixes (richer noise fixture rather than weaker no-op assertions). The final test suite has 14 tests with both `length > 0` guards retained for the original about:blank fixture AND unconditional `for` loops over the noise fixture's entries.
- **Worked examples are discriminating, not boilerplate**. Each example names a real spec, a real task ID, a specific failing assertion text with line number, and a four-document evidence read with verdict reasoning that genuinely narrows the branch (cef-4-2 names the explicit `childrenMultiple` → `multiple` rename in the task prompt; cef-6-1 names the explicit "out of scope" statement plus the touched-files list excluding `ConfigTransformer.php`; pa-9-5 names the inline-warning-only acceptance criterion contrasted with the actually-mutating `updateField` call). A fresh agent reading these examples could classify a NEW failure that rhymes with one of them.
- **Fixture redaction is rigorous**. The original about:blank fixture has zero network traffic by construction; the noise fixture's network entries hit `localhost:19999` (connection-refused) with only default browser headers. The noise fixture's `"cookies":[]` field is structural HAR — empty arrays, no values. Git log shows each fixture has exactly one commit (no re-recording history). File sizes are 5.8 KB and 11 KB — well under the 200 KB cap.
- **Process section integrates the wrapper into the route's runtime cleanly**. Step 3's failure-path code block shows the exact import (`import { summarise, TriageReport } from 'tests/e2e/shared/triage-summariser';`) and call shape (`const report: TriageReport = await summarise(tracePath);`). The pwtrace/Playwright trace-entry compatibility note (Playwright 1.59.1 emits `0-trace.trace`; pwtrace@0.3.0 expects `trace.trace`) is surfaced inline so a runtime operator can diagnose empty `failed_step`/`recent_actions` without re-discovering the issue.
- **Inline version-pin comment** at lines 1-3 of `triage-summariser.ts` documents the pwtrace pin and the regression-detection mechanism: "If a major-version upgrade lands, re-run triage-summariser.test.ts against the committed fixture; a schema drift will surface as a failing assertion before it reaches the runtime path."

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1: `recent_actions` last-five semantics differ between TypeScript wrapper and SKILL.md / spec.md** (Medium)

- **Location**: `tests/e2e/shared/triage-summariser.ts` lines 350-361 vs `.frameworks/praxis/routes/run-e2e/SKILL.md` line 86 vs `spec.md` line 228.
- **Issue**: The contract documented in SKILL.md ("the last five actions recorded **before failure**") and spec.md ("last five with timing") implies an action stream ending at the failing step. The TypeScript implementation correctly slices the actions before the failing step (`allActions.filter((a) => a.step < failedStepNumber)`) when there is one — but for a passing trace it falls back to the last five overall (lines 350-353: `const actionsBeforeFailure = failedStepNumber !== null ? allActions.filter(...) : allActions;`). For a passing trace this means `recent_actions` contains the last five actions of the entire test, which is reasonable but is not what the contract text says ("recorded before failure"). The test does not exercise the passing-trace branch (both fixtures fail by construction). This is not load-bearing for Phase 5 (the route only renders all seven sections on failure; a pass-only renders the Header), but Phase 6 will run passing tests and may want passing-trace summaries for diagnostic purposes.
- **Suggestion**: Either (a) add a one-line clarification to the SKILL.md / spec.md ("for a passing trace, the last five actions overall") or (b) note in the TypeScript inline comment that the passing-trace branch is intentionally relaxed since the contract is failure-focused. Low-cost. Defer to Phase 6 if Phase 6 surfaces a need.

**M2: e2e-5-1 carries one runtime-discovered deviation that was not recorded in `tasks/index.yaml`** (Medium)

- **Location**: `e2e-5-1` task entry in `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` lines 252-267.
- **Issue**: The generator's `generator-result-1.md` Deviations section (lines 32-38) names two material runtime discoveries: (1) the `vite.config.ts` Vitest exclude refactor (pre-anticipated as a coordination concern in the task prompt — correctly classified as not-budget-counted) and (2) the `unzip` subprocess for zip extraction substituted for the prompt-suggested `adm-zip` parsing (because `adm-zip` was a transitive-only dep with no TypeScript types — this WAS a runtime discovery that diverged from the task plan). The latter is a defensible choice (and the documentation step's commit explicitly mentions "shelling to pwtrace via execFile (no shell)") but neither shows up in the `deviations` array in the task index. The task index records `deviations: []`. The documentation-result-1.md Deviation Tracking section (lines 65-67) explicitly says "No deviations with `budget_counted: true` were recorded" — but the convention in the spec rules at index.yaml line 39 says runtime-discovered divergences get an entry with `pre_approved:false` regardless of `budget_counted`, for audit-trail clarity.
- **Suggestion**: Add a single deviation entry to the e2e-5-1 task index with `pre_approved: false`, `budget_counted: false` (or `true` if the planner intended `adm-zip`-direct as the load-bearing choice — the task plan's "Pattern" section at project-plan.md line 206 says "Use Node's `child_process.execFile` (not `exec`) to invoke `pwtrace`" but does not mention `adm-zip`, so this is genuinely a runtime improvisation rather than a pre-approved divergence). Marginal severity — the documentation commit is clear, the choice is sound, and the omission is bookkeeping rather than truth-loss. Flag rather than block.

**M3: Trace-output directory documentation drift between SKILL.md and Playwright runtime** (Medium — pre-existing, surfaced not introduced)

- **Location**: `.frameworks/praxis/routes/run-e2e/SKILL.md` lines 124-125 (Process section) and pre-existing lines 281, 297 (Cleanup Contract). Both reference `tests/e2e/test-results/`.
- **Issue**: The live `playwright.config.ts` does not set an explicit `outputDir`, so Playwright defaults to `<project-root>/test-results/` — NOT `tests/e2e/test-results/`. The generator's `generator-result-1.md` Deviations section (lines 18-19) correctly identifies this and chooses to keep the Process section consistent with the pre-existing Cleanup Contract path rather than introduce a contradiction inside the same file. This is a justifiable local consistency choice. The drift is a pre-existing finding inherited from e2e-4-1 / e2e-3-3 and is out of scope for Phase 5.
- **Suggestion**: Surface in Phase 6/7 readiness: the route's runtime invocations of `summarise(tracePath)` will read trace zips from `<project-root>/test-results/...` (Playwright's default), not from `tests/e2e/test-results/`. The SKILL.md path is documentation-only at present; downstream consumers should resolve the trace zip from the live `test-results/` dir rather than trusting the documented path. Consider an unscheduled review trigger to align all three references (Process section, Cleanup Contract, gitignore) with the actual Playwright default in a future task. Not blocking for Phase 5.

### Low (L)

**L1: Docstring on noise-fixture-test status enum** (Low)

- **Location**: `tests/e2e/shared/triage-summariser.test.ts` lines 156-166 (the noise-fixture describe block's preamble comment).
- **Issue**: The comment names what the fixture exercises (console.error + console.warn + connection-refused fetch + failing locator assertion) but does not name the single test-bed assertion that would surface a status-enum drift (`'failed' | 'passed' | 'skipped' | 'timedOut'`). A future regression that introduces a new status (`'retried'`?) or renames an existing one would not surface in either fixture run — both fixtures fail with `'failed'`. The seven-key parity check covers the section names but not enum values.
- **Suggestion**: Marginal. Add a brief comment ("Status enum drift is covered separately by the `header.status is 'failed' for the failing fixture` test at line 48 — a passing-trace test would exercise the `'passed'` enum value but is out of scope for this fixture pair"). Or accept that the TypeScript interface is the structural source-of-truth for the enum values. Low-priority; the type-check catches enum-name drift at compile time.

**L2: `screenshots` per-entry assertion still under `if (length > 0)` guard** (Low)

- **Location**: `tests/e2e/shared/triage-summariser.test.ts` lines 120-134.
- **Issue**: The iteration-2 fix added unconditional `for` loops for `console` and `network` (lines 168-214), but the `screenshots` per-entry assertion at lines 120-134 still uses `if (screenshots.length > 0)`. The original about:blank fixture happens to have screenshots (per the evaluator-result-1's `unzip -l` showing two JPEG entries), so the guard does fire — but for symmetry with the iteration-2 console/network fix, the screenshots field-shape assertions would benefit from a similar `for` loop (over either fixture, since both have screenshots).
- **Suggestion**: Marginal. Either pattern works on the current fixtures. Consider for a future test-tightening pass.

**L3: `dom_snippet` length is unbounded by structure** (Low)

- **Location**: `tests/e2e/shared/triage-summariser.ts` line 206 (`return JSON.stringify(elements, null, 2).slice(0, 200 * 80); // ~200 lines`).
- **Issue**: The serialiser caps the DOM string at 16,000 characters via `slice()`. The task's "Pattern" section in project-plan.md says "trimmed to ~200 lines" — `200 * 80` is 200 lines × 80 chars/line, a reasonable approximation. However, the SKILL.md documentation says "trimmed to ~200 lines" without specifying that the trim is by character count. A pathological DOM with very long lines could yield only a few lines in 16,000 chars; a DOM with very short lines could yield many hundreds.
- **Suggestion**: Marginal. Consider trimming by line count rather than character count for stricter contract compliance, or update the inline comment to clarify that "200 lines" is the heuristic and the actual cap is byte-count. Defer unless Phase 6/7 surface it.

### Process Observations

#### Common Friction Points

Aggregated across `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` for both e2e-5-1 and e2e-5-2:

- **Trace-format incompatibility surface (e2e-5-1 generator, count: 1)**: pwtrace@0.3.0 expects `trace.trace`; Playwright 1.59.1 emits `0-trace.trace`. Required investigating pwtrace's `lib/trace.js` and constructing a converted zip via Python's zipfile module. One investigation/fix cycle. The generator surfaced this as a coordination note for e2e-5-2 (which then documented it inline in the Process section). Suggestion captured in the reflection: "the task prompt could note that pwtrace@0.3.0 expects `trace.trace` but Playwright 1.x generates `N-trace.trace` — the fixture zip must be constructed with the correct entry name".
- **Untracked-file / git-diff blind spot (e2e-5-1 evaluator iter-1, count: 1)**: `git diff` shows only modified tracked files. New untracked files (the new TS module, the test, the fixtures) require `git status --short` followed by direct `Read`. The evaluator suggested updating the evaluator template's "Viewing Generator Changes" section to use `git status` first or `git diff HEAD` to capture untracked files.
- **Parallel-Bash cancellation on expected-non-zero rg exit (e2e-5-1 evaluator iter-2, count: 4)**: Running five rg searches in parallel for the subprocess-injection audit, the first returned exit 1 (no matches — the expected outcome), causing the parallel executor to cancel the remaining four. Had to re-run sequentially. The evaluator suggested bundling the five rg checks into a single Bash invocation with semicolons rather than parallel tool calls. (I encountered the same friction during this review and used semicolon-chaining as a workaround.)
- **Cookie keyword false-positive on HAR `cookies:[]` (e2e-5-1 evaluator iter-2, count: 1)**: The structural HAR `"cookies":[]` field name (empty array, no value) hits the `cookie` keyword in the redaction grep. Required follow-up disambiguation. The evaluator suggested adding a note to the redaction-check guidance that this is a known false-positive.
- **`outputDir` inference via the absence rather than the presence (e2e-5-2 generator, count: 1)**: `rg` for `outputDir|test-results` in `playwright.config.ts` returned empty because the config has no explicit `outputDir`. Required inferring the default from the live directory listing. Surfaced as a Deviation note. Suggestion captured: "Adding a note to the briefing or to the prompt saying 'confirm trace dir against both `playwright.config.ts` and the existing SKILL.md Cleanup Contract' would prevent the discrepancy from requiring a deviation note."

#### Effective Patterns

- **Parallel context reads at task start**: e2e-5-2's documentation-step reflection notes "All file reads, edits, and writes proceeded cleanly" with parallel reads of the four context files. This is the dominant pattern across both tasks' reflections.
- **Predecessor runtime-read discipline (e2e-5-2 generator)**: The generator's reflection explicitly cites "Runtime-read of e2e-5-1 handoffs via ls then Read of generator-result-2.md worked cleanly first attempt … Live triage-summariser.ts read confirmed exports at lines 16 and 211 exactly as expected — no drift." The `handoff-runtime-read` lesson worked exactly as designed.
- **`rg -F` for subprocess-discipline grep (e2e-5-1 evaluator)**: Using `-F` (fixed-strings) for `exec(`, `execSync(`, etc. avoided regex-meta confusion with the parens.

#### Prompt Improvement Recommendations

- **Generator template (TypeScript module + Vitest test + binary fixture)**: Add a section on Playwright trace-format compatibility ("if your fixture is a Playwright trace.zip and you depend on pwtrace, note that pwtrace@0.3.x expects `trace.trace` while Playwright 1.5x emits `0-trace.trace` — one-time fixture construction with entry rename may be required"). This would have saved e2e-5-1's investigation cycle.
- **Evaluator template (TypeScript validations array)**: Update the "Viewing Generator Changes" guidance to use `git status` first (catches untracked) or `git diff HEAD` to capture all untracked + tracked.
- **Evaluator template — Subprocess Injection Audit phase**: Sequence the five rg checks as a single Bash invocation with `;` chaining or `&& echo done` to avoid parallel-cancellation on expected-non-zero exits. (Already documented in the e2e-5-1 evaluator's reflection — promoting to template-level guidance.)
- **Evaluator template — Fixture Redaction Audit phase**: Document the `"cookies":[]` HAR false-positive explicitly and pre-prescribe the disambiguation step ("if `cookie` matches structural empty-array HAR fields, confirm via `rg -o` or context lines that the matches are key names with empty values, not credential values").
- **Skill-implementation generator template (predecessor-runtime-read application)**: e2e-5-2's reflection confirms the discipline worked. Consider adding a one-liner to the lesson summary (in lessons/index.yaml) noting the "live files win if the briefing has drifted" override — Phase 5 demonstrates the override clause is load-bearing when the briefing is authored before the predecessor exists.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

- **e2e-5-1 — `acceptance-criteria` (prescribed)**: Applied via the Vitest test's mechanical 5-second-budget assertion (`expect(elapsed).toBeLessThan(5000)` at line 145) and the per-section enumeration across 14 named `it()` blocks. The generator's Acceptance Reasoning section in `generator-result-1.md` lines 54-120 enumerates each contract element with concrete line citations (TypeScript interface lines, spec.md references, SKILL.md line numbers). The evaluator's Phase A Pass 2 confirmed substantiveness. Iteration 2's noise-fixture remediation directly applies the lesson's reinforcement clause: a test "passes" only when each criterion is verifiable, and the iteration-1 console/network field-shape criteria were not verifiable for the about:blank fixture. **Lesson worked exactly as designed.**

- **e2e-5-2 — `acceptance-criteria` (prescribed)**: Applied via the Acceptance Reasoning section in `generator-result-1.md` lines 30-81 enumerating six contract elements (Process section presence + position, dispatch-flow completeness, three worked examples with verdict-text quotes, one-bullet revision before/after, cross-source schema parity table, sections NOT touched). The evaluator's Phase A Pass 1 confirmed each element is non-boilerplate. **Lesson worked exactly as designed.**

- **e2e-5-2 — `handoff-runtime-read` (prescribed)**: Applied verbatim per the generator's "Lessons applied" section in `generator-result-1.md` lines 99-106. The generator listed e2e-5-1's handoffs directory, identified `generator-result-2.md` as the latest passing iteration, read it, then read the live `tests/e2e/shared/triage-summariser.ts` to confirm the exports at lines 16 and 211 matched the handoff's claims. Zero drift detected. **Lesson worked exactly as designed.**

- **Cross-cutting — `cross-source-schema-parity` (weight 5)**: Applied across both tasks for the seven section keys. e2e-5-1 maintained parity across three sources (TS interface ↔ spec.md ↔ SKILL.md); e2e-5-2 added a fourth source (the test assertions cited in the generator's reasoning, plus the new Process section's `dom_snippet` enumeration). The Phase 5 application is the most demanding instance the spec exercises (seven keys × four sources = 28 parity points; all 28 hold). **Lesson worked exactly as designed.**

### Suggested Actions

**Suggestion 1: Promote `handoff-runtime-read` from weight 3 to weight 4** (priority: medium)

- **Rationale**: This lesson's Validation history at lessons/handoff-runtime-read.md lines 17 ("Promoted to weight 2 after recurrence in Phase 5 (cef-5-3) and Phase 6 (cef-6-2)") shows it has not been updated for any of the automated-e2e-tests phases. The Phase 5 application (e2e-5-2 runtime-reading e2e-5-1's generator-result-2.md) is a clean instance: the predecessor exists at task-creation time as a stub, the predecessor-briefing static context names the expected exports, and the runtime-read confirms them at execution time before drafting. The "live files win if the briefing has drifted" override is load-bearing. Three clean applications across multiple specs warrant the promotion.
- **Action**: Edit `lessons/handoff-runtime-read.md` Validation paragraph to add: "Promoted to weight 3 after Phase 4 of automated-e2e-tests (e2e-4-1's evaluator runtime-read parallel-mode-debt-vitest-globs); now promoted to weight 4 after Phase 5 of automated-e2e-tests (e2e-5-2's generator runtime-read e2e-5-1's generator-result-2.md and live triage-summariser.ts before drafting prose; zero drift detected; three clean cross-spec applications)." Update `lessons/index.yaml` weight from 3 to 4.

**Suggestion 2: New lesson candidate — `subprocess-injection-via-args-array`** (priority: medium)

- **Rationale**: Phase 5's e2e-5-1 cleanly demonstrates the discipline: `execFile` (or `execFileAsync`) with arguments passed as an array, never concatenated into a string, never invoked through `exec`/`execSync`/`spawn({shell: true})`. The inline comment at `triage-summariser.ts` lines 184-188 reads as the canonical "subprocess discipline" reference. The evaluator's Phase 3 audit pattern (five `rg -F` checks for forbidden patterns) is generalisable beyond this one wrapper: any Node-subprocess work in this codebase will benefit from the same discipline. Future tasks (e.g., a hypothetical `tests/e2e/shared/playwright-dispatch.ts` that shells out to `npx playwright test`) would benefit from this lesson being prescribed.
- **Action**: Write `lessons/subprocess-injection-via-args-array.md` with: origin (e2e-5-1's `runPwtrace`), the four forbidden patterns, the canonical compliant pattern, the `maxBuffer` consideration, the evaluator-side audit pattern (`rg -F` for forbidden patterns + structural read of `summarise()` body for args-array invocation). Initial weight 1 (emerging). Append entry to `lessons/index.yaml`.

**Suggestion 3: New lesson candidate — `committed-binary-fixture-redaction-discipline`** (priority: medium)

- **Rationale**: The redaction protocol applied to `sample-failure.zip` and `sample-failure-with-noise.zip` is generalisable beyond Playwright traces. Any committed binary fixture (e.g., a future PNG screenshot fixture, a future SQLite fixture, a future tar.gz of mocked WordPress data) needs the same discipline: record once, run an unzip + grep redaction check before commit, target a size cap (200 KB for trace zips; the cap may differ for other binaries), check git log to confirm one creation commit (no re-recording), and record the fixture's source-of-truth recording method in an inline doc comment so the next maintainer can reproduce. The Phase 5 redaction handoffs (`generator-result-1.md` lines 100-106, `generator-result-2.md` lines 60-70) are the canonical instance.
- **Action**: Write `lessons/committed-binary-fixture-redaction-discipline.md` with: origin (e2e-5-1's two trace zips), the recording protocol (write-once, throwaway-spec-then-delete), the redaction-check command sequence (`unzip -l` to confirm shape; `unzip -p ... | rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens'` to scan content), the structural-false-positive disambiguation (HAR `"cookies":[]`), the git-history-discipline (one creation commit; re-recording requires deletion + new commit, not an `--amend`). Initial weight 1 (emerging). Append entry to `lessons/index.yaml`.

**Suggestion 4: Sharpen `cross-source-schema-parity` summary to mention N-source parity** (priority: low)

- **Rationale**: The current lesson summary in `lessons/index.yaml` (line 170-171) emphasises predecessor-output static-context files quoting verbatim. Phase 5's four-source application (spec.md + SKILL.md + TypeScript interface + test assertions) is the most demanding instance the lesson has supported. The "N-source parity audit" framing could be added as a sharpener.
- **Action**: Edit the lesson detail file `lessons/cross-source-schema-parity.md` Validation section to add: "Phase 5 of automated-e2e-tests demonstrates N=4 source parity (seven section keys across spec.md Data Models + run-e2e SKILL.md + TypeScript `TriageReport` interface + Vitest assertions = 28 parity points). The discipline scales beyond N=2/3 to N=4 cleanly when each source is enumerated in the prompt directive and each is grepped at evaluator time." Lesson is already weight 5; no weight change. Optionally tighten the index.yaml summary line to "N-source parity audit" framing.

**Suggestion 5: No deprecation candidates** — every lesson that surfaced in Phase 5 (`acceptance-criteria`, `handoff-runtime-read`, `cross-source-schema-parity`) earned its weight; none are dormant.

**Suggestion 6: No merge candidates** — `acceptance-criteria` and `cross-source-schema-parity` overlap at the boundary (an enumerable contract element that includes a schema), but they remain orthogonal: `acceptance-criteria` covers the enumeration discipline; `cross-source-schema-parity` covers the cross-file consistency discipline. Phase 5 demonstrates both lenses are needed.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**e2e-5-1 — TypeScript module + Vitest test + binary fixture** (base: `templates/generator/general.md`)

- **Prompt effectiveness**: Strong. The generator produced exactly what the task-creation reasoning intended on iteration 1 (modulo the console/network dead-code gap, which iteration 2 fixed cleanly). The Subprocess Discipline section, the Fixture Recording Protocol, the Acceptance Criterion, and the Cross-Source Schema Parity directive table all transferred to the deliverable.
- **Prompt issues**: Two minor friction points traceable to prompt content:
  - The prompt's "Pattern" section in project-plan.md mentioned `child_process.execFile` but did not name `adm-zip` as forbidden / discouraged for direct use; the generator independently chose `unzip -p` via execFileAsync, which is the right call but was a runtime-discovered improvement on the prompt rather than a prompt-prescribed pattern. Consider adding "if zip extraction is needed, prefer `unzip -p` via execFileAsync rather than direct `adm-zip` (transitive-only, no TS types)" to a future Subprocess Wrapper template.
  - The prompt did not flag the pwtrace/Playwright trace-entry compatibility (pwtrace expects `trace.trace`; Playwright 1.59.1 emits `0-trace.trace`). The generator discovered this at fixture-construction time, surfaced it as a coordination note, and e2e-5-2 documented it in the Process section. Adding a one-liner to a future Subprocess Wrapper template ("if your subprocess depends on a versioned trace format, confirm the upstream tool's expected entry-name against the live tool's emitted entry-name") would have shortened the cycle.
- **Template catalogue usage**: `general.md` was the right base — the task is a TypeScript utility module with subprocess invocation and a Vitest test against a binary fixture. A more specific `generator/node-subprocess-wrapper.md` template (capturing the four-pattern subprocess discipline + the binary-fixture redaction protocol + the acceptance-criteria-with-Date.now-delta pattern) would have made the task's prompt shorter and given future similar work a cleaner starting point.
- **Validations accuracy**: `[type-check, lint, test, build]` — all four mechanically green. The evaluator's added Phase 3 (Subprocess-Injection Audit), Phase 4 (Cross-Source Schema-Parity Audit), and Phase 5 (Fixture Redaction Safety) phases caught the dead-code gap (Phase Q) without introducing false positives. No validation gap.

**e2e-5-2 — SKILL.md update with Process section + worked examples + bullet revision** (base: `templates/generator/skill-implementation.md`)

- **Prompt effectiveness**: Strong. The generator produced the deliverable in a single iteration. The Predecessor Output Runtime-Read directive worked exactly as intended (the generator confirmed e2e-5-1's exports at runtime, not from a stale briefing). The Sections-To-TOUCH / Sections-NOT-To-TOUCH directive prevented scope creep. The Heuristic Examples Contract (Setup / Evidence read / Verdict / Action) shaped three discriminating examples rather than boilerplate.
- **Prompt issues**: One minor — the predecessor-briefing's `tests/e2e/test-results/` reference did not flag that the live `playwright.config.ts` has no `outputDir` (Playwright defaults to project-root `test-results/`). The generator discovered this and chose to keep the Process section locally consistent with the pre-existing Cleanup Contract (rather than introduce a contradiction). The discrepancy was surfaced as a Deviation but is a pre-existing finding inherited from e2e-4-1 / e2e-3-3. Adding to the predecessor-briefing: "confirm trace-output dir against `playwright.config.ts:outputDir` AND the existing SKILL.md Cleanup Contract path; if they disagree, surface as a finding rather than choose silently" would prevent the next similar task from re-discovering it.
- **Template catalogue usage**: `skill-implementation.md` is currently a corpus-authoring-oriented template (per the task-creation-result lines 9-10: "What the prompt strips: corpus-authoring guidance — per-framework coverage maps, generic-attribution greps, session-skill four-element contract"). For praxis-route-update tasks (where the SKILL.md already exists and the task is targeted edits), a more specific `generator/praxis-route-update.md` template would capture: sections-to-touch / sections-not-to-touch discipline, predecessor-runtime-read for cross-skill identifier consumption, the Phase Po skip rationale (project-bound praxis content), and the trigger-phrase / frontmatter no-change discipline. This pattern has now appeared twice (e2e-4-1 authored, e2e-5-2 extended) — the third instance will warrant promotion.
- **Validations accuracy**: `[]` (markdown-only) was correct. The markdown-only evaluator's Phases S/P/A/Q caught everything. No validation gap.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-5-1 | `templates/base/standard-pipeline.yaml` | Subprocess Discipline section pinning execFile + args-array; Fixture Recording Protocol with redaction-check command sequence + 200 KB cap; Acceptance Criterion section with Date.now()-delta pattern; Predecessor Output static-context briefing quoting seven-section schema verbatim from spec.md + SKILL.md; Cross-Source Schema Parity directive table; Out-of-Scope list (5 items); Working Directory pin; Phase 3 (Subprocess-Injection Audit) + Phase 4 (Cross-Source Schema Parity Audit) + Phase 5 (Fixture Redaction Safety) added to evaluator; baseline Phase Po skipped (TS module is project-bound test infra) | None — base template applied with task-shape customisations |
| e2e-5-2 | `templates/base/standard-pipeline.yaml` | Sections-To-TOUCH / Sections-NOT-To-TOUCH directive enumerating six existing sections; Heuristic Examples Contract pinning Setup/Evidence/Verdict/Action shape; Predecessor Output Runtime-Read directive instructing ls + read latest passing generator-result-N.md; Cross-Source Schema Parity directive table pinning five identifiers; Phase Po skip rationale (project-bound praxis content; e2e-4-1 precedent); Phase A Pass 1 + Pass 2 explicit two-pass acceptance audit; Working Directory pin | None — base template applied with task-shape customisations |

### Pattern Observations

- **Customisation candidates**: 
  - **`generator/node-subprocess-wrapper.md`** (NEW): captures the four-pattern subprocess discipline (execFile only; args as array; no shell; no Sync variants), binary-fixture redaction protocol (record-once, unzip-grep, 200 KB cap, no re-recording), acceptance-criteria-with-Date.now-delta pattern, and the version-pin inline comment convention. **Evidence**: e2e-5-1 needed all four customisations on top of `general.md`; future Node-subprocess work in `tests/e2e/shared/` (Phase 6 spot-checks may need a `playwright-dispatch.ts` wrapper) will need the same.
  - **`generator/praxis-route-update.md`** (NEW): captures sections-to-touch / sections-not-to-touch discipline, predecessor-runtime-read for cross-skill identifier consumption, Phase Po skip rationale, trigger-phrase / frontmatter no-change discipline, surgical-diff scope-containment. **Evidence**: e2e-4-1 authored the route, e2e-5-2 extended it; both adapted `skill-implementation.md` (which is corpus-oriented) to a targeted-edit shape; the customisation list overlaps significantly between the two.
- **Context removal candidates**: None — both tasks' context files (architectural-decision-context, predecessor-briefing) were used by the generator and the evaluator.
- **Optional step candidates**: Phase Po was skipped in both e2e-4-1 and e2e-5-2 with the same five-clause rationale (project-bound praxis content). The skip is no longer "optional" — it's the default for praxis-route-update tasks. The new `praxis-route-update.md` template would make this explicit.
- **Handoff format candidates**: The Acceptance Reasoning enumeration with concrete line citations (e.g., `generator-result-1.md` lines 54-120 in e2e-5-1; `generator-result-1.md` lines 30-81 in e2e-5-2) is now a stable pattern across multiple Phase 5 deliverables. Consider promoting it to template-default ("the Acceptance Reasoning section MUST cite line numbers for every contract element").

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: New file `templates/generator/node-subprocess-wrapper.md`
- **Change**: Create a TypeScript-subprocess-wrapper template extending `general.md` with: (a) Subprocess Discipline section (four forbidden patterns + canonical compliant pattern + maxBuffer + version-pin inline comment); (b) Binary Fixture Recording Protocol (record-once, throwaway-spec-then-delete, unzip + redaction grep, 200 KB cap, git-log-history check); (c) Acceptance Criterion with Date.now()-delta pattern; (d) Subprocess-Injection Audit phase for the evaluator (rg -F for the four forbidden patterns + structural read of args-array invocation).
- **Evidence**: e2e-5-1 needed all four customisations; future tasks like a hypothetical `playwright-dispatch.ts` (Phase 6 may produce one) or any other Node-subprocess wrapper in `tests/e2e/shared/` will benefit from a single template instead of re-deriving the discipline.
- **Rationale**: Capturing the discipline at template level prevents next-task re-derivation, keeps the evaluator audit pattern stable, and makes the four-pattern subprocess-discipline checklist authoritative.

**Recommendation 2** (priority: medium)
- **Template**: New file `templates/generator/praxis-route-update.md`
- **Change**: Create a praxis-route-update template extending `skill-implementation.md` with: (a) Sections-to-Touch / Sections-Not-to-Touch directive enumerating existing sections by heading; (b) Predecessor Output Runtime-Read directive for cross-skill identifier consumption; (c) Phase Po skip rationale (project-bound praxis content with five-clause framing); (d) Trigger-phrase / frontmatter no-change discipline; (e) Surgical-diff scope-containment evaluator phase (git diff hunks must match the named edit targets).
- **Evidence**: e2e-4-1 (route authoring) and e2e-5-2 (route extension) both adapted `skill-implementation.md` to a targeted-edit shape; the customisation list overlaps significantly. A third instance in Phase 6/7/8 will warrant having this template ready.
- **Rationale**: Praxis routes evolve over multi-phase work (authoring + multiple extensions). A dedicated template captures the cross-task discipline (sections-touch, predecessor-read, Phase Po skip) authoritatively rather than re-deriving per task.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/prompt.md` "Subprocess-Injection Safety" phase (if added per Recommendation 1) and "Fixture Redaction Safety" phase
- **Change**: (a) Sequence the five rg checks as a single Bash invocation with `;` chaining or `&& echo done` to avoid the parallel-cancellation issue when expected exit is 1. (b) Document the `"cookies":[]` HAR false-positive explicitly with a pre-prescribed disambiguation step (`rg -o 'cookie[s]?' file` to extract the matched substring, then context-check whether the value is `:[]` empty array or a real value).
- **Evidence**: e2e-5-1 evaluator iter-2 friction (count: 4 sequential re-runs) + iter-2 cookie-disambiguation friction (count: 1).
- **Rationale**: Two known frictions documented in process reflections; both have clean template-level fixes.

---

## Phase 5-Specific Analyses

This appendix covers Phase-5-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-task and cross-deliverable verifications.

### Subprocess discipline outcome

**CLEAN.** All four `rg -F` audits against `tests/e2e/shared/triage-summariser.ts` returned zero matches in executable code:

```
rg -F 'exec('       → 0 matches
rg -F 'execSync('   → 0 matches
rg -F 'execFileSync(' → 0 matches
rg -F 'shell: true' → 0 matches
rg -F 'shell:true'  → 1 match (line 185, inside a documentation comment: "// 1. execFile only — no exec, no execSync with shell, no spawn({shell:true}).")
```

The single `shell:true` match is inside a documentation comment that is itself the inline reference for the subprocess discipline — not executable code.

Args-array verification by reading `summarise()`:
- `runPwtrace()` (lines 190-197): `execFileAsync('npx', ['--no', 'pwtrace', ...args], { maxBuffer: 32 * 1024 * 1024 })`. `tracePath` is passed as a positional array element via the `args` spread; never concatenated.
- `extractMetadataFromZip()` (lines 127-131): `execFileAsync('unzip', ['-p', tracePath, 'trace.trace'], { maxBuffer: 32 * 1024 * 1024 })`. Same pattern.
- `summarise()` body's screenshot-extraction loop (lines 396-402): `execFileAsync('npx', ['--no', 'pwtrace', 'screenshot', '--step', String(failedStepNumber!), '--index', String(s.index), '--base64', tracePath], ...)`. Args-array preserved through the `String(...)` coercions for numeric step/index values.

No findings.

### Fixture redaction outcome

**CLEAN (both fixtures).**

Original fixture `sample-failure.zip`:
- `file`: Zip archive data, made by v2.0 UNIX, extract using at least v2.0
- Size: 5.8 KB (well under 200 KB cap)
- `unzip -l`: 8 entries — two trace files (`test.trace`, `trace.trace`), `0-trace.network` (0 bytes), `0-trace.stacks`, two JPEG screenshots, two resources files. No credential filenames.
- Redaction grep: zero hits across all extracted entries.

Noise fixture `sample-failure-with-noise.zip`:
- `file`: Zip archive data, made by v3.0 UNIX, extract using at least v2.0
- Size: 11 KB (well under 200 KB cap)
- `unzip -l`: 10 entries including two `*.network` files (1142 bytes each containing the connection-refused HAR entry).
- Redaction grep: only structural `"cookies":[]` (key name with empty-array value, no credential value) hit in `trace.network` and `0-trace.network`. The content is the connection-refused HAR snapshot for `localhost:19999/nonexistent-endpoint-for-fixture` with default browser request headers (User-Agent, Referer, sec-ch-ua-platform, sec-ch-ua, Accept-Language, sec-ch-ua-mobile) and `cookies":[]` (empty), `headers":[]` (empty), `_failureText":"net::ERR_CONNECTION_REFUSED"`. No authenticated endpoint, no real credentials.

Git log: `git log --oneline -- tests/e2e/shared/fixtures/sample-failure.zip tests/e2e/shared/fixtures/sample-failure-with-noise.zip` returns ONE commit (`e6ac5ef2 [e2e-5-1]: feat - Add triage-summariser pwtrace wrapper + Vitest test + failing-trace fixtures`). No re-recording history. Discipline holds.

No findings.

### Schema parity audit (4 sources × 7 keys)

**CLEAN — all 28 parity points hold.**

Per-key counts across the four sources (count from `rg -F '<key>' <files> -c`):

| Key | spec.md | SKILL.md | triage-summariser.ts | triage-summariser.test.ts | Status |
|-----|---------|----------|----------------------|---------------------------|--------|
| `header` | 6 | 3 | 8 | 11 | PRESENT in all 4 |
| `failed_step` | 1 | 4 | 5 | 5 | PRESENT in all 4 |
| `recent_actions` | 1 | 5 | 5 | 13 | PRESENT in all 4 |
| `console` | 3 | 3 | 17 | 20 | PRESENT in all 4 |
| `network` | 3 | 3 | 18 | 18 | PRESENT in all 4 |
| `screenshots` | 2 | 2 | 8 | 6 | PRESENT in all 4 |
| `dom_snippet` | 1 | 4 | 2 | 3 | PRESENT in all 4 |

All seven keys present in all four sources. Common-English keys (`header`, `console`, `network`) produced expected noise; reading the matches confirmed structural use (TS interface field, schema bullet, expect assertion, Process section enumeration) in each source.

Per-section field-name parity (read from `triage-summariser.ts` lines 17-35 vs SKILL.md lines 82-94):

| Section | TS interface fields | SKILL.md per-entry fields | Status |
|---------|--------------------|--------------------------|--------|
| `header` | `project`, `spec`, `test_title`, `status` (`passed`\|`failed`\|`skipped`\|`timedOut`), `duration_ms`, `retry_count` | same | EXACT MATCH |
| `failed_step` | `action`, `selector`, `error_message`, `stack_trace_pointer` | same | EXACT MATCH |
| `recent_actions` | `action`, `selector`, `duration_ms` | same | EXACT MATCH |
| `console` | `type` (`error`\|`warning`), `message`, `timestamp_offset_ms` | same | EXACT MATCH |
| `network` | `method`, `url`, `status`, `response_body_snippet` | same | EXACT MATCH |
| `screenshots` | `moment` (`last-pass`\|`failure`), `path` OR `base64` | same | EXACT MATCH |
| `dom_snippet` | `string` | "cropped DOM" (string) | EXACT MATCH |

No drift detected at the key level or the field level.

### 5-second budget verification

**CLEAN — explicit Date.now()-delta measurement.**

Test code at `tests/e2e/shared/triage-summariser.test.ts` lines 141-146:

```typescript
it('runs under 5s wall-clock', { timeout: 10_000 }, async () => {
  const start = Date.now();
  await summarise(FIXTURE_PATH);
  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(5000);
});
```

The test measures the actual wall-clock delta and asserts `< 5000ms` explicitly. The Vitest `it()` block timeout is set to 10,000ms specifically to give the framework headroom while the assertion measures the contract — i.e., the test would fail with a clear "expected 5234 to be less than 5000" message rather than a Vitest-timeout error if `summarise()` ran in 5234ms. Substantive, not decorative.

Targeted run (this review, on this hardware):
```
✓ runs under 5s wall-clock 913ms     (run 1)
✓ runs under 5s wall-clock 717ms     (run 2)
```

Both runs well under budget. No marginality concern on this hardware. (CI machines under load may be tighter; if Phase 6/7 surface marginality, the documented remediation paths are fixture-size reduction or further `Promise.all` parallelisation of the pwtrace invocations — though the implementation already runs Phase A's three pwtrace invocations + zip-extract in parallel via `Promise.all` at lines 218-223, and Phase B's three pwtrace invocations in parallel at lines 279-283.)

### Heuristic discrimination assessment

**STRONG — all three examples discriminate, none are boilerplate.**

**Example A — Intentional scope change** (SKILL.md lines 185-203):
- **Setup realism**: HIGH. Names a real spec (`config-editor-fixes`), a real phase (Phase 4), a real task (`cef-4-2`), a real key rename (`childrenMultiple` → `multiple`), a real Playwright project (`kitchen-sink-free`), and a real-shaped assertion (`expect(yaml).toContain('childrenMultiple: true')` at line 87).
- **Evidence-read completeness**: All four documents cited — spec.md Acceptance Criteria, task generator prompt, failing test file with line number, generator handoff for cef-4-2 listing modified files.
- **Verdict reasoning discrimination**: The verdict identifies the discriminator: "the task's generator prompt states the rename explicitly. The assertion is testing the old key name that the task was specified to change." This is not generic — it specifically names the task-prompt evidence and the assertion's old-key-name semantic.
- **Action specificity**: Names the exact action: "surface the failing assertion text and the task prompt's rename directive side-by-side. Ask the human: 'This test asserts the old storage key. cef-4-2 renamed it to `multiple`. Confirm to update the assertion and proceed?'"

**Example B — Genuine regression** (SKILL.md lines 207-225):
- **Setup realism**: HIGH. Names `config-editor-fixes` Phase 6, task `cef-6-1`, the two-tab Content/Options layout refactor, and a real-shaped assertion on `showWhen` round-trip at line 134.
- **Evidence-read completeness**: All four documents cited — spec.md AC ("two tabs (Content + Options)"), task prompt explicit "Out of scope" statement, failing test file with line number, generator handoff listing modified files (`ComponentBody.tsx`, `TopLevelFields.tsx`, `FieldRenderer.tsx` — notably NOT `ConfigTransformer.php`).
- **Verdict reasoning discrimination**: Names a plausible mechanism — "a refactor that reorganises the React component tree into tabs may have accidentally broken the data binding path for `showWhen` (e.g., a field that was previously inside `TopLevelFields` is now conditionally excluded from a tab render and its value is never submitted to the save handler)." This is concrete enough to be auditable; not "the assertion failed and the spec said something different so it's a regression".
- **Action specificity**: Names the action and the precise stop point: "Hard stop. Surface the triage report's `failed_step`, `recent_actions`, and `dom_snippet` sections. Report: 'kitchen-sink-free failed on a `showWhen` round-trip assertion not covered by cef-6-1's scope … Do not proceed.'"

**Example C — Cannot decide** (SKILL.md lines 229-247):
- **Setup realism**: HIGH. Names `premium-architecture-and-section-tools` Phase 9, task `pa-9-5`, the `useGlobalSectionOrphanReconciliation` hook, a real-shaped assertion (`toHaveCount(3)` at line 202).
- **Evidence-read completeness**: All four documents cited — spec.md AC ("orphaned global-section references surface an inline warning"), task prompt ("introduces `useGlobalSectionOrphanReconciliation` … detects orphaned global refs … surfaces inline warning. No explicit statement that it changes the sections panel count"), failing test file with line number, generator handoff listing modified files plus the key fact that "the hook calls `updateField` via dispatch — which mutates editor state".
- **Verdict reasoning discrimination**: Names the precise ambiguity: "the AC says 'surface inline warning' (not 'remove section'), but the hook mutates state in a way that could plausibly affect the count. It is ambiguous whether (a) the test fixture's global-section reference is legitimately orphaned and the hook is correctly warning about it in a way that causes the assertion's count to shift … or (b) the hook is incorrectly removing/hiding the section when it should only warn."
- **Action specificity**: Names the exact evidence to print and the exact question to ask: "Print the failing assertion (`toHaveCount(3)` at line 202), the task's Acceptance Criteria … the touched-files list … and the triage report's `recent_actions` and `dom_snippet`. Ask the human: 'This failure could be a scope change or a regression — I cannot tell from the available context. The orphan-reconciliation hook mutates editor state, and the test is asserting a section count that may or may not account for that mutation. Is the global-section reference in the test fixture intentionally orphaned? Should the count drop to 2 when an orphan is detected?'"

All three examples pass the "if I had to classify a NEW failure that rhymes with this, would the example narrow my reasoning?" test. The acceptance-criteria lesson's enumeration discipline is visibly applied.

### Phase 6/7 readiness

The wrapper consumes Phase 6 cleanly with two known caveats:

1. **`summarise(tracePath)` input shape is correct for "iterate over `test-results/*/trace.zip` and summarise each"**. Phase 6's spot-check suite will produce N traces (one per failing test); the route's Process section step 3 documents the iteration pattern. The function signature accepts a single trace path; the route loops over the trace zips found in the test-results directory.

2. **Passing-trace handling is graceful**. Reading the implementation at `triage-summariser.ts` lines 233-235 (`const failedActionEntry = allActions.find((a) => a.step === 'failed') … const failedStepNumber: number | null = failedActionEntry?.step ?? null;`) and lines 332-346 (`if (stepResult !== null && status !== 'passed') { failed_step = {...}; }`) — for a passing trace, `failed_step` is `null`, the Phase B subprocess invocations are skipped (`if (failedStepNumber !== null)`), `recent_actions` is the last five overall, `console` and `network` are populated as available, `screenshots` is empty (the screenshot loop only runs when `failedStepNumber !== null`), and `dom_snippet` is empty string. **No throw on a passing trace.** Phase 6 invocations against suites where most tests pass will return graceful `{ status: 'passed', failed_step: null, ... }` reports.

3. **Vitest discovery confirmed**. `vite.config.ts`'s exclude list now allows `tests/e2e/shared/*.test.ts` discovery. The full test run shows 111 test files including this one; no collateral effects on other tests.

**Caveats**:

- **Trace-entry compatibility (M3 above)**. Live test-result zips emit `0-trace.trace`; pwtrace expects `trace.trace`. The route's Process section documents this as a runtime concern. Phase 6's invocation code will need to either pre-process the zip or extend `summarise()` to fall back to `0-trace.trace`. The committed fixtures were manually constructed with the entry renamed.

- **Trace-output directory drift (M3 above)**. Documentation says `tests/e2e/test-results/`; runtime is `<project-root>/test-results/`. Phase 6's invocation code should resolve from the live directory.

- **`screenshots` extraction is sequential (potentially slow under load)**. The screenshot loop at lines 391-412 runs `runPwtrace(['screenshot', '--step', ..., '--index', ..., '--base64', ...])` synchronously inside a `for` loop — one subprocess per screenshot. For a trace with N screenshots this is N sequential subprocess invocations. A trace with many screenshots could approach the 5-second budget. The about:blank fixture has 2 screenshots; the noise fixture has 1. A real Phase 6/7 trace with many actions could have 5-10+. Consider for a future tightening pass: parallelise via `Promise.all(screenshotList.map(...))` — though screenshots may have meaningful order dependence (last-pass before failure-moment). Defer.

No blocking concerns for Phase 6.

---

## Recommendation: APPROVE

Phase 5 is sound. Both implementation tasks landed cleanly with strong cross-source schema parity discipline, exemplary subprocess discipline, rigorous fixture redaction, and discriminating heuristic worked examples. All four mechanical validation checks pass. The 5-second budget is mechanically verified at 913ms / 717ms — well under contract. The 28-point schema-parity matrix (7 keys × 4 sources) is fully consistent.

The findings raised are all Medium or Low severity and do not require remediation before approving Phase 5:

- **M1 (recent_actions semantics for passing traces)**: minor contract-text gap; defer to Phase 6 if it surfaces.
- **M2 (e2e-5-1 deviation bookkeeping)**: audit-trail bookkeeping; the choice is sound, the documentation commit is clear; can be reconciled in a future task-index update.
- **M3 (trace-output directory documentation drift)**: pre-existing finding inherited from e2e-3-3 / e2e-4-1; the generator made the right local-consistency choice; should be addressed via an unscheduled review trigger to align all references in a future task.
- **L1, L2, L3**: marginal improvements; defer to future tightening passes.

The lesson recommendations (promote `handoff-runtime-read` to weight 4; new candidates `subprocess-injection-via-args-array` and `committed-binary-fixture-redaction-discipline`; sharpen `cross-source-schema-parity` summary with N-source framing) and template recommendations (new `generator/node-subprocess-wrapper.md` and `generator/praxis-route-update.md`) are forward-debt — they capture patterns Phase 5 demonstrated cleanly so Phase 6/7 and future specs benefit.

Phase 5 closes; Phase 6 (spot-check suite v1) is unblocked.
