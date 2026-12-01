# Skills Reference

Complete reference for all Praxis v3.1 skills (slash commands). Skills are either **core workflow** skills that follow a spec from idea to completion, or **utility** skills that support that journey.

## Core Workflow Skills

The five-step authoring flow runs in sequence when starting a new spec. Once task folders are authored, `/praxis work-next` advances the spec one task at a time.

### `/praxis create-spec`

**Purpose**: Contemplative exploration for specification creation.

**Mode**: Conversational (runs in main context)

**Trigger phrases**: "create a spec", "new spec", "write a specification", "spec this out", "let's design this feature"

**What it does**:

Runs a multi-phase dialogue — wide opening, progressive narrowing, convergence, crystallized output — to explore the problem space with you before committing to an approach. The result is a `spec.md` that captures what is known, what is assumed, and what remains open.

**How it fits in**: First step of the authoring flow. The spec becomes the contract that every downstream agent implements.

**Output files**:
- `.context/praxis/specs/<spec-name>/spec.md`
- `.context/praxis/specs/active.yaml` (updated)

---

### `/praxis create-plan`

**Purpose**: Breaks spec into a detailed implementation plan.

**Mode**: Conversational (runs in main context)

**Trigger phrases**: "create a plan", "plan the implementation", "break this down", "how should we build this"

**What it does**:

Reads `spec.md`, explores the codebase for existing patterns, and works with you to produce a `project-plan.md` with phases, complexity estimates, and dependencies. Includes a NO_PRIOR_KNOWLEDGE_TEST pass to verify plan completeness.

**How it fits in**: Second step. The plan is the input to `/praxis create-tasks`.

**Output files**:
- `.context/praxis/specs/<spec-name>/project-plan.md`

---

### `/praxis create-tasks`

**Purpose**: Architect role — produces task index structure (phases, IDs, dependencies, metadata).

**Mode**: Conversational (runs in main context)

**Trigger phrases**: "create tasks", "generate tasks from the plan", "set up the task list"

**What it does**:

Reads `project-plan.md` and transforms it into a task index. Each task gets an ID, phase assignment, dependency list, pipeline type, and complexity estimate. Review tasks are inserted at phase boundaries automatically. This step creates the structural skeleton — task folder contents (agent prompts) are authored separately by `/praxis create-next-tasks`.

**How it fits in**: Third step. Creates `tasks/index.yaml` and initializes `progress/index.yaml`. Does not create task folders or write generator/evaluator prompts — that is the job of `/praxis create-next-tasks`.

**Output files**:
- `.context/praxis/specs/<spec-name>/tasks/index.yaml`
- `.context/praxis/specs/<spec-name>/progress/index.yaml` (initialized)

**Task fields**:
- `id`, `title`, `phase`, `complexity`
- `status`: pending | passed | failed | superseded
- `pipeline`: standard | review | evaluator-first
- `dependencies`: array of task IDs
- `validations`: ["type-check", "lint", "test", "build", "browser"]
- `failure_count`, `deviations`: tracking fields

---

### `/praxis create-next-tasks`

**Purpose**: Builder role — phase-at-a-time prompt authoring with review loop.

**Mode**: Conversational (runs in main context, spawns a review subagent)

**Trigger phrases**: "create next task", "author task prompts", "set up the task folder", "write the prompts for the next phase"

**What it does**:

Reads the task index and identifies the next pending phase that has no authored prompts. For each task in that phase, it selects the appropriate pipeline template from the template catalogue, fills in the generator, evaluator, and documentation prompts, and writes the task folder contents. After authoring, it spawns a subagent to review the prompts for completeness, then presents a human-decision gate before finalizing.

The template catalogue is a curated set of pipeline configurations matched to task types. Selecting the right template ensures each agent step gets appropriate instructions without over-specifying behavior that is obvious from context.

**How it fits in**: Fourth step. Run once per phase before calling `/praxis work-next` on that phase. This is the authoring step — it gives each task its implementation instructions.

**Output files** (per task in the phase):
- `.context/praxis/specs/<spec-name>/tasks/<id>/generator/prompt.md`
- `.context/praxis/specs/<spec-name>/tasks/<id>/evaluator/prompt.md`
- `.context/praxis/specs/<spec-name>/tasks/<id>/documentation/prompt.md`
- `.context/praxis/specs/<spec-name>/tasks/<id>/manifest.yaml`
- `.context/praxis/specs/<spec-name>/tasks/<id>/handoffs/index.yaml`

---

### `/praxis work-next`

**Purpose**: Orchestrator — executes pipeline tasks one at a time.

**Mode**: Conversational (runs in main context, spawns sub-agents via Task tool)

**Trigger phrases**: "work next", "run next task", "start working", "continue working", "pick up where we left off"

**What it does**:

Reads the task index, applies priority logic (retry candidates first, then blocked tasks, then next pending by phase), and executes the selected task's pipeline. For a standard pipeline: spawns the generator agent, then the evaluator, then the documentation agent. Handles retries when the evaluator fails. Commits after the documentation agent completes.

**How it fits in**: Fifth step, run repeatedly. Each call advances the spec by one task. Pauses at phase boundaries for review.

**The three pipeline configurations**:

**Standard** (generator → evaluator → documentation) — the default for coding tasks. The generator implements, the evaluator validates, the documentation agent records the session and drafts the commit message.

**Review** (review → human-decision → review-fix) — used at phase boundaries and for full-spec review. The review agent produces a severity-categorized findings report. You read it and make one of three decisions: approve (continue to next phase), request changes (review-fix remediates findings), or block (work stops until human resolves the issue).

**Evaluator-first** (evaluator → conditional generator → documentation) — used when a task is primarily a validation or audit. The evaluator runs first; if it finds issues, the generator fixes them. Skips the generator entirely when no issues are found.

**Stopping conditions**:
- Phase boundary reached (pause for review)
- Task `failure_count` >= 3 (human intervention required)
- All tasks complete

**Output**:
- Code changes committed to git
- Updated progress session (`.md` file + `progress/index.yaml`)
- Updated task status in `tasks/index.yaml`

---

## Utility Skills

### `/praxis review-progress`

**Purpose**: Dashboard showing status and suggested next actions.

**Mode**: Conversational

**Trigger phrases**: "where was I", "what's the status", "show me the dashboard", "how far along are we"

**What it does**:

Reads the task index and progress sessions to produce a status dashboard: completion counts, recent activity, blocking conditions, and suggested next steps. Good for cold starts when returning to a spec after time away.

---

### `/praxis pause`

**Purpose**: Deliberate reflection on completed phases.

**Mode**: Conversational

**Trigger phrases**: "let's reflect", "pause", "step back", "examine what we've built"

**What it does**:

Opens a reflective dialogue after a sequence of completed tasks. Surfaces patterns across sessions, examines assumptions, and identifies what wants to be said but hasn't been. Produces a reflection document and clear action items. Works across one or more phases (pass phase numbers to focus the scope).

---

### `/praxis review-spec`

**Purpose**: Revisit the spec when implementation reveals that assumptions were wrong.

**Mode**: Conversational

**Trigger phrases**: "review the spec", "review spec", "update the spec", "spec needs changes", "revisit the spec", "review assumptions", "the spec is wrong"

**What it does**:

Opens a reflective dialogue comparing the original spec against what was actually built. Reads `spec.md`, the progress history, and the task index to identify where implementation diverged from the plan. Produces an updated `spec.md` that reflects real decisions, corrected assumptions, and any scope changes discovered during implementation.

**When to use**: After completing one or more phases when you discover the spec no longer matches reality — wrong assumptions, emergent constraints, or scope changes that accrued during coding.

---

### `/praxis compact-lessons`

**Purpose**: Consolidate lessons for coherence.

**Mode**: Conversational

**Trigger phrases**: "clean up lessons", "consolidate lessons", "lessons file is getting big", "compact lessons"

**What it does**:

Reads all lessons detail files and the index. Identifies redundant, contradictory, or obsolete lessons. Proposes a compaction plan for human review, then merges or removes entries as approved. Preserves lessons with weight >= 3 and recent lessons (< 10 tasks old).

**When to run**: When `total_lessons` in `lessons/index.yaml` exceeds 50.

---

### `/praxis manage-progress`

**Purpose**: View and manage progress sessions with targeted reads.

**Mode**: Conversational

**Trigger phrases**: "show recent progress", "add a progress session", "query sessions for task X"

**What it does**:

Performs targeted read and write operations on `progress/index.yaml` and individual session files, instead of loading the entire history. Supports: view index, get latest N sessions, get session by number, get sessions for a task ID, add new session, get summary stats.

---

### `/praxis manage-tasks`

**Purpose**: Query and update task status with targeted reads/writes.

**Mode**: Conversational

**Trigger phrases**: "what task is next", "mark task as done", "check task status", "update task fields"

**What it does**:

Performs targeted read and write operations on `tasks/index.yaml` and individual task files. Supports: get next task (priority logic), get task by ID, update status or fields, add new task, get summary stats. Avoids loading the entire task index when only a few fields need changing.

---

### `/agent-browser`

**Purpose**: Browser automation CLI for AI agents.

**Mode**: Conversational (spawns browser automation)

**Trigger phrases**: "test this in the browser", "take a screenshot", "fill the form", "click the button", "automate browser"

**What it does**:

Provides a CLI for browser interaction: navigate, snapshot, click, fill, select, scroll, and screenshot. Always run `snapshot -i` first to get element references, then use `@ref` values for click and fill — never pass label text directly. Screenshots save to `/run/user/1000/agent-browser/tmp/screenshots/`.

**Note**: Never use for validation testing — always test in the WordPress app, not the dev harness.

---

### `/praxis mermaid-diagram`

**Purpose**: Diagram CRUD operations for `.context/praxis/diagrams/`.

**Mode**: Conversational

**Trigger phrases**: "update diagram", "validate diagrams", "list diagrams", "edit a mermaid diagram"

**What it does**:

Create, update, validate, and list Mermaid diagrams stored in `.context/praxis/diagrams/`. Each diagram file contains a Mermaid code block and optional description. Validates syntax before writing. Centralized tool for all diagram file operations.

---

### `/praxis generate-diagram`

**Purpose**: Generate diagrams from existing code.

**Mode**: Conversational

**Trigger phrases**: "diagram this", "show me how X works", "create a diagram of the auth flow", "visualize the component structure"

**What it does**:

Reads existing code and produces a Mermaid diagram that captures the structure or flow. Works conversationally — ask clarifying questions to narrow scope, then generates the diagram and saves it via `/praxis mermaid-diagram`.

---

## Workflow Summary

### Starting a new spec

```
/praxis create-spec         # explore and produce spec.md
/praxis create-plan         # break spec into phases with complexity
/praxis create-tasks        # produce task index (phases, IDs, dependencies)
/praxis create-next-tasks    # author prompts for phase 1 tasks
/praxis work-next           # execute phase 1 tasks (run repeatedly)
                            # work-next pauses at phase boundary for review
/praxis create-next-tasks    # author prompts for phase 2 tasks
/praxis work-next           # execute phase 2 tasks (run repeatedly)
                            # ... repeat until spec complete
```

### Supporting the pipeline

```
/praxis review-progress     # check status after returning to work
/praxis manage-tasks        # inspect or update task status
/praxis manage-progress     # view or add progress sessions
/praxis pause               # reflect after a sequence of tasks
/praxis review-spec         # revisit the spec when assumptions proved wrong
/praxis compact-lessons     # consolidate when lessons exceed 50
```

---

## See Also

- [getting-started.md](getting-started.md) — Installation and first spec
- [philosophy-guide.md](philosophy-guide.md) — Praxis design principles
- [troubleshooting.md](troubleshooting.md) — Common issues and solutions
