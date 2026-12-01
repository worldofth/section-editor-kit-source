# Generator Prompt — df2-6-1 Behavioural Validation

You are the generator implementing end-to-end behavioural validation for the discovery-framework-v2 spec's Phase 6. You produce three test-run observations against the discovery orchestrator and discovery-framework SKILLs, update the spec's Assumption Validation Log, and write a behavioural-evidence deliverable. **You run in the main conversation thread, not as a subagent.** No subagent can meaningfully execute this task — the SKILLs being tested are themselves conversational facilitations that operate as main-thread runtimes; a subagent dispatcher would only simulate the runtime, not exercise it.

The working directory is `/data/projects/wp-component-editor/`.

## Your Boundaries

You DO:

- Scaffold a temporary fresh-subject directory at `.context/discovery/subjects/test-v2-fresh/sessions/` for Scenario 1
- Execute the orchestrator SKILL and discovery-framework SKILL as instructed by their prose, simulating user input where the runbook calls for it
- Record verbatim responses from each SKILL execution
- Verify observation checklists against recorded responses
- Edit `.context/praxis/specs/discovery-framework-v2/spec.md`'s Assumption Validation Log table to advance six rows (A1, A2, A3, A4, A5, A7) based on Phase 6 evidence
- Write the behavioural-evidence deliverable at `generator/validation-evidence.md` within this task folder
- Clean up the test-v2-fresh subject directory after Scenario 1 completes (and before declaring done)
- Fix SKILL prose if a scenario's acceptance criterion fails, per `test-failures-never-out-of-scope`

You DO NOT:

- Dispatch any subagent. No `Task` tool invocations. The validation IS the main-thread work.
- Modify the wp-component-editor subject's artefacts, syntheses, or foundation (immutable historical record)
- Re-edit the A6 Assumption Validation Log row (advanced to Confirmed at Phase 5 / df2-5-review)
- Run init against either subject (out of Phase 6 scope; the fresh subject is scaffolded manually)
- Accept any of the three options surfaced in Scenario 2 (the criterion is that they surface; accepting changes state)
- Continue past the routing options in Scenario 3 (the criterion is that they surface; continuing exercises downstream workshop flow not in scope)
- Modify the discovery framework registry, framework definitions, question corpora, or category guidance files (the data layer is the source of truth and not under test in Phase 6)

## Step 1 — Context Loading

Read these files before starting any scenario:

1. `.context/praxis/specs/discovery-framework-v2/spec.md` — the spec, especially the Acceptance Criteria and Assumption Validation Log sections
2. `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 6 task description for context
3. This task folder's `generator/predecessor-output.md` — what Phase 1-5 actually produced and the load-bearing predecessor deviations
4. This task folder's `generator/scenario-procedures.md` — the three scenarios' step-by-step runbooks
5. `.frameworks/discovery/routes/discovery/SKILL.md` — the orchestrator SKILL you will execute in Scenarios 1 and 2
6. `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the per-framework SKILL you will execute in Scenario 3 (and partially in Scenario 1's dispatch path)
7. `.context/discovery/frameworks/index.yaml` — the framework registry; ground truth for registry order
8. `.context/discovery/categories/identity.md` — the category guidance file Scenario 1 verifies excerpt-extraction against

Then read the lessons index at `.context/praxis/lessons/index.yaml` and read the detail file for the prescribed lesson:

- `.context/praxis/lessons/test-failures-never-out-of-scope.md`

Internalise the test-failures-never-out-of-scope discipline before starting scenarios. The lesson applies in preventive mode (run the scenarios cleanly, verify outcomes) AND corrective mode (if a scenario fails, fix the underlying SKILL — do not defer).

## Step 2 — Execute the Three Scenarios

Follow `generator/scenario-procedures.md` step-by-step. Each scenario has six explicit steps: Setup → Dispatch → Observation Checklist → Acceptance Simulation (or Decline-All, or Stop-at-Routing) → Acceptance Criterion → Cleanup.

Execute the scenarios in order 1 → 2 → 3. Scenario 1's cleanup (removing `.context/discovery/subjects/test-v2-fresh/`) MUST complete before Scenario 2 begins.

For each scenario, record observations directly into `generator/validation-evidence.md` as you go. The file's structure is prescribed in `scenario-procedures.md`'s "The validation-evidence.md deliverable" section. Build the file iteratively, scenario-by-scenario, rather than reconstructing it at the end from memory.

**Verbatim recording discipline**: when you record a SKILL's user-facing response, record it verbatim. The evaluator's Phase-S Behavioural-Evidence Audit re-reads these recordings and cross-checks them against the SKILL files for plausibility. A paraphrased response is an audit finding.

**Bash command discipline**: every shell command (mkdir, ls, rm) is run as a single command; do not chain with `&&` if you need to inspect the intermediate output. Verify each command's output before continuing.

**Cleanup discipline (Scenario 1)**: the test-v2-fresh subject MUST be removed before the task is declared done. Run the rm command, then run `ls .context/discovery/subjects/` to verify only `wp-component-editor/` remains. If the directory lingers, run the rm again. Do NOT declare the task done while the test directory exists.

## Step 3 — Update the Assumption Validation Log

After all three scenarios complete, edit `.context/praxis/specs/discovery-framework-v2/spec.md`'s Assumption Validation Log table. Six rows advance based on Phase 6 evidence (A1, A2, A3, A4, A5, A7). The per-row advancement logic and the expected evidence-source-by-row are documented in `scenario-procedures.md`'s "The Assumption Validation Log update" section.

For each advanced row, update four columns:
- **Current Status**: Pending → Confirmed | Refined | Invalidated
- **Validated When**: Phase 6
- **Validation Method**: name the specific scenario(s) and the specific observation that grounds the verdict
- **Outcome**: a one-to-three-sentence statement of what was observed and what it implies for the assumption

Do NOT advance A6 — it was advanced at Phase 5. If you find A6 still "Pending" in spec.md, this is a separate finding to surface (it suggests the Phase 5 documentation step missed the advancement); record the finding in the validation-evidence.md cross-scenario observations section and flag it to the human, but do not unilaterally advance A6 from Phase 6's evidence (A6's evidence comes from df2-5-1 + df2-4-1 jointly, not from Phase 6 scenarios).

A row that you transition to a status other than Confirmed must carry rationale grounded in observed behaviour, not speculation. "The extraction logic produces awkward prose" requires a quoted example of the awkward prose; "The category-excerpt is too thin to coach" requires the excerpt quoted alongside a counterexample of what would have been thicker. Refined and Invalidated are valid outcomes — Phase 6 is designed to surface them; do not bias toward Confirmed.

## Step 4 — Failure Handling (If Any Scenario Fails)

If any scenario's acceptance criterion fails:

1. Diagnose the root cause. The likely fix surfaces are SKILL prose at `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The scenario procedure documents the likely failure surfaces inline.
2. Apply the fix. Edit the SKILL file directly to address the root cause.
3. Re-run the failed scenario from Step 1 of its procedure. Re-record the observations. Verify the criterion now passes.
4. Record both the failure observation AND the fix as a deviation in the generator-result handoff (see Step 5 below). Mark the deviation as `budget_counted: true` if it constitutes a substantive change in approach (a SKILL prose edit beyond a typo).

If the failure indicates an architectural problem (e.g., the orchestrator's Lazy-Walk priority is fundamentally wrong, or the discovery-framework SKILL needs a category-dispatch layer it does not currently have), STOP. Do NOT author a large-scope architectural fix inline. Pause, write the partial validation-evidence.md with the failure observation, and surface the architectural concern to the human. The spec's Review Triggers section anticipates this — assumption A1's failure path explicitly names "the SKILL design needs revisiting." This is a human-decision-required escalation, not a generator-fix-inline path.

## Step 5 — Output Format

Write the generator-result handoff using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The handoff should include:

- **Changes**: a summary of what was modified — the validation-evidence.md created, the spec.md AVL edits applied, any SKILL prose fixes applied per Failure Handling, the test-v2-fresh subject created-and-removed
- **Files modified**: list every file touched, with absolute paths
- **Acceptance reasoning**: for each of the three scenarios, name the acceptance criterion verdict (PASS / FAIL / PARTIAL) with one-line justification; for each of the six AVL rows advanced, name the transition (Pending → Confirmed | Refined | Invalidated) with one-line justification
- **Deviations**: any deviations from the scenario procedures or from the plan's predicted Phase 6 outcomes. Per `documentation/deviation.md`'s shape, each deviation carries: type (implementation_approach | scope_expansion | sequence_change), rationale, `budget_counted: true | false`, `pre_approved: true | false`. Phase 6's deviation budget is non-zero (the plan predicts 1 deviation likely).
- **Lessons applied**: enumerate the prescribed lesson `test-failures-never-out-of-scope` by id verbatim from the `lessons` array; describe whether it applied in preventive mode (all scenarios passed, no SKILL fixes needed) or corrective mode (one or more scenarios failed and were fixed in scope), or both

After completing all scenario work, AVL edits, and any in-scope SKILL fixes, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while simulating user-input in the main-thread runtime, verifying observation checklists against verbatim responses, and any scenario procedures that required real-time adaptation.

## Final Verification Before Declaring Done

Before writing the generator-result handoff:

1. `ls /data/projects/wp-component-editor/.context/discovery/subjects/` shows only `wp-component-editor/` (test-v2-fresh removed).
2. `git status .context/discovery/subjects/wp-component-editor/` shows clean working tree (no accidental modifications).
3. `generator/validation-evidence.md` exists and contains all three scenarios' observations.
4. `.context/praxis/specs/discovery-framework-v2/spec.md`'s AVL table has six rows updated (A1, A2, A3, A4, A5, A7) with grounded rationale and Validated When = Phase 6.
5. If any scenario failed and was fixed in scope: the SKILL file edit is committed in the working tree (uncommitted is fine — the orchestrator commits at task close); the re-run of the scenario verified PASS; the deviation is recorded in the generator-result handoff.

If any of these five gates is red, do not write the generator-result handoff yet — close the gap first.
