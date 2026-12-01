# Code Review: praxis-v2 - Phase 4: Review and Feedback Loop

## Summary

Phase 4 builds the review and feedback loop for the new praxis system. Three tasks were completed: pv2-4-1 created a thin review skill dispatcher at `.claude/skills/review/SKILL.md`, pv2-4-2 substantially expanded the review-fix template with generative task and sub-phase creation capabilities, and pv2-4-3 added template evolution analysis sections to both the phase-review and full-spec-review templates. The phase produced +763/-22 lines across 10 files, with the bulk of the additions in the review-fix template (+342 lines) and the two review analysis templates (+67 and +85 lines respectively).

All three tasks are YAML/markdown template work targeting `.claude/` -- no application source code was changed, so validations (type-check, lint, tests) pass trivially.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/review/SKILL.md` | +130 new | WARN |
| `.claude/templates/review/review-fix.md` | +342/-15 | WARN |
| `.claude/templates/review/phase-review.md` | +67 new lines | PASS |
| `.claude/templates/review/full-spec-review.md` | +85 new lines | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +31/-4 | PASS |
| `.claude/specs/praxis-v2/progress/session-023.md` | +31 new | PASS |
| `.claude/specs/praxis-v2/progress/session-024.md` | +39 new | PASS |
| `.claude/specs/praxis-v2/progress/session-025.md` | +29 new | PASS |
| `.claude/specs/praxis-v2/tasks/index.yaml` | +3/-3 (status updates) | PASS |
| `praxis-future-plans.md` | +10/-4 | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: Sub-phase review pipeline in review-fix.md omits the `human-decision` step**

The review-fix template's sub-phase creation section (lines 293-317 of `review-fix.md`) defines a review pipeline for sub-phase review tasks with only two steps: `review` and `review-fix`. The `human-decision` step is absent.

Compare this against:
- The base `review-pipeline.yaml` which defines all three steps: `review`, `human-decision`, `review-fix`
- The review skill's full-spec ad-hoc pipeline (SKILL.md lines 65-88) which includes all three steps
- The `create-tasks` skill (line 163) which documents review pipelines as having `review, human-decision, review-fix`

The `human-decision` step is the critical human-in-the-loop gate. Without it, the sub-phase review task's orchestrator would have no instruction to pause for human approval -- it would proceed directly from the AI review to review-fix, or the orchestrator would have to infer the pause from the `review-pipeline.yaml` base definition. This undermines the review pipeline's core design: the human decides APPROVE/REQUEST_CHANGES/BLOCK between the review and remediation steps.

**Affected file**: `.claude/templates/review/review-fix.md` lines 293-317

### Medium

**M1: `phase` field type conflict between task-folder-schema and review-fix sub-phase conventions**

The `task-folder-schema.md` reference document defines `phase` as `Type: integer. Required.` (line 23). The review-fix template introduces fractional sub-phase numbering: `3.5`, `2.55`, `2.57`, `2.59` -- all of which are floats, not integers. This means any task folder created by the review-fix template's sub-phase procedure would violate the authoritative schema reference.

The tasks-index template (`tasks-index.yaml`) uses `phase: 1` (integer) in its example. The praxis-v2 tasks index uses integer phases. The section-selector-enhancement tasks index uses integer phases. The review-fix template is the first and only place that introduces non-integer phase numbers.

Either the schema reference needs to be updated to `Type: number. Required.` (or `integer or float`) to accommodate fractional phases, or the sub-phase numbering convention needs to use integers (e.g., sub-phase 35 instead of 3.5).

**Affected files**: `.claude/references/task-folder-schema.md` line 23, `.claude/templates/review/review-fix.md` (sub-phase section and both worked examples)

**M2: Review-fix task creation pipeline template always includes `from:scout` even when scout step guidance says to skip it**

The review-fix template's task folder `index.yaml` example (lines 155-186) includes `dynamic: handoffs: from:scout` in the coding step as the default pipeline structure. However, the template selection guidance (lines 125-126) says to include the scout step only "if the task has 5+ context files; skip for smaller tasks." Review-fix tasks are typically small and targeted, so the majority would not include a scout step, yet the pipeline template they copy from always references `from:scout`.

This is the same issue flagged in the Phase 3 review (M2) for create-tasks output. It was deferred with a note that create-tasks could either omit `from:scout` when no scout or document graceful resolution. The review-fix template has now inherited the same pattern without resolving it.

**Affected file**: `.claude/templates/review/review-fix.md` line 165

**M3: Review skill references `review/human-decision.md` as a file to write, but no template exists to guide its content**

The review skill's full-spec ad-hoc task folder creation (SKILL.md line 92) instructs: "Write `review/human-decision.md` with instructions for the human decision step (matches the `human-decision` step definition from `templates/base/review-pipeline.yaml`)." However:

1. No `human-decision.md` template file exists anywhere in `.claude/templates/`
2. The base `review-pipeline.yaml` defines the `human-decision` step as `type: human` with inline notes, but this is a pipeline definition, not a prompt template
3. The manifest-schema example for review tasks (`review-pipeline.yaml` steps) does not include a `human-decision` template entry

The skill agent would need to synthesize this file's content from the pipeline definition's inline notes, which is workable but fragile. A proper template would ensure consistency across all review task folders.

**Affected files**: `.claude/skills/review/SKILL.md` lines 71, 92; absence of a `human-decision.md` template in `.claude/templates/review/`

### Low

**L1: `praxis-future-plans.md` modified as part of Phase 4 commits**

The file `praxis-future-plans.md` received edits (marking "Migrate to thin skills and agents" as in-progress, adding a new section about transitioning skills to folder structure). This file is not part of the `.claude/` system and is not referenced by any template or skill. The changes are valid notes but are slightly out of scope for Phase 4's task definitions, which focus on review templates and the review skill. No functional impact.

**Affected file**: `praxis-future-plans.md`

**L2: Worked Example 2 sub-phase review task dependencies list all implementation tasks, but convention says review depends on "all"**

In the review-fix template's Example 2 (lines 459-472), the sub-phase review task `sse-3.5-review` lists `dependencies: [sse-3.5-1, sse-3.5-2, sse-3.5-3]`. The sub-phase task dependencies section (lines 284-287) says "The sub-phase review task depends on all implementation tasks in the sub-phase." These are consistent with each other. However, neither the sub-phase review pipeline YAML (which omits `human-decision` per H1) nor the worked example shows the review task depending on the *last* implementation task only. If task 3.5-3 already depends on 3.5-2 which depends on 3.5-1, then the transitive dependency means the review task only needs to depend on 3.5-3. Listing all three is redundant but not incorrect -- it is defensive dependency declaration. This is purely a style observation.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated -- `usePreview.ts` unused eslint-disable directives) |
| Tests | PASS | 88 test files, 1441/1441 passing |
| Build | N/A | No application code changes -- phase is entirely markdown/YAML templates |

## What's Good

**The review skill achieves genuine thinness.** At 130 lines, the new review skill is a clean dispatcher that does exactly two things: identify review tasks and create ad-hoc full-spec review task folders. All analysis logic, severity categorization, finding generation, lesson alignment, validation execution, and report formatting are correctly delegated to the review pipeline templates. This is a textbook application of the thin-skill architecture -- the skill knows *what* to do (find/create the review task), the templates know *how* to do the actual work.

**The review-fix generative capabilities are well-structured.** The expansion from 185 to 513 lines transforms the review-fix template from a basic remediation guide into a proper generative workflow. The three-tier assessment (inline/task/sub-phase) with concrete numeric thresholds replaces what was previously vague guidance. The task folder creation walkthrough and sub-phase procedure are detailed enough to be followed mechanically, which is exactly what template instructions should enable.

**The "fix all" scoping language is authoritative and agent-proof.** The review-fix-all-scope lesson has been structurally embedded into the template (lines 35-36 of review-fix.md) with explicit enumeration of agent rationalizations that are not acceptable. This is a strong example of lessons transitioning from "advice to remember" to "structural constraints in the template."

**Template evolution analysis is a well-designed feedback loop.** The new sections in both phase-review.md and full-spec-review.md create a systematic mechanism for templates to improve over time. The five analysis substeps (load manifests, compare plan vs execution, identify signals, pattern analysis, generate recommendations) with structured output formats make the analysis reproducible and actionable. The full-spec version adds cross-phase dimensions (template evolution quality, customisation frequency, infrastructure signals) that single-phase reviews genuinely cannot detect.

**The worked examples are pedagogically effective.** Example 1 (single task) and Example 2 (sub-phase) in review-fix.md demonstrate the complete workflow end-to-end with concrete task IDs, folder structures, and YAML. These examples will serve as copy-paste templates for agents executing review-fix, significantly reducing interpretation errors.

## Recommendations

1. **Fix H1 (high priority)**: Add the `human-decision` step to the sub-phase review pipeline in review-fix.md, between the `review` and `review-fix` steps. Match the structure used in the review skill's full-spec pipeline (SKILL.md lines 70-74) and the base review-pipeline.yaml definition. Also update Example 2 to include the `human-decision` step in the sub-phase review task's pipeline.

2. **Fix M1**: Update `task-folder-schema.md` line 23 from `Type: integer. Required.` to `Type: number (integer or fractional). Required.` with a note that fractional phase numbers (e.g., 3.5) are used for sub-phases created by the review-fix process.

3. **Address M2**: Update the review-fix template's task folder pipeline example to remove `dynamic: handoffs: from:scout` from the coding step, since review-fix tasks rarely include a scout step. The template selection guidance already says scout is only for 5+ context files; the default pipeline should reflect the common case. Add a note that if a scout step is included, the agent should add the `from:scout` dynamic reference.

4. **Address M3**: Create a `templates/review/human-decision.md` template file that captures the human decision step's instructions (content derived from `review-pipeline.yaml`'s inline notes). This provides a stable template for the review skill to reference when creating ad-hoc task folders.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-4-1 (review skill)** -- prescribed: `refactors-replace`. Session 23 reports: "The new skill shares zero logic with the old skill. The old skill's review modes, scope detection, trigger conditions, report format specification, and output file path management are all absent from the new skill." The code confirms this: the new skill at `.claude/skills/review/SKILL.md` is architecturally different from `.claude/skills/review/SKILL.md`. The old skill uses `context: fork` and `agent: review-agent` to spawn a forked review agent. The new skill is a dispatcher that locates or creates task folders. Zero logic is shared. The lesson was effectively applied.

**pv2-4-2 (review-fix generative)** -- prescribed: `review-fix-all-scope`. Session 24 reports embedding the lesson "directly into the template's Step 2 scoping section" with "explicit enumeration of all four severity levels, a non-negotiable rule statement, a list of specific agent rationalizations that are not acceptable, and the sole valid exception." The code confirms this emphatically: lines 35-36 of review-fix.md contain the expanded scoping language with enumerated severities, the non-negotiable declaration, the list of unacceptable rationalizations ("cosmetic", "not blocking", "can wait"), and the single exception (code path does not exist). This is one of the strongest lesson applications across the spec -- the lesson is no longer a reminder but a structural constraint in the template.

**pv2-4-3 (template evolution)** -- no lessons prescribed. No lessons self-reported. This is consistent -- the task was purely additive (extending review templates with a new analysis dimension) and did not encounter any situations where lessons would apply.

### Suggested Actions

- **Increase `review-fix-all-scope` from 4 to 5**: This lesson has now been structurally embedded into the review-fix template, making it a fundamental constraint of the system rather than advice. The weight-5 designation ("fundamental") is appropriate for a lesson that has transitioned from behavioral guidance to structural enforcement.

- **Increase `refactors-replace` from 2 to 3**: Applied successfully in 3 tasks across this spec (pv2-1-5, pv2-4-1, and earlier phases). The review skill's clean break from the old approach is the clearest validation yet. Weight 3 ("established") reflects consistent successful application.

## Recommendation: REQUEST_CHANGES

H1 (missing `human-decision` step in sub-phase review pipeline) is a structural omission that would cause sub-phase reviews to skip the human approval gate. The review-fix template is the authoritative guide for creating sub-phase review tasks, and agents following it literally would produce review pipelines that go directly from AI analysis to remediation without human sign-off. This contradicts the core design principle of the review pipeline and should be fixed before the template is used in practice.

M1 (phase type conflict) and M3 (missing human-decision template) should also be addressed. M2 (from:scout inheritance) is lower priority but worth fixing since it was already flagged in Phase 3.
