# Implementation Plan: Praxis v3.1 — Pipeline Refinements

**Spec**: `.claude/specs/praxis-v3.1/spec.md`
**Created**: 2026-04-03T00:00:00Z
**Total Complexity**: ~30hr across 8 phases, 19 tasks

## Approach

Every task in this plan modifies praxis infrastructure — skill prompts, templates, reference docs, pipeline YAMLs, and diagrams. No application code (TypeScript, React, PHP) is touched. The work is predominantly editing existing markdown and YAML files, with one new skill (create-next-task) and one new pipeline YAML (evaluator-first) to author from scratch.

We're sequencing cleanup before creation: phases 1-2 strip out dead infrastructure and fix ownership, which simplifies the files that phases 3-4 then restructure. Evaluator improvements (phase 5-6) run in parallel conceptually with the template philosophy shift but depend on phase 1's scout/token removal being complete. Review pipeline updates (phase 7) come last because they reference concepts from all prior phases. Documentation restoration (phase 8) is the capstone — it can only describe the system accurately after all changes are in place.

The `generator/skill-implementation.md` template pattern applies to every task in this plan since all output is markdown/YAML prompt content under `.claude/`. The evaluator template `evaluator/prompt.md` applies universally, but validations per task will be minimal or empty since there's no application code to type-check, lint, test, or build. Validation is structural: grep for removed references, verify cross-reference consistency, confirm file existence.

### Alternatives Considered

Doing scout removal and token removal as a single pass was considered and rejected. While many files overlap, the two removals are conceptually distinct and having separate tasks means each has a clear greppable acceptance criterion. This trades a small amount of re-reading files for much better reviewability.

Combining create-tasks restructuring with create-next-task authoring was rejected because the create-tasks changes need to be stable before create-next-task can reference the index structure it produces.

## Implementation Phases

### Phase 1: Pipeline Cleanup

**Goal**: Remove all dead infrastructure — scout step and token tracking — and update the standard pipeline to 3 steps.
**Complexity**: 6hr
**Dependencies**: None

**Tasks**:

1. **pv31-1-1**: Remove scout step — delete files and strip all references

   Delete `templates/scout/default.md`, `templates/handoff/scout-result.md`, and `diagrams/praxis/scout-agent-flow.md`. Remove all scout references from: `skills/work-next/SKILL.md` (lines 113-124 scout step exception, lines 56-61 scout-approved context filtering, line 162 scout fallback, line 233 parallel wave, line 513 trend warning), `skills/create-tasks/SKILL.md` (lines 56-61 scout composition, line 87 pipeline summary, lines 111-112 and 126 scout folder creation, line 133 model assignment, line 135 prompt path, line 145 manifest), `skills/create-plan/SKILL.md` (lines 106-127 scout configuration notes section, line 40 template recommendation), `skills/manage-tasks/SKILL.md` (line 28 scout subdirectory), `templates/base/standard-pipeline.yaml` (scout step definition and comments), `templates/composition-diagram.md` ("When to Skip Scout" section lines 22-34, scout template references), `templates/review/phase-review.md` (lines 124-141 scout effectiveness evaluation, lines 85 and 108 scout metrics, lines 168-180 scout pattern analysis), `templates/review/full-spec-review.md` (lines 163-180 scout effectiveness, lines 165-170 and 281-282 scout metrics, lines 176-180 and 337 scout recommendations), `templates/review/review-fix.md` (line 160 scout inclusion logic, line 197 scout dynamic context), `references/task-folder-schema.md` (scout references in examples lines 37-40, 63-70, 81, 101-175), `references/manifest-schema.md` (line 43-46 scout template references), `references/handoff-index-schema.md` (scout step name references lines 25, 79-83, 114-118). Update standard pipeline from 4 steps to 3.

   Files: `templates/scout/default.md` (delete), `templates/handoff/scout-result.md` (delete), `diagrams/praxis/scout-agent-flow.md` (delete), `skills/work-next/SKILL.md`, `skills/create-tasks/SKILL.md`, `skills/create-plan/SKILL.md`, `skills/manage-tasks/SKILL.md`, `templates/base/standard-pipeline.yaml`, `templates/composition-diagram.md`, `templates/review/phase-review.md`, `templates/review/full-spec-review.md`, `templates/review/review-fix.md`, `references/task-folder-schema.md`, `references/manifest-schema.md`, `references/handoff-index-schema.md`
   Validation: `rg -i "scout" .claude/templates/ .claude/skills/ .claude/references/` returns zero matches (excluding archived specs)
   Complexity: 2hr

2. **pv31-1-2**: Remove token tracking — strip context_stats and monitoring from all templates, skills, and diagrams

   Remove `context_stats` fields and "Context Window Statistics" sections from every handoff template: `handoff/generator-result.md` (lines 27-36), `handoff/evaluator-result.md` (lines 51 and 107), `handoff/documentation-result.md` (lines 42-45 and 70), `handoff/process-reflection.md` (context_stats section). Remove context_stats sections from generator templates: `generator/general.md` (lines 64-68), `generator/react-component.md` (lines 80-85), `generator/refactor.md` (lines 78-83), `generator/skill-implementation.md` (lines 78-83). Remove from evaluator template: `evaluator/prompt.md` (lines 49-51 context_stats in result format). Remove from documentation templates: `documentation/standard.md` (lines 148-152), `documentation/deviation.md` (lines 171-175). Remove from review templates: `review/review-fix.md` (lines 533-536 context_stats report). Remove monitoring thresholds and self-assessment from `skills/work-next/SKILL.md` (lines 486-553 context monitoring, per-step thresholds, session-level trend tracking, parallel batch summary, orchestrator self-assessment). Remove token-related content from diagrams: `diagrams/praxis/orchestrator-control-flow.md` (lines 136-138 250k/300k thresholds, line 242 self-assessment, line 289 monitoring note), `diagrams/praxis/task-execution-pipeline.md` (lines 57, 73, 91, 120, 143, 161 context checkpoints, line 179 monitoring description), `diagrams/praxis/feedback-loop.md` (line 32 context_stats reference, line 79 token threshold sizing, line 131 context stats analysis). Fix `/context` command reference in `references/handoff-index-schema.md` (line 57 — replace with estimation-only guidance).

   Files: All 4 handoff templates, all 4 generator templates, `evaluator/prompt.md`, `documentation/standard.md`, `documentation/deviation.md`, `review/review-fix.md`, `skills/work-next/SKILL.md`, `diagrams/praxis/orchestrator-control-flow.md`, `diagrams/praxis/task-execution-pipeline.md`, `diagrams/praxis/feedback-loop.md`, `references/handoff-index-schema.md`
   Validation: `rg -i "context_stats|tokens_used|token.threshold|/context" .claude/templates/ .claude/skills/ .claude/references/ .claude/diagrams/praxis/` returns zero matches
   Complexity: 2hr

3. **pv31-1-3**: Update standard pipeline YAML and task-folder schema examples

   Rewrite `templates/base/standard-pipeline.yaml` to define a 3-step pipeline: generator, evaluator, documentation. Remove the scout step entirely and update all dynamic context references that used `scout-approved` to use `path` instead. Update `references/task-folder-schema.md` examples to show the 3-step pipeline (remove scout from the complete example at lines 106-154 and the browser-testing example at lines 166-209). Update `references/manifest-schema.md` examples to exclude scout entries. Ensure the handoff chain is correct: generator produces handoff, evaluator receives `from:generator`, documentation receives `all`.

   Files: `templates/base/standard-pipeline.yaml`, `references/task-folder-schema.md`, `references/manifest-schema.md`
   Validation: Read the updated pipeline YAML and verify 3 steps only. Read schema examples and verify no scout references.
   Complexity: 1hr

**Gotchas**: Tasks 1-1 and 1-2 both touch `skills/work-next/SKILL.md` and `review/review-fix.md`. Execute sequentially — task 1-1 first, then 1-2 reads the updated files. Task 1-3 depends on 1-1 completing the scout removal from schema files.

**Phase review**: Yes — this is the foundation. Verify completeness of removal before building on top.

---

### Phase 2: Ownership and Work-Next Fixes

**Goal**: Make documentation the single owner of task status, current_phase, and next_task. Fix work-next bugs and remove unnecessary operations.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:

1. **pv31-2-1**: Add next_task field and update documentation templates to own all index writes

   Add `next_task` field to `templates/tasks-index.yaml` (after `current_phase` at line 3). Update `templates/documentation/standard.md` task status section (lines 87-105) to explicitly include three responsibilities: (a) update task `status` to passed/failed, (b) update `current_phase` when the completed task's phase number is higher than current value, (c) compute and write `next_task` by finding the next pending task with satisfied dependencies using the priority logic (retry candidates first, then next pending by phase). Update `templates/documentation/deviation.md` (lines 89-107) with the same changes. Both templates must include clear field-by-field instructions so agents don't have to infer intent.

   Files: `templates/tasks-index.yaml`, `templates/documentation/standard.md`, `templates/documentation/deviation.md`
   Pattern: Follow existing task status update pattern at `documentation/standard.md:87-105` and extend it
   Validation: Read both documentation templates and verify explicit instructions for `status`, `current_phase`, and `next_task` updates
   Complexity: 2hr

2. **pv31-2-2**: Remove task status writes from work-next and add failure intent passing

   Remove direct task status writes from `skills/work-next/SKILL.md`: the three-failures guardrail (lines 149-157) should detect the failure and pass intent to documentation rather than writing to index.yaml directly, the crash recovery section (lines 383-394) should similarly pass intent, and the task completion section (lines 433-465) should delegate to documentation. Define a failure intent structure that work-next passes as context to the documentation step: `task_status_intent: { status: passed|failed, failure_count: N, reason: "description" }`. The documentation step reads this intent and writes the final state. Also update `templates/handoff/documentation-result.md` (lines 6-9) to include `task_status_intent_received` field showing what intent was passed.

   Files: `skills/work-next/SKILL.md`, `templates/handoff/documentation-result.md`
   Pattern: The existing handoff passing pattern at `work-next/SKILL.md:89-103` shows how context flows between steps — extend this for failure intent
   Validation: `rg "status.*passed|status.*failed|failure_count" .claude/skills/work-next/SKILL.md` returns only reads, no writes to tasks/index.yaml
   Complexity: 2hr

3. **pv31-2-3**: Fix work-next phase boundary logic and remove unnecessary operations

   Fix phase boundary/continuation logic at `skills/work-next/SKILL.md` lines 467-475: the phase boundary should be detected after the phase review task completes (not before it). The review task is part of the phase, so work-next should continue through it. Only stop after the review pipeline's human-decision step completes. Remove handoff folder creation (lines 26-28) — this is already handled by create-tasks during folder setup. Stop reading task step prompts into orchestrator context (lines 45-47) — the prompt should be passed to the subagent, not loaded into the orchestrator's own context window. Update `next_task` reading: work-next should read the `next_task` field from the task index for fast lookup instead of running the full priority parsing logic. Keep the priority logic as fallback for when `next_task` is null. Clarify parallel mode worktree creation (lines 202-203) with concrete instructions on using `isolation: "worktree"` parameter in the Task tool call.

   Files: `skills/work-next/SKILL.md`
   Validation: Read the updated continuation logic and verify phase review is included within the phase boundary. Verify no handoff folder creation. Verify step prompts are passed to agent, not read by orchestrator.
   Complexity: 2hr

**Gotchas**: Task 2-2 modifies work-next heavily, and task 2-3 modifies it further. Execute sequentially. Task 2-1 can run independently since it only touches documentation templates and the index template.

**Phase review**: Yes — ownership is critical to get right. Verify documentation templates have clear instructions and work-next no longer writes status directly.

---

### Phase 3: Template Philosophy Shift

**Goal**: Transform the composition diagram from decision algorithm to pattern catalogue. Restructure create-tasks to be the architect (index only, no prompt content).
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

1. **pv31-3-1**: Rewrite composition diagram as pattern catalogue

   Rewrite `templates/composition-diagram.md` (currently 264 lines) from a rigid decision tree into a pattern catalogue. The current structure ("select exactly one generator template per task, check from top to bottom, use the first match") should become descriptive: each template section describes what patterns it contains, what kinds of work it's suited for, and what an agent crafting a prompt can draw from it. Remove the prescriptive "matching criteria" format and replace with "this template is useful when..." descriptions. Remove the scout sections entirely (already deleted in phase 1, but the composition diagram's structural references to scout inclusion/exclusion logic should be replaced with the 3-step pipeline description). Add a section explaining the catalogue philosophy: templates are reference material and inspiration, create-next-task has full freedom to adapt, combine, or depart from them. Include the evaluator-first pipeline placeholder (to be created in phase 6) with a note that it will be defined later.

   Files: `templates/composition-diagram.md`
   Pattern: The current document at `templates/composition-diagram.md:1-264` — restructure rather than rewrite from scratch, preserving the useful content about what each template does
   Validation: Read the updated document and verify it reads as a catalogue (descriptive, no rigid selection algorithm). Verify no scout references remain.
   Complexity: 2hr

2. **pv31-3-2**: Restructure create-tasks as the architect — index structure only, no prompt content

   Rewrite `skills/create-tasks/SKILL.md` (currently 315 lines). The skill's new role is to read the plan and spec, then produce the task index.yaml with phase definitions, task IDs, dependencies, complexity estimates, and metadata fields that create-next-task will consume. It should not write task prompt content — no step prompt files, no context file copying, no template composition into task folders. Remove Phase 2 (template selection), Phase 4 (task folder creation with step prompts), and the manifest.yaml creation. Keep Phase 1 (plan analysis — building the flat task list with phases, complexity, dependencies, diagrams, lessons, review flags), Phase 3 (composition dialogue — but reframed as reviewing the index structure with the human rather than template selections), Phase 5 (review task auto-creation — these still need index entries), Phase 5b (final tasks), Phase 6 (global index creation), and Phase 7 (progress tracking init). Add fields that create-next-task needs: note in each task entry which template patterns from the catalogue might be relevant (advisory, not prescriptive) and what the intended validations array should be.

   Files: `skills/create-tasks/SKILL.md`, `templates/tasks-index.yaml`
   Pattern: The current create-tasks flow at `skills/create-tasks/SKILL.md:1-315` — preserve the index creation logic, strip the prompt authoring
   Validation: Read the updated skill and verify it produces index.yaml only, with no task folder directory creation or prompt file writing. Verify `next_task` field appears in the template.
   Complexity: 2hr

**Gotchas**: The create-tasks restructuring is significant — the skill loses roughly half its current responsibility. Be careful to preserve the index creation logic that downstream tools depend on: the task entry schema (id, title, phase, folder, status, complexity, dependencies, validations, requires_human_review, failure_count, last_failure_reason, diagrams, lessons, deviations), the meta section (total_tasks, phases, rules, deviation_tracking), and the review task auto-creation logic.

---

### Phase 4: create-next-task Skill

**Goal**: Author the new create-next-task skill for phase-at-a-time task prompt authoring with review loop.
**Complexity**: 6hr
**Dependencies**: Phase 3

**Tasks**:

1. **pv31-4-1**: Create the task-creation-result handoff template

   Create `templates/handoff/task-creation-result.md` defining the handoff format for create-next-task. The handoff captures the reasoning behind prompt choices for each task in the phase: which template catalogue patterns were referenced or departed from, what the prompt is optimised for, the validations array chosen and why (including whether relevant lint/typecheck configs exist for the content type), and any concerns about the approach. This handoff lives in `tasks/{id}/handoffs/task-creation-result.md` with an entry in the handoff index.yaml. Follow the format conventions from existing handoff templates (see `handoff/generator-result.md:1-37` and `handoff/documentation-result.md:1-72` for style). Update `references/handoff-index-schema.md` to include `task-creation-result` as a valid step name.

   Files: `templates/handoff/task-creation-result.md` (new), `references/handoff-index-schema.md`
   Pattern: Follow format at `templates/handoff/generator-result.md:1-37` — flowing prose sections, not YAML
   Validation: Read the new template and verify it includes reasoning, template references, validations rationale, and concerns sections
   Complexity: 1hr

2. **pv31-4-2**: Author the create-next-task skill — core prompt authoring flow

   Create `skills/create-next-task/SKILL.md` with YAML frontmatter (name, description). The skill's core flow: (a) context loading — read the task index to identify the target phase, read the spec and plan for requirements, read the template catalogue (composition diagram) for available patterns, read any task-creation-result handoffs from prior phases for continuity, (b) for each task in the phase, create the task folder structure (`tasks/{id}/` with subdirectories for each pipeline step and `handoffs/`), craft the step prompts by drawing from the catalogue patterns while adapting freely to the task's specific needs, determine the validations array (which checks to run — considering whether relevant configs exist for the content type), write static context files into the task folder, (c) produce a task-creation-result handoff for each task. The skill should be conversational — presenting choices to the human as it works, not running autonomously. Include guidance on when to create new template patterns vs adapting existing ones.

   Files: `skills/create-next-task/SKILL.md` (new)
   Pattern: Follow skill authoring conventions from `skills/create-tasks/SKILL.md:1-20` for frontmatter and structure, `skills/create-spec/SKILL.md:1-30` for conversational flow patterns
   Validation: Read the new skill and verify it covers folder creation, prompt authoring, validations specification, and task-creation-result handoff production
   Complexity: 4hr

3. **pv31-4-3**: Add subagent review and human decision gate to create-next-task

   Extend `skills/create-next-task/SKILL.md` to add the review loop after prompt authoring completes for a phase. The skill spawns a subagent (via Task tool, subagent_type Explore) that reads the created task prompts, compares them against the plan and spec, and produces a review document assessing: whether the prompts address the task requirements, whether template catalogue patterns were used appropriately, whether validations arrays are correct, and any concerns about prompt quality or missing context. The review is presented to the human for a decision gate: approve (proceed to execution), request changes (skill fixes specific issues), or redo (skill rewrites tasks from scratch). On request changes, the skill iterates on the specific issues before re-presenting. Document the review criteria clearly so the subagent has concrete things to evaluate against.

   Files: `skills/create-next-task/SKILL.md`
   Pattern: The review pattern at `templates/review/human-decision.md:1-42` for decision gate format. The subagent spawning pattern from `skills/create-spec/SKILL.md` Phase 2 research agents.
   Validation: Read the updated skill and verify the subagent review, human gate (approve/request-changes/redo), and fix loop are present
   Complexity: 1hr

**Gotchas**: The create-next-task skill is the largest creative piece in this spec. Task 4-2 is the core authoring — get the flow right before adding the review loop in 4-3. The validations array logic needs to account for the fact that praxis-only tasks (markdown/YAML) have no relevant type-check, lint, test, or build configs, while React component tasks need all four.

**Phase review**: Yes — this is the most novel piece. Verify the skill flow is coherent, the handoff format captures meaningful reasoning, and the review loop has concrete evaluation criteria.

---

### Phase 5: Evaluator Improvements

**Goal**: Change evaluator from fail-early to collect-all, add conditional check skipping, update browser testing approach.
**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

1. **pv31-5-1**: Change evaluator from fail-early to collect-all errors

   Rewrite `templates/evaluator/prompt.md` Phase 1 mechanical checks section (lines 34-50). Currently it runs checks in "fail-fast order" and stops immediately on first failure. Change to: run every check in the task's `validations` array regardless of individual failures, capture all outputs, and return results grouped by category (type errors, lint issues, test failures, build errors). The evaluator result handoff should batch all errors so the generator gets a complete picture per retry loop. Update `templates/handoff/evaluator-result.md` to reflect that multiple checks can fail simultaneously — the status fields for each check (typecheck, lint, test, build) are independent, and the `errors` section contains entries for all failed checks. Update the verdict logic: `iterate` means "at least one check failed, generator should fix all", `pass` means all checks passed, `fail` means the evaluator recommends stopping (3rd iteration with persistent failures).

   Files: `templates/evaluator/prompt.md`, `templates/handoff/evaluator-result.md`
   Pattern: The current evaluator structure at `evaluator/prompt.md:34-50` — preserve the check categories, change the execution model
   Validation: Read the updated template and verify no "stop on first failure" language. Verify handoff format supports multiple simultaneous failures.
   Complexity: 1hr

2. **pv31-5-2**: Update evaluator for validations-driven checks and browser testing improvements

   Update `templates/evaluator/prompt.md` to read the `validations` array from the task index and run only those checks. Remove any language about inferring what to check from git diff or file types — the checks to run are determined at task creation time by create-next-task and specified in the validations array. For browser testing: add an instruction to run `agent-browser --help` before any browser test step to get the current CLI reference. Trim the inline agent-browser documentation (lines 127-158 essential commands reference) to task-specific patterns only: session lifecycle (`open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`), `@ref` selector pattern, checkpoint naming convention (`checkpoint-01-description.png`), and authentication flow reference to `config/commands.json`. Remove the command syntax documentation since the `--help` output covers it.

   Files: `templates/evaluator/prompt.md`
   Validation: Read the updated template and verify it references the validations array, has `agent-browser --help` instruction, and has trimmed CLI docs
   Complexity: 1hr

---

### Phase 6: Evaluator-First Pipeline

**Goal**: Create the third base pipeline type for assessment-driven review/fix phases.
**Complexity**: 1hr
**Dependencies**: Phase 5

**Tasks**:

1. **pv31-6-1**: Create evaluator-first pipeline YAML and update catalogue

   Create `templates/base/evaluator-first-pipeline.yaml` defining a 3-step pipeline: evaluator (required, runs first to assess current state), generator (conditional — only runs if evaluator finds issues to fix), documentation (required, always runs). The evaluator step receives context about what to assess (spec requirements, prior phase outputs). The generator step receives the evaluator's findings as handoff context (`dynamic: handoffs: from:evaluator`). Documentation receives all handoffs. The conditional nature of the generator step should be expressed through an `optional: true` flag combined with a note that the orchestrator checks the evaluator verdict: if `pass`, skip generator; if `iterate` or `fail`, run generator. Update `templates/composition-diagram.md` to add the evaluator-first pipeline to the catalogue with guidance on when it's useful: review/fix phases where the goal is "find what's wrong, then optionally fix it", phases that start with assessment rather than implementation.

   Files: `templates/base/evaluator-first-pipeline.yaml` (new), `templates/composition-diagram.md`
   Pattern: Follow format at `templates/base/standard-pipeline.yaml` for YAML structure, `templates/base/review-pipeline.yaml` for conditional step patterns
   Validation: Read the new pipeline YAML and verify 3 steps with correct handoff chain. Read the catalogue and verify the new pipeline is documented.
   Complexity: 1hr

---

### Phase 7: Review Pipeline Updates

**Goal**: Expand human-decision to three sequential decisions, update review templates to consume task-creation handoffs, update review-fix for three categories.
**Complexity**: 4hr
**Dependencies**: Phases 4 and 6

**Tasks**:

1. **pv31-7-1**: Expand human-decision template to three sequential decisions

   Rewrite `templates/review/human-decision.md` (currently 42 lines, single APPROVE/REQUEST_CHANGES/BLOCK decision). Expand to three sequential decision points: (1) code findings — APPROVE (no code issues) / REQUEST_CHANGES (issues need fixing) / BLOCK (critical issues, stop work), (2) lessons — for each proposed lesson recommendation, approve / modify / skip, (3) template catalogue — for each proposed pattern addition or change, approve / modify / skip. Each decision should be presented with clear context: what was found, what's proposed, and what the options mean. The orchestrator pauses for human input at each decision point. The decisions feed into review-fix: code decisions drive code fixes, lesson decisions drive lesson index edits, template decisions drive catalogue updates.

   Files: `templates/review/human-decision.md`
   Pattern: The existing decision format at `review/human-decision.md:1-42` — extend rather than replace
   Validation: Read the updated template and verify three distinct decision sections with clear options for each
   Complexity: 1hr

2. **pv31-7-2**: Update phase-review template — add task-creation context, prominent lesson/template sections

   Update `templates/review/phase-review.md` (currently 356 lines). Add to context loading: read task-creation-result handoffs from each task's `handoffs/task-creation-result.md` to understand why prompts were crafted the way they were. Add a new analysis dimension: "Task Design Assessment" that compares the task-creation reasoning (from handoffs) against actual task outcomes — did the prompt choices lead to good results, where did agents struggle because of prompt issues. Restructure the review report output to present three distinct sections prominently: (a) Code Findings (existing, with severity prefixes), (b) Lesson Recommendations (existing section at lines 261-276, but elevated in prominence — not buried after code findings), (c) Template Catalogue Recommendations (new section — propose pattern additions, modifications, or deprecations based on the task design assessment and process observations). Ensure the scout effectiveness section (already removed in phase 1) and token analysis sections are gone.

   Files: `templates/review/phase-review.md`
   Pattern: The existing review structure at `review/phase-review.md:1-356` — preserve code analysis, add task-creation assessment, restructure output
   Validation: Read the updated template and verify task-creation-result loading, three distinct output sections, no scout or token references
   Complexity: 1hr

3. **pv31-7-3**: Update full-spec-review template — same changes as phase-review plus cross-phase patterns

   Update `templates/review/full-spec-review.md` (currently 397 lines) with the same structural changes as pv31-7-2: add task-creation-result handoff loading, add task design assessment, restructure output into three sections (code, lessons, templates). Additionally, the full-spec review should look for cross-phase patterns in task creation: did prompt quality improve across phases as the template catalogue evolved? Were task-creation-result handoffs from earlier phases useful for later phases? Did the create-next-task review loop catch issues that would have otherwise reached execution? Ensure scout effectiveness and token analysis sections are gone.

   Files: `templates/review/full-spec-review.md`
   Pattern: Follow the changes made to `review/phase-review.md` in pv31-7-2, extending with cross-phase analysis
   Validation: Read the updated template and verify cross-phase task-creation assessment, three distinct output sections, no scout or token references
   Complexity: 1hr

4. **pv31-7-4**: Update review-fix to handle three categories of approved changes

   Update `templates/review/review-fix.md` (currently 538 lines). The skill currently handles code findings and lesson changes, with process improvements as an afterthought. Restructure to handle three explicit categories from the human-decision step: (a) code fixes — same as current (inline for simple, task creation for complex), (b) lesson changes — same as current (always inline: weight adjustments at `review-fix.md:115`, summary rewrites at line 116, deprecation at line 117, new lessons at line 118), (c) template catalogue updates — new category for applying approved pattern additions, modifications, or deprecations to template files under `.claude/templates/`. Template updates are always inline since they're metadata/prompt edits. The scoping dialogue (lines 29-43) should present all three categories and get human decisions. Remove the scout reference at line 160 and line 197 (already removed in phase 1, verify). Ensure the final report/handoff includes what was done in all three categories.

   Files: `templates/review/review-fix.md`
   Pattern: The existing review-fix structure at `review/review-fix.md:1-538` — extend the scoping dialogue and execution paths
   Validation: Read the updated template and verify three categories in scoping, execution, and reporting. Verify no scout or token references.
   Complexity: 1hr

**Phase review**: Yes — this is the last structural change. Verify the three-decision flow is coherent across human-decision, phase-review, full-spec-review, and review-fix.

---

### Phase 8: Documentation Restoration

**Goal**: Remove stale docs, update maintained docs for v3.1, update create-spec context loading.
**Complexity**: 4hr
**Dependencies**: Phases 3, 4, 5, 6, 7

**Tasks**:

1. **pv31-8-1**: Remove .claude/README.md and update getting-started.md

   Delete `.claude/README.md` (108 lines, v2 system documentation that will be superseded by updated docs). Update `.claude/docs/getting-started.md`: remove the deprecation notice (lines 1-3), rewrite the content to describe the v3.1 system — the three pipelines (standard, review, evaluator-first), the authoring flow (create-spec → create-plan → create-tasks → create-next-task → work-next), and how to get started with a new spec. Reference the philosophy guide for underlying principles. Keep the content practical and focused on "what do I do first."

   Files: `.claude/README.md` (delete), `.claude/docs/getting-started.md`
   Validation: Verify `.claude/README.md` does not exist. Read getting-started.md and verify no deprecation notice, v3.1 content.
   Complexity: 1hr

2. **pv31-8-2**: Update skills-reference.md for v3.1

   Update `.claude/docs/skills-reference.md`: remove the deprecation notice (lines 1-3), rewrite to document the current skill set. Cover: create-spec (contemplative exploration), create-plan (spec to plan), create-tasks (architect — index structure), create-next-task (builder — prompt authoring with review loop), work-next (orchestrator), and utility skills (review-progress, pause, compact-lessons, manage-progress, manage-tasks, agent-browser, mermaid-diagram, generate-diagram). For each skill, note its trigger phrases, what it does, and how it fits into the workflow. Reference the three pipeline types and the template catalogue philosophy.

   Files: `.claude/docs/skills-reference.md`
   Validation: Read the updated doc and verify no deprecation notice, all current skills documented, v3.1 concepts present (create-next-task, template catalogue, three-decision review)
   Complexity: 2hr

3. **pv31-8-3**: Update troubleshooting.md and create-spec context loading

   Update `.claude/docs/troubleshooting.md`: remove the deprecation notice (lines 1-3), rewrite for v3.1. Cover common issues: task failures and the retry loop (generator-evaluator cycle, three-failures guardrail), phase boundary behaviour, deviation management, recovery strategies for stalled specs, and how to use review-progress / manage-tasks for diagnostics. Remove references to v1's `agents/` directory and named agents. Update `skills/create-spec/SKILL.md` context loading section (lines 14-19): add instructions to read `./README.md` (project readme, not `.claude/README.md` which no longer exists) and load project-level diagrams from `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` (explicitly skip `.claude/diagrams/praxis/` since those are pipeline diagrams, not project diagrams).

   Files: `.claude/docs/troubleshooting.md`, `skills/create-spec/SKILL.md`
   Validation: Read troubleshooting.md and verify no deprecation notice, no v1 references. Read create-spec and verify `./README.md` loading and project diagram loading (architecture/, preview/ only).
   Complexity: 1hr

**Full-spec review**: Yes — after phase 8, run a full-spec review across all phases.

---

## Diagram Impact

The following diagrams are affected by this plan:

`diagrams/praxis/scout-agent-flow.md`: Deleted entirely by pv31-1-1.

`diagrams/praxis/orchestrator-control-flow.md`: Modified by pv31-1-2 (remove token monitoring nodes), pv31-2-3 (update phase boundary logic), and pv31-2-2 (remove task status write nodes). The flow should reflect the 3-step pipeline, documentation as single status writer, and no token thresholds.

`diagrams/praxis/task-execution-pipeline.md`: Modified by pv31-1-1 (remove scout step from pipeline), pv31-1-2 (remove context checkpoint nodes), pv31-5-1 (update evaluator to collect-all). The pipeline should show generator → evaluator → documentation with the collect-all error flow.

`diagrams/praxis/feedback-loop.md`: Modified by pv31-1-2 (remove token-related feedback paths and context_stats references), pv31-7-2 (add task-creation-result as input to review, show three-decision human gate).

`diagrams/praxis/template-composition-flow.md`: Modified by pv31-3-1 (reflect catalogue philosophy instead of decision tree) and pv31-3-2 (show create-tasks/create-next-task split).

## Lesson Suggestions

Phase 1: `refactors-replace` — this phase is removing old approaches (scout, token tracking) and replacing with simpler alternatives (3-step pipeline, no monitoring). The lesson's core principle of "delete old, don't preserve both" applies directly.

Phase 2: `acceptance-criteria` — ownership changes need precise verification. The lesson about criteria actually verifying stated goals helps ensure documentation templates truly own the writes and work-next truly stops writing.

Phase 3: `conversational-vs-autonomous` — the create-tasks restructuring changes it from a partially autonomous skill (it used to compose task folders) to a more architectural role. Understanding the conversational vs autonomous boundary helps position it correctly.

Phase 4: `yaml-frontmatter`, `conversational-vs-autonomous` — the new skill needs correct frontmatter for Claude Code integration, and the create-next-task skill is conversational (dialogue with human) but spawns autonomous subagents for review.

Phase 7: `review-fix-all-scope` — the expanded three-decision review needs to respect "fix all" across all three categories, not just code findings.

Phase 8: None — documentation writing doesn't match any specific risk patterns.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented) — every task references specific line numbers from the exploration agent's inventory
- [x] No placeholders or TODOs in implementation steps — all tasks have concrete descriptions of what to change
- [x] Every task has executable validation command (not generic) — each task has specific grep/read validation
- [x] Integration points mapped to specific files — all cross-file dependencies noted (e.g., work-next reading next_task, documentation writing it)
- [x] Gotchas documented with mitigation strategies — sequential execution order noted for tasks touching same files
- [x] External dependencies have versions specified — N/A, no external dependencies
- [x] Edge cases listed with test approaches — N/A for infrastructure changes, but boundary conditions (phase review task as part of phase, empty validations array) are documented
- [x] Template selections have rationale — all tasks use skill-implementation pattern (praxis infrastructure), noted once at top
- [x] Context files reference actual codebase paths — all paths verified against exploration inventory

## Codebase Patterns Identified

Skill authoring follows a consistent structure: YAML frontmatter with name and description, then markdown sections for context loading, process steps, and output format. See `skills/create-spec/SKILL.md:1-377` and `skills/create-tasks/SKILL.md:1-315` for the established pattern.

Template files use a consistent structure: role statement, key principles as sections, output format section at the end. See `templates/generator/general.md:1-68` for the minimal version and `templates/evaluator/prompt.md:1-224` for the comprehensive version.

Handoff templates define the contract between pipeline steps. They use either flowing prose sections (generator-result, documentation-result) or YAML structured output (evaluator-result, scout-result). The new task-creation-result handoff should use flowing prose since it captures reasoning.

Pipeline YAMLs define ordered step arrays with step name, prompt path, model, context, dynamic context, handoff path, and optional flag. See `templates/base/standard-pipeline.yaml:1-53` for the current 4-step format that will become 3-step.

## Bootstrap Rule — Do Not Modify v3.1 Task Artifacts

This spec is being built using the praxis-v3 pipeline. The tasks created for praxis-v3.1 will use v3 conventions (scout steps in pipelines, context_stats in handoffs, rigid template selection, single-decision reviews). This is expected and correct — the v3.1 changes are what these tasks are building, not what they should already use. Review agents must not flag v3.1's own task artifacts as findings. Specifically: task folder structures, pipeline YAMLs, handoff formats, and prompt content within `.claude/specs/praxis-v3.1/tasks/` are not to be updated during this spec's execution. The first spec run after v3.1 completes will be the one that uses the new patterns.

## Deviation Budget

**Expected deviations**: 3-4 per 19 tasks (slightly below the 2-4 per 10 baseline).

This spec is primarily editing existing files with well-understood content rather than building novel features. The main deviation risk is in phase 4 (create-next-task) where the skill design may need to evolve as it takes shape. The review pipeline updates in phase 7 may also surface design tensions when the three-decision flow is actually written out. Phases 1-2 (cleanup and ownership) have very low deviation risk since the changes are mechanical.

## Dependencies & Integration Points

No external dependencies — all changes are to files within `.claude/`.

Internal integration points across the plan:

`templates/tasks-index.yaml` (pv31-2-1) ↔ `skills/work-next/SKILL.md` (pv31-2-3): work-next reads `next_task` from the index that documentation writes

`templates/documentation/standard.md` (pv31-2-1) ↔ `skills/work-next/SKILL.md` (pv31-2-2): documentation receives failure intent from work-next

`templates/composition-diagram.md` (pv31-3-1) ↔ `skills/create-next-task/SKILL.md` (pv31-4-2): create-next-task reads the catalogue for pattern inspiration

`templates/handoff/task-creation-result.md` (pv31-4-1) ↔ `templates/review/phase-review.md` (pv31-7-2): phase review loads task-creation handoffs

`templates/review/human-decision.md` (pv31-7-1) ↔ `templates/review/review-fix.md` (pv31-7-4): review-fix receives three categories of decisions from human-decision

## Risk Assessment

**High risk areas**: The create-next-task skill (phase 4) is the most complex creative piece. If the skill flow is wrong, every subsequent spec's task creation will suffer. Mitigation: phase review after phase 4, with explicit assessment of whether the skill design is coherent.

**Medium risk areas**: The review pipeline updates (phase 7) touch four interconnected templates. If the three-decision flow doesn't hang together, the review cycle breaks. Mitigation: phase review after phase 7, testing the flow conceptually.

**Low risk areas**: Phases 1-2 (cleanup and ownership) are mechanical edits with greppable acceptance criteria. Phase 8 (documentation) is straightforward prose writing.

**Unknown complexity**: How detailed should the task-creation-result handoff be? Too shallow and it's useless for reviews. Too deep and it's busywork. The phase 4 review should assess this.

## Success Criteria

Every acceptance criterion from the spec is addressed by at least one task in this plan. The plan's task-level validations collectively cover every criterion. The deviation budget allows for 3-4 adjustments during execution, primarily in phases 4 and 7 where creative design decisions may evolve.
