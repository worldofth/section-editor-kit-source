# Implementation Plan: Review-Fix Skill & Lesson Lifecycle

**Spec**: `.claude/specs/review-fix-and-lessons/spec.md`
**Created**: 2026-03-16T00:00:00Z
**Complexity**: 8hr

## Approach

This is a praxis framework update — all changes are to markdown skill/agent definition files, YAML templates, and data format documentation. No application source code changes. The work is purely additive: new optional fields on existing data structures, new sections in existing agent/skill instructions, and one new skill file.

We're modifying the praxis skill/agent markdown files directly because that's how the framework is configured — skills are SKILL.md files, agents are .md files, and templates are .md/.yaml files in `.claude/templates/`. Each file is self-contained instruction text that Claude Code loads when the skill or agent is invoked.

The plan follows a bottom-up approach: establish the data model changes first (templates and format definitions), then update the consumers (skills and agents) from the start of the pipeline (create-plan) through to the end (compact-lessons). The review-fix skill is built last because it depends on all the other pieces being in place.

Since this is all markdown/YAML editing with no compilation, validation is manual — each task is validated by reading the modified files and checking structural consistency.

### Alternatives Considered

- **Top-down (build review-fix first, then work backwards)**: Rejected — the review-fix skill references lesson recommendations in review reports and lesson fields on tasks, so those need to exist first.
- **Big-bang (single task per phase)**: Rejected — each file is independent enough to be a separate task, and smaller tasks are easier to verify. But we do keep phases coarse since there are no automated validation commands for markdown.

## Lesson Suggestions

This plan should itself suggest lessons for its tasks — practicing what the spec preaches. The following lessons are particularly relevant:

**Phase 1-3 (data model and pipeline)**: `refactors-replace` — when updating templates and format definitions, ensure the old format is extended cleanly, not duplicated. `acceptance-criteria` — each task should verify that the format changes are internally consistent (template matches skill instructions that reference it).

**Phase 5 (review-fix skill)**: `conversational-vs-autonomous` — the review-fix skill MUST embed orchestration logic directly and spawn agents as first-level Task calls, not create an intermediary orchestrator agent. This is the single most important lesson for this task.

## Implementation Phases

### Phase 1: Data Model & Templates

**Goal**: Establish the new data fields and session format that all downstream skills/agents will reference.
**Complexity**: 1hr
**Dependencies**: None

**Tasks**:

1. **rfl-1-1**: Add `lessons` field to task templates and create-tasks skill
   - Files: `.claude/templates/tasks-index.yaml:32` (add `lessons: []` after `diagrams: []`), `.claude/skills/create-tasks/SKILL.md:66` (add field definition after `diagrams`), `.claude/skills/create-tasks/SKILL.md:104` (add to YAML example)
   - Pattern: Follow existing field pattern — `diagrams: []` on line 32 of template and line 65 of create-tasks skill
   - Also update the create-tasks Process section (`.claude/skills/create-tasks/SKILL.md:34`) to add a step about assigning lesson IDs from the plan's lesson suggestions, similar to how step 5 assigns diagram paths
   - Validation: Read modified files, confirm `lessons` field appears in task structure definition, template example, and YAML example

2. **rfl-1-2**: Add `lessons_applied` to progress session template and format
   - Files: `.claude/templates/session.md` — add a `### Lessons Applied` section to all three templates (standard at line 41, deviation at line 97, retry at line 126). The section should contain per-lesson entries with lesson ID and a narrative of how it was applied or "not applicable" if not relevant to actual changes
   - Also update `.claude/templates/progress-index.yaml:5` to show the `lessons_applied` field in the session entry example. Currently the template is minimal (just `sessions: []`), so add a commented example entry showing the field
   - Pattern: Follow the existing section pattern in session.md (### heading with descriptive content)
   - Validation: Read modified files, confirm section appears in all three templates

### Phase 2: Lesson Prescription Pipeline

**Goal**: Wire lesson suggestions through the planning and task creation pipeline into the work-next brief.
**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

1. **rfl-2-1**: Update create-plan to suggest lessons per phase
   - Files: `.claude/skills/create-plan/SKILL.md`
   - Add a new step after step 4 (line 31, "Discover existing diagrams") and before step 5 ("Collaborative planning"). The new step reviews `.claude/lessons/index.yaml` (which is already loaded at startup per line 14) and identifies which lessons are relevant to each phase. Not every phase needs lessons — only where a specific lesson could prevent a known mistake pattern. The planner notes lesson suggestions in the plan output per phase, alongside the existing diagram impact notes
   - Also update the NO_PRIOR_KNOWLEDGE_TEST checklist (lines 80-106) to add a new checkbox: "Lesson suggestions include only lessons whose full detail would genuinely help the coding agent avoid a known mistake"
   - Pattern: Parallel structure with step 4 (diagram discovery → diagram impact section). Lessons follow the same approach: lesson review → lesson suggestion section in plan output
   - Validation: Read modified file, confirm new step exists and checklist includes lesson verification

2. **rfl-2-2**: Update create-tasks to assign lesson IDs from plan
   - Files: `.claude/skills/create-tasks/SKILL.md`
   - The context loading (line 15) already reads all lesson detail files. The process section needs a new step after step 5 (line 34, "Assign diagram paths") to assign lesson IDs from the plan's lesson suggestions. This step reads the plan's per-phase lesson suggestions and assigns specific lesson IDs to individual tasks via the `lessons` field. Not every task gets lessons — only where the plan identified a genuine risk
   - Pattern: Follows the diagram assignment pattern exactly — plan documents which diagrams/lessons apply per phase, create-tasks assigns them to specific tasks
   - Validation: Read modified file, confirm lesson assignment step exists in Process section

3. **rfl-2-3**: Update work-next to include full lesson detail in brief for prescribed lessons
   - Files: `.claude/skills/work-next/SKILL.md`
   - Modify Step 2b (lines 45-47): currently says "This is index-only access — do not read the individual `.claude/lessons/*.md` detail files." Change to: read the index for summaries as before, AND if the current task has a `lessons` field with lesson IDs, also read the corresponding `.claude/lessons/{id}.md` detail files for those specific lessons. Include both the index summaries AND the full detail of prescribed lessons in the coding-agent brief
   - Modify Brief-Building section (lines 112-122): add instruction that when a task has prescribed lessons, the brief should include a "Prescribed Lessons" section with the full content of each lesson detail file, clearly labeled with the lesson ID
   - Also modify the parallel brief-building section (lines 379-383): add the same instruction about including prescribed lesson detail
   - Pattern: The brief already includes dependency progress sessions, task .md content, and lesson summaries. Prescribed lesson detail is another context category using the same inclusion pattern
   - Validation: Read modified file, confirm Step 2b allows detail file reads for prescribed lessons, and Brief-Building includes prescribed lessons

### Phase 3: Coding & Documentation Agents

**Goal**: Enable the coding-agent to self-report lesson application and the documentation-agent to record it.
**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

1. **rfl-3-1**: Update coding-agent to self-report lesson application
   - Files: `.claude/agents/coding-agent.md`
   - Add to Receiving the Brief section (after line 38): note that the brief may include a "Prescribed Lessons" section with full lesson detail. When present, the agent should read and internalize these lessons before beginning implementation
   - Add to Return Summary section (after line 93, before line 95): a new "Lessons Applied" paragraph. For each prescribed lesson (from the task's `lessons` field), note whether it was applied and briefly describe how it influenced the implementation. If a lesson wasn't relevant to the actual changes, say so. This follows the same pattern as the "Deviations" paragraph on line 93
   - Pattern: The existing Return Summary has "What was implemented", "Files changed", "Deviations" — "Lessons Applied" follows the same flowing-prose-per-topic pattern
   - Validation: Read modified file, confirm lesson self-reporting instruction exists in Return Summary

2. **rfl-3-2**: Update documentation-agent to record lesson usage
   - Files: `.claude/agents/documentation-agent.md`
   - Update "What You Receive from work-next" section (lines 12-21): add that work-next also provides the coding agent's lesson application report and the task's prescribed lessons list
   - Update the progress session writing (Step 2, line 29): note that when lesson application data is present, the session .md should include a "Lessons Applied" section (using the template added in rfl-1-2)
   - Update Step 3 (progress index update, lines 31-46): add `lessons_applied: [list of lesson IDs]` to the session entry appended to the YAML index. This field contains only the IDs of lessons that were reported as actually applied (not "not applicable" ones)
   - Pattern: Follows the existing two-step pattern (write .md file, then edit index.yaml). The `lessons_applied` field on the index entry mirrors how `type` and `status` are recorded — lightweight queryable metadata
   - Validation: Read modified file, confirm lesson data flows through receiving → session writing → index update

### Phase 4: Review-Agent Lesson Analysis

**Goal**: Enable the review-agent to cross-reference prescribed vs applied vs actual code and generate lesson recommendations.
**Complexity**: 1hr
**Dependencies**: Phase 3

**Tasks**:

1. **rfl-4-1**: Add lesson analysis to review-agent
   - Files: `.claude/agents/review-agent.md`
   - Add to "Analyze changes" section (after line 53): a new analysis dimension — "Lesson alignment: for each task in the phase that has a `lessons` field, cross-reference three data sources: (1) the task's `lessons` array from `tasks/index.yaml` (what was prescribed), (2) the progress session's `lessons_applied` field and Lessons Applied narrative (what the coding-agent claimed), (3) the actual code changes (what really happened). Flag any discrepancies — lessons claimed as applied but not reflected in code, or lessons not prescribed that should have been"
   - Add a new "Lesson Recommendations" section to the Review Report Template (after the "## Recommendations" section, line 96, and before the "## Recommendation: APPROVE" line 98). This section contains:
     - A "Prescribed vs Applied Analysis" subsection cross-referencing the three data sources
     - A "Recommendations" subsection with specific suggestions: weight adjustments (increase/decrease by 1 with rationale), summary rewrites (if the one-liner isn't clear enough), deprecation suggestions, merge suggestions, and new lesson proposals
   - Pattern: Follows the existing analysis categories pattern — the agent already checks security, type safety, logic, patterns, error handling, performance, and test coverage. Lesson alignment is another analysis dimension using the same structure
   - Validation: Read modified file, confirm lesson analysis dimension exists in Analyze section and Lesson Recommendations section exists in report template

### Phase 5: Review-Fix Skill

**Goal**: Create the `/review-fix` skill that owns the full review remediation cycle.
**Complexity**: 2hr
**Dependencies**: Phase 4

**Tasks**:

1. **rfl-5-1**: Create the review-fix SKILL.md
   - Files: Create new file `.claude/skills/review-fix/SKILL.md`
   - The skill is conversational — orchestration logic embedded in the skill, agents spawned as first-level Task calls (per `conversational-vs-autonomous` lesson, `.claude/lessons/conversational-vs-autonomous.md`). This is the same pattern as `/work-next` (`.claude/skills/work-next/SKILL.md`)
   - Structure the skill with these sections:

   **YAML frontmatter**: name: review-fix, description (trigger on "fix review issues", "review fix", "fix the findings", "address review"), no context/agent fields (conversational, not forked)

   **Finding the review report** (Step 1):
   - First: run `git diff --name-only` via Bash to check for unstaged files matching pattern `reviews/phase-*-review.md`. If found, read that file
   - Fallback: read active spec from `.claude/specs/active.yaml`, read `tasks/index.yaml` to get `current_phase`, look for `reviews/phase-{N}-review.md` in the spec's reviews directory
   - Last resort: ask user to provide path

   **Parsing and presenting findings** (Step 2):
   - Parse all findings from the report identified by severity prefix (C1, H1, M1, L1 etc.)
   - Parse the "Lesson Recommendations" section if present
   - Present everything to user, ask what they want to fix

   **Getting human decisions** (Step 3):
   - Accept scope: "fix all", specific IDs ("fix H1 and M2"), exclusions ("fix all except L3"), per-finding instructions ("H1 — fix but use approach X instead")

   **Complexity assessment** (Step 4):
   - Assess whether scoped work can be done inline or needs tasks
   - Present assessment with rationale
   - Human makes final call

   **Inline execution path** (Step 5a):
   - Spawn coding-agent (Task tool, subagent_type: coding-agent) with review report context, human decisions, specific findings
   - Spawn validation-agent (Task tool, subagent_type: validation-agent) with commands from `.claude/config/commands.json`
   - If validation passes, spawn documentation-agent (Task tool, subagent_type: documentation-agent) to write progress session with `type: review-fix`
   - Apply approved lesson index changes: weight adjustments via Edit on `.claude/lessons/index.yaml`, summary rewrites via Edit on index and detail files
   - Create new lessons if approved: Write `.claude/lessons/{id}.md`, then Edit `.claude/lessons/index.yaml` to append entry and increment `total_lessons` (two-step pattern per `.claude/lessons/` conventions)
   - Commit all changes via `git add -A && git commit`
   - End by recommending: "Review fixes applied. Run `/review` to verify."

   **Task creation path** (Step 5b):
   - Write `tasks/{id}.md` files for each fix task (using Write tool)
   - Edit `tasks/index.yaml` to append fix tasks with `status: pending`, `dependencies: []`
   - Narrate what tasks were created and suggest running `/work-next`

   - Pattern: The orchestration pattern is identical to `/work-next` (`.claude/skills/work-next/SKILL.md`): read state, build context, spawn coding-agent → validation-agent → documentation-agent as first-level Task calls. The review-fix skill is simpler because it doesn't need parallel worktrees, retry loops, or browser testing
   - Validation: Read created file, verify YAML frontmatter is valid, verify agent spawning uses Task tool with subagent_type, verify two-step lesson creation pattern

2. **rfl-5-2**: Update review-agent to remove lesson extraction (moved to review-fix)
   - Files: `.claude/agents/review-agent.md`
   - The "4. Lessons Extraction" section (lines 116-130) and the "EXTRACT LESSONS" option in the human review section (line 114) should be removed. Lesson extraction and creation are now handled by the review-fix skill. The review-agent's job is to recommend lesson changes in its report; the review-fix skill applies them
   - Also update the "3. Human Review" section (lines 107-114): remove "EXTRACT LESSONS" from the human decision options. The options become APPROVE, REQUEST_CHANGES, and BLOCK. When REQUEST_CHANGES is chosen, the review-agent notes the recommendation in the report but does NOT create fix tasks itself — that's now review-fix's job
   - Update the "5. Update Status Based on Human Decision" section (lines 132-164): remove the REQUEST_CHANGES task creation logic (lines 138-159). The review-agent should only handle APPROVE (no changes) and BLOCK (mark task failed). REQUEST_CHANGES is handled by the user invoking `/review-fix` after the review
   - Update "Output Files" section (lines 187-192): remove references to lessons files and task index updates for fix tasks. The review-agent outputs only the review report
   - Pattern: This is a scope reduction — moving capabilities from review-agent to review-fix. The `refactors-replace` lesson applies here: we're replacing the old flow (review-agent does everything) with a new one (review-agent reports, review-fix acts), so the old capabilities should be removed, not kept alongside
   - Validation: Read modified file, confirm EXTRACT LESSONS and REQUEST_CHANGES task creation are removed, confirm review-agent scope is limited to analysis and reporting

3. **rfl-5-3**: Update review skill entry point
   - Files: `.claude/skills/review/SKILL.md`
   - Update the description of what the review does (lines 13-19): remove "Extract lessons learned (if requested)" and "create fix tasks". The review now produces a report with findings and lesson recommendations, and the user runs `/review-fix` to act on them
   - Update "Review Report Includes" section (lines 28-34): add "Lesson recommendations (prescribed vs applied analysis, weight changes, new lesson proposals)"
   - Update "Output Files Created" section (lines 38-40): simplify to just the review report. Remove references to lessons files and task index updates
   - Pattern: The review skill is a thin entry point that describes what the review-agent does. Changes here mirror the scope reduction in rfl-5-2
   - Validation: Read modified file, confirm output description matches new review-agent scope

### Phase 6: Compact-Lessons Update

**Goal**: Give compact-lessons real usage data for informed consolidation decisions.
**Complexity**: 30min
**Dependencies**: Phase 5

**Tasks**:

1. **rfl-6-1**: Update compact-lessons to read usage data from progress indexes
   - Files: `.claude/skills/compact-lessons/SKILL.md`
   - Add a new step to Context Loading (after line 22, "Check git log for last compaction commit"): read `.claude/specs/completed.yaml` to get the list of completed specs. For each completed spec, read its `progress/index.yaml` and collect all `lessons_applied` entries. Build a usage profile per lesson ID: how many times prescribed (count tasks with that ID in their `lessons` field across completed specs' `tasks/index.yaml`), how many times applied (count appearances in `lessons_applied` across progress indexes)
   - Update Phase 1 Analysis (lines 36-51): add usage data to the analysis. Present per-lesson usage stats alongside the existing weight/category breakdown. A lesson that's been prescribed 20 times and applied 18 is clearly valuable. A lesson that's never been prescribed has no track record
   - Update the Guidelines section (lines 123-144): add usage data as a factor in merge/remove decisions. "Never remove" should include lessons with high usage counts. "Good removal candidates" should include lessons with zero usage across all completed specs
   - Pattern: This follows the existing analysis → proposal → review → execution flow. Usage data is another input to the analysis phase, not a change to the process
   - Validation: Read modified file, confirm usage data loading step exists, confirm usage stats appear in analysis output

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Every task references specific files with line numbers where modifications go
  - Pattern references point to existing skill/agent files

- [x] No placeholders or TODOs in implementation steps
  - Every task has concrete instructions for what to add/modify/remove

- [x] Every task has executable validation command
  - All tasks use "Read modified file, confirm [specific expected change]" — appropriate for markdown-only changes with no automated validation

- [x] Integration points mapped to specific files
  - The pipeline flow is traced through specific files: create-plan SKILL.md → create-tasks SKILL.md → work-next SKILL.md → coding-agent.md → documentation-agent.md → review-agent.md → review-fix SKILL.md → compact-lessons SKILL.md

- [x] Gotchas documented with mitigation strategies
  - `conversational-vs-autonomous` lesson explicitly called out for review-fix skill (Phase 5)
  - `refactors-replace` lesson explicitly called out for review-agent scope reduction (Phase 5)

- [x] External dependencies have versions specified
  - No external dependencies — all changes are to praxis markdown/YAML files

- [x] Edge cases listed with test approaches
  - Review report finding with no unstaged file (fallback to spec lookup)
  - Task with no lessons field (treated as empty list)
  - Lesson applied but "not applicable" (recorded differently from genuinely applied)

## Codebase Patterns Identified

- **Skill structure**: YAML frontmatter with name, description, argument-hint. Body contains numbered steps with clear section headers. See `.claude/skills/work-next/SKILL.md:1-7` for the pattern
- **Agent structure**: YAML frontmatter with name, description, tools, model, permissionMode. Body contains sections for context loading, process, return value, communication style, scope boundaries. See `.claude/agents/coding-agent.md:1-7` for the pattern
- **Two-step lesson creation**: Write `.claude/lessons/{id}.md` first, then Edit `.claude/lessons/index.yaml`. See `.claude/agents/review-agent.md:126-130` for the pattern
- **Brief-building**: Sequential context assembly — task definition, task .md file, dependency sessions, lesson summaries. See `.claude/skills/work-next/SKILL.md:110-122` for the pattern
- **Agent spawning**: Task tool with `subagent_type: [agent-name]`. See `.claude/skills/work-next/SKILL.md:124-134` for the pattern

## Diagram Impact

No existing diagrams are affected by this spec. All changes are to the praxis framework layer (skills, agents, templates), which is not currently diagrammed. No diagrams need to be created for this spec — the data flow is simple enough to describe textually.

## Deviation Budget

**Expected deviations**: 1-2 per 10 tasks (low)
**Reasoning**: This is straightforward markdown editing with well-understood patterns. The main deviation risk is in Phase 5 (review-fix skill) where the orchestration flow might need adjustment during implementation. The other phases are mechanical modifications to existing files.

## Dependencies & Integration Points

**External dependencies**: None — all changes are to praxis markdown/YAML files.

**Integration points**:
- `.claude/skills/create-plan/SKILL.md:31` — new lesson suggestion step integrates with existing diagram discovery step
- `.claude/skills/create-tasks/SKILL.md:34` — new lesson assignment step integrates with existing diagram assignment step
- `.claude/skills/work-next/SKILL.md:45-47` — modified lesson loading integrates with existing brief-building pipeline
- `.claude/agents/coding-agent.md:85-95` — new Lessons Applied section integrates with existing Return Summary
- `.claude/agents/documentation-agent.md:31-46` — new `lessons_applied` field integrates with existing progress index update
- `.claude/agents/review-agent.md:46-53` — new lesson analysis integrates with existing analysis dimensions
- `.claude/skills/review-fix/SKILL.md` — new skill integrates with existing agent spawning pattern from work-next

## Risk Assessment

**High risk areas**: None — this is additive infrastructure work with no application code impact.

**Medium risk areas**: The review-fix skill (Phase 5) is the most complex piece and the only new file. If the orchestration instructions are unclear, the skill may not work correctly on first invocation. Mitigation: model the skill closely on work-next's proven pattern, keeping it simpler (no parallel worktrees, no retry loops, no browser testing).

**Low risk areas**: The review-agent scope reduction (rfl-5-2) removes existing capabilities. If done incorrectly, the review skill might reference removed functionality. Mitigation: update the review entry point (rfl-5-3) in the same phase to keep them synchronized.

## Success Criteria

- [ ] Tasks in `tasks/index.yaml` can carry a `lessons: [lesson-ids]` field
- [ ] `/create-plan` suggests relevant lessons per phase in plan output
- [ ] `/create-tasks` assigns lesson IDs to tasks from plan suggestions
- [ ] `/work-next` reads full lesson detail for prescribed lessons and includes in brief alongside summaries
- [ ] coding-agent self-reports lesson application in return summary
- [ ] documentation-agent records lesson usage in session .md and progress index
- [ ] review-agent cross-references prescribed vs applied vs code and generates lesson recommendations
- [ ] `/review-fix` finds review reports, presents findings, accepts human scope decisions, executes inline or creates tasks, applies lesson changes, creates new lessons, records progress
- [ ] `/compact-lessons` reads usage data from completed specs' progress indexes
- [ ] All existing functionality unchanged when `lessons` field is absent
