# Evaluator Result: e2e-4-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

## Phase S — Structural Verification

**SKILL.md existence**: `ls .frameworks/praxis/routes/run-e2e/SKILL.md` — file present. SKILL.md is the only file in the directory (`ls .frameworks/praxis/routes/run-e2e/` returns `SKILL.md` only).

**Git status**: Three change buckets observed.

- `.frameworks/praxis/routes.md` — modified (tracked).
- `.frameworks/praxis/routes/run-e2e/` — new untracked directory containing SKILL.md only.
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/handoffs/` — new untracked files (`generator-result-1.md`, `process-reflection-generator.md`) and modified `index.yaml`.

No TypeScript, PHP, YAML outside the task folder, `playwright.config.ts`, `package.json`, or Makefile edits appear. Scope is clean.

**H2 headings** (`rg -n "^## " .frameworks/praxis/routes/run-e2e/SKILL.md`):

```
12:## Dispatch Arguments
76:## Triage Summariser Report Shape
102:## Scope-Change-vs-Regression Heuristic
135:## Cleanup Contract
194:## Working Directory
200:## What This Route Does NOT Do
```

All four required headings present in the required order. Two extra sections (`## Working Directory`, `## What This Route Does NOT Do`) are in scope per the prompt ("flag missing sections only, not extras").

**routes.md placement** (`rg -n "^## |run-e2e" .frameworks/praxis/routes.md`):

```
7:## Authoring
17:## Execution
25:- [run-e2e](routes/run-e2e/SKILL.md) — ...
27:## Maintenance
```

Entry at line 25, under `## Execution`, after `work-next` (line 23), before `## Maintenance` (line 27). Placement correct.

**Predecessor-artefact check**: `ls .frameworks/praxis/routes/run-e2e/SKILL.md` returns the file path. Link target exists. No dangling link.

Phase S: **PASS**

---

## Phase P — Pattern-Parity

**Frontmatter shape** (compared against `work-next/SKILL.md` lines 1–6 and `create-plan/SKILL.md` lines 1–8):

- `---` delimiters sandwich the frontmatter at the top of the file. No content before the opening `---`.
- `name: run-e2e` present on line 2.
- `description:` is a single-line paragraph (not a multi-line block). It includes natural-language trigger phrases inline ("run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions").
- `user-invocable: true` present on line 4.
- `argument-hint: [suite] [env]` present on line 5. Square brackets correctly signal optional arguments, consistent with the description.
- `model:` and `effort:` fields absent — consistent with `work-next`, the closest sibling. The handoff documents this decision explicitly.

**Role statement** (lines 8–8, the paragraph between the closing `---` and the first H2):

> You are the E2E orchestrator. You run in the main conversation context. You accept the user's suite and environment arguments, assemble the correct `npx playwright test --project=` invocation, dispatch Playwright as a child process, read the test-results and triage report, apply the scope-change-vs-regression heuristic when a task context is active, and either report pass or produce a fix-actionable failure report. You do not modify source code, run Vitest or PHPUnit, commit anything, or execute tests beyond the suite you were asked to run.

One paragraph. Names the role (E2E orchestrator), context (main conversation), dispatch surface (npx playwright test), and boundary (does not modify source code, does not run Vitest or PHPUnit, does not commit). Length is appropriate (two sentences at the long side, but entirely readable). Pattern matches `work-next`'s opener.

**routes.md entry shape**:

The entry starts with `- [run-e2e](routes/run-e2e/SKILL.md)` — link in the same path-relative shape as siblings. Em-dash separator follows the link. One-paragraph description. `Trigger phrases:` clause at the end with seven distinct phrases: "run e2e", "run end-to-end tests", "run the tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions". Contract requires minimum four; seven is compliant.

Phase P: **PASS**

---

## Phase Po — Skipped

Intentionally skipped per prompt rationale. The route is project-bound by design.

---

## Phase Q — Qualitative Review

**Scope containment**: Only the two declared deliverables are present in the diff. Confirmed in Phase S.

**Internal coherence**: The routes.md description ("applies the scope-change-vs-regression heuristic when an active task context is present") matches what `## Scope-Change-vs-Regression Heuristic` actually documents (a structured reading heuristic that fires when the route runs in a task context). The routes.md description ("dispatches an AI cleanup subagent to restore the `tests-never-commit` invariant") matches `## Cleanup Contract`'s crash-cleanup branch. No coherence drift found.

**Trigger-phrase completeness and discrimination**: Seven phrases present. None overlap with `work-next`'s trigger phrases ("work next", "run next task", "start working", "continue working", "pick up where we left off"). A user typing "work next" would not hit "run e2e", and vice versa. Discrimination is clean.

**Out-of-scope scope creep check**: No `Pseudocode`, `Implementation Plan`, or pre-implementation section exists in the SKILL.md. The triage summariser section documents the contract shape only; the scope-change heuristic section documents the rubric; the cleanup section documents the contract. No Phase 5 implementation appears. No scope creep found.

**Cleanup-contract specificity**: `## Cleanup Contract` names `site/web/app/mu-plugins/wce-e2e-fixtures.php` (runtime path), `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (source path), `WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`, and the three post-run verification commands (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`). Specificity requirement met.

**Style adherence**: The SKILL.md uses prose for explanatory content, tables for the interaction matrix and section listings, and code blocks for CLI examples. Bullet lists appear in the Cleanup Contract and What This Route Does NOT Do sections for truly discrete items (file paths, bounded removal contracts, bounded exclusions). These qualify as "truly discrete items where a list format is the best option" per the communication-style reference. The role statement and heuristic section are prose. No style violations found.

**Cross-Source Schema Parity Grep** — all ten identifiers present in SKILL.md:

`setup-free` — hit (Default behaviour paragraph, interaction matrix, pin sentence).
`setup-premium` — hit (same locations).
`kitchen-sink-free` — hit (Suite selector table, interaction matrix, CLI examples, pin sentence).
`kitchen-sink-premium` — hit (same locations).
`spot-check-free` — hit (Suite selector table, interaction matrix, CLI examples, pin sentence).
`spot-check-premium` — hit (same locations).
`WCE_E2E_FIXTURES` — hit (Cleanup Contract, normal cleanup section and pin sentence).
`WCE_E2E_FIXTURES_PATH` — hit (same locations).
`tests/e2e/mu-plugin/wce-e2e-fixtures.php` — hit (Cleanup Contract, source path reference).
`site/web/app/mu-plugins/wce-e2e-fixtures.php` — hit (Cleanup Contract, runtime path references — normal cleanup, crash-cleanup, and verification commands).

**Canonical-source confirmation**:

`rg -F 'setup-free|...|spot-check-premium' playwright.config.ts` — all six project names present as `name:` values in `playwright.config.ts`. No drift.

`rg -F 'WCE_E2E_FIXTURES' tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts` — both `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` appear in both files as assigned/deleted env vars. No drift.

Phase Q: **PASS**

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The Acceptance Reasoning section in `generator-result-1.md` contains five named element clusters:

- **Element 1** names section `## Dispatch Arguments`, lists sub-elements (two argument names + discrete value sets + interaction matrix + default behaviour + three CLI examples), and states the cross-source parity claim against `playwright.config.ts:projects[].name`.
- **Element 2** names section `## Triage Summariser Report Shape`, lists all seven sections by name with data-source attribution per section, and states the parity claim against `spec.md` Data Models.
- **Element 3** names section `## Scope-Change-vs-Regression Heuristic`, lists three branches with example sentences, escalation path (conversational, no file written), rubric (four documents), and constraint statement.
- **Element 4** names section `## Cleanup Contract`, lists source path, runtime path, env vars with canonical-source pin, three post-run verification commands, normal-exit path, and crash-cleanup subagent contract (reads, removes, does not remove).
- **Element 5** names the routes.md edit at line 25 under `## Execution`, after `work-next`, with seven trigger phrases listed verbatim.

The section is non-boilerplate. Each element names a specific SKILL.md heading, enumerates sub-elements, and states parity claims where applicable. Pass 1: **PASS**

### Pass 2 — Independent verification

**Element 1**: `## Dispatch Arguments` heading confirmed at line 12. Sub-elements present: Suite selector table (lines 18–22), Environment selector table (lines 24–30), Default behaviour paragraph (lines 32–36), Interaction matrix (lines 38–44), pin sentence (line 46), CLI examples (lines 50–66). Three CLI examples present: `spot-check-free` only, `kitchen-sink-premium` only, all four primary projects. Parity claim confirmed by canonical-source grep.

**Element 2**: `## Triage Summariser Report Shape` confirmed at line 76. All seven sections documented (lines 82–94): Header, Failed step, Recent actions, Console, Network, Screenshots, DOM snippet. Each section names data source and per-entry fields. Pin sentence present at line 96 ("The same seven section names appear in `spec.md` Data Models..."). Cross-source parity grep confirms all seven section-key identifiers appear in the SKILL.md.

**Element 3**: `## Scope-Change-vs-Regression Heuristic` confirmed at line 102. Three branches with example sentences at lines 108–112. Escalation path: conversational, no file written (lines 123–127). Rubric: four documents listed (lines 116–121). Constraint statement at lines 129–131.

**Element 4**: `## Cleanup Contract` confirmed at line 135. Source path `tests/e2e/mu-plugin/wce-e2e-fixtures.php` at line 148. Runtime path `site/web/app/mu-plugins/wce-e2e-fixtures.php` at lines 143 and 148. Env vars `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` at lines 144–146 with pin sentence. Three verification commands at lines 155–157. Normal-exit path (globalTeardown unlinkSync + finally block) at lines 141–148. Crash-cleanup subagent contract: reads (lines 172–177), removes (lines 179–184), does not remove (lines 186–190). All sub-elements present.

**Element 5**: `rg -n "run-e2e" .frameworks/praxis/routes.md` returns line 25 — matches the handoff's claim. H2 group confirmed as `## Execution` (line 17 in routes.md). Entry appears after `work-next` (line 23). Link is `[run-e2e](routes/run-e2e/SKILL.md)`. Em-dash present. One-paragraph description. Seven trigger phrases present.

No contradictions found between handoff claims and deliverable evidence.

Phase A: **PASS**

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All phases pass. No qualitative issues found.
