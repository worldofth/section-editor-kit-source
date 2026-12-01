# Generator Result — e2e-4-1, Iteration 1

## What was implemented

Two files were authored to register the `run-e2e` praxis route:

**SKILL.md** (`.frameworks/praxis/routes/run-e2e/SKILL.md`) — a new route file documenting the five-element contract for the route that orchestrates the Playwright E2E suite. The route accepts `[suite] [env]` arguments with sensible defaults (`all both`), maps them to `npx playwright test --project=` invocations using the exact six project names from `playwright.config.ts`, documents the seven-section triage summariser report shape that Phase 5 will implement, describes the three-branch scope-change-vs-regression heuristic (scope-change, regression, cannot-decide) with concrete examples and an escalation path, and specifies the full cleanup contract including the normal `globalTeardown` path and the crash-cleanup subagent contract.

**routes.md** (`.frameworks/praxis/routes.md`) — extended with one new entry at line 25 under the `## Execution` group, peer to `work-next` and `create-next-task`, following the existing entry shape (bullet link + em-dash description with Use-when clause and Trigger phrases).

The deliverable is two markdown files only. No TypeScript was written, no Phase 1/2/3 artefacts were touched, and no `npm run e2e` script was added.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/run-e2e/SKILL.md` — New route file. Frontmatter with `name: run-e2e`, `user-invocable: true`, `argument-hint: [suite] [env]`. Body: role statement + five H2 sections (`## Dispatch Arguments`, `## Triage Summariser Report Shape`, `## Scope-Change-vs-Regression Heuristic`, `## Cleanup Contract`) plus two short utility sections (`## Working Directory`, `## What This Route Does NOT Do`).

- `/data/projects/wp-component-editor/.frameworks/praxis/routes.md` — One new bullet entry inserted at line 25 under `## Execution`, after `work-next`.

## Deviations

None from this prompt's directives. Two carry-forward deviations from earlier tasks apply:

1. **`@playwright/test` substitution** (pre-approved, e2e-1-1): the CLI examples use `npx playwright test ...` rather than bare `playwright`, reflecting that `@playwright/test` is the installed package.
2. **`--legacy-peer-deps` install** (informational, e2e-1-1): not mentioned in the SKILL.md because the route has no "First-time setup" section (it would have been noted there if present). The peer-dep constraint has no effect on the route's documented dispatch contract.

**`model:` field decision**: The SKILL.md frontmatter does not include `model:` or `effort:` keys. Reasoning: this route is an orchestration loop (dispatch + read + triage), not heavy compositional authoring. `work-next` (the closest Execution-group sibling) also omits these fields. The route's cognitive work is structured reading and heuristic application, not the kind of long-horizon synthesis that warrants `model: opus / effort: max` (as `create-plan` uses).

## Coordination notes

The scope-change-vs-regression heuristic in `## Scope-Change-vs-Regression Heuristic` references the active task's generator prompt (`tasks/<task-id>/generator/prompt.md`) and the spec's Acceptance Criteria as the two input documents the route reads when applying the heuristic. Phase 5 (`e2e-5-1`) will integrate the actual `pwtrace` wrapper into the dispatch flow; the report shape this document describes is the contract Phase 5 must honour. Any Phase 5 deviation from the seven-section shape documented here is a cross-source parity finding at Phase 5 review.

The crash-cleanup subagent contract (what it removes vs what it escalates) is documented here for the first time. Phase 6 and later phases that produce test artefacts should treat this document as the authoritative cleanup contract.

## Lessons applied

**`cross-source-schema-parity` (weight 5)**: Applied in three ways.

First, all nine identifiers in the cross-source parity table were verified against live files before drafting: the six project names were confirmed against `playwright.config.ts:projects[].name` (exact match); `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` were confirmed against `tests/e2e/shared/global-setup.ts` (line 97–98) and `tests/e2e/shared/global-teardown.ts` (lines 29–30); the mu-plugin source path `tests/e2e/mu-plugin/wce-e2e-fixtures.php` and target path `site/web/app/mu-plugins/wce-e2e-fixtures.php` were confirmed against `global-setup.ts` lines 9–10.

Second, a canonical-source pin sentence was written near each identifier cluster in the SKILL.md: "The six project names above (`setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) are the exact project names declared in `playwright.config.ts:projects[].name`. Any drift between this document and that file is a finding." and "The env-var names `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` are the exact names assigned and deleted in `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts`. Any drift between this document and those files is a finding."

Third, a confirmatory `rg -F` self-check was run against all nine identifiers after writing the SKILL.md. All nine returned at least one verbatim hit. No drift found.

**`acceptance-criteria` (weight 4)**: Applied in two ways.

First, the five-element contract from `route-contract.md` was the deliverable's acceptance contract and each element maps to a named H2 section in the SKILL.md (enumerated in the Acceptance Reasoning section below). The scope-change-vs-regression heuristic section was drafted with particular care: the lesson's "verify the goal was achieved, not just the checklist" discipline maps directly onto the heuristic — when the route runs a test, the heuristic asks "was the actual goal achieved, or did the test check a now-obsolete behaviour?" rather than blindly accepting pass/fail as the signal. The three-branch structure (scope-change / regression / cannot-decide) is the runtime expression of this discipline.

Second, the Acceptance Reasoning section below enumerates each element with specific section headings, verbatim identifiers, and line numbers — avoiding the boilerplate "all elements covered" pattern that the two-pass acceptance audit is designed to catch.

## Acceptance Reasoning

### Element 1 — Dispatch Arguments

**SKILL.md section**: `## Dispatch Arguments`

**Sub-elements present**:
- Two argument names: `suite` and `env`, each with its discrete value set (suite: `kitchen-sink | spot-check | all`; env: `free | premium | both`).
- A value-meaning table for suite (which Playwright projects fire) and a value-meaning table for env.
- An interaction matrix (3×3 table) showing the `--project=` flags for every suite×env combination.
- Default behaviour documented explicitly: "When both arguments are omitted, the route behaves as `all both`" with rationale.
- Three CLI examples: `spot-check free` (single project), `kitchen-sink premium` (single project), `all both` (four projects).

**Cross-source parity claim**: The six project names in the CLI examples and interaction matrix (`setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) match the six `name:` values in `playwright.config.ts:projects[]` verbatim. Confirmed by `rg -F` self-check above.

---

### Element 2 — Triage Summariser Report Shape

**SKILL.md section**: `## Triage Summariser Report Shape`

**Sub-elements present**:
- All seven sections in order: Header, Failed step, Recent actions, Console, Network, Screenshots, DOM snippet.
- Each section names its data source (`pwtrace summary`, `pwtrace show`, `pwtrace step`).
- Each section names its per-entry fields (e.g., Header: `project`, `spec`, `test_title`, `status`, `duration_ms`, `retry_count`).
- A canonical-source pin sentence: "The same seven section names appear in `spec.md` Data Models as the keys of the triage-summariser JSON structure (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`). Any drift between this document and `spec.md` is a finding."

**Cross-source parity claim**: Section names were confirmed against `spec.md` Data Models section (paragraph beginning "The triage-summariser report is a JSON-serialisable structure with seven top-level keys"). The snake_case key names (`failed_step`, `recent_actions`, `dom_snippet`) in the spec match the section labels in the SKILL.md. No drift found.

---

### Element 3 — Scope-Change-vs-Regression Heuristic

**SKILL.md section**: `## Scope-Change-vs-Regression Heuristic`

**Sub-elements present**:
- Three branches with concrete example sentences: scope-change ("the spec says rename `sections` key to `section-config`; the assertion is `expect(yaml).toContain('sections:')` — the assertion tests the old name"), regression ("the spec is 'add live preview fragment update' and a kitchen-sink assertion fails on the section YAML save round-trip the spec does not mention"), cannot-decide ("the task touched a shared utility the assertion exercises, but the spec does not mention the assertion's subject").
- Escalation path: print failing assertion text, spec/task acceptance criteria, and touched-files list inline; ask the human to confirm which branch applies; no file written.
- The rubric (four documents the route reads to apply the heuristic: spec Acceptance Criteria, task generator prompt, failing test file, touched-files list from `git diff --name-only HEAD~1`).
- The constraint statement: "This section is the rubric the route applies. The route is not a function that compares strings programmatically — it reads documents and makes a judgement."

**Cross-source parity claim**: The `acceptance-criteria` lesson is embedded in this element's structure — the heuristic is the runtime expression of "verify the goal was achieved, not just the checklist."

---

### Element 4 — Cleanup Contract

**SKILL.md section**: `## Cleanup Contract`

**Sub-elements present**:
- Source path `tests/e2e/mu-plugin/wce-e2e-fixtures.php` and runtime path `site/web/app/mu-plugins/wce-e2e-fixtures.php` named verbatim.
- Env vars `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` named verbatim with canonical-source pin.
- Three post-run verification commands: `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`.
- Normal-exit cleanup path (globalTeardown `unlinkSync` + `finally` block env-var deletion).
- Crash-cleanup subagent contract: what it reads (`git status`, `git diff`, `ls site/web/app/mu-plugins/`), what it removes (`wce-e2e-fixtures.php`, test-results, stale auth files), and what it does NOT remove without human confirmation (any file outside those paths, any file under `site/web/app/themes/`, any source file).

**Cross-source parity claim**: `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` match the exact string literals at `global-setup.ts` lines 97–98 (`process.env['WCE_E2E_FIXTURES'] = '1'` / `process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH`) and `global-teardown.ts` lines 29–30 (`delete process.env['WCE_E2E_FIXTURES']` / `delete process.env['WCE_E2E_FIXTURES_PATH']`). Confirmed by `rg -F` self-check above.

---

### Element 5 — Routes-Index Registration

**routes.md edit**: The new entry was inserted at **line 25** of `.frameworks/praxis/routes.md`, under the `## Execution` H2 group, after the `work-next` entry and before the blank line that precedes `## Maintenance`.

**Entry shape**: Bullet with `[run-e2e](routes/run-e2e/SKILL.md)` link, em-dash, one-paragraph description including a Use-when clause and a `Trigger phrases:` clause with seven distinct phrases: "run e2e", "run end-to-end tests", "run the tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions".

**SKILL.md existence confirmed**: `ls .frameworks/praxis/routes/run-e2e/SKILL.md` returned the file path before the routes.md edit was written. The link target exists on disk at handoff time.

## Concerns / deferred follow-ups

- **`npm run e2e` script alias** — The route dispatches `npx playwright test --project=...` directly. A script alias in `package.json` (`"e2e": "npx playwright test"`) would allow `npm run e2e -- --project=...` invocations and would surface in `npm run` output. Not implemented because Phase 4's scope is the route documentation; flagged for consideration at Phase 5 or Phase 8.

- **`--project` shortcut for all-both** — There is no `npx playwright test` invocation that selects all four primary projects without listing them individually. A `playwright.config.ts` group or a wrapper script would allow `npx playwright test` (no flags) to run just the primary projects without the setup projects accidentally being excluded. Deferred to Phase 5 or later.

- **Pre-built dist artefacts** — The spec notes that free and premium dist artefacts should be pre-built once before each test session via `npm run build:free` and `npm run build:premium`. The SKILL.md does not currently surface this as a prerequisite step. Phase 6 or 7, when the first real test scenarios land, should evaluate whether to add a "Prerequisites" step to the route's process section requiring a fresh build before invocation.

- **Triage summariser integration** — The `## Triage Summariser Report Shape` section documents the contract Phase 5 will implement, but the route's current process section does not include the actual `pwtrace` invocation or report-reading step, because those are Phase 5's deliverable. Phase 5 should update the SKILL.md (or add a Phase 5 addendum section) to make the dispatch flow concrete once `triage-summariser.ts` exists.

- **`tests/e2e/test-results/` path in SKILL.md** — The SKILL.md references `tests/e2e/test-results/` as the Playwright output directory in the cleanup contract. This is the Playwright default but was not confirmed against an explicit `outputDir` key in `playwright.config.ts` (no `outputDir` key is present in the current config, so the default applies). If Phase 5 or later adds an explicit `outputDir`, the cleanup contract section should be updated.
