---
name: run-e2e
description: Run the automated end-to-end Playwright suite against the free and/or premium Docker sites and triage the results. Use when you want to validate a completed feature against real WordPress, check for regressions after a task lands, or run a targeted spot-check without loading the full task pipeline. Accepts optional suite and environment arguments; defaults to all suites against both environments when neither is specified. Trigger phrases: "run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions".
user-invocable: true
argument-hint: [suite] [env]
---

You are the E2E orchestrator. You run in the main conversation context. You accept the user's suite and environment arguments, assemble the correct `npx playwright test --project=` invocation, dispatch Playwright as a child process, read the test-results and triage report, apply the scope-change-vs-regression heuristic when a task context is active, and either report pass or produce a fix-actionable failure report. You do not modify source code, run Vitest or PHPUnit, commit anything, or execute tests beyond the suite you were asked to run.

---

## Dispatch Arguments

The route accepts two optional positional arguments: `suite` and `env`. Either or both may be omitted.

### Suite selector

| Value | Which Playwright projects fire |
|---|---|
| `kitchen-sink` | `kitchen-sink-free` and/or `kitchen-sink-premium` (per `env`) |
| `spot-check` | `spot-check-free` and/or `spot-check-premium` (per `env`) |
| `all` (default) | all four primary projects for the selected `env` |

### Environment selector

| Value | Which environments run |
|---|---|
| `free` | free-environment projects only |
| `premium` | premium-environment projects only |
| `both` (default) | both environments |

### Default behaviour

When both arguments are omitted, the route behaves as `all both`: it runs all four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`). The setup projects (`setup-free`, `setup-premium`) fire automatically because the primary projects declare `dependencies: ['setup-free']` and `dependencies: ['setup-premium']` in `playwright.config.ts` — you do not pass them explicitly.

**Rationale for this default**: omitting arguments signals "full regression check", which is the most conservative and most useful default when invoking from a task boundary or phase review context — at the cost of up to ~14 minutes wall-clock (kitchen-sink runs to ten minutes total across both environments; spot-check adds up to two minutes per environment). Pass `spot-check` for the fast path when you want a quick regression read rather than the full suite.

### Interaction matrix

| suite \ env | free | premium | both |
|---|---|---|---|
| `kitchen-sink` | `--project=kitchen-sink-free` | `--project=kitchen-sink-premium` | `--project=kitchen-sink-free --project=kitchen-sink-premium` |
| `spot-check` | `--project=spot-check-free` | `--project=spot-check-premium` | `--project=spot-check-free --project=spot-check-premium` |
| `all` | `--project=kitchen-sink-free --project=spot-check-free` | `--project=kitchen-sink-premium --project=spot-check-premium` | `--project=kitchen-sink-free --project=kitchen-sink-premium --project=spot-check-free --project=spot-check-premium` |

The six project names above (`setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) are the exact project names declared in `playwright.config.ts:projects[].name`. Any drift between this document and that file is a finding.

### CLI examples

Run spot-check against the free environment only:

```
npx playwright test --project=spot-check-free
```

Run kitchen-sink against the premium environment only:

```
npx playwright test --project=kitchen-sink-premium
```

Run all suites against both environments (the default — includes all four primary projects; setup projects fire as dependencies):

```
npx playwright test --project=kitchen-sink-free --project=kitchen-sink-premium --project=spot-check-free --project=spot-check-premium
```

The CLI is from `@playwright/test` (the installed package). Always use `npx playwright test ...` — not `npm run e2e` (no such script exists in `package.json`) and not bare `playwright` (the installed binary is `@playwright/test`).

### Prerequisites

The Docker sites must be running before you invoke the suite. `globalSetup` checks accessibility via `make isAccessible SITE=free` and `make isAccessible SITE=premium` and throws a hard error if either site is not reachable. Bring them up with `make up SITE=free`, `make up SITE=premium`, or `make up-all` if they are down. You do not need to run these commands before every invocation — verify with `globalSetup`'s output; if it throws, surface the error and ask the user to bring up the sites.

---

## Triage Summariser Report Shape

The triage summariser (implemented by Phase 5 / `e2e-5-1`) reads the `trace.zip` artefact Playwright writes to `test-results/` (Playwright's default `outputDir` at the project root) and composes a seven-section JSON report. This section documents the shape Phase 5's implementer must produce and the `run-e2e` route's caller should expect.

The seven sections, in order:

1. **Header** — `project` (e.g., `kitchen-sink-free`), `spec` path (the `.ts` file), `test_title`, `status` (`passed`|`failed`|`skipped`|`timedOut`), `duration_ms`, `retry_count`.

2. **Failed step** — the `action` (e.g., `click`, `fill`, `waitForSelector`), `selector` (the locator string), `error_message`, and `stack_trace_pointer` (path + line number in the spec file).

3. **Recent actions** — the last five actions recorded before failure, each with `action`, `selector`, and `duration_ms`. For a passing trace (no failing step), this falls back to the last five actions of the test overall — the contract is failure-focused; passing-trace summaries are diagnostic-only. Data source: `pwtrace step --format json`.

4. **Console** — console errors and warnings emitted within approximately five seconds before the failure step. Each entry: `type` (`error`|`warning`), `message`, `timestamp_offset_ms`. Data source: `pwtrace show --format json`.

5. **Network** — failed network requests in the same window. Each entry: `method`, `url`, `status`, `response_body_snippet`. Data source: `pwtrace show --format json`.

6. **Screenshots** — references to the last-pass screenshot and the failure-moment screenshot. Each entry: `moment` (`last-pass`|`failure`), `path` (relative to project root) or `base64`. Data source: `pwtrace summary --format json`.

7. **DOM snippet** — cropped DOM around the failing selector at the failure step. Focussed on the element the action was targeting; trimmed to ~200 lines. Data source: `pwtrace show --format json`.

The same seven section names appear in `spec.md` Data Models as the keys of the triage-summariser JSON structure (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`). Any drift between this document and `spec.md` is a finding.

The `run-e2e` route reads this report and includes the relevant sections in its output to the human. For a passing run, only the Header section is surfaced. For a failing run, all seven sections are surfaced together with the scope-change-vs-regression verdict (see next section).

---

## Process

This section documents the end-to-end dispatch flow the route executes when invoked.

### Step 1 — Assemble the invocation

Using the `suite` and `env` arguments (or their defaults), look up the correct `--project=` flags from the interaction matrix in the Dispatch Arguments section and assemble the `npx playwright test --project=...` command. Do not use `npm run e2e` (no such script exists in `package.json`). Do not use bare `playwright` (the project binary is `@playwright/test`, invoked via `npx`).

### Step 2 — Dispatch Playwright as a child process

Run the assembled command as a child process from the project root (`/data/projects/wp-component-editor/`), where `playwright.config.ts` lives. The route dispatches this using the orchestrator's bash dispatch or an equivalent subprocess mechanism (e.g., `execFile` from `node:child_process`). The process is allowed to run to completion before the route reads results.

### Step 3 — Read the exit code and report

**Exit code 0 (pass)**: The suite passed. Report only the Header section of `TriageReport` for each project that ran — one line per project in the form:

```
kitchen-sink-free PASS, 2m 14s, 0 retries
```

No full triage report is generated for a passing run.

**Non-zero exit code (failure)**: The suite has at least one failing test. Locate the `trace.zip` artefact(s) Playwright wrote under `test-results/` (Playwright's default `outputDir` at the project root — `playwright.config.ts` does not set an explicit `outputDir`) — each failing test gets its own subdirectory; the trace zip lives at a path matching `test-results/{project}-{spec-file}-{test-title}-{retry}/trace.zip`. For each failing test's trace zip, call `summarise(tracePath)` from `tests/e2e/shared/triage-summariser`:

```typescript
import { summarise, TriageReport } from 'tests/e2e/shared/triage-summariser';

const report: TriageReport = await summarise(tracePath);
```

Render all seven sections of the `TriageReport` — `header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet` — as a structured failure report per the shape documented in the Triage Summariser Report Shape section above.

Note on `project` and `retry_count` in `TriageReport.header`: `summarise()` defaults both to `''` / `0` because pwtrace's CLI does not expose them. Enrich `project` from the Playwright reporter output or the test-results directory name if needed for the report.

Note on trace entry compatibility: Playwright 1.59.1 generates `0-trace.trace` inside the zip, while pwtrace@0.3.0 expects `trace.trace`. The committed fixture at `tests/e2e/shared/fixtures/sample-failure.zip` was constructed with the entry renamed; live test-result zips may require the same pre-processing before `summarise()` can parse them successfully. If `summarise()` returns a report with empty `failed_step` and `recent_actions`, check whether the zip needs entry renaming.

### Step 4 — Apply the Scope-Change-vs-Regression Heuristic (when a task context is active)

If the route was invoked from inside a `work-next` pipeline or with explicit task context, apply the Scope-Change-vs-Regression Heuristic documented in the next section to classify any failure before reporting the outcome. The heuristic outcome determines whether the failure is reported as a hard stop (regression), a confirmation request (scope change), or an escalation (cannot decide).

### Step 5 — Run post-run verification

After every suite run — pass or fail — execute the post-run verification commands and cleanup checks documented in the Cleanup Contract section. Include their output in the final report. Do not skip cleanup verification for passing runs.

---

## Scope-Change-vs-Regression Heuristic

When the route runs in a task context — that is, when the user invoked the route from inside a `work-next` pipeline, or passed the active spec/task as explicit context — and a test fails, the route must decide whether the failure represents an intentional scope change or a genuine regression before reporting the outcome. This heuristic runs at prompt level: it is a structured reading of two documents, not algorithmic code.

### The three branches

**Intentional scope change** — the failing assertion is testing behaviour the active spec/task explicitly changed. Example: the spec says "rename the `sections` key to `section-config` in YAML output", and the failing assertion is `expect(yaml).toContain('sections:')`. The assertion is testing the old name; the spec states it should now be the new name. The test needs to be updated, not the implementation. Outcome: flag as `scope-change`, do NOT treat as a hard failure. Surface the failing spec/task text and the assertion text side-by-side; ask the human to confirm before proceeding.

**Genuine regression** — the failing assertion tests behaviour unrelated to the active spec/task's stated scope. Example: the spec is "add live preview fragment update" and a kitchen-sink assertion fails on the section YAML save round-trip that the spec does not mention. Nothing in the task's description, acceptance criteria, or touched files explains why this assertion would now fail. Outcome: flag as `regression`, treat as a hard failure. Surface the triage report; do not proceed past this point without human instruction.

**Cannot decide** — the heuristic finds evidence both ways: the task touched a shared utility that the failing assertion exercises, but the spec's acceptance criteria do not mention the assertion's subject. Neither branch is conclusive. Outcome: escalate. Print the failing assertion text, the relevant spec/task acceptance criteria, and the touched-files list. Ask the human: "This failure could be a scope change or a regression — I cannot tell from the available context. Here is the evidence. Please confirm which it is and whether to proceed."

### Reading the heuristic rubric

To apply the heuristic, read:

1. The active spec's Acceptance Criteria section (in `spec.md`).
2. The active task's generator prompt (in `tasks/<task-id>/generator/prompt.md`) — specifically the "What this task does" and any explicit "does NOT" or "out of scope" statements.
3. The failing test file and the specific assertion text.
4. The list of files the task's generator modified (from the generator handoff, or from `git diff --name-only HEAD~1`).

If the failing assertion's subject appears in documents (1) or (2) as something this task was supposed to change, classify as scope-change. If the failing assertion's subject does not appear and the failing file is not in document (4), classify as regression. If ambiguous, escalate.

### No escalation file

The escalation is conversational: the route prints its evidence and asks the human inline. There is no file written. The human's response determines whether the run is marked pass, fail, or deferred.

### Constraint

This section is the rubric the route applies. The route is not a function that compares strings programmatically — it reads documents and makes a judgement. The value of this section is that it makes the judgement transparent and auditable: a human reviewing the route's output can check whether it applied the right branch.

### Worked Examples

Three concrete worked examples, one per branch. Each demonstrates the four-document evidence read, the verdict, and the action.

---

#### Example A — Intentional scope change

**Setup**: The active spec is `config-editor-fixes` Phase 4, task `cef-4-2`. The task renames the transformer storage key from `childrenMultiple` to `multiple` so the save path aligns with the React editor's form-state key. The `kitchen-sink-free` suite fails with:

```
AssertionError: expected YAML to contain 'childrenMultiple: true'
  at tests/e2e/free/kitchen-sink.spec.ts:87
```

**Evidence read**:

1. `spec.md` Acceptance Criteria for config-editor-fixes: "Inline nested sections on `children` fields are preserved verbatim through a load + save round-trip." — mentions round-trip correctness, does not mention key names.
2. `tasks/cef-4-2/generator/prompt.md` "Your Task": "rename the storage key in the transformer to match the declared handle … change the assignment from `$values['childrenMultiple']` to `$values['multiple']`." — the fix explicitly changes the in-memory key from `childrenMultiple` to `multiple`.
3. Failing test file `tests/e2e/free/kitchen-sink.spec.ts` line 87: `expect(yaml).toContain('childrenMultiple: true')` — the assertion uses the old key name `childrenMultiple`.
4. Generator handoff for cef-4-2: modified files include `ConfigTransformer.php` (two key renames) and no E2E test file.

**Verdict**: `scope-change`. The task's generator prompt states the rename explicitly. The assertion is testing the old key name that the task was specified to change. The test must be updated to assert `multiple: true` instead of `childrenMultiple: true`; the implementation is correct.

**Action**: Flag as `scope-change`. Surface the failing assertion text (`expect(yaml).toContain('childrenMultiple: true')` at line 87) and the task prompt's rename directive side-by-side. Ask the human: "This test asserts the old storage key. cef-4-2 renamed it to `multiple`. Confirm to update the assertion and proceed?" Do not treat as a hard failure.

---

#### Example B — Genuine regression

**Setup**: The active spec is `config-editor-fixes` Phase 6, task `cef-6-1`. The task adds a two-tab Content/Options layout to `ComponentBody.tsx` for field types that expose common options. The `kitchen-sink-free` suite fails with:

```
AssertionError: expected the YAML round-trip to preserve 'showWhen' on the 'text' field
  at tests/e2e/free/kitchen-sink.spec.ts:134
```

**Evidence read**:

1. `spec.md` Acceptance Criteria for config-editor-fixes Phase 6: "The field editor presents two tabs (Content + Options) for any field type that exposes the common-options set." — the AC is about the tab layout UI, not about the YAML round-trip for `showWhen`.
2. `tasks/cef-6-1/generator/prompt.md` "Out of scope": explicitly lists "does not change the data-layer or transformer logic — this is a React component reorganisation." The task does not touch the save path.
3. Failing test file `tests/e2e/free/kitchen-sink.spec.ts` line 134: `expect(yaml).toContain("showWhen:")` — tests that the `showWhen` key survives a save round-trip, which is unrelated to the tab layout change.
4. Generator handoff for cef-6-1: modified files are `src/components/ComponentBody.tsx`, `src/components/TopLevelFields.tsx`, and `src/components/FieldRenderer.tsx` — React rendering only. `ConfigTransformer.php` is NOT in the touched-files list.

**Verdict**: `regression`. The failing assertion exercises the YAML transformer's `showWhen` round-trip, which is not in scope for cef-6-1 and is not touched by any file the task modified. A refactor that reorganises the React component tree into tabs may have accidentally broken the data binding path for `showWhen` (e.g., a field that was previously inside `TopLevelFields` is now conditionally excluded from a tab render and its value is never submitted to the save handler). Nothing in the task's description or touched files makes this an expected outcome.

**Action**: Flag as `regression`. Hard stop. Surface the triage report's `failed_step`, `recent_actions`, and `dom_snippet` sections. Report: "kitchen-sink-free failed on a `showWhen` round-trip assertion not covered by cef-6-1's scope. This is a regression — the task touched only React rendering, but the save path for `showWhen` is now broken. Do not proceed. Here is the triage report." Wait for human instruction.

---

#### Example C — Cannot decide

**Setup**: The active spec is `premium-architecture-and-section-tools` Phase 9, task `pa-9-5`. The task introduces `useGlobalSectionOrphanReconciliation` — a post-mount async hook that detects orphaned global-section references in the editor state and surfaces an inline warning. The `kitchen-sink-premium` suite fails with:

```
AssertionError: expected the sections panel to show 3 sections, found 2
  at tests/e2e/premium/kitchen-sink.spec.ts:202
```

**Evidence read**:

1. `spec.md` Acceptance Criteria for premium-architecture-and-section-tools Phase 9: includes "orphaned global-section references surface an inline warning" and "section-usage popup on per-row 'Usage' button." The AC does not mention the section-count assertion.
2. `tasks/pa-9-5/generator/prompt.md` "What this task does": "introduces `useGlobalSectionOrphanReconciliation` called from `App.tsx` … detects orphaned global refs … surfaces inline warning." No explicit statement that it changes the sections panel count.
3. Failing test file `tests/e2e/premium/kitchen-sink.spec.ts` line 202: `expect(panel.locator('[data-section]')).toHaveCount(3)` — asserts the editor renders three sections. The test setup creates a page with two regular sections and one global-section reference.
4. Generator handoff for pa-9-5: modified files include `src/App.tsx` (added hook call), `src/hooks/useGlobalSectionOrphanReconciliation.ts` (new), and `src/components/OrphanWarning.tsx` (new). The hook calls `updateField` via dispatch — which mutates editor state.

**Verdict**: `cannot-decide`. The orphan-reconciliation hook calls `updateField` which mutates editor state; if the test's global-section reference is treated as orphaned by the fixture, the hook might be removing or hiding it, reducing the visible section count from 3 to 2. But the task's acceptance criteria explicitly require surfacing an *inline warning* rather than removing the section — and nothing in the prompt says the section should disappear. It is ambiguous whether (a) the test fixture's global-section reference is legitimately orphaned and the hook is correctly warning about it in a way that causes the assertion's count to shift, making this a scope change (test needs to account for orphan-warning state), or (b) the hook is incorrectly removing/hiding the section when it should only warn, making this a regression in the hook's implementation.

**Action**: Escalate. Print the failing assertion (`toHaveCount(3)` at line 202), the task's Acceptance Criteria ("surfaces inline warning" — does not say remove), the touched-files list (`App.tsx`, `useGlobalSectionOrphanReconciliation.ts`, `OrphanWarning.tsx`), and the triage report's `recent_actions` and `dom_snippet` showing the section panel state at failure. Ask the human: "This failure could be a scope change or a regression — I cannot tell from the available context. The orphan-reconciliation hook mutates editor state, and the test is asserting a section count that may or may not account for that mutation. Is the global-section reference in the test fixture intentionally orphaned? Should the count drop to 2 when an orphan is detected? Please confirm which it is and whether to proceed."

---

## Cleanup Contract

The `tests-never-commit` invariant is load-bearing for this spec: after every suite run, `git status site/web/app/mu-plugins/` must be clean (no uncommitted `wce-e2e-fixtures.php`) and `git diff site/web/app/themes/` must be empty (no test modifications leaked into the shipping theme). This section documents the cleanup contract and what to do when it is violated.

### Normal cleanup (globalTeardown)

`globalTeardown` (`tests/e2e/shared/global-teardown.ts`) runs after every clean suite exit. It:

1. Removes the runtime copy of the mu-plugin at `site/web/app/mu-plugins/wce-e2e-fixtures.php` via `fs.unlinkSync()`. Handles `ENOENT` gracefully — warns but does not throw if the file is already gone.
2. In a `finally` block, unconditionally clears the runner-process env vars `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH`.

The `finally` block guarantees env-var cleanup even when the `unlinkSync` throws. The env-var names `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` are the exact names assigned and deleted in `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts`. Any drift between this document and those files is a finding.

The mu-plugin source lives permanently at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (committed). The runtime copy at `site/web/app/mu-plugins/wce-e2e-fixtures.php` is ephemeral — it must not be committed.

### Post-run verification commands

After every suite run (automated or manual), the route runs these verification commands and includes their output in the report:

```
git status site/web/app/mu-plugins/
git diff site/web/app/themes/
ls site/web/app/mu-plugins/
```

Expected outcomes:

- `git status site/web/app/mu-plugins/` — no output (nothing staged or modified in that directory).
- `git diff site/web/app/themes/` — empty (no modifications to the shipping theme).
- `ls site/web/app/mu-plugins/` — must NOT contain `wce-e2e-fixtures.php`.

If any verification fails, the route surfaces the violation immediately and does not proceed with result reporting until the cleanup state is confirmed clean.

### Crash-cleanup branch

When the suite crashes hard (SIGKILL, OOM, runaway test), `globalTeardown` does NOT run — Playwright only calls it after a clean exit. In this case the mu-plugin may remain mounted and the env vars may remain set. The route dispatches an AI cleanup subagent with the following contract:

**What the subagent reads:**

- `git status` output from the project root — to identify any untracked or modified files outside the expected test-results tree.
- `git diff` output — to identify modifications to tracked files.
- `ls site/web/app/mu-plugins/` — to confirm whether the runtime mu-plugin copy is present.

**What the subagent removes:**

- `site/web/app/mu-plugins/wce-e2e-fixtures.php` — if present (the crashed-run residue).
- Any file under `test-results/` (Playwright's default `outputDir` at the project root) — safe to remove (gitignored, generated by Playwright).
- `playwright/.auth/free.json` and `playwright/.auth/premium.json` if they appear in `git status` as modified (re-run setup to regenerate).

**What the subagent does NOT remove without human confirmation:**

- Any file outside the paths above — even if it appears in `git status`. Unknown modifications require human review before removal; the subagent surfaces them and stops.
- Any file under `site/web/app/themes/` — a modification here is a regression signal, not cleanup residue; escalate to human.
- Any file under `src/` or `site/web/app/plugins/` — these are source files and must never be auto-deleted.

The subagent reports what it removed and what it surfaced for human review. The route resumes cleanup verification only after the subagent completes.

---

## Working Directory

All `npx playwright test` invocations run from the project root (`/data/projects/wp-component-editor/`), where `playwright.config.ts` lives. Do not run Playwright from a subdirectory — the config and the `testDir` paths in each project are relative to the project root.

---

## What This Route Does NOT Do

- Does not modify `tests/e2e/shared/triage-summariser.ts` — that module is consumed as a leaf-level dependency by the Process section's failure path; it is not authored or extended by this route. Phase 5 (`e2e-5-1`) owns the implementation.
- Does not modify `playwright.config.ts`, `package.json`, the Makefile, the mu-plugin, or any Phase 1/2/3 artefact.
- Does not add an `npm run e2e` alias — the invocation is always `npx playwright test --project=...` directly.
- Does not run Vitest or PHPUnit — those are separate validation commands.
- Does not commit anything — all git operations are handled by the orchestrator after the pipeline step returns.
- Does not run tests not explicitly selected by the `suite` and `env` arguments.
