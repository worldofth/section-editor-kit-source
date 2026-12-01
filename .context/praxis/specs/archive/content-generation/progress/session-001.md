## Session 1 - 2026-08-03T10:00:00Z DEVIATION SESSION

### Task: cg-1-1 - Schema step-type field + co-authoring-pipeline.yaml dialect
**Status**: passed
**Complexity**: 2hr (on estimate)

### What was done

Delivered two schema/template artefacts that establish the opt-in co-authoring step primitive:

1. **`.frameworks/praxis/references/task-folder-schema.md`** — Added a new `##### \`type\`` sub-block to the Step Object Fields section, positioned between existing `step` and `prompt` sub-blocks. Fully documents the field and its three values: absent (autonomous default), `human` (existing informal usage, now documented), and the new `co-authoring` value (main-thread pause-and-loop execution mode).

2. **`.context/praxis/templates/base/co-authoring-pipeline.yaml`** — New base pipeline template in the richer `type:`/`decisions:` dialect, realising a three-step pattern: `generator` → `co-author` (the new `type: co-authoring` step with a `decisions:` map for satisfied/continue branching) → `documentation`. Header comment explains the dialect choice, the "richer sibling of human-decision step" framing, the inert-by-default guarantee, and cross-references the schema as canonical source.

The two deliverables encode a unified flag-name resolution across both source locations, with reciprocal canonical-source anchors to prevent future drift.

### Deviations from Plan

**Expected approach:**
The spec section "Data Models" named the co-authoring flag as a field to be "resolved during Phase 1" but did not pre-select a name or schema location. The task prompt explicitly assigned this naming decision to the generator: "name to be resolved during Phase 1" with "task assigned to me" for resolution.

**Reality required:**
The generator resolved the flag as a `type` field (string, optional, defaults to absent) on the step-object schema in `task-folder-schema.md`, with `co-authoring` as the new value. Rather than introducing a separate boolean flag alongside the existing informal `type` convention used in `review-pipeline.yaml` and `audit-pipeline.yaml`, the generator formalised the existing `type` field as a documented schema field and added `co-authoring` as its third value (alongside the previously-informal `human` and `orchestrator`).

**Why the deviation:**
This is not a runtime deviation — the task prompt itself explicitly delegated the naming decision ("name to be resolved during Phase 1") and the Architecture Overview frames the co-authoring step as "a richer sibling of the human-decision step," which already relies on the informal `type: human` convention. The choice to formalise `type` rather than invent a parallel boolean flag arises directly from the Architecture Overview's sibling framing and from cg-1-2's needs: work-next must branch on execution mode (absent → dispatch, `human` → one-shot gate, `co-authoring` → looping pause), which reads cleanly as a switch statement over a single `type` field rather than a boolean toggle plus another signal.

The resolution is **pre-approved**: the plan explicitly delegated this decision to this task, and the choice respects both the existing informal `type` convention and the Architecture Overview's framing.

**What assumption was wrong:**
No assumption was wrong. The assumption at plan time was that the flag name would be resolved at task time, and it was. No prior belief conflicted with the outcome.

**What this teaches us:**
- Delegating design decisions to a focused task step (rather than settling them at plan time) works well when the decision is truly open. The generator applied two existing patterns (the informal `type` convention and the "richer sibling" framing) to arrive at a coherent choice.
- Formalising informal conventions (documenting `type` where it was previously used only in bespoke pipelines) is valuable when that convention becomes a load-bearing part of the task-folder schema.

**Impact on remaining tasks:**
- **cg-1-2** must read back the exact field name (`type`) and value (`co-authoring`) when wiring work-next's main-thread execution branch. The canonical-source anchors in both deliverables are written so cg-1-2 can consume them directly.
- **cg-1-review** (Phase 1 review) will reality-test the inert-by-default assumption: an existing standard pipeline runs unchanged (no `type` field, so defaults to absent = autonomous), while a flagged co-authoring step pauses and loops.
- No other task is scoped to edit `task-folder-schema.md` or the base pipeline templates, so the decision is locked in and cg-1-2's work-next implementation depends on reading this decision as written.

### Disposition Shifts

**Reinforced patterns:**
- The "formalise informal conventions" pattern works. The richer dialect already used `type: human` and `type: orchestrator` informally; formalising the field in the schema so all three values are legible side-by-side is the right move.
- The "richer sibling" framing is coherent. Positioning the new step as a richer variant of the existing human-decision step reads naturally and grounds the choice in existing patterns rather than inventing isolated machinery.

**Challenged patterns:**
None. The generator applied existing patterns rather than challenging them.

**New patterns emerged:**
- **Delegated-naming-for-open-decisions**: when a decision is genuinely open and depends on later context, naming it clearly in the prompt ("name to be resolved") and delegating it to a focused task works better than guessing at plan time. This pattern may apply to future open design points.

### Assumption Validation Log Audit

Spec.md section "Assumption Validation Log" is present (rows A1–A5 confirmed). This task authors the schema/template substrate for **A1** ("the opt-in co-authoring/pause flag is inert by default") but does NOT itself prove A1 behaviourally. Per the prompt's explicit instruction, A1 remains at **Pending** status this task:

- **A1 status**: Pending (unchanged this task)
- **Why unchanged**: This task authors the schema and template that enable inert-by-default, but the behavioural proof (an existing standard pipeline running unchanged while a flagged step pauses) is deferred to **cg-1-2** (the enablement reality-test) and confirmed during **cg-1-review** (Phase 1 human-decision gate).
- **Validation method**: The substrate exists (schema field, pipeline template, canonical-source anchors); the behavioural proof is the next load-bearing evidence.

**No other assumption rows close this task.** A2–A5 are scoped to later phases; this task touches only A1's substrate layer.

### Validations

- **Type-check**: Not applicable (markdown/YAML artefacts, no code)
- **Lint**: Not applicable (schema and template are structurally sound; evaluator confirmed YAML parse success)
- **Tests**: Not applicable
- **Build**: Not applicable
- **Structural verification**: Passed (evaluator Phase S confirmed both deliverables present and scope contained; no drift to other files)

### Diagrams

Task's `diagrams` array is empty (no diagrams to evaluate). Skipped per prompt.

### Lessons Applied

- **cross-source-schema-parity** (weight 5, prescribed) — Applied directly. The field name (`type`) and value spelling (`co-authoring`) are byte-symmetric across both authored files, verified by direct `rg` grep at authoring time (not just by eye). Each file carries a canonical-source pin pointing at the other so future drift is a legible finding. The parity table in the generator's acceptance reasoning enumerates each parity point with per-file locations.

- **deterministic-dispatch-vs-dynamic-execution** (weight 3, prescribed) — Applied. The schema documentation and pipeline template both frame `type: co-authoring` as a *declaration* of the dynamic main-thread execution mode, strictly additive to (never replacing) the deterministic autonomous-dispatch default. The schema's `##### type` sub-block structure explicitly separates "when absent" (deterministic default, documented first) from "when present" (the declared dynamic modes). The pipeline template's header comment repeats this separation under "Inert-by-default guarantee."

- **handoff-runtime-read** (weight 5, universal) — Applied. This task's `context` array was empty by design. The documentation step read all context files live at session start (generator-result-1.md, evaluator-result-1.md, progress/index.yaml) rather than trusting any excerpt quoted in the prompt, and located content by section heading/identifier rather than by line numbers.

### Next Action

- **cg-1-2** (work-next execution branch) is now unblocked and should proceed next. The canonical-source anchors are in place for cg-1-2 to read back the exact field name and value.
- **cg-1-review** (Phase 1 review) will run the enablement reality-test to confirm A1 (inert-by-default) behaviourally.
- No spec updates needed; the open design decision has been resolved and is now locked in for downstream consumption.
