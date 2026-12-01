# Feature: Praxis v3.1 — Pipeline Refinements

## Problem Statement

Praxis v3 was designed and built but hasn't been used for real feature work yet. A post-completion audit of the pipeline infrastructure revealed dead infrastructure (scout step, token tracking), responsibility duplication (task status updates split between work-next and documentation), a rigid template system that doesn't adapt to task variety (markdown tasks, browser-testing tasks, non-code work), and several targeted bugs and inefficiencies (phase boundary logic, evaluator fail-early, competing index updates). v3.1 refines the pipeline before it's relied upon for production specs, ensuring the system is lean, correctly factored, and philosophically aligned with crafting high-quality task-specific prompts rather than mechanically assembling from rigid templates.

## Epistemic Humility

### What We Know (HIGH confidence)

Scout provides no value. Evidence across three specs of varying complexity — it's skipped more often than not, and when it runs it doesn't meaningfully filter context. The tokens spent evaluating whether to skip it are wasted either way.

Token tracking (`context_stats`) is built on fabricated data. Agents cannot measure their own token consumption. The estimation heuristic ("~4 tokens per word") applied to content the agent has read and produced is a guess, not a measurement. Every downstream system that consumes these numbers — the 250k/300k monitoring thresholds, the self-assessment logic, the review template token analysis, the task-sizing feedback loop — is operating on fiction.

Task status updates are duplicated between work-next (error cases) and documentation (normal completion), causing conflicts when both try to write to the same fields. `current_phase` exists in the task index template but has no explicit owner — some documentation agents update it, others don't, depending on whether they infer the intent from context.

The evaluator's fail-early approach wastes retry loops. A single lint error consumes an entire generator-evaluator cycle, even when there are also test failures and type errors waiting to be discovered. Collecting all errors before returning would give the generator a complete picture per loop.

The phase boundary in work-next is consistently wrong, stopping before the phase review task when it should stop after.

### What We're Assuming (MEDIUM confidence)

The create-tasks / create-next-task split will produce better task prompts than the current bulk-creation approach. The hypothesis is that crafting prompts one phase at a time, with a review step, creates a feedback loop that improves prompt quality and naturally evolves the template catalogue. This hasn't been tested yet.

The task-creation-result handoff doc will provide meaningful signal during phase reviews about prompt quality. If the reasoning captured is too shallow ("used react-component template because it's a React task"), it won't help the review assess whether the prompt design was good.

The evaluator-first pipeline type will be useful for review/fix phases where the goal is "find what's wrong, then optionally fix it." This is a new pattern that hasn't been validated.

Trimming agent-browser documentation from the evaluator template in favour of `agent-browser --help` at runtime will be sufficient. The assumption is that the agent will interpret the CLI help output correctly without needing curated documentation.

### What We Don't Know (Questions to resolve)

How much freedom is too much freedom in create-next-task's prompt authoring? Without structural guardrails, could tasks drift so far from the template catalogue that the catalogue becomes irrelevant? The first spec through v3.1 will answer this.

Will the subagent review within create-next-task catch prompt quality issues effectively, or will it rubber-stamp? The quality of the review depends on what criteria it evaluates against.

What's the right granularity for the task-creation-result handoff? Enough reasoning to be useful in reviews, not so much that it becomes busywork for the create-next-task skill.

### How We'll Learn

The first spec run through v3.1 is the real test. Phase reviews should explicitly assess whether create-next-task produced better prompts than create-tasks would have. The task-creation-result handoffs should be evaluated for signal quality. If the evaluator-first pipeline gets used, assess whether it handled the "find then fix" pattern well.

Review triggers: after the first complete spec using v3.1, do a retrospective on what worked and what needs further refinement.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | create-next-task produces better prompts than bulk create-tasks | Assumed (medium confidence) | Pending | - | Compare prompt quality in first v3.1 spec's phase reviews | - |
| A2 | Task-creation-result handoffs provide useful signal for reviews | Assumed (medium confidence) | Pending | - | Assess whether phase reviews reference task-creation reasoning meaningfully | - |
| A3 | Evaluator-first pipeline handles review/fix phases well | Assumed (medium confidence) | Pending | - | First use in a review/fix phase | - |
| A4 | agent-browser --help is sufficient without curated evaluator docs | Assumed (medium confidence) | Pending | - | Observe browser test error rates after trimming docs | - |
| A5 | Template catalogue stays relevant with prompt authoring freedom | Assumed (medium confidence) | Pending | - | Check whether templates are referenced and evolved after first spec | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Pipeline cleanup | Remove scout entirely (templates, handoff format, diagram, all references across skills, pipelines, composition diagram, review templates, reference schemas). Remove all token tracking (context_stats from every handoff template, monitoring thresholds in work-next, self-assessment sections, review template token analysis, diagram references, `/context` command reference in handoff-index-schema). Update standard pipeline YAML from 4 steps to 3 (generator, evaluator, documentation). Archived specs left as-is. (Praxis skill/template work; lightweight evaluation — markdown/YAML only) | pending | - | - |
| 2 | Ownership and work-next fixes | Make documentation step the explicit single owner of task status writes, `current_phase` updates, and `next_task` (new field). Remove all direct task status writes from work-next — instead pass failure intent to documentation via handoff context. Add `next_task` field to task index template. Fix phase boundary logic so work-next stops after the phase review task, not before. Remove handoff folder creation from work-next (create-tasks already handles it). Stop reading task step prompts into orchestrator context (pass to agent only). Clarify parallel mode worktree creation using Claude `--worktree` CLI instead of vague remarks. (Praxis skill work; lightweight evaluation) | pending | 1 | - |
| 3 | Template philosophy shift | Rewrite composition diagram from decision algorithm to pattern catalogue — templates become reference material and inspiration, not rigid selections. Update create-tasks to become the architect: it produces the task index.yaml with phase definitions, task IDs, dependencies, metadata, and fields that create-next-task consumes, but does not write task prompt content. Update generator, evaluator, and documentation templates to position themselves as adaptable starting points with clear descriptions of what patterns they contain and when those patterns are useful. (Praxis skill/template work; lightweight evaluation) | pending | 2 | - |
| 4 | create-next-task skill | Create the new skill for phase-at-a-time task prompt authoring. The skill takes a phase from the index, crafts task-specific prompts with full freedom to adapt, combine, or depart from template catalogue patterns. Includes a subagent review of created tasks (comparing against plan and spec), a human decision gate, a fix loop for approved changes, and produces a task-creation-result handoff doc capturing the reasoning behind prompt choices. Create the task-creation-result handoff format template. The handoff lives in `tasks/{id}/handoffs/task-creation-result.md` with an entry in the handoff index.yaml. create-next-task also specifies the `validations` array per task — which checks to run (typecheck, lint, test, build, browser) based on what the task actually touches, including whether a relevant lint config even exists for the content type. (Praxis skill authoring; lightweight evaluation) | pending | 3 | - |
| 5 | Evaluator improvements | Change from fail-early to collect-all errors — run every check specified in the task's `validations` array regardless of individual failures, batch all results, and return them grouped by category (type errors, lint, test failures, build errors) so the generator can prioritise. The evaluator reads the `validations` array from the task index and runs only those checks, nothing more. Run `agent-browser --help` before any browser testing step to give the agent the current CLI reference. Trim inline agent-browser documentation in the evaluator template to task-specific patterns only (session lifecycle, checkpoint naming) since the CLI reference covers command syntax. (Praxis template work; lightweight evaluation) | pending | 1 | - |
| 6 | Evaluator-first pipeline | Create a new base pipeline YAML: evaluator runs first to assess current state, generator is conditional (only runs if evaluator finds issues), documentation always runs. This is the third pipeline type alongside standard and review, intended for review/fix phases where the goal is "find what's wrong, then optionally fix it." Update the composition diagram / pattern catalogue to include this pipeline with guidance on when to use it. (Praxis template work; lightweight evaluation) | pending | 5 | - |
| 7 | Review pipeline updates | Expand the human-decision step from one decision to three sequential decisions: (1) code findings — APPROVE/REQUEST_CHANGES/BLOCK for implementation issues, (2) lessons — approve/modify/skip each proposed lesson change (new lessons, weight adjustments, deprecations, merges), (3) template catalogue — approve/modify/skip proposed pattern additions or changes. Update phase-review and full-spec-review templates to load task-creation-result handoffs as additional context, connect review findings to template catalogue evolution (not just one-off fixes), and present lessons and template suggestions prominently as distinct sections rather than burying them below code findings. Update review-fix to handle all three categories of approved changes: code fixes, lesson changes (inline as before), and template catalogue updates. Remove all scout and token references from review templates. (Praxis template work; lightweight evaluation) | pending | 4, 6 | - |
| 8 | Documentation restoration | Remove `.claude/README.md`. Update `.claude/docs/getting-started.md`, `skills-reference.md`, and `troubleshooting.md` — remove deprecation notices and rewrite content to reflect v3.1 architecture (three pipelines, create-tasks/create-next-task split, template catalogue philosophy, three-decision review, evaluator collect-all). Leave `philosophy-guide.md` as-is (already current and architecture-agnostic). Update create-spec context loading on startup to read `./README.md` (project readme) and project-level diagrams from `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` (skip `.claude/diagrams/praxis/`). (Documentation work; lightweight evaluation) | pending | 3, 4, 5, 6, 7 | - |

## Requirements

### Removal

Delete scout step entirely: `templates/scout/default.md`, `templates/handoff/scout-result.md`, `diagrams/praxis/scout-agent-flow.md`, and all references across skills (work-next, create-tasks, create-plan, manage-tasks), pipeline YAMLs, composition diagram, review templates (phase-review, full-spec-review, review-fix), and reference schemas (task-folder-schema, manifest-schema, handoff-index-schema). Standard pipeline drops from 4 steps (scout, generator, evaluator, documentation) to 3 (generator, evaluator, documentation).

Delete all token tracking infrastructure: `context_stats` fields from every handoff template (generator-result, evaluator-result, scout-result, documentation-result, process-reflection), "Context Window Statistics" sections from generator and evaluator templates, monitoring thresholds (250k/300k) from work-next, self-assessment logic from work-next, token analysis sections from review templates, token-related content from diagrams, and the `/context` command reference from handoff-index-schema. Archived specs are not modified.

### Ownership Clarification

Documentation step becomes the single writer for: task `status` field (passed/failed), `failure_count`, `last_failure_reason`, `current_phase`, and `next_task` (new field). Work-next passes failure intent (status, failure_count, reason) to documentation through handoff context rather than writing directly to tasks/index.yaml. Work-next reads `next_task` from the index for fast task lookup instead of parsing the full document.

### Work-Next Fixes

Fix phase boundary logic: the phase includes the phase review task, so work-next continues through the review task and stops only after it completes (or after the human decision gate within the review pipeline). Remove handoff folder creation (create-tasks already does this). Stop reading task step prompts into orchestrator context — prompts are passed to the launched agent, not loaded by the orchestrator. Clarify parallel mode worktree creation using the Claude `--worktree` CLI tool with concrete instructions, not vague remarks.

### Template Philosophy

Rewrite the composition diagram from a rigid decision tree into a pattern catalogue. Templates describe what patterns they contain and when those patterns are useful, but create-next-task has full freedom to adapt, combine, or depart from them. The catalogue evolves through review-driven feedback: phase reviews assess prompt quality using task-creation-result handoffs, and the human-decision step includes explicit approval of template catalogue changes.

### create-tasks / create-next-task Split

create-tasks becomes the architect: it reads the plan and spec, produces the task index.yaml with phase definitions, task IDs, dependencies, complexity estimates, and metadata fields. It does not write task prompt content.

create-next-task becomes the builder: it takes a phase, crafts task-specific prompts using the template catalogue as inspiration (not constraint), specifies the `validations` array per task (which checks to run, based on content type and whether relevant configs exist), runs a subagent review comparing created tasks against the plan and spec, presents the review to the human for a decision gate, fixes approved issues, and produces a task-creation-result handoff doc capturing the reasoning behind prompt choices.

### Evaluator Changes

Change from fail-early to collect-all: run every check in the task's `validations` array regardless of individual failures. Return all results grouped by category (type errors, lint issues, test failures, build errors, qualitative findings) so the generator gets a complete picture per retry loop.

The evaluator reads the `validations` array from the task index and runs only those checks. create-next-task is responsible for determining which checks are relevant during task creation, including whether a lint config exists for the content type.

Run `agent-browser --help` before any browser testing to provide the current CLI reference. Trim inline agent-browser documentation to task-specific patterns only (session lifecycle, `@ref` selectors, checkpoint naming conventions).

### Evaluator-First Pipeline

New base pipeline: evaluator → conditional generator → documentation. For review/fix phases where the goal is assessment first, optional remediation second. The evaluator assesses current state, the generator runs only if issues are found, documentation always runs.

### Review Pipeline Updates

Expand human-decision from one decision to three sequential decisions: (1) code findings (APPROVE/REQUEST_CHANGES/BLOCK), (2) lessons (approve/modify/skip each recommendation), (3) template catalogue (approve/modify/skip proposed pattern changes).

Update phase-review and full-spec-review to load task-creation-result handoffs as context, explicitly connect review findings to template catalogue evolution, and present all three categories (code, lessons, templates) as distinct prominent sections in the review report.

Update review-fix to handle three categories of approved changes: code fixes (inline or deferred), lesson changes (always inline — metadata edits), and template catalogue updates (pattern additions, modifications, or deprecations).

### Documentation Restoration

Remove `.claude/README.md`. Restore `.claude/docs/*.md` as maintained source of truth — remove deprecation notices and rewrite for v3.1. Update create-spec to load `./README.md` and project diagrams (`architecture/`, `preview/`) on startup.

## Architecture Overview

The pipeline retains its core structure: skills orchestrate, agents execute steps, handoffs pass context between steps. The key architectural changes are:

Task creation becomes a two-stage process. create-tasks architects the index structure (phases, dependencies, metadata). create-next-task builds the actual task prompts one phase at a time, with its own review loop. This separation means the index structure is stable while prompt content is iteratively refined.

Templates shift from prescriptive to advisory. The composition diagram becomes a pattern catalogue rather than a decision algorithm. create-next-task has full freedom to craft prompts, drawing from the catalogue as reference material. New patterns emerge through the review-driven feedback loop and are added to the catalogue.

Three base pipelines: standard (generator → evaluator → documentation) for implementation work, review (review → human-decision → review-fix) for phase boundary reviews, and evaluator-first (evaluator → conditional generator → documentation) for assessment-driven review/fix phases.

The review pipeline gains richer input (task-creation-result handoffs, process reflections connected to template evolution) and richer output (three distinct human decisions covering code, lessons, and template catalogue).

Alternatives considered: keeping scout as optional (rejected — even optional costs tokens to evaluate), keeping token tracking as aspirational (rejected — fabricated data has negative value), merging create-tasks and create-next-task into one skill (rejected — the architectural step is genuinely different from the authoring step).

## Data Models

### Task Index (tasks/index.yaml) — Updated Fields

`current_phase`: Maintained by documentation step. Updated when tasks in a new phase begin execution.

`next_task`: New field, maintained by documentation step. Contains the task ID of the next task to execute. Work-next reads this for fast lookup instead of parsing all task entries.

### Task Index Entry — Updated Fields

`validations`: Array specifying which checks the evaluator should run for this task. Set by create-next-task during task creation. Possible values: `typecheck`, `lint`, `test`, `build`, `browser`. Empty array means skip all mechanical checks (documentation-only tasks).

### Handoff — New Format

`task-creation-result.md`: Produced by create-next-task for each task. Contains the reasoning behind prompt choices — why specific template patterns were used or departed from, what the prompt is optimised for, and any concerns about the approach. Lives in `tasks/{id}/handoffs/` with an entry in the handoff index.yaml.

### Human Decision — Expanded Structure

Three sequential decisions instead of one:
1. Code findings: APPROVE / REQUEST_CHANGES / BLOCK
2. Lessons: Per-recommendation approve / modify / skip
3. Template catalogue: Per-recommendation approve / modify / skip

## Testing Strategy

This is entirely praxis infrastructure work — markdown, YAML, and skill prompt files. No application code changes, no React components, no TypeScript source to compile. Validation is structural: cross-reference consistency (all scout/token references actually removed), pipeline YAML validity (steps reference existing templates), template internal consistency (no references to removed concepts), and schema compliance (new fields present in templates and schemas).

Browser testing is not applicable. The real validation is running a feature spec through the v3.1 pipeline after this work completes.

## Acceptance Criteria

Every reference to scout removed from active templates, skills, pipelines, reference docs, and composition diagram. Archived specs untouched.

Every `context_stats` field, token monitoring section, and self-assessment logic removed from active templates, skills, and diagrams.

Documentation template explicitly updates `current_phase`, `next_task`, and task status. Template includes clear instructions for each field update.

Work-next no longer writes task status directly. Failure intent is passed to documentation through handoff context.

Work-next phase boundary logic continues through the phase review task, stopping only after the review pipeline completes.

Work-next does not create handoff folders or read step prompts into its own context.

Composition diagram reads as a pattern catalogue with descriptions of what each template offers and when its patterns are useful, not as a rigid selection algorithm.

create-tasks produces the task index structure without writing task prompt content.

create-next-task skill exists with: phase-at-a-time authoring, `validations` array specification per task, subagent review, human decision gate, fix loop, and task-creation-result handoff.

Evaluator collects all errors from the `validations` array before returning results to generator. Results grouped by category.

Evaluator runs `agent-browser --help` before browser tests. Inline agent-browser docs trimmed to task-specific patterns only.

Evaluator-first pipeline YAML exists with evaluator → conditional generator → documentation flow.

Human-decision step presents three sequential decisions: code findings, lessons, template catalogue.

Phase-review and full-spec-review load task-creation-result handoffs and present code/lessons/templates as distinct sections.

Review-fix handles all three categories of approved changes.

`.claude/README.md` removed. `.claude/docs/getting-started.md`, `skills-reference.md`, and `troubleshooting.md` updated with v3.1 content and no deprecation notices.

create-spec loads `./README.md` and project diagrams (`architecture/`, `preview/`) on startup.

## Review Triggers

Phase review after phases 2, 4, and 7 (ownership fixes complete, new skill complete, review pipeline updates complete). Full-spec review after phase 8.

Additional triggers: when 3+ tasks deviate from plan, or on user request.
