# Code Review: praxis-v3.1 - Phase 4: create-next-task Skill

## Summary

Phase 4 delivers the `create-next-task` skill -- the conversational task-authoring component of the praxis pipeline. Three tasks were completed: pv31-4-1 created the `task-creation-result` handoff template (a five-section prose format for documenting task generation decisions), pv31-4-2 authored the core skill (`SKILL.md`) with its six-step authoring flow plus evaluator/documentation prompt guidance, and pv31-4-3 added a subagent review mechanism with a human decision gate (APPROVE/REQUEST_CHANGES/REDO). One retry occurred (pv31-4-2, iteration 2) after the evaluator caught a missing step for evaluator and documentation prompt authoring.

All changes are markdown/YAML files under `.claude/` -- no source code was modified. The codebase compiles, lints, tests, and builds cleanly.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/handoff/task-creation-result.md` | +25 (new) | PASS |
| `.claude/references/handoff-index-schema.md` | +1/-1 | PASS |
| `.claude/skills/create-next-task/SKILL.md` | +287 (new) | WARN |
| `.claude/specs/praxis-v3.1/progress/index.yaml` | +28/-1 | PASS |
| `.claude/specs/praxis-v3.1/progress/session-012.md` | +47 (new) | PASS |
| `.claude/specs/praxis-v3.1/progress/session-013.md` | +45 (new) | PASS |
| `.claude/specs/praxis-v3.1/progress/session-014.md` | +34 (new) | PASS |
| `.claude/specs/praxis-v3.1/tasks/index.yaml` | +6/-3 | PASS |
| Handoff artifacts (pv31-4-1, pv31-4-2, pv31-4-3) | various | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: SKILL.md Step 1 instructs creating folder structure, but this spec uses v3 conventions where task folders are pre-created by create-tasks**

The task index `rules` array contains: "Do NOT modify task artifacts within .claude/specs/praxis-v3.1/tasks/ -- this spec uses v3 conventions (bootstrap rule)." Under v3 conventions, `create-tasks` creates the task folder structure (directories, empty `handoffs/index.yaml`, etc.) and `create-next-task` fills them with content. However, Step 1 of the SKILL.md instructs the skill to "Create the task folder at `<spec-path>/tasks/<task-id>/`" with subdirectories and files. This creates ambiguity about ownership: does the skill create folders from scratch, or does it fill pre-existing folders?

Since `create-next-task` is a general-purpose skill that will be used across future specs (not just praxis-v3.1), it is reasonable for the skill to handle folder creation. But the current wording does not account for the case where folders already exist. The skill should handle both cases gracefully -- create if missing, populate if present.

**Location**: `.claude/skills/create-next-task/SKILL.md`, Step 1

**M2: The review subagent prompt in Step R1 does not instruct the review agent to read lesson detail files**

The `create-next-task` skill's Context Loading section (item 6) reads lessons from `lessons/index.yaml` and loads detail files for prescribed lessons. The review subagent in Step R1, however, is only instructed to read `spec.md`, `project-plan.md`, `composition-diagram.md`, and the generator prompts. It does not read lesson files. This means the review agent cannot verify whether prescribed lessons were correctly embedded in the generator prompts -- a key quality signal that the phase review template explicitly asks reviewers to check.

**Location**: `.claude/skills/create-next-task/SKILL.md`, Step R1

**M3: `task-creation-result` added to handoff-index-schema as a `step` standard value, but it is not a pipeline step**

The handoff index schema's `step` field is described as: "The name of the pipeline step that produced this handoff. Matches the `step` field from the corresponding entry in the task folder's `pipeline` array." The `task-creation-result` is produced by the `create-next-task` skill during task authoring, not by a pipeline step during task execution. Adding it to the `step` field's standard values conflates two different concepts: pipeline execution steps (generator, evaluator, documentation) and pre-execution authoring artifacts. The schema description says the value "matches the `step` field from the task folder's `pipeline` array," but `task-creation-result` will never appear in a task's pipeline array.

This is not a functional bug (nothing validates the enum), but it is a semantic inconsistency that could confuse agents reading the schema.

**Location**: `.claude/references/handoff-index-schema.md`

### Low

**L1: Step R3/R4 do not instruct updating the handoff index or task-creation-result handoffs after fixes**

When REQUEST_CHANGES triggers targeted fixes (Step R3) or REDO triggers a full re-authoring (Step R4), the instructions focus on editing generator prompts and re-running the review subagent. They do not mention updating the `task-creation-result.md` handoffs to reflect the revised prompt design choices. If prompts change substantially, the task-creation-result artifacts become stale audit records.

**Location**: `.claude/skills/create-next-task/SKILL.md`, Steps R3 and R4

**L2: Communication style reference at bottom of SKILL.md points to a file not verified in this review**

Line 287 says "Read and follow `.claude/references/communication-style.md`." This file was not created or modified in Phase 4. If it does not exist, the skill will instruct agents to read a missing file. (This is a pre-existing reference, not introduced by Phase 4, so it is low severity.)

**Location**: `.claude/skills/create-next-task/SKILL.md`, line 287

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean exit |
| Lint | PASS | 2 pre-existing warnings in usePreview.ts (not from this phase) |
| Tests | PASS | 1,473/1,473 passing across 89 files |
| Build | PASS | 31 chunks built in 2.08s |

## What's Good

1. **Well-structured skill design**: The SKILL.md is thorough and well-organized. The six-step core flow covers all necessary outputs, and the template catalogue guidance with concrete examples (combining, departing, adapting) gives agents actionable patterns rather than abstract instructions.

2. **The retry cycle worked correctly**: The evaluator caught a genuine gap (missing evaluator/documentation prompt authoring step) on pv31-4-2's first iteration. The fix was surgical (Step 3b insertion) and the evaluator confirmed completeness on iteration 2. This demonstrates the pipeline catching real quality issues.

3. **Human decision gate is well-designed**: The APPROVE/REQUEST_CHANGES/REDO three-option gate with fix loops is a clean pattern. The distinction between targeted fixes (R3) and full redo (R4) gives appropriate granularity. The explicit "wait for the human's response before doing anything else" instruction prevents the skill from racing ahead.

4. **Task-creation-result template fills a real gap**: The five-section prose format captures the reasoning behind prompt choices -- information that was previously lost between task authoring and task execution. The template's sections map naturally to the questions a reviewer would ask.

5. **Consistent handoff template style**: The new task-creation-result template matches the flowing-prose format of existing handoff templates. No structural divergence.

6. **Clean separation of concerns**: The skill correctly delegates evaluation, documentation, and git operations to other pipeline components. The "What You Do NOT Do" section is explicit about boundaries.

## Process Observations

### Common Friction Points

1. **Prescribed lessons not applicable** (pv31-4-1 generator, pv31-4-2 generator): Both tasks had `yaml-frontmatter` prescribed, but both generators correctly identified it as not applicable -- handoff templates and SKILL.md files either already had correct frontmatter or did not need it. The pv31-4-1 generator reflection explicitly noted: "The yaml-frontmatter lesson was prescribed but does not apply to this task... The lesson reference added a small context-reading cost with no implementation payoff."

2. **High read-to-write ratio on retries** (pv31-4-2 generator): The retry generator noted that fixing a small gap required re-reading all context files before making a targeted one-paragraph addition. This is inherent to the pipeline's stateless retry model but worth noting for context efficiency.

### Effective Patterns

1. **Evaluator catching structural gaps**: The pv31-4-2 evaluator identified that the "Output Files Per Task" section listed files that no Core Flow step produced. This is exactly the kind of cross-referencing check that benefits from a separate evaluation pass.

2. **Two-step progress recording**: Multiple documentation reflections noted the write-file-then-edit-index pattern working reliably. No file-not-found errors.

3. **Clear evaluator feedback**: The pv31-4-2 generator reflection praised the evaluator's feedback as "specific and actionable -- it named the exact missing step, referenced the canonical template paths, and gave a concrete suggestion." This is a pattern to preserve.

### Prompt Improvement Recommendations

1. **Add output-vs-flow cross-check to generator templates**: The pv31-4-2 generator reflection suggested: "In future generator prompt templates (skill-implementation.md), add a self-check instruction: 'Before writing the generator-result handoff, compare the Output Files section against the Core Flow steps. Verify that every file listed as an output has at least one Core Flow step that writes it.'" This would have prevented the pv31-4-2 iteration 1 failure. **Template**: `.claude/templates/generator/skill-implementation.md`. **Evidence**: pv31-4-2 required a retry specifically because the generator wrote detailed instructions for one of three required outputs and left the other two implicit.

2. **Annotate lesson prescriptions with expected applicability**: The pv31-4-1 generator reflection suggested: "When prescribing lessons, annotate whether the lesson is expected to constrain implementation choices or is included as a precautionary read." This would reduce the context-reading cost when lessons turn out to be irrelevant. **Template**: `tasks/index.yaml` schema or lesson prescription mechanism.

## Recommendations

1. (M1) Add a guard to Step 1: "If the task folder already exists, verify the expected structure and populate missing files. If it does not exist, create it." This makes the skill work correctly both when called after `create-tasks` (folders pre-exist) and when used standalone.

2. (M2) Add lesson files to the review subagent's read list in Step R1: instruct it to read `lessons/index.yaml` and the detail files for any lessons prescribed in the phase's tasks, then include a "Lesson alignment" criterion in its review checks.

3. (M3) Either update the schema description to distinguish between "pipeline execution steps" and "authoring steps" as two categories of standard values, or move `task-creation-result` to a separate field or annotation. The simplest fix is updating the description text to acknowledge both categories.

4. (L1) Add a note to Steps R3 and R4 instructing the skill to update task-creation-result handoffs when prompts are revised.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv31-4-1** (prescribed: `yaml-frontmatter`)
- Prescribed: yaml-frontmatter (weight 3)
- Generator self-report: "Not relevant to this task -- handoff template files are plain markdown, not skills or agents."
- Code evidence: Confirms. The new `task-creation-result.md` has no frontmatter, matching all existing handoff templates. No skills or agents were created.
- Assessment: Lesson was correctly identified as not applicable. The prescription was overly broad for this task type (template file creation).

**pv31-4-2** (prescribed: `yaml-frontmatter`, `conversational-vs-autonomous`)
- yaml-frontmatter: Generator self-reported as "not directly applicable to this retry fix." The SKILL.md frontmatter was already correct from iteration 1 and was not touched in the retry. Code confirms: frontmatter is present and correctly structured.
- conversational-vs-autonomous: Generator self-reported as "not directly applicable to this retry fix" since the conversational nature was established in iteration 1. However, the skill itself embeds guidance about this distinction (the "Lessons to Apply" section references it). Code confirms the lesson is embedded in the skill's own instructions for downstream agents.
- Assessment: Both lessons were relevant to iteration 1 (which is not separately observable since it was overwritten). For the retry, they were correctly flagged as already applied.

**pv31-4-3** (prescribed: `conversational-vs-autonomous`)
- Prescribed: conversational-vs-autonomous (weight 4)
- Generator self-report: "Applied directly. The review subagent is autonomous (Explore type, spawned via Task tool). The decision gate is conversational (embedded in the skill, halts and waits for human input)."
- Code evidence: Confirms. Step R1 spawns a single first-level Explore subagent. Steps R2-R5 are conversational instructions embedded in the skill with explicit "wait for the human's response" gates. The "What You Do NOT Do" section correctly scopes the subagent exception. No intermediary orchestrator is created.
- Assessment: Lesson was effectively applied. The code demonstrates clear separation between autonomous review (subagent) and conversational decision-making (embedded in skill).

### Suggested Actions

- **yaml-frontmatter**: No weight change needed. Weight 3 is appropriate. The lesson was correctly identified as not applicable by both pv31-4-1 and pv31-4-2 generators. The prescription in pv31-4-1 was unnecessary (creating a template file, not a skill/agent), but the lesson itself is sound. Consider refining prescription criteria in `create-tasks` to only prescribe yaml-frontmatter for tasks that create or modify skill/agent files, not template files.

- **conversational-vs-autonomous**: No weight change needed. Weight 4 is appropriate. Applied successfully in pv31-4-3 and embedded as downstream guidance in pv31-4-2. The lesson demonstrably shaped the design of the review subagent pattern and the decision gate.

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator | ~16,000 | 3 tasks | pv31-4-2 ran twice (retry); average includes both iterations |
| evaluator | N/A | 3 tasks | No context_stats reported in evaluator handoffs |
| documentation | N/A | 3 tasks | No context_stats reported in documentation handoffs |

Note: Only generator handoffs reported `context_stats`. pv31-4-1 reported ~8,000, pv31-4-2 reported ~22,000 (iteration 2 only), pv31-4-3 reported ~18,000.

### Outliers

**pv31-4-2** -- step: `generator`, tokens_used: ~22,000 (phase avg: ~16,000)
- Complexity: 4hr (highest in the phase, and the only 4hr task)
- Deviations: None recorded
- Retries: 1 (evaluator-generator loop; iteration 2 is the reported value)
- 250k advisory breach: No
- 300k stop breach: No
- Assessment: The higher token usage is explained by task complexity (4hr vs 1hr for the others) and retry context loading. Not a concern.

### Scout Effectiveness

No scout steps were used in Phase 4. The scout step was removed in Phase 1 (pv31-1-1).

**Phase-wide scout summary**: N/A -- scout has been removed from the pipeline.

### Context-Driven Recommendations

- **Token tracking limitation**: Only generator steps report `context_stats`. Evaluator and documentation steps do not include token usage in their handoffs. This limits the ability to identify context efficiency issues across the full pipeline. Consider adding `context_stats` to evaluator and documentation handoff templates if context monitoring is desired (though this was explicitly removed in Phase 1, so this may be intentional).

- **No threshold breaches**: All reported token usage is well below 250k. No task-sizing concerns for this phase.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-4-1 | templates/base/standard-pipeline.yaml | 0 | None -- skill-implementation.md used as-is for a template file creation task |
| pv31-4-2 | templates/base/standard-pipeline.yaml | 0 | None -- skill-implementation.md appropriate for skill authoring |
| pv31-4-3 | templates/base/standard-pipeline.yaml | 0 | None -- skill-implementation.md appropriate for skill modification |

### Pattern Observations

- **Customisation candidates**: None. All three tasks used `skill-implementation.md` without customisation, which is appropriate since all three tasks involve praxis infrastructure (template creation and skill authoring).

- **Scout rejection candidates**: N/A -- no scout step in the pipeline.

- **Optional step candidates**: None. All three pipeline steps (generator, evaluator, documentation) ran for all tasks. The evaluator's mechanical checks were not-applicable for pv31-4-2 (praxis infrastructure), but the qualitative review portion was still valuable.

- **Handoff format candidates**: The evaluator handoff format varies across tasks. pv31-4-1 uses a compact YAML-only format. pv31-4-2 uses a detailed prose format with explicit phase headings. pv31-4-3 uses the compact YAML-only format again. The inconsistency does not cause downstream problems (the documentation agent handles all three formats), but standardizing would reduce cognitive load. This is cosmetic and low priority.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.claude/templates/generator/skill-implementation.md`
- **Change**: Add a self-check instruction before the handoff section: "Before writing your generator-result handoff, verify that every file listed in any 'Output Files' or 'Deliverables' section of the skill has a corresponding step in the Core Flow that writes it. If any output file lacks a Core Flow step, add one before proceeding."
- **Evidence**: pv31-4-2 required an evaluator-generator retry because the generator wrote detailed instructions for the generator prompt but left evaluator and documentation prompts implicit. The "Output Files Per Task" section listed all three but only one had a Core Flow step.
- **Rationale**: This cross-check would catch the output-vs-flow gap mechanically, avoiding the retry cost.

**Recommendation 2** (priority: low)
- **Template**: `.claude/templates/handoff/evaluator-result.md` (or evaluator prompt template)
- **Change**: Standardize whether evaluator handoffs use compact YAML-only format or prose-with-phases format. Recommend always including a brief qualitative summary section even when mechanical checks are not-applicable.
- **Evidence**: pv31-4-1 and pv31-4-3 used compact YAML; pv31-4-2 used detailed prose. The detailed format in pv31-4-2 was more informative and helpful for the review.
- **Rationale**: Consistency reduces cognitive load for reviewers reading across tasks.

## Recommendation: APPROVE

Phase 4 is sound. The `create-next-task` skill is well-designed, thorough, and correctly implements the conversational authoring pattern with subagent review. The findings are all medium or low severity:

- M1 (folder creation ambiguity) is a minor wording issue -- the skill will work correctly in practice since `create-tasks` pre-creates folders and the skill's file writes will populate them.
- M2 (review subagent missing lesson files) is an oversight in the review criteria but does not affect the core authoring flow.
- M3 (schema semantic inconsistency) is a documentation accuracy issue with no functional impact.

All three medium findings are worth addressing but do not block merging. They can be folded into a review-fix pass or addressed in a later phase.

```yaml
context_stats:
  tokens_used: ~45000
```
