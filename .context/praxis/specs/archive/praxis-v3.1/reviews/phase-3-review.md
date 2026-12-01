# Code Review: praxis-v3.1 - Phase 3: Template Philosophy Shift

## Summary

Phase 3 contains two tasks that shift the praxis template system from prescriptive decision algorithms to advisory pattern catalogues. pv31-3-1 rewrote `.claude/templates/composition-diagram.md` from a rigid selection algorithm into a descriptive catalogue. pv31-3-2 restructured `.claude/skills/create-tasks/SKILL.md` from a folder-creation authority into a pure architect that produces only the global task index and progress index, delegating all folder creation to the future `create-next-task` skill.

Total changes: +665/-251 lines across 21 files (including handoff artifacts and progress entries). The substantive code changes touch 3 files: `composition-diagram.md`, `create-tasks/SKILL.md`, and `template-composition-flow.md` (diagram).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/composition-diagram.md` | Rewrite from algorithm to catalogue | PASS |
| `.claude/skills/create-tasks/SKILL.md` | Remove folder creation, restructure as index-only architect | PASS |
| `.claude/diagrams/praxis/template-composition-flow.md` | Marked outdated, updated intro text | PASS |
| `.claude/specs/praxis-v3.1/tasks/index.yaml` | Status updates (pv31-3-1, pv31-3-2 to passed) | PASS |
| `.claude/specs/praxis-v3.1/progress/index.yaml` | Sessions 9-10 added | PASS |
| `.claude/specs/praxis-v3.1/progress/session-009.md` | New session file | PASS |
| `.claude/specs/praxis-v3.1/progress/session-010.md` | New session file (retry) | PASS |
| Handoff files (pv31-3-1, 6 files) | Generator, evaluator, documentation results + reflections | PASS |
| Handoff files (pv31-3-2, 6 files) | Generator, evaluator, documentation results + reflections | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Composition diagram still references "task folders" in intro and body**

The composition-diagram.md opening sentence says "a pattern catalogue for `create-tasks` when composing task folders from templates." After the phase 3 changes, `create-tasks` no longer composes task folders -- it produces an index, and `create-next-task` composes folders. The phrase appears 3 times:
- Line 3: "composing task folders from templates"
- Line 149: "the task's `diagrams` array in the task folder index"
- Line 206: "The resulting pipeline in the task folder's `index.yaml`"

These are vestigial references from the pre-phase-3 wording. They are not incorrect per se (the catalogue is still *about* folder composition, just consumed by a different skill), but they create a mixed message about who does the composing.

**M2: Composition diagram's "Composition Example" shows folder-level pipeline YAML that create-tasks no longer produces**

Lines 194-240 of composition-diagram.md contain a worked example showing a `pipeline:` block in "the task folder's `index.yaml`." After the phase 3 changes, `create-tasks` does not create task folders or their `index.yaml` files -- `create-next-task` does. The example is still valuable as an illustration of what the final folder looks like, but the framing text ("The resulting pipeline in the task folder's `index.yaml`") implies `create-tasks` produces it.

**M3: Template-composition-flow diagram body text still describes old flow despite being marked outdated**

The diagram body (line 18-20) was partially updated to add advisory language, but still says "transforms a project plan into task folders" and "The flow has three major phases: pipeline base selection, per-step template selection [...] and task folder instantiation with manifest recording." The status was correctly marked `outdated`, but the body text received selective updates rather than being left unchanged or fully updated. This creates a partially-coherent document -- the intro paragraph now references both the old flow ("task folder instantiation") and the new philosophy ("advisory"). Since the diagram is marked outdated and scheduled for a proper rewrite, this is minor.

### Low

**L1: Handoff index for pv31-3-2 does not include documentation step**

The `pv31-3-2/handoffs/index.yaml` shows 4 entries (generator, evaluator, generator retry, evaluator retry) but does not include the documentation step, even though `documentation-result.md` exists and was clearly executed. This is an incomplete handoff registry -- it should have 5 entries.

**L2: Context stats in pv31-3-2 generator handoff use approximate notation**

The generator result for pv31-3-2 reports `tokens_used: ~22000` with a tilde prefix. While phase 3 is a documentation-only phase with no TypeScript changes, the context stats field should use numeric values for consistency with downstream analysis.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings in usePreview.ts (unrelated) |
| Tests | PASS | 1473/1473 passing across 89 files |
| Build | PASS | Clean |

## What's Good

1. **Clean architectural split**: The separation of `create-tasks` (architect, index-only) from `create-next-task` (builder, folder creation) is well-articulated. The "Downstream Consumer" section in the SKILL.md clearly documents the contract between the two skills.

2. **Advisory philosophy consistently applied**: The composition diagram rewrite is thorough -- every "Matching criteria" section was replaced with "This template is useful when..." / "What it contains" / "Suited for" descriptions. The tone shift is uniform throughout.

3. **Phase numbering fix was clean**: The evaluator correctly caught the numbering gap in the first iteration of pv31-3-2, and the retry fixed it completely. All in-body cross-references were updated. The evaluator-generator loop worked as designed.

4. **Catalogue Philosophy section is valuable**: The new section at the top of the composition diagram clearly states the intent: "Templates are reference material and inspiration [...] not a checklist to run through mechanically." This sets the right frame for downstream consumers.

5. **Diagram correctly marked outdated**: Rather than attempting a partial rewrite of the Mermaid flowchart (which would have been error-prone), the documentation agent correctly flagged it as outdated with a clear changelog entry explaining why.

6. **Progress sessions are detailed and accurate**: Both session-009 and session-010 provide thorough narratives with root cause analysis (session-010), lessons applied, and validation results.

## Process Observations

### Common Friction Points

1. **Stale removal instructions**: The pv31-3-1 generator reflection notes that the prompt said "Remove all scout references" but there were no scout references in the composition diagram (they had been removed in phase 1). This caused brief uncertainty. This pattern -- instructions referencing content that was already cleaned up by an earlier task -- could recur in later phases.

2. **Field naming ambiguity**: The pv31-3-2 generator reflection notes that the task prompt did not specify the exact field name for the advisory template suggestion. The generator chose `advisory_template`, which is reasonable, but this is an example of a prompt leaving a naming decision ambiguous when it could have been explicit.

### Effective Patterns

1. **Clear "Remove/Keep" structure in task prompts**: The pv31-3-2 generator reflection praises the task definition's explicit "Remove" and "Keep (with modifications)" structure. This made surgical editing straightforward.

2. **Evaluator catching structural consistency issues**: The evaluator on pv31-3-2 correctly identified the phase numbering gap -- a structural consistency issue that a mechanical check would miss. The qualitative review step proved its value.

3. **Lesson application was genuine**: Both tasks prescribed `conversational-vs-autonomous` and both generators genuinely applied it -- pv31-3-1 used it to frame the catalogue philosophy, pv31-3-2 used it to establish the conversational/autonomous boundary between skills.

### Prompt Improvement Recommendations

1. **Recommendation**: When a task prompt references content that may have been modified by earlier tasks in the same spec, add a conditional: "If present, remove X. If already removed by a prior task, note this and proceed." This prevents the false confusion reported in pv31-3-1's generator reflection.
   - **Supported by**: pv31-3-1 process-reflection-generator ("Remove all scout references" instruction when none existed)
   - **Template affected**: `templates/generator/skill-implementation.md` or task-specific prompt content in the frozen task folder

2. **Recommendation**: When introducing new fields to an existing schema, specify the exact field name in the task prompt rather than describing it descriptively.
   - **Supported by**: pv31-3-2 process-reflection-generator ("advisory_template" naming ambiguity)
   - **Template affected**: Task-specific prompt content in frozen task folders (create-plan or create-tasks output)

## Recommendations

1. (M1, M2) Update composition-diagram.md to clarify that `create-next-task` (not `create-tasks`) is the consumer that composes folders. The introductory sentence could read "a pattern catalogue for `create-next-task` when composing task folders from templates." The composition example framing could note that the example shows what `create-next-task` produces.

2. (M3) No action needed -- the diagram is correctly marked outdated and will be rewritten when relevant. The partial text updates are cosmetically inconsistent but not harmful.

3. (L1) Add the missing documentation entry to `pv31-3-2/handoffs/index.yaml`.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv31-3-1** (prescribed: `conversational-vs-autonomous`)
- Prescribed: The task index assigned this lesson to guide the catalogue philosophy framing.
- Generator reported: Applied to inform the Catalogue Philosophy section and Pipeline Types framing -- positioning the catalogue as reference material for considered judgement rather than a mechanical decision tree.
- Code evidence: Confirmed. The Catalogue Philosophy section explicitly states "not a checklist to run through mechanically" and frames `create-next-task` as making "a considered judgement." The lesson's emphasis on conversational workflows embedding instructions directly maps to the catalogue serving as embedded reference rather than an intermediary algorithm.
- Assessment: Lesson was effectively applied. The code demonstrates genuine understanding of the conversational-vs-autonomous distinction.

**pv31-3-2** (prescribed: `conversational-vs-autonomous`)
- Prescribed: The task index assigned this lesson to guide the skill restructuring.
- Generator reported: Applied to the Proactivity section and Downstream Consumer section -- establishing the boundary between `create-tasks` (conversational architect) and `create-next-task` (autonomous builder).
- Code evidence: Confirmed. The Proactivity section explicitly states "This is a conversational skill -- it does not spawn autonomous sub-agents." The Downstream Consumer section documents the split clearly.
- Assessment: Lesson was effectively applied. Both the self-report and code evidence align.

### Suggested Actions

- **No weight changes needed**: `conversational-vs-autonomous` (weight 4) was applied successfully in both tasks. Its current weight is appropriate.
- **No new lessons observed**: The phase's work was clean and did not surface patterns not already captured by existing lessons.

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator | ~17,000 | 2 tasks | pv31-3-1: ~12k, pv31-3-2: ~22k (includes retry) |
| evaluator | N/A | 2 tasks | No context_stats reported in evaluator handoffs |
| documentation | ~18,000 | 1 task | Only pv31-3-2 reported (pv31-3-1 had no context_stats in doc handoff) |

Note: Context stats reporting was inconsistent across steps. Only generator steps consistently reported `context_stats`. The evaluator handoffs for both tasks did not include context stats. The documentation handoff for pv31-3-1 did not include context stats.

### Outliers

No outliers detected. With only 2 tasks, the sample size is too small for meaningful outlier analysis. Both tasks were within expected ranges for documentation-only work.

### Scout Effectiveness

Scout step was removed in Phase 1 of this spec. No scout analysis applicable.

### Context-Driven Recommendations

- **Inconsistent context_stats reporting**: Evaluator handoffs did not include context stats in either task. If context efficiency tracking is to be meaningful, the evaluator template should include a `context_stats` block in its output format. However, note that Phase 1 of this spec removed token tracking infrastructure -- this inconsistency may be intentional as part of the simplification.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-3-1 | templates/base/standard-pipeline.yaml | 0 | None -- generator followed skill-implementation template structure |
| pv31-3-2 | templates/base/standard-pipeline.yaml | 0 | None -- generator followed skill-implementation template structure; evaluator triggered one retry for structural issue |

### Pattern Observations

- **Customisation candidates**: None. Both tasks used `skill-implementation.md` without customisation, which was the correct choice for praxis infrastructure modification.
- **Scout rejection candidates**: N/A (scout removed in Phase 1).
- **Optional step candidates**: None. All three steps (generator, evaluator, documentation) ran in both tasks and produced useful output.
- **Handoff format candidates**: The documentation handoff for pv31-3-2 included YAML frontmatter (`task_id`, `session_file`, `session_number`) that pv31-3-1's did not. This inconsistency suggests the documentation template's output format is not strictly enforced, but neither format caused downstream issues.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/documentation/standard.md`
- **Change**: Standardize whether documentation handoffs include YAML frontmatter or not. Currently pv31-3-2 includes it and pv31-3-1 does not.
- **Evidence**: pv31-3-1 `documentation-result.md` has no frontmatter; pv31-3-2 `documentation-result.md` has `task_id`, `session_file`, `session_number` frontmatter.
- **Rationale**: Consistent handoff format makes downstream parsing predictable. Since the documentation template is a shared template used across all tasks, its output format should be uniform.

## Recommendation: APPROVE

Phase 3 changes are sound. The architectural split between `create-tasks` (architect) and `create-next-task` (builder) is clean and well-documented. The composition diagram rewrite consistently applies the advisory philosophy. The medium findings (M1, M2, M3) are wording inconsistencies in the composition diagram that do not affect correctness -- the downstream consumer (`create-next-task`) does not yet exist, so there is no immediate confusion risk. These can be addressed when `create-next-task` is implemented in Phase 4 or as part of the diagram rewrite.

All validation checks pass. No type safety, security, or logic issues. The lesson application was genuine and effective in both tasks.

```yaml
context_stats:
  tokens_used: 85000
```
