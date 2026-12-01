# Route Inventory — for `frameworks/praxis/routes.md` authoring

This is the authoritative 13-route inventory the generator works against. It names every route, its SKILL.md path, the seed text from its current frontmatter `description`, its workflow-stage group, and the adjacent routes each description must disambiguate against.

The generator should read each route's live SKILL.md frontmatter at runtime to refine the description — frontmatter may have been polished during far-2-1 migration. This file freezes the grouping, the path, and the seed text at task-authoring time so the generator does not have to re-derive those choices.

## Grouping

Six groups in this display order, matching spec and plan Phase 3:

1. **Authoring** — creating the upstream artefacts for a feature
2. **Execution** — running the tasks through the pipeline
3. **Maintenance** — querying and mutating task / progress state
4. **Reflection** — stepping back to examine what happened
5. **Diagrams** — creating and managing Mermaid diagrams
6. **Bootstrap** — scaffolding a fresh context folder

## Per-Route Inventory

### Authoring group

**create-spec** — `routes/create-spec/SKILL.md`
Seed (frontmatter description): "Create a comprehensive specification through contemplative exploration. Use when starting a new feature or major change, or when the user says 'create a spec', 'new spec', 'write a specification', 'spec this out', 'let's design this feature', or wants to go from a rough idea to a structured specification."
Disambiguate against: create-plan (spec is the what/why; plan is the how and when), create-tasks (spec is contemplative exploration producing requirements and acceptance; tasks come after the plan).

**create-plan** — `routes/create-plan/SKILL.md`
Seed: "Break down spec into detailed implementation plan with complexity estimates. Use after spec is created, or when the user says 'create a plan', 'plan the implementation', 'break this down', 'how should we build this', or wants to go from a specification to a concrete implementation plan with phases, complexity estimates, and codebase pattern references."
Disambiguate against: create-spec (plan turns the spec's what/why into concrete how, with phases and complexity estimates), create-tasks (plan is prose-heavy with phase narratives; tasks is the structured index the pipeline consumes).

**create-tasks** — `routes/create-tasks/SKILL.md`
Seed: "Transform plan into a task index with phase definitions, task IDs, dependencies, and metadata. Use after plan is created, or when the user says 'create tasks', 'generate tasks from the plan', 'set up the task list', or wants to turn an implementation plan into actionable tasks with pipeline structure, validation requirements, and advisory template patterns."
Disambiguate against: create-plan (tasks is the machine-readable index of IDs, phases, dependencies, validations; plan is the prose source), create-next-task (create-tasks authors the index; create-next-task fills in each task folder's prompts).

### Execution group

**create-next-task** — `routes/create-next-task/SKILL.md`
Seed: "Author task folder content for the next pending task in a spec — generator/evaluator/documentation prompts, manifest, handoffs index, and task-creation-result handoff. Use when the user says 'create next task', 'author task prompts', 'set up the task folder', or wants to build out a task folder before running work-next."
Disambiguate against: create-tasks (create-tasks produces the index; create-next-task produces per-task folder content), work-next (create-next-task authors the prompts; work-next runs them).

**work-next** — `routes/work-next/SKILL.md`
Seed: "Execute the next available task from the active spec's pipeline. Primary implementation command. Use when the user says 'work next', 'run next task', 'start working', 'continue working', 'pick up where we left off', 'execute the next task', or any variation of wanting to proceed with implementation work on the current spec."
Disambiguate against: create-next-task (work-next executes prompts that create-next-task authored), review-progress (work-next actually runs the next task; review-progress just shows status).

### Maintenance group

**manage-tasks** — `routes/manage-tasks/SKILL.md`
Seed: "Query and update tasks with targeted reads/writes instead of full file operations. Use when the user asks about task status, wants to mark a task as done or failed, check what task is next, add a new task, update task fields, split a large task, adjust dependencies, or get a summary of task progress. Triggers include 'what's the next task', 'mark task X as passed', 'update task status', 'add a new task to phase 2', 'show task summary', 'show pipeline status', or any request to read or modify tasks/index.yaml."
Disambiguate against: manage-progress (manage-tasks is for tasks/index.yaml; manage-progress is for progress/index.yaml and session files), review-progress (manage-tasks is CRUD; review-progress is a read-only dashboard).

**manage-progress** — `routes/manage-progress/SKILL.md`
Seed: "View, query, and manage progress sessions using targeted reads instead of full file loading. Use when the user wants to view recent progress, add a new session entry after completing work, query sessions for a specific task, get progress stats, or record a deviation. Triggers include 'show recent progress', 'record a session', 'add progress entry', 'what did we do last', 'show sessions for task X', or any request to read or modify progress/index.yaml."
Disambiguate against: manage-tasks (manage-progress is for progress sessions; manage-tasks is for the task index), review-progress (manage-progress is targeted CRUD on progress data; review-progress is a rendered dashboard).

**review-progress** — `routes/review-progress/SKILL.md`
Seed: "Interactive dashboard showing current progress, status, and suggested next actions. Use for cold start when returning to work, or when the user asks 'where was I', 'what's the status', 'what should I do next', 'show me the dashboard', 'how far along are we', or any variation of checking overall project status and getting oriented on next steps."
Disambiguate against: manage-progress (review-progress is a read-only aggregated dashboard; manage-progress is targeted CRUD), work-next (review-progress shows status and suggests; work-next actually executes).

**compact-lessons** — `routes/compact-lessons/SKILL.md`
Seed: "Periodically consolidate lessons to maintain coherence. Use when lessons exceed 50 entries, or when the user says 'clean up lessons', 'consolidate lessons', 'lessons file is getting big', 'merge redundant lessons', or wants to reorganize, deduplicate, or prune the lessons file."
Disambiguate against: this is a standalone maintenance operation on the lessons corpus; no adjacent-route collisions.

### Reflection group

**pause** — `routes/pause/SKILL.md`
Seed: "Deliberate reflection on completed phases. Use when the user says 'let's reflect', 'pause', 'step back', or wants to examine patterns across completed work. Accepts phase numbers to specify scope."
Disambiguate against: review-spec (pause reflects on execution patterns across completed phases; review-spec updates the spec itself based on what was learned).

**review-spec** — `routes/review-spec/SKILL.md`
Seed: "Review and iterate on the spec after implementation phases. Use when learning reveals spec needs updating, or when the user says 'review the spec', 'review spec', 'update the spec', 'spec needs changes', 'revisit the spec', 'review assumptions', 'the spec is wrong', 'let's look at the spec', 'check the spec', or wants to compare what was planned vs what was built and adjust the specification accordingly."
Disambiguate against: pause (review-spec mutates spec.md based on learning; pause reflects without mutating the spec), create-spec (review-spec iterates an existing spec; create-spec authors a new one from scratch).

### Diagrams group

**generate-diagram** — `routes/generate-diagram/SKILL.md`
Seed: "Conversational skill for generating Mermaid diagrams from existing code. Use when the user wants to visualize existing code as a diagram, says 'diagram this', 'show me how X works', 'create a diagram of the auth flow', or wants to turn code into a sequence diagram, flowchart, class diagram, or user journey. Guides scoping to avoid accidentally diagramming framework internals. Note — this is the user-facing diagram creation skill; the mermaid-diagram skill is the underlying CRUD tool used by agents."
Disambiguate against: mermaid-diagram (generate-diagram is the user-facing conversational scoping layer; mermaid-diagram is the internal CRUD tool).

**mermaid-diagram** — `routes/mermaid-diagram/SKILL.md`
Seed: "Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in context/praxis/diagrams/. Use when the user says 'update diagram', 'validate diagrams', 'list diagrams', 'edit a mermaid diagram', or wants to perform CRUD operations on existing diagram files. Note — this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead."
Disambiguate against: generate-diagram (mermaid-diagram is the CRUD surface; generate-diagram is the user-facing conversational wrapper).

### Bootstrap group

**init** — `routes/init/SKILL.md`
Phase 3 **does not author** this entry's real description. Write a placeholder line instead:

```
- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh `context/praxis/` tree.
```

The init route itself is authored in Phase 4 (far-4-1) and the far-4-2 task updates this entry in routes.md with the real description after init exists. Both the placeholder and the phase-4-replacement are planned — this is intentional ordering per project-plan.md Phase 3, Phase 4.

## Disambiguation-pair map (for qualitative review)

The evaluator uses these adjacent-route pairs to spot-check whether descriptions actually disambiguate:

1. create-spec / create-plan / create-tasks (the three authoring entries — each must clearly indicate *when in the authoring sequence* it is used)
2. create-next-task / work-next (authoring task folder content vs executing the pipeline)
3. manage-tasks / manage-progress (task index CRUD vs progress index CRUD)
4. manage-tasks / manage-progress / review-progress (CRUD on tasks, CRUD on progress, read-only dashboard)
5. pause / review-spec (reflection-without-mutation vs spec-iteration)
6. generate-diagram / mermaid-diagram (user-facing scoping layer vs internal CRUD)

## Path-format convention

Every route entry uses the same markdown-link path format:

```
- [<route-name>](routes/<route-name>/SKILL.md) — <description>
```

Paths are relative to `frameworks/praxis/` (the file lives at `frameworks/praxis/routes.md`, so `routes/<name>/SKILL.md` resolves correctly from that location).

## Preamble contract

The preamble's job is to teach **Claude** (the reader), not the user. The routing protocol from Claude's point of view:

- This file is read when praxis-framework signal is recognised (after reading `frameworks/README.md`).
- Reading this file reveals what routes exist and how to choose one based on user intent.
- Individual route files are read only when a specific route matches the user's intent — they are not pre-loaded.
- If the user's intent is ambiguous under this index, ask a clarifying question rather than guessing.

Keep the preamble compact — a short paragraph or two. The groups and their descriptions do most of the teaching.
