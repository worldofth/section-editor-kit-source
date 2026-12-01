# Implementation Plan: Praxis v2 — Task Folder Architecture

**Spec**: `.claude/specs/praxis-v2/spec.md`
**Created**: 2026-03-17
**Total Complexity**: ~80hr across 8 phases

## Approach

The current praxis framework encodes workflow decisions in thick skills and agents that run at execution time. The restructuring moves these decisions to authoring time by decomposing skills and agents into composable templates, assembling them into per-task folders, and executing them through a generic subagent orchestrated by a thinned `work-next`. The work happens in a parallel `.claude-new` directory so the existing system remains operational throughout.

We're using a build-alongside-then-cutover strategy because the existing `.claude/` system must remain functional while `.claude-new` is being constructed. Every phase produces usable artifacts that can be tested independently before the final rename ceremony. This is fundamentally the `refactors-replace` lesson applied at the system level — but with a deliberate coexistence period since we're building the replacement tools with the tools being replaced.

The test feature "component selector with images and descriptions" (from `future-plans.md:84`) serves as a concrete validation vehicle. By Phase 3 we'll run an actual create-spec → create-plan → create-tasks → work-next cycle through the new system using this feature. This is both a genuine product improvement and a stress test of the new architecture.

### Alternatives Considered

The incremental migration approach (modify `.claude/` in place, one skill at a time) was rejected because changing work-next mid-flight could break the ability to continue building the system. The current 743-line orchestrator would need to understand both old-format tasks (flat files) and new-format tasks (folders) simultaneously, creating a confusing hybrid state.

A complete rewrite without reference to the current system was rejected because the existing agents and skills contain hard-won workflow knowledge embedded across 17 lessons and 17 completed specs. Extracting this knowledge into templates preserves it structurally rather than re-learning it.

## Codebase Patterns Identified

The target "codebase" for this spec is the `.claude/` directory itself — markdown prompts, YAML configuration, and shell scripts. This is not a React feature spec, so validation is primarily through real execution rather than type-checking and test suites.

Current skill structure: SKILL.md files with YAML frontmatter (name, description, user-invocable flag per `yaml-frontmatter` lesson) live in `.claude/skills/{name}/SKILL.md`. The largest is `work-next` at 743 lines, the smallest is `frontend-design` at 41 lines. Agent definitions live in `.claude/agents/{name}.md` with YAML frontmatter (name, description, subagent_type). The largest is `review-agent` at 307 lines.

Templates currently live in `.claude/templates/` as 10 flat files: `diagram.md`, `lesson-detail.md`, `lessons-index.yaml`, `progress-index.yaml`, `progress.md`, `project-plan.md`, `session.md`, `spec.md`, `task.md`, `tasks-index.yaml`. These are document format templates, not workflow templates — the new template library adds a distinct category of workflow execution templates.

Worktree infrastructure comprises 9 shell scripts in `.claude/scripts/` handling creation, merging, cleanup, registry, and browser site provisioning. These are carried over unchanged.

Diagrams are in `.claude/diagrams/` organised by domain (`architecture/`, `preview/`). Eight existing diagram files, all documenting the React application architecture rather than the praxis framework itself. The praxis-v2 spec calls for new diagrams documenting the framework.

## Implementation Phases

### Phase 1: Template Library and Folder Structure

**Goal**: Establish the `.claude-new` directory skeleton, extract templates from existing skills/agents into composable fragments, and create the composition diagram that guides template selection.

**Complexity**: 16hr
**Dependencies**: None

This phase is the foundation. Every subsequent phase depends on the template library and directory structure being in place. The key insight is that templates are not just copied fragments — they're rewritten as self-contained prompts that work without the surrounding skill/agent context that currently gives them meaning.

**Tasks**:

1. **pv2-1-1**: Create `.claude-new` directory skeleton
   - Create the full directory tree from `spec.md:132-197` (CLAUDE.md, README.md, config/, templates/ with all subcategories, skills/, specs/, lessons/, context/, diagrams/, scripts/, docs/, references/)
   - Copy over unchanged files: `config/commands.json`, all `lessons/*.md` and `lessons/index.yaml`, `scripts/*.sh` (all 9 worktree scripts), `references/communication-style.md`, `templates/` (existing document templates carried over alongside new workflow templates)
   - Create `specs/active.yaml` and `specs/completed.yaml` (empty, fresh start for the new system)
   - Create `specs/archive/` directory for historical specs during cutover
   - Validation: directory structure matches spec, all carried-over files are byte-identical to originals
   - Complexity: 1hr

2. **pv2-1-2**: Extract coding step templates from `coding-agent.md`
   - Source: `.claude/agents/coding-agent.md` (98 lines)
   - Target: `.claude/templates/coding/` — four variants: `react-component.md`, `skill-implementation.md`, `refactor.md`, `general.md`
   - Each template must be a complete self-contained prompt that a generic subagent can execute without any surrounding agent definition context. Include: what the agent should do, what files it receives (described generically — "read the files listed in your context"), how to handle errors, what to produce as output, and the universal "include context window stats in your handoff" instruction
   - `react-component.md` focuses on React patterns (component files, test files, hook integration), `skill-implementation.md` on markdown/YAML prompt writing, `refactor.md` on replacing old code with new (incorporate `refactors-replace` lesson structurally), `general.md` as catch-all
   - Also create `.claude/templates/handoff/coding-result.md` defining the expected output format: files changed, deviations from plan, lessons applied, context window stats
   - Reference patterns from current coding-agent: action-first approach, batch reads/edits, retry handling with error context (`.claude/agents/coding-agent.md`)
   - Validation: each template is self-contained (no references to "the brief" or "work-next"), includes context window stats instruction, matches the handoff format
   - Complexity: 2hr

3. **pv2-1-3**: Extract validation step templates from `validation-agent.md`
   - Source: `.claude/agents/validation-agent.md` (73 lines)
   - Target: `.claude/templates/validation/` — three variants: `full-suite.md`, `lightweight.md`, `browser.md`
   - `full-suite.md`: fail-fast ordering (type-check → lint → test → build), structured pass/fail output, error capture verbatim, working directory awareness for worktrees. Commands come from `.claude/config/commands.json`, not hardcoded
   - `lightweight.md`: type-check and lint only, for tasks that don't touch runtime code
   - `browser.md`: agent-browser session lifecycle, snapshot-interact-re-snapshot cycle, screenshot capture, structured checkpoint-level results. Source: `.claude/agents/browser-testing-agent.md` (188 lines)
   - Also create `.claude/templates/handoff/validation-result.md` and `.claude/templates/handoff/browser-result.md` defining output formats
   - Key constraint from current validation-agent: agent does NOT modify files, does NOT fix code, does NOT interpret importance — it reports raw results
   - Validation: templates reference `commands.json` not hardcoded commands, include context window stats, browser template includes agent-browser patterns
   - Complexity: 2hr

4. **pv2-1-4**: Extract documentation step templates from `documentation-agent.md`
   - Source: `.claude/agents/documentation-agent.md` (134 lines)
   - Target: `.claude/templates/documentation/` — two variants: `standard.md`, `deviation.md`
   - `standard.md`: progress session writing (two-step pattern: write .md file first, then Edit index.yaml), task status update in tasks/index.yaml, commit message crafting. Incorporate the session format from `.claude/templates/session.md`
   - `deviation.md`: extends standard with deviation recording — both task-level (flat array in task entry) and meta-level (increment count, add task ID to tasks_with_deviations)
   - Also create `.claude/templates/handoff/documentation-result.md` defining output: session file path, commit message, task status change, deviations recorded
   - Validation: templates maintain two-step progress pattern, include all three session variants (standard, deviation, retry)
   - Complexity: 1hr

5. **pv2-1-5**: Extract review pipeline templates from `review-agent.md`
   - Source: `.claude/agents/review-agent.md` (307 lines) and `.claude/skills/review-fix/SKILL.md` (168 lines)
   - Target: `.claude/templates/review/` — three variants: `phase-review.md`, `full-spec-review.md`, `review-fix.md`
   - `phase-review.md`: reads phase tasks, sessions, git diffs, lessons; analyses security/type-safety/logic/patterns/performance/test-coverage; generates finding format with severity categories; lesson alignment verification (prescription vs self-report vs code evidence); produces review report
   - `full-spec-review.md`: reads entire spec, all sessions, all phase reviews, all changed files; cross-phase consistency analysis
   - `review-fix.md`: reads review report findings, presents to human for scoping decisions, executes fixes, creates follow-up tasks if needed, can create sub-phases (5.5, 5.7) with their own review tasks. This is the generative review capability from the spec
   - Also create `.claude/templates/base/review-pipeline.yaml` defining the review task pipeline structure (review → human-decision → review-fix → optional-sub-phase-creation)
   - Validation: review templates include lesson alignment verification, review-fix includes sub-phase creation capability, generative task creation is explicit
   - Complexity: 4hr

6. **pv2-1-6**: Extract scout agent template and diagrams template
   - Target: `.claude/templates/scout/default.md` — the scout reads all proposed context files (static from task folder + dynamic from orchestrator paths) and produces an approval/rejection handoff
   - The prompt instructs the agent to: read each proposed file, evaluate relevance against the task goal (provided as context), produce YAML-formatted handoff with approved files (+ rationale), rejected files (+ rejection reason), overall assessment with token savings estimate
   - Also create `.claude/templates/handoff/scout-result.md` matching the scout handoff format from `spec.md:284-299`
   - For diagrams: extract from `.claude/agents/diagrams-agent.md` (97 lines) into a coding template variant or inline step. The diagrams agent currently just evaluates impact and delegates to `/mermaid-diagram` — this becomes a conditional step in the documentation phase rather than a separate template. Add diagram update instructions as an optional section in `documentation/standard.md` triggered by the task's diagrams array
   - Validation: scout template produces valid YAML handoff format, diagrams handling is integrated into documentation step
   - Complexity: 2hr

7. **pv2-1-7**: Create base pipeline templates and composition diagram
   - Target: `.claude/templates/base/standard-pipeline.yaml` — the default task folder pipeline structure (scout → coding → validation → documentation) matching `spec.md:205-249`
   - Target: `.claude/templates/base/review-pipeline.yaml` — the review task pipeline structure
   - Target: `.claude/templates/composition-diagram.md` — the primary reference for `create-tasks` template selection. Shows: natural step ordering, which steps are optional (browser-testing is optional, diagram updates are optional, scout can be skipped for trivial tasks), decision criteria for each template variant (when to use `react-component.md` vs `general.md`, when to use `full-suite.md` vs `lightweight.md`), and how review tasks are structured
   - The composition diagram should reference every template file by path and explain the selection logic in prose with examples
   - Validation: pipeline templates parse as valid YAML, composition diagram references all template files, decision criteria are unambiguous
   - Complexity: 2hr

8. **pv2-1-8**: Create task folder index schema and manifest format
   - Target: document the `index.yaml` schema from `spec.md:205-249` as a referenceable schema file (could be a template or a reference doc in `.claude/references/`)
   - Target: document the `manifest.yaml` format from `spec.md:304-317` — records which templates were used to compose the task folder
   - Target: document the `handoffs/index.yaml` format from `spec.md:253-280` — tracks completion status and context stats per step
   - These are reference documents that `create-tasks` reads when composing task folders and `work-next` reads when executing them
   - Validation: schemas are complete, include all fields from spec data models, include examples
   - Complexity: 1hr

**Gotchas**:
- Templates extracted from agents need to work without the brief-assembly logic that currently lives in work-next. Each template must describe its own input expectations rather than assuming a specific brief format.
- The `refactors-replace` lesson applies here: we're creating new templates, not modifying old agents. The old agents remain in `.claude/agents/` untouched.
- The composition diagram is the most important artifact in this phase — it becomes the primary reference for all template selection in Phase 3. Getting this wrong means `create-tasks` makes poor composition choices.

### Phase 2: Generic Subagent and Thin Orchestrator

**Goal**: Build the thin `work-next` orchestrator that reads task folder indexes and executes pipelines through a generic subagent. Validate with a manually-composed task folder. Implement the scout agent's integration with the orchestrator (the one exception where orchestrator reads handoff content).

**Complexity**: 16hr
**Dependencies**: Phase 1

This phase proves the core execution model. We build the new `work-next` in `.claude/skills/work-next/` — a much thinner skill that reads a task folder's `index.yaml` and dispatches each step as a generic subagent with the step's prompt and context. The current parallel execution / worktree infrastructure is carried over but adapted to the new task folder format.

**Tasks**:

1. **pv2-2-1**: Write thin `work-next` SKILL.md — sequential execution path
   - Target: `.claude/skills/work-next/SKILL.md`
   - The new orchestrator reads the task folder's `index.yaml`, iterates through pipeline steps, and for each step: assembles the prompt (reads the step's `prompt` file path), collects static context files (from step's `context` array), resolves dynamic context (lessons path, progress path, handoff paths from previous steps), and launches a generic subagent via the Task tool
   - Task priority logic carries over from current work-next: retry candidates (failed, count < 3) → blocked (count >= 3) → next pending by phase → all complete. This reads from `tasks/index.yaml` which maintains the same control-plane format
   - Sequential execution flow: for each pipeline step, spawn Task with subagent_type="general-purpose", prompt = step's prompt file content, and include paths to context files in the prompt instructions (agent reads them itself)
   - Scout step handling: after scout completes, orchestrator reads scout handoff to determine approved context for subsequent steps. Steps with `dynamic: scout-approved` get only scout-approved paths instead of all proposed paths
   - Control flow: agent returns conversationally. If agent signals out-of-order (e.g., "validation failed, return to coding"), orchestrator respects this within the three-failures guardrail. Track failure count per task, not per step
   - After each step, orchestrator reads the handoff index to verify completion and check context window stats
   - Continuation logic after task completion: same as current (phase boundary → stop, blocked → stop, otherwise → next task)
   - Pattern reference: current `work-next` SKILL.md at `.claude/skills/work-next/SKILL.md` for priority logic (lines ~50-100), continuation logic (lines ~650-743)
   - Validation: skill has valid YAML frontmatter per `yaml-frontmatter` lesson, sequential pipeline execution works for a 4-step pipeline, scout filtering is applied, out-of-order signals are handled
   - Complexity: 4hr

2. **pv2-2-2**: Write thin `work-next` — parallel execution path
   - Extend `.claude/skills/work-next/SKILL.md` with parallel batch mode
   - Parallel batch identification: same logic as current — all tasks in same phase with satisfied dependencies. If >1 eligible → parallel, else sequential
   - Worktree setup: invoke `scripts/worktree-setup.sh` per task, registry management via `scripts/worktree-registry.sh`
   - Browser site provisioning for tasks with browser validation: `scripts/worktree-wp-setup.sh`, `scripts/worktree-nginx.sh`, `scripts/worktree-hosts.sh`
   - For each task in parallel: execute its pipeline (scout → coding → validation → docs) independently in its worktree
   - Sequential rebasing after all tasks complete: `scripts/worktree-merge.sh` per task, post-merge validation (type-check + test) after each merge
   - Browser testing happens after merging (sequential, against main site)
   - Worktree cleanup after all succeed: `scripts/worktree-cleanup.sh` per task, then `scripts/worktree-cleanup-all.sh` for any stragglers
   - Error recovery scenarios carry over from current work-next: stale worktree detection at session start, coding agent crash recovery, post-merge validation failure handling, merge conflict handling
   - Pattern reference: current work-next parallel mode (lines ~350-650) for worktree lifecycle, registry management, and error recovery
   - Validation: parallel pipeline dispatches multiple Task tool calls, worktree scripts are invoked correctly, rebasing order is sequential
   - Complexity: 4hr

3. **pv2-2-3**: Compose a test task folder by hand and execute it
   - Manually compose a task folder for a trivial real change — something like adding a comment or updating a version string in the product codebase
   - The folder should follow the `index.yaml` schema from pv2-1-8 with all four pipeline steps (scout → coding → validation → documentation)
   - Use the standard-pipeline template from pv2-1-7 as the base, fill in actual file paths for context, actual lesson paths, actual progress paths
   - Execute this task folder through the new work-next from pv2-2-1 in sequential mode
   - Validate: scout produces approval/rejection handoff, coding agent receives only scout-approved context, validation agent runs checks, documentation agent writes progress entry and commit message, handoff index tracks all steps with context window stats
   - This is the primary validation of assumptions A1 (prompt-based constraints), A3 (scout filtering), A4 (handoff communication), and A6 (context stats are actionable)
   - If execution fails, iterate on work-next and templates until the pipeline completes successfully
   - Complexity: 2hr

4. **pv2-2-4**: Adapt `manage-tasks` skill for folder-based tasks
   - Target: `.claude/skills/manage-tasks/SKILL.md`
   - The task index format (`tasks/index.yaml`) is largely unchanged — tasks still have id, title, phase, status, complexity, dependencies, validations, failure_count, etc. The difference is that each task ID now corresponds to a folder (`tasks/{id}/`) instead of a file (`tasks/{id}.md`)
   - `manage-tasks` needs to: read/write task entries in the index (same as current), understand that task context lives in `tasks/{id}/index.yaml` and `tasks/{id}/` subfolders (for status queries that show task details), and handle the new fields like `pipeline` steps and `handoffs` directory
   - Carry over current manage-tasks functionality: status updates, dependency queries, next-task identification, task splitting, adding new tasks
   - Pattern reference: current `.claude/skills/manage-tasks/SKILL.md` (153 lines)
   - Validation: skill has valid frontmatter, can query and update task status in the index
   - Complexity: 1hr

5. **pv2-2-5**: Adapt remaining carried-over skills
   - Target: `.claude/skills/` for: `manage-progress`, `review-progress`, `pause`, `review-spec`, `compact-lessons`, `mermaid-diagram`, `generate-diagram`, `agent-browser`
   - These skills are largely unchanged in the new system. The main adaptation is updating file path references from `.claude/` to the new location (which after cutover will be `.claude/` again, so paths may not need changing at all) and ensuring they read from the correct spec/task/progress locations
   - `review-progress` gets a minor update: when showing task details, it should understand the folder structure (read `tasks/{id}/index.yaml` for pipeline status, check `tasks/{id}/handoffs/` for execution history)
   - `pause` is unchanged — it reads progress entries and tasks index, both of which maintain the same format
   - `compact-lessons` is unchanged — lessons system is carried over as-is
   - Validation: each skill has valid frontmatter, file path references are correct
   - Complexity: 2hr

**Gotchas**:
- The generic subagent is launched via `Task` tool with `subagent_type="general-purpose"`. It has full tool access. The prompt content alone constrains its behaviour — this is assumption A1 being tested.
- The scout handoff is the one place the orchestrator reads handoff content. This exception must be clearly documented in work-next to avoid confusion about the "orchestrator doesn't read handoffs" rule.
- The `conversational-vs-autonomous` lesson is critical here: work-next remains a conversational skill that spawns autonomous subagents as first-level Task tool calls. No intermediary orchestrator agent — the lesson about agent depth must be structurally respected.

### Phase 3: Task Authoring Pipeline

**Goal**: Update `create-tasks` to compose task folders from templates, update `create-plan` for the richer task structure, and auto-add review tasks at end of each phase. Validate by running the test feature ("component selector images/descriptions") through create-spec → create-plan → create-tasks.

**Complexity**: 16hr
**Dependencies**: Phase 2

This is where template composition becomes real. The updated `create-tasks` reads the composition diagram, selects appropriate templates per task, and produces task folders instead of flat task files.

**Tasks**:

1. **pv2-3-1**: Update `create-tasks` for folder-based task output
   - Target: `.claude/skills/create-tasks/SKILL.md`
   - The skill reads `project-plan.md` (same input as current), but instead of producing flat `tasks/{id}.md` files plus a `tasks/index.yaml`, it produces `tasks/{id}/` folders with:
     - `index.yaml` — the pipeline definition matching spec schema (`spec.md:205-249`)
     - `manifest.yaml` — records which templates were used (`spec.md:304-317`)
     - Subfolders per pipeline step (e.g., `scout/`, `coding/`, `validation/`, `documentation/`) containing the prompt and any static context files
     - Empty `handoffs/` directory with initial `handoffs/index.yaml`
   - Template composition flow: for each task, consult the composition diagram (`.claude/templates/composition-diagram.md`) to select base pipeline (standard or review), select step variants (which coding template, which validation template), then instantiate templates into the task folder with task-specific customisations noted in the manifest
   - Auto-add review tasks: at the end of each phase, create-tasks adds a review task using the `review-pipeline.yaml` base template. The review task has phase-review as its coding step template
   - Sub-phase support: the skill understands that review tasks can request sub-phases. This is documented in the review pipeline template rather than in create-tasks logic — create-tasks just needs to support fractional phase numbers (5.5, 5.7) when creating additional tasks
   - Human dialogue during composition: present the selected templates per task, ask if customisations are needed (add/remove context files, change template variant, skip optional steps like browser testing)
   - The global `tasks/index.yaml` maintains backward-compatible format with additional fields: `folder: tasks/{id}/` pointing to the task folder
   - Pattern reference: current `.claude/skills/create-tasks/SKILL.md` (185 lines) for task breakdown patterns, dependency identification, validation selection
   - Validation: produces valid task folders matching index schema, manifest records template provenance, review tasks exist at end of each phase, human can adjust composition
   - Complexity: 4hr

2. **pv2-3-2**: Update `create-plan` for richer task structure
   - Target: `.claude/skills/create-plan/SKILL.md`
   - The plan output format expands to include: template suggestions per task (which coding variant, which validation variant), context file suggestions (which existing files should be included as static context per task), and explicit scout configuration notes (what dynamic context is proposed for scout evaluation)
   - The existing "Diagram Impact" and "Lesson Suggestions" sections remain and feed into task folder composition
   - The NO_PRIOR_KNOWLEDGE_TEST checklist remains but adds: "Template selections have rationale" and "Context files reference actual codebase paths"
   - Pattern reference: current `.claude/skills/create-plan/SKILL.md` (133 lines) and `.claude/templates/project-plan.md`
   - Validation: plan output includes template suggestions, context file suggestions, and scout config notes
   - Complexity: 2hr

3. **pv2-3-3**: Run the test feature through create-spec
   - Create a real spec for the "component selector with images and descriptions" feature using `.claude/skills/create-spec/`. This is the feature from `future-plans.md:84` — adding image previews, hover-to-zoom, component descriptions, and a list view to the component selector modal
   - The spec should be small (3-5 phases) and exercise the updated create-spec with research subagents (Phase 5's feature, but we can test the basic spec creation flow now)
   - Store the spec in `.claude/specs/component-selector-preview/`
   - This task is primarily about validating that the authoring pipeline works end-to-end, not about the feature itself
   - Validation: spec is complete, stored in `.claude/specs/`, follows spec template format
   - Complexity: 2hr

4. **pv2-3-4**: Run the test feature through create-plan
   - Run the component-selector-preview spec through `.claude/skills/create-plan/` using the updated skill from pv2-3-2
   - The plan should include template suggestions and context file suggestions for each task
   - Validate that the plan's enriched format provides enough information for create-tasks to compose task folders
   - Store in `.claude/specs/component-selector-preview/project-plan.md`
   - Validation: plan includes template suggestions, context files, and scout configuration notes
   - Complexity: 2hr

5. **pv2-3-5**: Run the test feature through create-tasks
   - Run the component-selector-preview plan through `.claude/skills/create-tasks/` using the updated skill from pv2-3-1
   - This is the first real test of template composition: create-tasks should produce task folders with composed pipelines, manifests recording template provenance, and review tasks at end of each phase
   - Validate the produced task folders: each has valid `index.yaml`, prompt files exist, static context files exist, manifest records which templates were used
   - Validation: task folders are complete and valid, review tasks exist at phase boundaries, manifests are populated
   - Complexity: 2hr

6. **pv2-3-6**: Execute one task from the test feature through work-next
   - Pick one task from the component-selector-preview spec and execute it through the new `.claude/skills/work-next/`
   - This validates the full loop: authored task folder → thin orchestrator → generic subagent execution → handoff artifacts → progress recording
   - Compare context window usage, execution quality, and handoff artifact completeness against what the current system would produce
   - If execution fails, iterate on templates and work-next until the task completes successfully
   - This validates assumptions A2 (template composition is manageable) and A5 (frozen snapshots enable retrospective analysis)
   - Validation: task executes successfully, handoff artifacts are complete, progress is recorded, context window stats are captured
   - Complexity: 4hr

**Gotchas**:
- The `create-spec` skill in `.claude-new` may not have the research subagent feature yet (that's Phase 5). For pv2-3-3, use the current create-spec structure and add research subagents later. Don't block the test feature on Phase 5.
- Template composition during create-tasks is a human-interactive process. The skill needs to present choices clearly and allow the human to adjust — this is where assumption A2 (composition manageability) gets tested.
- The `acceptance-criteria` lesson is directly relevant: the validation for pv2-3-6 must actually verify execution quality, not just "it ran without errors."

### Phase 4: Review and Feedback Loop

**Goal**: Restructure review as a task folder template with generative capabilities — the review pipeline can create new tasks, sub-phases, and drive template evolution through frozen snapshot comparison.

**Complexity**: 8hr
**Dependencies**: Phase 3

**Tasks**:

1. **pv2-4-1**: Update `review` skill for task-folder-based reviews
   - Target: `.claude/skills/review/SKILL.md`
   - The review skill becomes simpler: it identifies the review task at the end of the current phase and tells work-next to execute it. The review task folder contains the review pipeline (phase-review → human-decision → review-fix if needed)
   - The skill no longer carries the review logic itself — that's in the review templates (`phase-review.md`, `full-spec-review.md`, `review-fix.md`) which are composed into the review task folder
   - Full-spec review mode: creates an ad-hoc review task folder using the `full-spec-review.md` template
   - Pattern reference: current `.claude/skills/review/SKILL.md` (91 lines) — already thin, gets thinner
   - Validation: review skill correctly identifies and triggers review tasks, full-spec review creates ad-hoc task folder
   - Complexity: 2hr

2. **pv2-4-2**: Implement generative review-fix with task and sub-phase creation
   - The `review-fix.md` template (created in pv2-1-5) needs to be tested and refined for its generative capabilities
   - When review-fix creates follow-up tasks, it must: compose new task folders (using the same template composition logic from create-tasks), insert them into `tasks/index.yaml` after the review task, add a new review task after the follow-up tasks
   - When review-fix creates sub-phases (5.5, 5.7), it must: create new task folders with the fractional phase number, add a review task at the end of each sub-phase, update the meta section of tasks/index.yaml with the new phase entries
   - Validation: review-fix can create new task folders with proper pipeline structure, sub-phase creation works with fractional phase numbers, review tasks are appended to sub-phases
   - Complexity: 4hr

3. **pv2-4-3**: Implement frozen snapshot comparison for template evolution
   - Add guidance to the review templates for comparing what was planned (task folder structure, template selections, proposed context) against what happened (handoff artifacts, execution outcomes, deviations)
   - This comparison should surface: templates that consistently need customisation (candidates for new variants), context files that are consistently rejected by scout (candidates for removal from default context), pipeline steps that are consistently skipped or reordered (candidates for composition diagram updates)
   - The output feeds into a "template evolution recommendations" section of the review report
   - This is not code — it's review prompt content that guides the review agent to perform retrospective analysis
   - Validation: review template includes frozen snapshot comparison guidance, produces actionable template evolution recommendations
   - Complexity: 2hr

**Gotchas**:
- Generative task creation in review-fix is the most complex interaction pattern in the new system. The review agent needs enough context about template composition to create valid task folders — this means the review template should include or reference the composition diagram.
- The `review-fix-all-scope` lesson applies: when review-fix addresses findings, it should address all severities unless the human explicitly scopes.

### Phase 5: Create-Spec and Research Integration

**Goal**: Add research subagent phase to create-spec and update it to leverage the new template and context patterns.

**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **pv2-5-1**: Update `create-spec` with research subagent phase
   - Target: `.claude/skills/create-spec/SKILL.md`
   - After Phase 1 (all contemplative rounds complete) and before Phase 2 (narrowing), the skill offers to run research subagents
   - Research suggestions are based on what the contemplative rounds surfaced: codebase analysis relevant to the proposed feature (Explore agents), web searches for existing patterns or prior art (WebSearch), documentation review for relevant APIs (WebFetch)
   - Present 3-5 suggested research agents with descriptions of what each would investigate. User selects which to run (can be all, some, or none)
   - Research agents run in parallel via Task tool, each returning a summary of findings
   - Results are presented to the user as context before Phase 2 narrowing begins
   - Pattern reference: current `.claude/skills/create-spec/SKILL.md` (267 lines) — Phase 1 contemplative rounds structure
   - Validation: skill offers research between Phase 1 and Phase 2, suggestions are contextual to the spec topic, user can select which to run, results are presented before narrowing
   - Complexity: 2hr

2. **pv2-5-2**: Update `create-spec` for new system awareness
   - The spec output format doesn't change (same `spec.md` template), but create-spec should be aware of the template library when designing phases — it can reference available templates to inform feasibility
   - The spec's implementation phases table should note which template categories are likely relevant per phase (e.g., "Phase 1 uses coding/react-component and validation/full-suite templates")
   - This is a light touch — don't make create-spec dependent on the template library, just aware of it as context
   - Validation: create-spec references template library when relevant, spec output remains compatible
   - Complexity: 2hr

**Gotchas**:
- Research subagents are Explore/WebSearch/WebFetch agents — they don't modify files. The `conversational-vs-autonomous` lesson applies: the skill is conversational (dialogue with user), research agents are autonomous (forked context).
- The research phase must not be mandatory. Some specs don't need research (e.g., simple refactoring specs). The user choosing "none" should skip cleanly.

### Phase 6: Context Monitoring and Diagnostics

**Goal**: Build context window stat collection into the handoff format, add orchestrator-level monitoring, and integrate stats into the learning feedback loop.

**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

1. **pv2-6-1**: Define context window stats collection in templates
   - Every template should include a "Context Window Statistics" section in its handoff output instructions. This section reports approximate token usage (from the `/context` command or equivalent) and percentage of window consumed
   - Update all handoff format templates (`coding-result.md`, `validation-result.md`, `scout-result.md`, `documentation-result.md`, `browser-result.md`) to include the `context_stats` block matching `spec.md:257-259`
   - Define what "approximate token usage" means practically — the agent runs `/context` or reads the context window info available to it and reports the numbers
   - Validation: all handoff templates include context stats section, format matches spec schema
   - Complexity: 1hr

2. **pv2-6-2**: Add orchestrator-level monitoring to work-next
   - After each completed task (or parallel batch), work-next reads context window stats from the handoff artifacts
   - If any step exceeded 75% window usage, flag this in the task completion summary with a recommendation: "Task {id} step {step} used {pct}% of context window — consider splitting the task or reducing context in future similar tasks"
   - Aggregate stats across tasks in a session: track cumulative context usage trends
   - This is an addition to work-next from pv2-2-1, not a rewrite
   - Validation: orchestrator reads and reports context stats, 75% threshold triggers recommendation
   - Complexity: 2hr

3. **pv2-6-3**: Integrate stats into learning feedback loop
   - Add a section to the review templates (from pv2-1-5) that analyses context window stats across all tasks in the reviewed phase
   - Identify patterns: which template types consume more context, which scout rejections saved significant tokens, which tasks were over-scoped (high context usage correlating with deviations or failures)
   - This feeds into the "template evolution recommendations" from pv2-4-3
   - Validation: review template analyses context stats, identifies patterns, makes recommendations
   - Complexity: 1hr

**Gotchas**:
- Token counting is approximate. The exact mechanism depends on what Claude Code exposes — the `/context` command may not be programmatically accessible from within a subagent. The template should instruct the agent to include whatever context information it can observe. If precise measurement isn't available, the agent estimates based on content size.

### Phase 7: Praxis System Diagrams

**Goal**: Create diagrams of the new architecture to document the system for human and AI consumption.

**Complexity**: 4hr
**Dependencies**: Phase 4

**Tasks**:

1. **pv2-7-1**: Create task execution pipeline diagram
   - A sequence diagram showing: orchestrator reads task folder index → launches scout → reads scout handoff → launches coding with filtered context → launches validation → handles out-of-order signal → re-launches coding → launches validation again → launches documentation → writes handoff index
   - Include the three-failures guardrail and context window stat checkpoints
   - Store in `.claude/diagrams/praxis/task-execution-pipeline.md`
   - Use Mermaid sequence diagram format matching existing diagram conventions (`.claude/diagrams/README.md`)
   - Validation: diagram accurately reflects the execution flow from work-next, includes all decision points
   - Complexity: 1hr

2. **pv2-7-2**: Create template composition flow diagram
   - A flowchart showing: plan input → composition diagram consultation → template selection per step → customisation → task folder output → manifest recording
   - Show decision points: when to use each coding variant, when to include browser testing, when to add diagram update step
   - Store in `.claude/diagrams/praxis/template-composition-flow.md`
   - Validation: diagram covers all template selection decisions from the composition diagram
   - Complexity: 1hr

3. **pv2-7-3**: Create scout agent flow diagram
   - A sequence diagram showing: orchestrator provides all proposed context paths → scout reads each file → evaluates relevance → produces approval/rejection handoff → orchestrator reads handoff → filters context for downstream steps
   - Store in `.claude/diagrams/praxis/scout-agent-flow.md`
   - Validation: diagram shows the full scout lifecycle including the orchestrator's exception to "no handoff reading"
   - Complexity: 30min

4. **pv2-7-4**: Create feedback loop diagram
   - A flowchart showing: frozen task folder (planned) → handoff artifacts (actual) → review comparison → template evolution recommendations → updated templates → improved future task folders
   - Include the progress entries and lessons as additional data sources feeding into the comparison
   - Store in `.claude/diagrams/praxis/feedback-loop.md`
   - Validation: diagram shows the full learning cycle from execution through template evolution
   - Complexity: 30min

5. **pv2-7-5**: Create orchestrator control flow diagram
   - A flowchart showing the full work-next decision tree: session start triage → task priority evaluation → sequential vs parallel mode → pipeline execution → continuation logic → phase boundary check
   - Include error recovery paths: stale worktree detection, merge conflicts, post-merge validation failures
   - Store in `.claude/diagrams/praxis/orchestrator-control-flow.md`
   - Validation: diagram covers all paths from work-next including parallel mode and error recovery
   - Complexity: 1hr

**Gotchas**:
- The `diagrams-during-planning` lesson says diagrams should be created during planning, not after implementation. For a framework spec like this, the diagrams document the designed system rather than discovered code patterns, so creating them after the system is built (but before cutover) makes sense. They document the final system, not the build process.

### Phase 8: Consolidation and Cutover

**Goal**: Rename `.claude` to `.claude-old` (gitignored), rename `.claude-new` to `.claude`, verify the entire pipeline works in its final location, archive completed specs, and clean up.

**Complexity**: 8hr
**Dependencies**: Phases 5, 6, 7

**Tasks**:

1. **pv2-8-1**: Pre-cutover verification checklist
   - Verify `.claude-new` is complete: all skills have valid SKILL.md files with frontmatter, all templates exist, all carried-over files are present, all diagrams are in place
   - Run a diff between `.claude/config/commands.json` and `.claude/config/commands.json` to verify config is current
   - Verify lessons are current (compare `.claude/lessons/index.yaml` with `.claude/lessons/index.yaml`)
   - List any files in `.claude/` that weren't accounted for in the migration plan
   - Produce a pre-cutover report documenting what's verified and any gaps
   - Validation: report is complete, no gaps identified (or gaps have mitigation plans)
   - Complexity: 1hr

2. **pv2-8-2**: Execute the rename ceremony
   - Rename `.claude` to `.claude-old`
   - Rename `.claude-new` to `.claude`
   - Add `.claude-old` to `.gitignore`
   - Verify git status shows the expected changes (new `.claude/` files, `.claude-old` gitignored)
   - Run a quick smoke test: invoke `/review-progress` to verify it can read the new file structure
   - Validation: rename succeeds, gitignore works, smoke test passes
   - Complexity: 30min

3. **pv2-8-3**: Archive completed specs
   - Move all completed spec folders to `.claude/specs/archive/`
   - Update `.claude/specs/completed.yaml` to reference archive paths
   - Verify `completed.yaml` is still parseable and references are correct
   - The `praxis-v2` spec itself stays in `.claude/specs/` (it's the active spec during cutover)
   - Validation: specs are archived, completed.yaml references are updated, active spec is unaffected
   - Complexity: 30min

4. **pv2-8-4**: End-to-end pipeline verification
   - Run a full task cycle through the final `.claude/` location: pick a task from the component-selector-preview spec and execute it via `/work-next`
   - Verify: task folder is read correctly, pipeline executes through all steps, handoff artifacts are produced, progress is recorded, commit is created
   - If this succeeds, the cutover is complete
   - Compare the execution against pv2-3-6 (same task type, different system location) — should be identical in behaviour
   - Validation: full task cycle completes successfully in final `.claude/` location
   - Complexity: 4hr

5. **pv2-8-5**: Update CLAUDE.md and system documentation
   - Update `.claude/CLAUDE.md` — it should remain minimal (project name + pointers) but update any pointers that changed
   - Write `.claude/README.md` documenting the new system architecture: what task folders are, how templates work, how the orchestrator executes pipelines, where to find things
   - Update or create `.claude/docs/` documentation as needed
   - Validation: CLAUDE.md is accurate, README.md explains the system to a newcomer
   - Complexity: 1hr

6. **pv2-8-6**: Clean up `.claude-old`
   - After verification is complete and confidence is high, remove `.claude-old` directory
   - Remove the `.gitignore` entry for `.claude-old`
   - This is a deliberate destructive action — only proceed after pv2-8-4 passes
   - Validation: `.claude-old` is removed, gitignore is clean, no references to `.claude-old` remain
   - Complexity: 30min

**Gotchas**:
- The rename ceremony must happen atomically — both renames in sequence without any other operations between them. If only one rename happens, the system is in a broken state.
- Git will see the rename as a delete + add rather than a rename, since `.claude` → `.claude-old` and `.claude-new` → `.claude` are different operations. The commit will be large but this is expected.
- After cutover, all skill paths in the conversation context reference `.claude/` — this should "just work" since the new files are now at `.claude/`. But if any skill has hardcoded `.claude/` references, they'll break.

## Diagram Impact

The existing 8 diagrams in `.claude/diagrams/` document the React application architecture and are unaffected by this spec. The praxis-v2 spec creates 5 new diagrams (Phase 7) documenting the framework itself:

`diagrams/praxis/task-execution-pipeline.md` — created in pv2-7-1, documents the orchestrator's sequential and parallel task execution flows with scout integration and control flow signals.

`diagrams/praxis/template-composition-flow.md` — created in pv2-7-2, documents how create-tasks selects and composes templates into task folders.

`diagrams/praxis/scout-agent-flow.md` — created in pv2-7-3, documents the scout's relevance evaluation and the orchestrator's exception for reading scout handoffs.

`diagrams/praxis/feedback-loop.md` — created in pv2-7-4, documents the frozen-snapshot-to-template-evolution learning cycle.

`diagrams/praxis/orchestrator-control-flow.md` — created in pv2-7-5, documents the full work-next decision tree including parallel mode and error recovery.

None of the existing application diagrams need updating for this spec.

## Lesson Suggestions

Phase 1 (Template Library): `yaml-frontmatter` (weight 3) — skill and template files need proper YAML frontmatter for Claude Code integration; `directory-structure` (weight 2) — the `.claude-new` skeleton must follow Claude Code's expected directory conventions; `premature-abstraction` (weight 2) — templates should be concrete and specific, not over-abstracted "just in case" a variant might be needed.

Phase 2 (Orchestrator): `conversational-vs-autonomous` (weight 4) — the thin work-next must remain conversational with first-level Task calls to subagents, no intermediary orchestrator agent; `out-of-scope-validation` (weight 4) — when the test task folder execution encounters issues, the agent must flag them rather than passing with caveats.

Phase 3 (Authoring Pipeline): `acceptance-criteria` (weight 2) — the test feature's task folders must actually verify execution quality, not just structural validity; `config-enablement` (weight 1) — the component-selector-preview spec may need config flags that must be explicitly mentioned in task context.

Phase 4 (Review): `review-fix-all-scope` (weight 4) — when review-fix addresses findings, all severities are included unless explicitly scoped; `refactors-replace` (weight 2) — the review-as-task restructuring replaces the old review-as-skill, don't preserve both.

Phase 5 (Research Integration): no specific lesson risk — this is additive and low-risk.

Phase 6 (Context Monitoring): no specific lesson risk — this is observational tooling.

Phase 7 (Diagrams): `diagrams-during-planning` (weight 1) — these diagrams document the designed system, creating them at this stage is appropriate since the system is built but pre-cutover.

Phase 8 (Cutover): `refactors-replace` (weight 2) — the rename ceremony is a clean replacement, not a gradual migration. Don't preserve both systems permanently; `fix-all-errors` (weight 2) — any issues discovered during verification must be fixed before the cutover is considered complete.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file references from actual codebase — every task references specific source files in `.claude/agents/`, `.claude/skills/`, `.claude/templates/`, and `.claude/scripts/` with line counts and structural descriptions
- [x] No placeholders or TODOs in implementation steps — each task has concrete deliverables and file targets
- [x] Every task has executable validation criteria — validation is execution-based (run task folder through pipeline, verify handoff artifacts) rather than test-suite-based, which is appropriate for a framework restructuring
- [x] Integration points mapped to specific files — the spec data models (`spec.md:205-280`) define exact schemas, and each task references the source material being extracted
- [x] Gotchas documented with mitigation strategies — each phase has a gotchas section addressing known risks
- [x] No external dependencies to install — this spec operates entirely on markdown, YAML, and shell scripts
- [x] Edge cases listed with test approaches — the test feature (component-selector-preview) exercises the full pipeline end-to-end, and the manual test task folder (pv2-2-3) validates the execution model independently
- [x] Lesson suggestions target genuine risk patterns — lessons are prescribed only where a specific risk pattern matches (e.g., `conversational-vs-autonomous` for Phase 2's agent depth concern, `refactors-replace` for Phase 8's clean cutover)

## Deviation Budget

**Expected deviations**: 6-10 across 34 tasks (slightly above the standard 2-4 per 10)

This spec has higher deviation risk than a typical React feature because we're restructuring the tools used to build the system. Template extraction (Phase 1) may reveal that some agent logic doesn't decompose cleanly into the planned template boundaries — the extraction targets in the spec are based on reading the agents, but real extraction may surface dependencies between sections that weren't visible from the outside. The test feature execution (Phase 3) is where most deviations will surface, as real execution reveals gaps in the template and orchestrator design that planning couldn't anticipate. Phase 8's cutover may surface path references or integration points that weren't accounted for.

The frozen snapshot comparison (Phase 4) is specifically designed to learn from these deviations — a higher deviation count feeds richer data into the template evolution loop, which is a feature of the architecture rather than a failure.

## Risk Assessment

**High risk areas**:

The generic subagent assumption (A1) is the highest risk. If prompt-based tool constraints prove insufficient — for example, if the validation step accidentally modifies files despite the prompt saying "do not modify files" — we may need to reintroduce structural tool restrictions. Mitigation: the manual test task folder in pv2-2-3 tests this early, before the full pipeline is built.

Template granularity is the second-highest risk. Templates that are too coarse carry the same context bloat problem we're solving. Templates that are too fine make composition tedious and error-prone. Mitigation: start with the current agent decomposition as the granularity baseline and adjust based on the test feature execution in Phase 3.

**Unknown complexity**:

The create-tasks template composition dialogue is genuinely new territory. We don't know how much human involvement it will need until we try it. The spec says "confirm auto-selected templates" to "manually pick each fragment" — the actual sweet spot will emerge from Phase 3 execution.

Context window stat collection depends on what information is programmatically available to subagents. If `/context` equivalent isn't accessible, we may need a different measurement approach. Mitigation: Phase 6 addresses this explicitly and can adapt the approach.

## Success Criteria

- [ ] Task folders can be composed from templates by create-tasks and executed by generic subagent
- [ ] Scout agent meaningfully reduces context waste (measurable through context stats and accept/reject logs)
- [ ] Thin orchestrator executes multi-step pipelines with correct handoff passing and out-of-order control flow
- [ ] Context window statistics appear in every handoff artifact
- [ ] Review tasks at end of phases can create new tasks and sub-phases
- [ ] Research subagents in create-spec produce useful context
- [ ] Consolidation replaces the old system cleanly
- [ ] Completed specs are archived
- [ ] Praxis system diagrams exist and accurately reflect the new architecture
- [ ] Component-selector-preview test feature runs through the full pipeline successfully
