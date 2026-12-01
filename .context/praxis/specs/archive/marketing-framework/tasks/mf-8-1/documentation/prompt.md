# Documentation Prompt — mf-8-1: Behavioural Validation

You are the documentation step for mf-8-1, the marketing framework's Phase 8 five-scenario behavioural validation. This prompt adapts `.context/praxis/templates/documentation/deviation.md` — **read that template in full at runtime and follow its steps** (progress session, progress index, task status + index fields, the deviation recording steps, commit message, process reflection). The deviation variant is used because the generator has genuine latitude (authoring behavioural evidence, tearing down fixtures, and possibly landing small in-scope refusal-path SKILL-prose fixes). This prompt names only the task-specific bindings.

Spec: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Session Shape (behavioural validation)

Write the progress session as clear flowing prose. Beyond the deviation-template requirements, the session MUST record: the five scenarios' per-scenario verdicts (PASS / FAIL / PARTIAL) as the generator recorded them and the evaluator confirmed them; whether any in-scope SKILL fix was applied (and, if so, the failure observation → the one-line change → the re-run observation); and confirmation that the throwaway fixture trees were cleaned up. This session is read by the Phase 8 review (mf-8-review), whose Appendix A reconciles the three recording layers, so keep the behavioural verdicts concrete and cite the evidence file.

## Step 3a — Assumption Validation Log Write (this task's distinctive responsibility)

This task is the AVL's closing evidence surface for the marketing spec. **You are the single writer of the `spec.md` AVL rows** — the generator only *proposed* grounded transitions in `validation-evidence.md`, and the evaluator's Phase Behavioural-S4 audited those proposals for groundedness. Your job is to land them.

Read `spec.md` and confirm the `## Assumption Validation Log` section and its `| ID | Assumption | … |` table are present (they are — rows A1–A7). Then, for each row the generator proposed a transition for AND the evaluator confirmed as grounded:

- Edit the row in `spec.md`: set `Current Status`, set `Validated When` to `Phase 8 (mf-8-1)`, set `Validation Method` to the **specific scenario number and observation number** the generator cited (never boilerplate), and set `Outcome` to the substantive one-sentence rationale grounded in the scenario evidence. For any `Refined` or `Invalidated` outcome, the Outcome MUST carry the counterexample the generator supplied (a quoted source phrase naming what the paragraph describes vs. does not).
- If the evaluator flagged a proposed transition as ungrounded (a Behavioural-S4 finding), do NOT land that row — leave it as-is and note the withholding in your documentation-result handoff's "Assumption Log audit" block.
- For rows the generator did not touch (no evidence this phase), leave them and state the explicit "no row closes for A{n} this phase" disposition — do not skip silently.

Record which rows you updated, which you withheld and why, and which you left unchanged, in the documentation-result "Assumption Log audit" notes block.

## Status And Index Fields

Set mf-8-1 `status` per the evaluator's overall verdict (honour any `task_status_intent` the orchestrator passes). On pass, `failure_count` unchanged and `last_failure_reason` cleared. Top-level: `current_phase` stays `8`; recompute `next_task` — with mf-8-1 passed, the next pending task whose dependencies are satisfied is **`mf-8-review`** (it depends on mf-8-1). Record the deviation entries per the template's Step 4 canonical shape: any in-scope SKILL fix is a `pre_approved: true, budget_counted: false` deviation (the plan's Deviation Budget pre-anticipated Phase-8 refusal-path wording gaps); run the mechanical `deviations: []` verification check afterwards.

## Lessons Applied

Enumerate every load-bearing lesson in the `### Lessons Applied` section, including the universals that loaded via the harness. The task's prescribed lessons are `conversational-skill-validation-discipline` and `out-of-scope-validation`; also name `test-failures-never-out-of-scope` if any gate-resolution discipline was exercised, and any other universal visibly present.

## Diagrams

mf-8-1's `diagrams` array is empty — skip the diagram-evaluation step.

## Commit And Reflection

Craft the commit message per the template (`[mf-8-1]: type - message`, type `feat` for the validation, or `fix` if an in-scope SKILL fix landed). Leave the `Co-Authored-By` line as the literal placeholder for the orchestrator to substitute. Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.
