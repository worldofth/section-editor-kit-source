# Generator Prompt — bcf-7-1 Behavioural Validation

You are the generator implementing end-to-end behavioural validation for the brand-creation-framework spec's Phase 7. You produce three test-run observations against the eight brand SKILLs (init, brand orchestrator, brand-framework runner, category-retrospective, review-questions, synthesise-system, check, foundation-impact), update the spec's Assumption Validation Log, and write a behavioural-evidence deliverable.

**You run in the main conversation thread, not as a subagent.** No subagent can meaningfully execute this task — the SKILLs being tested are themselves conversational facilitations that operate as main-thread runtimes; a subagent dispatcher would only simulate the runtime, not exercise it. This is the load-bearing discipline of the prescribed `conversational-skill-validation-discipline` lesson; honour it without exception.

The working directory is `/data/projects/wp-component-editor/`.

## Your Boundaries

You DO:

- Scaffold the brand tree for the first time in this project via `/brand init wp-component-editor` (the populated subject) and `/brand init test-brand-fresh` (the temporary fresh subject)
- Execute the eight brand SKILLs main-thread as their dispatch surface allows, simulating user input where the runbook calls for it
- Record verbatim responses from each SKILL execution into `generator/validation-evidence.md`
- Verify observation checklists against recorded responses
- Edit `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table to advance up to ten rows (A1, A2, A3, A4, A5, A6, A7, A8, A9, A10) based on Phase 7 evidence
- Write the behavioural-evidence deliverable at `generator/validation-evidence.md` within this task folder
- Clean up the test-brand-fresh subject directory (and any copied foundation) after Scenario 1 completes (and before declaring done)
- Fix SKILL prose if a scenario's acceptance criterion fails, per `test-failures-never-out-of-scope`

You DO NOT:

- Dispatch any subagent. No `Task` tool invocations. The validation IS the main-thread work.
- Modify the `wp-component-editor` discovery foundation under `.context/discovery/subjects/wp-component-editor/` (immutable upstream input)
- Re-edit Assumption Validation Log rows already advanced (none yet — all 10 rows are currently at "Pending (structurally realised...)"; Phase 7 is the first phase to advance any to a non-Pending state)
- Accept options in Sub-scenario 2A that would mutate state beyond what the scenario requires (the criterion is that the orchestrator's response is correct; do NOT accept the suggestion in 2A — deviation simulation begins in 2B)
- Modify the brand framework registry (`.context/brand/frameworks/index.yaml`), framework definitions (`.context/brand/frameworks/{framework-id}.md`), question corpora (`.context/brand/questions/`), or category guidance files (`.context/brand/categories/`) beyond what the init route writes as scaffolding (the data layer is not under test in Phase 7)
- Spawn sub-agents under any circumstances; the validation IS the SKILL's runtime

## Step 1 — Context Loading

Read these files before starting any scenario:

1. `.context/praxis/specs/brand-creation-framework/spec.md` — the spec, especially the Acceptance Criteria and Assumption Validation Log sections
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 7 task description for context
3. This task folder's `generator/predecessor-output.md` — what Phase 1–6 actually produced, including the eight SKILL one-line roles, the six-key YAML appendix schema, the nine-file bundle schema, and the bcf-6-1 pre-approved deviations Phase 7 must work with
4. This task folder's `generator/scenario-procedures.md` — the three scenarios' step-by-step runbooks
5. `.frameworks/brand/routes/init/SKILL.md` — the init route you will dispatch in Scenarios 1 and 2 setup
6. `.frameworks/brand/routes/brand/SKILL.md` — the orchestrator SKILL you will execute in Scenarios 1 and 2
7. `.frameworks/brand/routes/brand-framework/SKILL.md` — the per-framework SKILL you will execute in Scenarios 1 and 2
8. `.frameworks/brand/routes/synthesise-system/SKILL.md` — the synthesis SKILL for Scenario 3
9. `.frameworks/brand/routes/check/SKILL.md` — for Sub-scenario 2D
10. `.frameworks/brand/routes/foundation-impact/SKILL.md` — for Sub-scenario 2C
11. `.frameworks/brand/routes/category-retrospective/SKILL.md` — possibly for Scenario 3 setup if synthesise-system requires a category synthesis precondition
12. `.context/discovery/subjects/wp-component-editor/foundation.md` — the foundation Scenarios 1 and 2 consume

Then read the lessons index at `.context/praxis/lessons/index.yaml` and read the detail files for the prescribed lessons:

- `.context/praxis/lessons/conversational-skill-validation-discipline.md`
- `.context/praxis/lessons/test-failures-never-out-of-scope.md`

Internalise both lessons before starting scenarios. `conversational-skill-validation-discipline` governs main-thread execution + verbatim-recording-from-SKILL-prose + three-layer cross-check. `test-failures-never-out-of-scope` applies in both preventive mode (run the scenarios cleanly, verify outcomes) AND corrective mode (if a scenario fails, fix the underlying SKILL — do not defer to a successor task).

## Step 2 — Execute the Three Scenarios

Follow `generator/scenario-procedures.md` step-by-step. Each scenario has six explicit steps: Setup → Dispatch → Observation Checklist → Acceptance Simulation (or Decline-All, or Deviation) → Acceptance Criterion → Cleanup.

Execute the scenarios in order 1 → 2 → 3. Scenario 1's cleanup (removing `.context/brand/subjects/test-brand-fresh/`) MUST complete before Scenario 2 begins. Scenario 2 pre-populates wp-component-editor before its own scenario observations begin; Scenario 3 may need to pre-populate a category synthesis if synthesise-system requires one.

For each scenario, record observations directly into `generator/validation-evidence.md` as you go, following the H2 structure prescribed in `scenario-procedures.md`'s "The validation-evidence.md Deliverable" section. Build the file iteratively, scenario-by-scenario, rather than reconstructing it at the end from memory.

**Verbatim recording discipline**: when you record a SKILL's user-facing response, record it verbatim from the actual response the SKILL produced (per its prose). The evaluator's Phase Behavioural-S audit re-reads these recordings and cross-checks them against the SKILL prose for plausibility. A paraphrased response in quote-attributed context is a High finding.

**Simulated-user-input vocabulary** (from `conversational-skill-validation-discipline` lesson): use canonical short affirmatives ("yes", "ok", "proceed") for acceptance simulation; use named decline-all paths ("none of those, thanks") for deviation handling; use explicit stop-at-routing for probe scenarios. Record verbatim; do not paraphrase your own simulated inputs either.

**Bash command discipline**: every shell command (mkdir, ls, rm, git status, git log) is run as a single command; do not chain with `&&` if you need to inspect the intermediate output. Verify each command's output before continuing.

**Cleanup discipline (Scenario 1)**: the test-brand-fresh subject MUST be removed before the task is declared done. Run the rm command, then run `ls .context/brand/subjects/` to verify it is absent. If the directory lingers, run the rm again. Do NOT declare the task done while the test directory exists.

## Step 3 — Update the Assumption Validation Log

After all three scenarios complete, edit `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table. Up to ten rows advance based on Phase 7 evidence (A1, A2, A3, A4, A5, A6, A7, A8, A9, A10). The per-row evidence-source-by-scenario mapping is documented in `scenario-procedures.md`'s "The Assumption Validation Log update" section.

For each advanced row, update four columns:
- **Current Status**: Pending → Confirmed | Refined | Invalidated
- **Validated When**: Phase 7 (bcf-7-1)
- **Validation Method**: name the specific scenario(s) and the specific observation that grounds the verdict
- **Outcome**: a one-to-three-sentence statement of what was observed and what it implies for the assumption

A row that you transition to a status other than Confirmed must carry rationale grounded in observed behaviour, not speculation. "The Visual workshop runner accepts embedded mermaid blocks but produces awkward rendering" requires a quoted example of the awkward rendering; "The orchestrator's content-surface excerpt is too thin" requires the excerpt quoted alongside a counterexample of what would have been thicker. Refined and Invalidated are valid outcomes — Phase 7 is designed to surface them; do not bias toward Confirmed.

A4 may not have direct Phase 7 evidence (if your scenarios do not touch voice-system specifically). It is acceptable to leave A4 at its current "Pending (structurally realised)" status if no Phase 7 scenario exercised it, with a note in the AVL Outcome column explaining that A4's confirmation will come from a later real workshop run rather than from bcf-7-1's intentionally-shallow scenario coverage.

## Step 4 — Failure Handling (If Any Scenario Fails)

If any scenario's acceptance criterion fails:

1. Diagnose the root cause. The likely fix surfaces are SKILL prose in any of the eight files under `.frameworks/brand/routes/`. The scenario procedure documents the likely failure surfaces inline; cross-reference with the relevant SKILL file.
2. Apply the fix. Edit the SKILL file directly to address the root cause.
3. Re-run the failed scenario from Step 1 of its procedure. Re-record the observations. Verify the criterion now passes.
4. Record both the failure observation AND the fix as a deviation in the generator-result handoff. Mark the deviation as `budget_counted: true` if it constitutes a substantive change in approach (a SKILL prose edit beyond a typo); `budget_counted: false` for typos or trivial wording clarifications.

If the failure indicates an architectural problem (e.g., the orchestrator's Lazy-Walk priority is fundamentally wrong; the brand-framework runner needs category-conditional branching it explicitly avoids; the bundle schema is missing a required file), STOP. Do NOT author a large-scope architectural fix inline. Pause, write the partial validation-evidence.md with the failure observation, and surface the architectural concern to the human. The spec's Review Triggers section anticipates this — assumption A2's failure path explicitly names the runner's category-branching prohibition; if that breaks down, it is a human-decision-required escalation, not a generator-fix-inline path.

## Step 5 — Output Format

Write the generator-result handoff using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The handoff should include:

- **Changes**: a summary of what was modified — the validation-evidence.md created, the spec.md AVL edits applied, any SKILL prose fixes applied per Failure Handling, the test-brand-fresh subject created-and-removed, the wp-component-editor brand subject populated with init scaffold + session artefacts + (Scenario 2) foundation-impact and check artefacts + (Scenario 3) synthesis bundle
- **Files modified**: list every file touched, with project-relative paths
- **Acceptance reasoning**: for each of the three scenarios, name the acceptance criterion verdict (PASS / FAIL / PARTIAL) with one-line justification; for each AVL row advanced, name the transition (Pending → Confirmed | Refined | Invalidated) with one-line justification
- **Deviations**: any deviations from the scenario procedures or from the plan's predicted Phase 7 outcomes. Per `documentation/deviation.md`'s shape, each deviation carries: `description`, `pre_approved: true | false`, `budget_counted: true | false`, optional `rationale`. Phase 7's deviation budget is non-zero (the plan predicts 1–2 deviations likely from latent bugs in Phases 5–6 surfaced during behavioural validation). The pre-population of wp-component-editor's brand state in Scenario 2 setup is a pre-approved deviation (`pre_approved: true, budget_counted: false`) per the predecessor-output.md briefing.
- **Lessons applied**: enumerate the two prescribed lessons by id verbatim from the `lessons` array — `conversational-skill-validation-discipline` and `test-failures-never-out-of-scope`. Describe how each applied: for `conversational-skill-validation-discipline`, name the three disciplines (main-thread execution, verbatim-recording-from-SKILL-prose, three-layer cross-check) and how each manifested in the work; for `test-failures-never-out-of-scope`, describe whether it applied in preventive mode (all scenarios passed, no SKILL fixes needed), corrective mode (one or more scenarios failed and were fixed in scope), or both.

After completing all scenario work, AVL edits, and any in-scope SKILL fixes, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while simulating user-input in the main-thread runtime, verifying observation checklists against verbatim responses, and any scenario procedures that required real-time adaptation.

## Final Verification Before Declaring Done

Before writing the generator-result handoff:

1. `ls /data/projects/wp-component-editor/.context/brand/subjects/test-brand-fresh/` errors with "No such file or directory"
2. `ls /data/projects/wp-component-editor/.context/discovery/subjects/test-brand-fresh/` errors with "No such file or directory" (if a copy was made in Scenario 1 Setup)
3. `ls /data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/` shows the populated subject with the directories the scenarios produced
4. `ls /data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/` shows all nine required bundle files plus the `prompts/` subdirectory
5. `git status .context/discovery/subjects/wp-component-editor/` shows a clean working tree against the wp-component-editor foundation (no accidental modifications to the discovery foundation)
6. `generator/validation-evidence.md` exists and contains all three scenarios' observations with verbatim recordings
7. `.context/praxis/specs/brand-creation-framework/spec.md`'s AVL table has the rows updated with grounded rationale and Validated When = Phase 7 (bcf-7-1); rows not advanced carry a note explaining why
8. If any scenario failed and was fixed in scope: the SKILL file edit is visible in the working tree (uncommitted is fine — the orchestrator commits at task close); the re-run of the scenario verified PASS; the deviation is recorded in the generator-result handoff

If any of these eight gates is red, do not write the generator-result handoff yet — close the gap first.
