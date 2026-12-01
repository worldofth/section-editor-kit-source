# Implementation Plan: Progress Consumption Rebalancing

**Spec**: `.claude/specs/progress-consumption/spec.md`
**Created**: 2026-03-16
**Complexity**: 2hr

## Approach

All changes are prompt instruction edits in three markdown files within `.claude/`. No application code, no data model changes, no new dependencies. The existing progress index and task index already contain all fields needed for relationship-based filtering (`dependencies`, `phase`, `task_id`, `type`, `number`).

We're editing skill and agent prompt files directly because the praxis framework's behaviour is defined entirely by these prompts — changing what an agent reads is changing what it does. The pattern across all three phases is the same: replace window-based session loading ("last N") with relationship-based loading (dependency task_ids, phase membership, user-selected phases).

### Alternatives Considered

- **Add a summarisation layer between progress sessions and consumers**: Rejected. The spec explicitly accepts raw session files as the right unit of context. Summarisation loses the "why" context that makes progress sessions valuable. If sessions prove too heavy later, the fix is upstream in the documentation-agent.
- **Keep "last 2" loading alongside dependency loading in work-next**: Rejected during spec exploration. The "last 2" window is redundant once dependency sessions are loaded, and recency is not a meaningful relationship. Mid-task continuation is already handled separately via `git status`.

## Implementation Phases

### Phase 1: work-next Dependency Loading

**Goal**: Replace window-based "last 2 sessions" loading with dependency-aware session loading. Remove the automatic pause threshold from continuation logic.
**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **pc-1-1**: Rewrite progress loading and remove pause threshold in work-next SKILL.md
   - File: `.claude/skills/work-next/SKILL.md`
   - Section "2. Load progress context" (lines 35-43): Replace step 1 ("Take the last 2 entries from the sessions array") with dependency-based loading. The current task's `dependencies` array is already available from Step 1 where the task index was parsed. For each dependency task_id, filter `progress/index.yaml` sessions for matching entries and load those session `.md` files. Keep step 2 unchanged (filter by current task_id for retry context). Update the combining instruction to say "dependency sessions tell you what prerequisites established; filtered sessions tell you what predecessors discovered about this specific task."
   - Section "4. Narrate" (lines 56-65): Change "Previous progress: [brief summary of recent sessions]" to "Dependency context: [summary of prerequisite sessions loaded]"
   - Section "Brief-Building" (lines 110-122): Update "A summary of what predecessor tasks accomplished, drawn from the progress sessions you loaded" to explicitly reference dependency sessions rather than recent sessions. The brief should include context from each dependency's progress session.
   - Section "Parallel Execution Mode > Step 4: Build Briefs" (line 366): The instruction "load progress context for each task" should follow the new dependency-based pattern, not the old "last 2" pattern.
   - Section "Continuation Logic > Pause threshold counting" (lines 698-700): Delete entirely. Remove the running count mechanism.
   - Section "Continuation Logic > Evaluation rules" (line 710): Delete the "Pause threshold" rule ("running count >= 5: Stop and suggest running /pause").
   - Section "Continuation Logic > Interaction between rules" (lines 714-716): Remove all references to pause threshold. Simplify to describe only the interaction between blocking conditions, all-complete, intra-phase continuation, and phase boundary.
   - Validation: Read the modified file and verify no references to "last 2 sessions", "pause threshold", or "running count" remain. Verify dependency loading is described consistently across sequential and parallel mode sections.

**Gotchas**:
- The work-next file is long (743 lines). Multiple sections reference progress loading and pause behaviour. A grep for "last 2", "pause threshold", "running_count", and "running count" after editing will catch any missed references.
- The parallel mode Step 4 (line 366) is easy to miss since it's deep in the parallel execution section. It must also use the new dependency-based loading pattern.

### Phase 2: review-agent Phase Loading

**Goal**: Replace fixed-window "last 5 sessions" loading with phase-complete session loading in the review-agent.
**Complexity**: 15min
**Dependencies**: None

**Tasks**:

1. **pc-2-1**: Rewrite progress loading in review-agent.md
   - File: `.claude/agents/review-agent.md`
   - Section "Context Loading on Startup" item 2 (line 16): Replace "get the last 5 entries from the sessions array, then Read those session .md files for recent context" with phase-based loading: "Read `<spec-path>/tasks/index.yaml` to identify all task_ids belonging to the phase being reviewed. Filter `<spec-path>/progress/index.yaml` sessions for entries where `task_id` matches any of those phase task_ids. Read all matching session `.md` files to get the full narrative of the phase."
   - Section "Process > 1. AI Code Review > Gather context" (line 43): Replace "Read progress sessions for implementation decisions and learnings (filter progress/index.yaml sessions by relevant task_id values, then Read those session .md files)" with an explicit reference to loading all sessions for the phase: "Read all progress sessions for the phase being reviewed (task_ids identified during startup context loading). This provides the full narrative arc — every decision, deviation, retry, and reflection across the phase."
   - Validation: Read the modified file and verify no references to "last 5" remain. Verify the phase-based loading is described consistently in both the startup section and the process section.

**Gotchas**:
- The review-agent runs in a forked context (spawned by the review skill). It determines which phase to review from the task index state — the most recently completed phase where all tasks are passed/superseded. This mechanism doesn't change; only the session loading does.

### Phase 3: Pause Redesign

**Goal**: Rewrite pause as a user-initiated reflection tool with explicit phase selection, replacing the automatic every-5-tasks trigger.
**Complexity**: 1hr
**Dependencies**: None (Phase 1 removes the trigger from work-next independently)

**Tasks**:

1. **pc-3-1**: Rewrite pause SKILL.md with phase selection model
   - File: `.claude/skills/pause/SKILL.md`
   - Frontmatter `description` (line 3): Update to reflect user-initiated model. Something like: "Deliberate reflection on completed phases. Use when the user says 'let's reflect', 'pause', 'step back', or wants to examine patterns across completed work. Accepts phase numbers to specify scope."
   - Section "When to Use" (lines 12-17): Replace automatic triggers with user-initiated triggers. Remove "After every N tasks (default: 5)". Keep "When feeling stuck or misaligned" and "Human can trigger anytime." Add "After completing a phase and optionally reviewing it" and "When wanting to reflect across multiple phases."
   - Section "Context Loading on Startup" (lines 20-24): Rewrite entirely. The new flow: (a) Parse arguments for phase numbers. If no phase numbers provided, read `<spec-path>/tasks/index.yaml` to show available phases with their status and ask the user which phases to reflect on. (b) Once phases are selected, identify all task_ids belonging to those phases from the tasks index. (c) Filter `progress/index.yaml` sessions for entries where `task_id` matches any of those phase task_ids, OR where `type: pause` and the session `number` falls between the minimum and maximum session numbers of the phase-matched sessions. (d) Read all matching session `.md` files. (e) Read `tasks/index.yaml` for task stats. (f) Read `.claude/lessons/index.yaml` and all `.claude/lessons/*.md` detail files for accumulated wisdom.
   - Merge the two process sections ("Pause After Every N Tasks" lines 33-88 and "Pause After Phase Completion" lines 90-140) into a single unified process. The reflection questions from both sections are worth keeping — combine them into one set that works regardless of how many phases are selected. The key questions: patterns emerged across tasks, assumptions being operated from, tensions not being addressed, what wants to be said, chaos-order balance, learnings that should change the plan, new potentials that became visible, what we're avoiding looking at.
   - Update the output format to reference the selected phases rather than "last N tasks" or a specific phase number. The session file header should say "Contemplative Pause — Phases [N, M] — [Date]".
   - The two-step write pattern (write `.md` file, then edit `progress/index.yaml`) stays the same.
   - Remove the "count sessions since last pause" logic from Context Loading item 4 (line 24) since the automatic trigger no longer exists.
   - Validation: Read the modified file and verify no references to "every N tasks", "default: 5", "last 5 entries", or automatic triggering remain. Verify phase selection flow is complete (argument parsing, fallback to asking, session loading, reflection, output).

**Gotchas**:
- The pause skill is conversational (no `context: fork` or `agent:` in frontmatter), meaning it runs in the main conversation. The phase selection interaction (asking the user which phases) happens inline. This is fine for the current design.
- The `argument-hint` in frontmatter (line 4) currently says `<spec-path>`. This should be updated to something like `<spec-path> [phase-numbers...]` to indicate the optional phase arguments.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - work-next SKILL.md lines 35-43 (progress loading), 56-65 (narrate), 110-122 (brief-building), 366 (parallel briefs), 698-710 (pause threshold)
  - review-agent.md lines 16 (context loading), 43 (gather context)
  - pause SKILL.md lines 3-4 (frontmatter), 12-17 (when to use), 20-24 (context loading), 33-140 (process sections)

- [x] No placeholders or TODOs in implementation steps
  - Each task specifies exact sections to modify with current content and target content

- [x] Every task has executable validation command
  - Each task includes a grep-based verification to confirm old patterns are removed and new patterns are present

- [x] Integration points mapped to specific files
  - Three files total: `.claude/skills/work-next/SKILL.md`, `.claude/agents/review-agent.md`, `.claude/skills/pause/SKILL.md`

- [x] Gotchas documented with mitigation strategies
  - work-next length (grep after editing), parallel mode section (easy to miss), pause conversational context

- [x] No external dependencies
  - Pure prompt editing, no libraries or tools needed

- [x] Edge cases listed
  - Task with no dependencies (dependency loading produces no sessions, only retry/task_id filter runs)
  - Task with dependency that has no progress session (superseded before execution — skip silently)
  - Pause invoked with no arguments (asks user for phase selection)
  - Phase with retries producing multiple sessions per task_id (all loaded, providing full retry narrative)

## Codebase Patterns Identified

- **Skill file structure**: YAML frontmatter (name, description, argument-hint) followed by markdown instructions. Conversational skills run in main context; agent-backed skills use `context: fork` and `agent:` fields.
- **Progress session loading pattern**: Read `progress/index.yaml`, filter sessions array by criteria, Read matching `.md` files. This pattern is used by work-next, review-agent, and pause — all three follow it, just with different filter criteria.
- **Two-step progress write pattern**: Write session `.md` file first, then Edit `progress/index.yaml` to register. Required ordering documented in MEMORY.md.
- **Task index structure**: Each task has `id`, `phase`, `status`, `dependencies` (array of task_ids). Dependencies are task_id strings like "sf-3-2". Phase is an integer.

## Deviation Budget

**Expected deviations**: 0-1 across 3 tasks
**Reasoning**: These are prompt edits with well-defined scope. The existing file content is fully understood, the target changes are clear, and there are no technical unknowns. The only likely deviation would be discovering an additional section in work-next that references the old loading pattern and needs updating.

## Dependencies & Integration Points

**External dependencies**: None

**Integration points**:
- `.claude/skills/work-next/SKILL.md`: Progress loading (line 35), narration (line 56), brief-building (line 110), parallel briefs (line 366), continuation logic (lines 694-727)
- `.claude/agents/review-agent.md`: Context loading (line 16), gather context (line 43)
- `.claude/skills/pause/SKILL.md`: Entire file restructured

## Risk Assessment

**High risk areas**: None. These are isolated prompt file edits with no application code impact.

**Unknown complexity**: The pause rewrite (pc-3-1) is the largest single change. The unified reflection question set needs to feel coherent rather than being a mechanical merge of two lists. This is a writing quality concern, not a technical risk.

## Diagram Impact

No existing diagrams are affected. The diagrams in `.claude/diagrams/` cover application architecture and preview flows, not the praxis framework's progress consumption patterns.

## Success Criteria

- [ ] work-next loads dependency sessions instead of "last 2 sessions"
- [ ] work-next no longer contains pause threshold logic
- [ ] review-agent loads all sessions for the reviewed phase instead of "last 5"
- [ ] pause accepts phase numbers and asks for them if not provided
- [ ] pause loads all sessions for selected phases including chronologically-bounded pause sessions
- [ ] No references to old patterns ("last 2", "last 5", "running count", "every 5 tasks") remain in any modified file
