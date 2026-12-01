# Code Review: automated-e2e-tests - Phase 4: Praxis route authoring

## Summary

Phase 4 ships the entry point for invoking the E2E suite from the praxis pipeline: a new `run-e2e` route SKILL.md (`.frameworks/praxis/routes/run-e2e/SKILL.md`, 207 lines) that documents the route's five-element contract (dispatch arguments, seven-section triage summariser report shape, scope-change-vs-regression heuristic, cleanup contract, routes-index registration), and a single bullet entry registering the route under `## Execution` in `.frameworks/praxis/routes.md`. The deliverable is markdown only; the validations array is `[]`. Generator (sonnet) and evaluator (sonnet, prompt-markdown-only) both passed on iteration 1; the documentation step recorded session-010, advanced `next_task` to `e2e-4-review`, and held `current_phase: 4` per directive.

The contract is enumerable and load-bearing for downstream phases. Phase 5 (`e2e-5-1`: `triage-summariser.ts`) reads the seven-section shape from this SKILL.md as its implementation contract; Phase 6 and 7 dispatch through this route. Cross-source schema parity holds clean across all ten prescribed identifiers — six Playwright project names against `playwright.config.ts:projects[].name`, two env-var names against `tests/e2e/shared/global-setup.ts` / `global-teardown.ts`, and two mu-plugin paths against `global-setup.ts`. The five-element contract is enumerated in the SKILL.md as five named H2 sections with two utility sections (`## Working Directory`, `## What This Route Does NOT Do`) added on top. Phase 5 is positioned to begin cleanly.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | +207/-0 (new file) | PASS |
| `.frameworks/praxis/routes.md` | +2/-0 (one new bullet entry under `## Execution`, plus one blank line) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Structural verification | PASS | SKILL.md present at expected path; routes.md entry at line 25 under `## Execution`, after `work-next` (line 23), before `## Maintenance` (line 27); no out-of-scope edits in the commit (`bdae0a7f`) |
| Cross-source schema parity grep | PASS | 10/10 identifiers verbatim in SKILL.md AND verbatim in canonical sources (see appendix table) |
| Pattern parity (frontmatter + role statement + entry shape) | PASS | Frontmatter mirrors `work-next`'s shape (no `model:`/`effort:` — consistent with the closest sibling); role statement single paragraph; routes.md entry shape mirrors `work-next` (link + em-dash + Use-when + Trigger phrases) |
| Two-pass acceptance audit (Phase A) | PASS | All five elements documented as named H2 sections with line-level confirmation; handoff Acceptance Reasoning is non-boilerplate (per-element headings, sub-elements, parity claims) |
| Trigger-phrase discrimination | PASS (with one watch item) | Seven phrases; six are clean. "run the tests" is generic and overlaps semantically with Vitest/PHPUnit invocations and (less directly) with `work-next` — see L1 below |

## What's Good

- **Clean five-element contract documentation.** Each contract element maps to a named H2 section and the Acceptance Reasoning section enumerates sub-elements per element rather than asserting boilerplate coverage. This is precisely the failure mode the `acceptance-criteria` lesson and the markdown-only evaluator's Phase A two-pass audit are designed to catch, and the deliverable lands clean against both.
- **Cross-source schema parity discipline upheld.** Three layers of defence executed successfully: prompt directive (layer 1), `predecessor-briefing.md` quoting canonical text verbatim (layer 2), evaluator confirmatory grep (layer 3). All ten identifiers — `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`, `WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`, `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, `site/web/app/mu-plugins/wce-e2e-fixtures.php` — verified verbatim in both directions (SKILL.md ↔ canonical source) at review time. The SKILL.md also includes two explicit pin sentences: one for the project names ("any drift between this document and that file is a finding"), one for the env vars and mu-plugin paths.
- **No out-of-scope creep into Phase 5 implementation.** The triage summariser section documents the shape; the heuristic section documents the rubric; the cleanup section documents the contract. There is no `## Implementation Plan` section, no pseudocode, no TypeScript stubs. Phase 5 owns the implementation; this SKILL.md is purely the contract.
- **Routes.md placement correct.** New entry at line 25 under `## Execution`, after `work-next`, before `## Maintenance`. Peer placement (not subordinated). Em-dash separator follows the link. One-paragraph description with Use-when clause and `Trigger phrases:` clause. Mirrors `work-next` shape precisely.
- **Cleanup contract specificity.** `## Cleanup Contract` enumerates: source path, runtime path, two env-var names, three post-run verification commands (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`), normal-exit path (globalTeardown unlinkSync + finally-block env-var clear), and crash-cleanup subagent contract (what it reads, what it removes, what it does NOT remove without human confirmation). Crash-cleanup contract bounds removals at three concrete paths and excludes `site/web/app/themes/`, `src/`, and `site/web/app/plugins/` explicitly.
- **Trigger-phrase discrimination from `work-next` is overall sound.** Six of seven phrases are unambiguous E2E-suite invocations ("run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"). None of `work-next`'s declared phrases ("work next", "run next task", "start working", "continue working", "pick up where we left off") plausibly fire on `run-e2e`, and vice versa for the six clean phrases.
- **`tests-never-commit` invariant integration is concrete.** The SKILL.md's verification commands directly support the spec's Acceptance Criteria ("No test ever commits a file (verified via `git status` post-run). No fixture modification leaks into the shipping theme (verified via `git diff site/web/app/themes/`)."). The `git diff site/web/app/themes/` and `ls site/web/app/mu-plugins/` checks map one-to-one onto the spec's invariant.
- **Process reflection signal.** All three step reflections (generator, evaluator, documentation) report low or zero friction with constructive prompt-improvement suggestions (mkdir-before-Write hint for new-subdirectory file paths; explicit `cd` prefix even when shell cwd matches). No aggregate friction worth filing as a finding.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially. All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1: "run the tests" trigger phrase is generic and may semantically overlap with Vitest / PHPUnit / future test-running routes.** (priority: low)

The `Trigger phrases:` clause in both the SKILL.md frontmatter and the routes.md entry includes "run the tests" alongside six unambiguous E2E phrases ("run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"). "run the tests" is not currently held by any other route — `work-next` does not list it; no Vitest or PHPUnit route exists; `manage-tasks` does not claim it. So at present there is no concrete collision.

The watch item is forward-looking: if a future route ever wraps `npm run test` (Vitest) or `make test` (PHPUnit), "run the tests" is the obvious trigger phrase candidate, and the route claiming it second would face an ambiguous user-intent landscape. The original task-creation reasoning flagged this exact concern ("a user typing 'run the tests' is ambiguous between 'run the next task in the pipeline' (work-next, which can include browser tests) and 'run the e2e suite'"). The other six phrases in the run-e2e set already cover the E2E intent unambiguously, so dropping "run the tests" would lose no expressive power and pre-empt the future overlap.

**Recommendation**: Drop "run the tests" from both the SKILL.md frontmatter `description:` and the routes.md `Trigger phrases:` clause. Keep the six unambiguous phrases. This is a Low because the collision is hypothetical (no current competing claimant) and the route currently works correctly; the human-decision verdict can defer this to a future cleanup pass without blocking Phase 4 closure.

**L2: Default-behaviour rationale uses "most conservative" without naming the trade-off.** (priority: low)

Lines 32–36 say:

> When both arguments are omitted, the route behaves as `all both`: it runs all four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`).
>
> **Rationale for this default**: omitting arguments signals "full regression check", which is the most conservative and most useful default when invoking from a task boundary or phase review context.

"Most conservative" is reasonable but the trade-off is unnamed: full-suite default is the slowest default. The spec's Acceptance Criteria says "the full kitchen-sink runs to completion against both free and premium environments inside ten minutes total wall-clock" and "the spot-check suite runs in under two minutes per environment" — together that is up to fourteen minutes of wall-clock for the default invocation. A user who types just `run-e2e` may not be expecting that.

**Recommendation**: Add a one-clause acknowledgement of the wall-clock cost in the rationale, e.g., "...most conservative default when invoking from a task boundary or phase review context, at the cost of up to ~14 minutes wall-clock; pass `spot-check` for the fast path." This is Low because the route is correct as-is and the user can always pass arguments; the improvement is purely informational.

### Process Observations

#### Common Friction Points

Aggregated from the three process-reflection-*.md files for e2e-4-1:

- **Generator**: Two friction items, both already triaged. (1) The SKILL.md write would have failed without a `mkdir` because the `run-e2e/` subdirectory did not yet exist — the prompt did not warn explicitly. (2) The project-plan.md read used offset+limit only after an initial top-of-file read, even though the prompt cited the exact line range; the agent reflected that it should have used the cited range on first attempt. Neither caused a retry.
- **Evaluator**: One item. The first batch of structural-check Bash calls omitted the `cd /data/projects/wp-component-editor/ &&` working-directory prefix — the shell was already in the right cwd so commands succeeded, but the prompt's literal-compliance directive was violated. Self-corrected in subsequent calls.
- **Documentation**: Zero friction reported.

#### Effective Patterns

- **Three-layered cross-source-parity defence reproduced cleanly** at this route-authoring task. Layer 1 (prompt directive naming the ten identifiers) + Layer 2 (`predecessor-briefing.md` quoting canonical text verbatim) + Layer 3 (evaluator confirmatory `rg -F` grep on each identifier) all ran successfully and the deliverable shipped with zero schema drift on first generator iteration.
- **Acceptance Reasoning enumeration was substantive on first attempt**, avoiding the boilerplate-summary failure mode the two-pass acceptance audit targets. Each of five elements named the SKILL.md section heading, sub-elements, and cross-source parity claim.
- **Phase Po skip with explicit rationale** worked: the evaluator did not run a portability grep that would have surfaced expected project-bound identifiers as false-positive findings, and the rationale ("praxis-framework content authored AT this project FOR this project's `run-e2e` workflow") is auditable at this review.

#### Prompt Improvement Recommendations

- **For praxis-route-authoring tasks (or any task creating a file inside a not-yet-existing subdirectory under `.frameworks/`)**: add a one-line note to the generator prompt ("The parent directory `.frameworks/<framework>/<route>/` does not yet exist — run `mkdir -p` before Write."). Saves one discovery step. Generator's reflection captured this verbatim.
- **For evaluator prompts that require working-directory prefix on every Bash call**: tighten the wording from "Prefix every shell command" to something like "Every Bash call must literally include the `cd <project-root> &&` prefix as its first command, even when the shell's cwd is already correct, for auditability." Evaluator's reflection captured the friction precisely.
- **For prompts that cite specific line ranges in large files**: the citation should be paired with an explicit instruction to use `Read` with `offset` + `limit` matching the cited range on first attempt rather than reading from the top.

These are minor improvements; none warrant blocking Phase 4 closure or re-running e2e-4-1.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

Prescribed for `e2e-4-1` (per `tasks/index.yaml`): `cross-source-schema-parity` (weight 5), `acceptance-criteria` (weight 4).

**`cross-source-schema-parity` (weight 5, fundamental)** — applied effectively across all three discipline layers:

1. *Authoring time*: the generator confirmed all ten identifiers against live files before drafting (per `generator-result-1.md` lines 36–42). The `predecessor-briefing.md` static context file quoted the canonical text verbatim (the six project names, the env-var names, the mu-plugin paths) so the generator drafted against canonical text rather than memory.
2. *Pin sentences in the deliverable*: two explicit pin sentences in the SKILL.md anchor the schema against canonical sources — one for the six project names ("any drift between this document and that file is a finding"), one for the env-var names + mu-plugin paths.
3. *Evaluator time*: the evaluator's Phase Q ran `rg -F` on each of ten identifiers against the SKILL.md AND against the canonical source. All ten present in both directions. This review re-ran the same greps as defence-in-depth — all ten still verbatim, no drift between evaluator-time and review-time.

The lesson held cleanly. The discipline's three-layer architecture (prompt directive + canonical-source static context + evaluator confirmatory grep) produced zero drift on first generator iteration. The lesson's current weight (5, fundamental) is well-supported by this Phase 4 application.

**`acceptance-criteria` (weight 4)** — applied effectively in two ways:

1. The five-element contract enumeration in `route-contract.md` (a static context file) gave the generator a contract checklist, and the generator's Acceptance Reasoning section maps each element to a named SKILL.md H2 heading with sub-elements named explicitly. This prevents the boilerplate-summary failure mode that Phase A is designed to catch.
2. The scope-change-vs-regression heuristic in the SKILL.md is the runtime expression of the lesson's "verify the goal was achieved, not just the checklist" discipline. When the route runs and a test fails, the heuristic asks "was the actual goal achieved, or did the test check a now-obsolete behaviour?" — exactly the question the lesson prescribes.

The lesson is well-applied. The two-pass acceptance audit (prescribed by `two-pass-acceptance-audit`, weight 3) interlocks with `acceptance-criteria` here: the evaluator's Phase A read the Acceptance Reasoning section (Pass 1) and independently re-read the SKILL.md (Pass 2) to confirm the handoff's claims hold.

### Suggested Actions

- **Lesson weight stability**: `cross-source-schema-parity` (weight 5) and `acceptance-criteria` (weight 4) both held cleanly. No weight adjustments suggested.
- **No new lessons recommended from Phase 4.** The patterns observed in this phase (predecessor-briefing static context, route-contract static context, Phase Po skip with rationale) are template-level patterns rather than lesson-level patterns — they belong as template catalogue evolutions (Section 3) not as new lessons. The praxis-route-authoring shape that emerges from this phase is too narrow to warrant its own lesson; the load-bearing disciplines (`cross-source-schema-parity`, `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline`) are already captured.
- **No deprecation suggestions.** All prescribed lessons surfaced concrete value at this task.
- **No merge suggestions.** `cross-source-schema-parity` and `acceptance-criteria` interlock at the route-contract enumeration step but address orthogonal concerns (schema parity vs goal-vs-checklist verification); merging would lose specificity.
- **Summary clarity**: both prescribed lessons' index summaries proved adequately self-explanatory in this application — no rewrite warranted.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by the task-creation-result handoff (task author intent) compared against actual execution outcomes.

### Task Design Assessment

For `e2e-4-1`, judged against `task-creation-result.md`:

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended — a five-element contract documented in a SKILL.md, a routes.md entry under `## Execution`, no scope creep into Phase 5 implementation. The five-element enumeration in `route-contract.md` was the load-bearing element; the generator's Acceptance Reasoning maps each element to a named SKILL.md heading with sub-elements, exactly as the task-creation reasoning predicted ("...makes the contract machine-checkable AND maps directly into the Acceptance Reasoning section the evaluator's Phase A reads").
- **Prompt issues**: Two minor friction items surfaced (mkdir-before-Write for new subdirectories; the project-plan.md offset+limit read pattern). Both are general prompt-design improvements rather than this prompt's failures specifically. The evaluator friction (working-directory prefix omitted on first batch) is also a general prompt-design concern.
- **Template catalogue usage**: `skill-implementation.md` adapted cleanly for this task. The adaptation strips skill-implementation's corpus-authoring guidance (per-framework coverage maps, generic-attribution greps) and adds task-specific directives (Cross-Source Schema Parity directive, five-element contract enumeration, Out-of-Scope guard, Routes-Index Registration sub-task). The adaptation pattern reproduces a recipe that may be worth promoting — see Pattern Observations and Recommendation 1 below.
- **Validations accuracy**: `validations: []` is correct. Type-check is excluded (no TypeScript), lint is excluded (no markdown linter configured), test is excluded (no automated SKILL.md content test), build is excluded (markdown does not affect Vite output), browser is excluded (no UI surface), php-test is excluded (no PHP). The verification burden shifts entirely to the evaluator's structural / pattern-parity / qualitative / acceptance-audit phases, which the markdown-only evaluator handled cleanly.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| `e2e-4-1` | `templates/base/standard-pipeline.yaml` | `skill-implementation.md` adapted with: Cross-Source Schema Parity directive (ten identifiers); five-element contract enumeration; `predecessor-briefing.md` + `route-contract.md` as separate static context files; Out-of-Scope guard listing six patterns the generator must NOT do; Routes-Index Registration sub-task with `ls` predecessor-artefact check. `prompt-markdown-only.md` adapted with: Phase Po explicitly skipped (rationale: project-bound praxis content); Phase A enabled (acceptance-criteria + enumerable contract); Phase Q tuned for trigger-phrase discrimination, out-of-scope creep detection, ten-identifier verbatim grep; Phase S routes.md placement check. `documentation/standard.md` adapted with: phase-advancement rule (do NOT advance past 4 — Phase 4 closes when e2e-4-review passes); Step 3a no-op directive (Phase 4 does not validate any A-row); diagram evaluation note for `architecture/validation-flow.md`. | None — adaptations are strictly additive (stripping skill-implementation's corpus-authoring guidance, layering on praxis-route-authoring specifics). |

### Pattern Observations

- **Customisation candidates**:
  - The Cross-Source Schema Parity directive in `skill-implementation.md` adapted with a verbatim-quoting predecessor briefing (layer 2) and an evaluator confirmatory grep (layer 3) is the same recipe surfacing across multiple specs. The pattern is worth promoting into `skill-implementation.md` as a first-class section. See Recommendation 1.
  - The Phase Po skip in `evaluator/prompt-markdown-only.md` with explicit rationale ("the deliverable is project-bound praxis-framework content AT this project FOR this project") is a context-specific exception to the standard `three-layered-portability-discipline`. The skip rationale is auditable at the phase review (this review confirmed the SKILL.md is densely project-bound: `wp-component-editor`, `make up`, `make isAccessible`, `site/web/app/`, `tests/e2e/`, the project-root path `/data/projects/wp-component-editor/`). The pattern — "skip Phase Po with rationale when content is project-bound by design" — is worth capturing as a template note. See Recommendation 2.
- **Context removal candidates**: None observed. Both static context files (`predecessor-briefing.md`, `route-contract.md`) were used by the generator (per `generator-result-1.md`) and corresponded to distinct disciplines (canonical-source quoting vs acceptance-criteria enumeration). Combining them — as the task-creation reasoning explicitly considered and rejected — would have collapsed the two disciplines.
- **Optional step candidates**: None. The pipeline ran sequentially: generator → evaluator → documentation, all required.
- **Handoff format candidates**: The Acceptance Reasoning section in `generator-result-1.md` followed the template precisely (one bullet cluster per element, each cluster naming SKILL.md heading + sub-elements + cross-source parity claim). No format friction reported by the evaluator.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: Promote the Cross-Source Schema Parity directive into a first-class section of the template (currently it is layered on per-task as an adaptation). The section should specify: (1) the prompt directive identifying the schema-overlap surface; (2) the requirement to produce a `predecessor-briefing.md`-style static context file quoting canonical text verbatim; (3) the requirement that the generator's Acceptance Reasoning section per-element name a cross-source parity claim where applicable.
- **Evidence**: `e2e-4-1` adapted `skill-implementation.md` by injecting this directive, and the result was zero schema drift on first iteration across ten identifiers. The same pattern has surfaced across at least three prior specs in this project (per `cross-source-schema-parity` lesson's Validation paragraph: discovery-framework Phase 4, Phase 5 sibling replications, Phase 6 retrospective, Phase 7 synthesis). The pattern reproduces cleanly enough across diverse skill shapes to warrant first-class template status rather than per-task re-derivation.
- **Rationale**: First-class template status reduces task-author overhead (no need to re-derive the directive structure for each new skill-implementation task), shortens the gap between lesson formulation and template enforcement, and makes the discipline visible by structure rather than by careful prompt-author reading.

**Recommendation 2** (priority: low)

- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change**: Add a "Phase Po Skip Rationale" template note covering: (1) when to skip Phase Po (deliverable is project-bound by design — typically `.frameworks/<framework>/` content authored AT a project FOR that project's workflow); (2) what the rationale clause must explicitly state for reviewer auditability; (3) the alternative (config-reference externalisation against `.context/praxis/config/commands.json`) the human can mandate at phase review if the project-bound framing is disputed.
- **Evidence**: `e2e-4-1`'s evaluator prompt skipped Phase Po with documented rationale, and this review confirmed the rationale is auditable (the SKILL.md is densely project-bound: `make up SITE=free`, `make isAccessible`, `tests/e2e/...`, `site/web/app/...`, the absolute `/data/projects/wp-component-editor/` working-directory anchor, and the seven verification-command bullets all reference this project's filesystem layout). Running the standard portability grep would have surfaced dozens of expected hits.
- **Rationale**: Capturing the skip pattern as a template note (rather than ad-hoc rationale per task) makes the exception auditable, keeps reviewers from re-deriving whether the skip is warranted on each new task, and surfaces the "if the project-bound framing is disputed, externalise into config-references" forward-debt option as a structured choice rather than a buried concern.

**Recommendation 3** (priority: low)

- **Template**: `.context/praxis/templates/skill-frontmatter-conventions.md` (NEW catalogue note — to be authored)
- **Change**: Author a small catalogue note documenting argument-hint conventions across praxis routes. The current state: `work-next` and `create-plan` use `<spec-path>` (angle brackets, single required argument); `run-e2e` uses `[suite] [env]` (square brackets, two optional arguments); `create-next-task` uses `<spec-path>`; the `init` route presumably has no argument-hint or a different shape. The note should codify: angles for required, squares for optional; multi-argument is acceptable when the route's dispatch surface naturally takes more than one argument; the routing-protocol matches user phrases against the `description:` field, so argument-hint is informational guidance for the human invoker rather than a routing constraint.
- **Evidence**: `e2e-4-1`'s task-creation reasoning explicitly flagged this as a Section 3 candidate ("the e2e-4-review reviewer may flag the inconsistency as a Section 3 catalogue recommendation (a templates/route-frontmatter conventions file)"), and the inconsistency surfaced at this review.
- **Rationale**: The current per-route variation is not strictly a problem (each route's argument-hint is correct for its own dispatch surface), but a small catalogue note prevents future praxis-route authors from re-deriving the convention and gives reviewers a single source to check argument-hint syntax against. Low priority because no current route is broken.

**Recommendation 4** (priority: low — forward-debt only)

- **Template**: `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: If a future review challenges the Phase Po skip and mandates project-portability for praxis routes, add an "Externalise Project Identifiers via Config Lookup" directive to the template. The directive would require the generator to write project-bound identifiers as config-references against `.context/praxis/config/commands.json` (e.g., `{{ commands.docker.up_free }}` rather than literal `make up SITE=free`).
- **Evidence**: This review confirms the e2e-4-1 SKILL.md as-shipped is acceptable under the project-bound framing (see Phase Po Skip Audit in the appendix). The recommendation is captured here as forward-debt, NOT as a current finding — the e2e-4-review pass should not retroactively reverse the project-bound framing decision.
- **Rationale**: Codifying the externalisation pattern as a template directive (gated on the human's project-portability mandate) gives a structured path for future reviews to escalate "praxis-route should be portable" without re-deriving the externalisation pattern.

---

## Phase 4-Specific Analyses

This appendix covers Phase-4-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-deliverable verifications and rationale audits.

### Cross-Source Schema Parity Audit

The ten-identifier table from the prompt's Phase-Specific Focus Areas section, with `rg -F` results re-run at review time as defence-in-depth against any drift since evaluator-time:

| Identifier | SKILL.md hits | Canonical source hits | Status |
|---|---|---|---|
| `setup-free` | 2+ (Default behaviour para; pin sentence) | `playwright.config.ts:12` (`name: 'setup-free'`) + 2 `dependencies: ['setup-free']` | parity |
| `setup-premium` | 2+ (Default behaviour para; pin sentence) | `playwright.config.ts:20` (`name: 'setup-premium'`) + 2 `dependencies: ['setup-premium']` | parity |
| `kitchen-sink-free` | 6+ (suite selector table; default para; interaction matrix; CLI examples; pin sentence; Header sub-element example) | `playwright.config.ts:28` (`name: 'kitchen-sink-free'`) | parity |
| `kitchen-sink-premium` | 5+ (suite selector table; default para; interaction matrix; CLI examples; pin sentence) | `playwright.config.ts:37` (`name: 'kitchen-sink-premium'`) | parity |
| `spot-check-free` | 5+ (suite selector table; default para; interaction matrix; CLI examples; pin sentence) | `playwright.config.ts:46` (`name: 'spot-check-free'`) | parity |
| `spot-check-premium` | 5+ (suite selector table; default para; interaction matrix; CLI examples; pin sentence) | `playwright.config.ts:55` (`name: 'spot-check-premium'`) | parity |
| `WCE_E2E_FIXTURES` | 2 (Cleanup Contract normal-cleanup item; pin sentence) | `tests/e2e/shared/global-setup.ts:97` (`process.env['WCE_E2E_FIXTURES'] = '1'`) + `global-teardown.ts:29` (`delete process.env['WCE_E2E_FIXTURES']`) + multiple comment references | parity |
| `WCE_E2E_FIXTURES_PATH` | 2 (Cleanup Contract normal-cleanup item; pin sentence) | `global-setup.ts:98` (`process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH`) + `global-teardown.ts:30` (`delete process.env['WCE_E2E_FIXTURES_PATH']`) | parity |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | 1 (Cleanup Contract source-path reference) | `global-setup.ts:9` (`MU_PLUGIN_SOURCE = path.join(PROJECT_ROOT, 'tests/e2e/mu-plugin/wce-e2e-fixtures.php')`) | parity |
| `site/web/app/mu-plugins/wce-e2e-fixtures.php` | 4 (Cleanup Contract: normal-cleanup item, source-vs-runtime para, crash-cleanup removal item, verification-command implicit) | `global-setup.ts:10` + `global-teardown.ts:8` (both define `MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/wce-e2e-fixtures.php')`) | parity |

All ten identifiers verified at review time. No drift. The three-layered cross-source-parity defence held cleanly across the full audit cycle (generator authoring → evaluator confirmatory grep → review defence-in-depth grep).

### Routes-Index Integration Verification

- **H2 group**: `## Execution` — confirmed at `.frameworks/praxis/routes.md:17`. Entry at line 25 lives under this group (not under `## Maintenance` at line 27, not under `## Reflection` at line 39, not in a new group).
- **Position within group**: Line 25, after `work-next` (line 23) and before `## Maintenance` (line 27). Peer placement, not subordinated.
- **Link target existence**: `ls .frameworks/praxis/routes/run-e2e/SKILL.md` returns the file path. The link `[run-e2e](routes/run-e2e/SKILL.md)` resolves correctly. No dangling link.
- **Entry shape parity with `work-next`**: Both entries follow `- [<name>](routes/<name>/SKILL.md) — <one-paragraph description with Use-when clause and Trigger phrases clause>`. Em-dash separator present. Trigger phrases enumerated inline (run-e2e: 7 phrases; work-next: 5 phrases). Both meet the "minimum 4" contract requirement.

All four checks pass.

### Trigger-Phrase Discrimination Audit

**SKILL.md frontmatter `description:` field** (line 3, the natural-language summary):

> Run the automated end-to-end Playwright suite against the free and/or premium Docker sites and triage the results. Use when you want to validate a completed feature against real WordPress, check for regressions after a task lands, or run a targeted spot-check without loading the full task pipeline. Accepts optional suite and environment arguments; defaults to all suites against both environments when neither is specified. Trigger phrases: "run e2e", "run end-to-end tests", "run the tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions".

**routes.md `Trigger phrases:` clause** (line 25, end of entry):

> ...Trigger phrases: "run e2e", "run end-to-end tests", "run the tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions".

The two trigger lists are byte-identical — seven phrases each. Frontmatter and routes-index trigger sets are in sync.

**Collision check against existing routes**:

- `work-next` trigger phrases: "work next", "run next task", "start working", "continue working", "pick up where we left off". None overlap with run-e2e's seven. A user typing "work next" never plausibly hits "run e2e", and vice versa for the unambiguous E2E phrases. **No collision.**
- `create-next-task` trigger phrases: "create next task", "author task prompts", "set up the task folder". None overlap. **No collision.**
- `manage-tasks` trigger phrases: "what's the next task", "mark task X as passed", etc. None overlap. **No collision.**
- `create-spec`/`create-plan`/`create-tasks` trigger phrases: all `create*`-prefixed, none overlap with E2E phrases. **No collision.**
- `manage-progress`/`review-progress`/`review-spec`/`pause`/`compact-lessons`/`generate-diagram`/`mermaid-diagram`/`init` trigger phrases: none overlap. **No collision.**

**The watch item — "run the tests"**: This phrase is currently held only by run-e2e. No competing route claims it. However, "run the tests" is generic enough that a future Vitest or PHPUnit route would naturally claim it. The other six phrases in the run-e2e set already cover the E2E intent unambiguously. See L1 in Section 1 for the recommendation.

**Status**: Audit PASS. No current collisions. The forward-looking watch item on "run the tests" is captured as a Low finding, not a hard collision.

### Phase Po Skip Audit

**Project-identifier density in the SKILL.md**: high. A directed grep against expected project-bound identifiers returns:

- `wp-component-editor` — 1 hit (`/data/projects/wp-component-editor/` in the Working Directory section).
- `make up` — 1 hit (line 72: `make up SITE=free`, `make up SITE=premium`, `make up-all` in the Prerequisites paragraph).
- `make isAccessible` — 1 hit (line 72).
- `site/web/app/...` — 11+ hits (mu-plugins, themes, plugins paths in the Cleanup Contract section).
- `tests/e2e/...` — 5+ hits (mu-plugin source path, test-results path).
- WordPress domains (`*.tom-hopkins.com`) — 0 hits in the SKILL.md (the actual domains live in `playwright.config.ts:projects[].use.baseURL` and are referenced indirectly through the Playwright project names).

**Project-bound framing soundness**: The SKILL.md is densely project-bound by design. The dispatch contract names this project's Playwright project topology (six project names from `playwright.config.ts`), this project's mu-plugin paths (`tests/e2e/mu-plugin/...` source, `site/web/app/mu-plugins/...` runtime), this project's env vars (`WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`), and this project's `make` targets (`make up`, `make isAccessible`). Running the standard portability grep would surface dozens of expected hits, drowning real findings.

**Verdict**: The Phase Po skip was warranted. The framing is sound: this is praxis-framework content authored AT this project FOR this project's `run-e2e` workflow, not an attempt at portable infrastructure. The skip rationale was documented explicitly in the evaluator prompt (per `task-creation-result.md`), and this review confirms the rationale is auditable.

**Forward-debt note**: If a future review (not e2e-4-review) decides praxis routes should be project-portable across projects (e.g., to enable a `run-e2e` route to ship as a praxis-framework default), the externalisation path is to replace literal identifiers with config-references against `.context/praxis/config/commands.json`. This is captured as Recommendation 4 in Section 3 — forward-debt only, NOT a current finding.

### Phase 5 Readiness

Brief assessment of whether `e2e-5-1` (`triage-summariser.ts` implementation) can begin cleanly against this SKILL.md:

- **Seven-section report contract**: The `## Triage Summariser Report Shape` section (lines 76–98) names all seven sections in order (Header, Failed step, Recent actions, Console, Network, Screenshots, DOM snippet) with per-section data sources (`pwtrace summary`, `pwtrace show`, `pwtrace step`) and per-section field listings (Header: project, spec, test_title, status, duration_ms, retry_count; Failed step: action, selector, error_message, stack_trace_pointer; etc.). A Phase 5 implementer reading this section knows exactly what each section's JSON keys should look like, what each section's data source command is, and the order the sections must appear in. The pin sentence at line 96 anchors the schema against `spec.md` Data Models. **Phase 5 can begin against this contract without re-deriving from spec.md.**
- **Six Playwright project names**: discoverable via the Dispatch Arguments section's interaction matrix (lines 38–44) and the pin sentence at line 46 anchoring against `playwright.config.ts:projects[].name`. Stable.
- **Cleanup contract specificity**: The `## Cleanup Contract` section is specific enough that a Phase 5 implementer (or AI cleanup subagent) can act on it without re-deriving from spec.md. Crash-cleanup contract names exact paths to remove (`site/web/app/mu-plugins/wce-e2e-fixtures.php`, `tests/e2e/test-results/`, `playwright/.auth/free.json`, `playwright/.auth/premium.json`) and exact paths to NOT remove (`site/web/app/themes/`, `src/`, `site/web/app/plugins/`, anything outside the named paths).

**Pre-emptive concern for Phase 5**: The seven-section shape names sections and data sources but does not pin which specific `pwtrace` JSON keys map to each section's fields. For example, Element 2 says "Failed step — the `action` (e.g., `click`, `fill`, `waitForSelector`), `selector` (the locator string), `error_message`, and `stack_trace_pointer`". The actual `pwtrace` `summary --format json` output may use different key names (e.g., `actionName` vs `action`, `errorMessage` vs `error_message`). If the keys differ, Phase 5 will need to choose between (a) updating the SKILL.md's per-section field listings to match `pwtrace` keys, or (b) renaming `pwtrace`-output keys to match the SKILL.md's stated field names in the implementation. Either is acceptable per the contract; the `e2e-5-2` task explicitly addresses "Integrate triage-summariser into run-e2e SKILL.md + scope-change-vs-regression heuristic prose", so a SKILL.md update at e2e-5-2 is the natural place to land any required key-name reconciliation.

This is captured here as a Phase 5 forward-look, NOT as a Phase 4 finding. The Phase 4 contract is internally consistent and complete enough for Phase 5 to begin.

---

## Recommendation: APPROVE

Phase 4 ships a clean, well-scoped, single-task implementation that lands exactly what the spec's Praxis Route requirements (lines 129–136 of `spec.md`) demand. The five-element contract is enumerable; the ten cross-source identifiers verify verbatim in both directions; the routes-index registration is correctly placed; the trigger-phrase set discriminates from `work-next` cleanly; the Phase Po skip rationale is auditable. The two Low findings (L1: "run the tests" generic phrase; L2: default-behaviour rationale could acknowledge wall-clock cost) do not block phase closure — both are forward-looking polish items that can be addressed at any time without affecting Phase 5's ability to begin cleanly against this contract.

The Section 2 lesson assessment finds `cross-source-schema-parity` (weight 5) and `acceptance-criteria` (weight 4) both held cleanly at this Phase 4 application, with no weight or summary changes warranted and no new lessons recommended from this phase. Section 3's four template-catalogue recommendations (Cross-Source Schema Parity directive promotion, Phase Po skip rationale template note, praxis-route argument-hint conventions catalogue, externalisation forward-debt) are all forward-improvement candidates — none are blockers for Phase 4 closure.

Phase 5 (`e2e-5-1`: `triage-summariser.ts` implementation; `e2e-5-2`: integrate triage-summariser into run-e2e SKILL.md + heuristic prose) can begin against this contract without re-deriving anything from `spec.md`.
