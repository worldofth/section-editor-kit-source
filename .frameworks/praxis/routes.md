# Praxis Routes

This file is the praxis route index. The `/praxis <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.

## Authoring

Routes for creating the upstream artefacts (spec, plan, task index) before implementation begins. These three run in sequence; each produces the input the next one consumes.

- [create-spec](routes/create-spec/SKILL.md) — Produces a structured specification through contemplative dialogue. Use at the start of a new feature or major change — when the goal is to explore the problem space and crystallise requirements, acceptance criteria, and open questions before committing to an approach. Trigger phrases: "create a spec", "spec this out", "let's design this feature", or any intent to go from a rough idea to a written specification.

- [create-plan](routes/create-plan/SKILL.md) — Breaks the spec's requirements into a detailed implementation plan with phased steps, complexity estimates, and codebase-pattern references. Use after create-spec has produced a spec.md, when the question shifts from *what to build* to *how and in what order to build it*. Trigger phrases: "create a plan", "plan the implementation", "break this down", "how should we build this".

- [create-tasks](routes/create-tasks/SKILL.md) — Transforms the implementation plan into a machine-readable task index: phase definitions, task IDs, dependency graph, pipeline types, and validation requirements. Use after create-plan, when the prose plan needs to become the structured index the pipeline consumes. Does not author individual task folders — that is create-next-tasks's responsibility. Trigger phrases: "create tasks", "generate tasks from the plan", "set up the task list".

## Execution

Routes for running the implementation pipeline once the task index exists.

- [create-next-tasks](routes/create-next-tasks/SKILL.md) — Authors the task folder content for the next pending task: generator, evaluator, and documentation prompts; manifest; handoffs index; and task-creation-result handoff. Use before running work-next on a new phase — this route writes the instructions that the executing agents will follow. Trigger phrases: "create next task", "author task prompts", "set up the task folder".

- [work-next](routes/work-next/SKILL.md) — Executes the next available task from the active spec's pipeline. Primary implementation command. Reads the task index, applies priority logic (retry candidates first, then blocked tasks, then next pending by phase), and dispatches the generator, evaluator, and documentation agents in sequence. Use after create-next-tasks has authored a phase's prompts, or whenever you want to advance the spec by one task. Trigger phrases: "work next", "run next task", "start working", "continue working", "pick up where we left off".

- [run-e2e](routes/run-e2e/SKILL.md) — Runs the automated end-to-end Playwright suite against the free and/or premium Docker sites and triages the results. Accepts optional `suite` (`kitchen-sink|spot-check|all`) and `env` (`free|premium|both`) arguments; defaults to `all both` when both are omitted. Dispatches `npx playwright test --project=...`, reads the test-results and triage report, applies the scope-change-vs-regression heuristic when an active task context is present, and either reports pass or produces a fix-actionable failure report. On crash, dispatches an AI cleanup subagent to restore the `tests-never-commit` invariant via git-state inspection. Use when you want to validate a completed feature against real WordPress, check for regressions after a task lands, or run a targeted spot-check. Trigger phrases: "run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions".

## Audit

Routes for running a deep audit of the codebase, surfacing structural, quality, and convention findings.

- [audit](routes/audit/SKILL.md) — Orchestrates a multi-agent deep audit of the project's codebase across nine phases. The pipeline runs a deterministic baseline pass (type-check, lint, build, file inventory, git churn), dispatches a recon agent to propose an area-and-category plan, presents a human-decision gate for scope approval, fans out parallel finder and verifier agents per area-category pair, synthesises findings vertically per area and horizontally per cross-cutting category, presents a synthesis-review gate, and produces a final `overview.md` with three sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations. The route is read-only on source; all output writes under `.context/praxis/audit/{date}-{n}/`. Run manually every few specs as a deep sense-check of accumulated debt, drift, and pattern evolution. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".

## Maintenance

Routes for querying and mutating task and progress state without loading the entire index.

- [manage-tasks](routes/manage-tasks/SKILL.md) — Targeted reads and writes against `tasks/index.yaml`. Use when the question is about the task pipeline: checking what task is next, marking a task passed or failed, updating task fields, adding a task to a phase, adjusting dependencies, or getting a pipeline summary. Trigger phrases: "what's the next task", "mark task X as passed", "update task status", "show pipeline status", or any request to read or modify tasks/index.yaml.

- [manage-progress](routes/manage-progress/SKILL.md) — Targeted reads and writes against `progress/index.yaml` and individual session files. Use when the question is about progress sessions: viewing recent sessions, recording a new session after completing work, querying sessions for a specific task, or logging a deviation. Trigger phrases: "show recent progress", "record a session", "add progress entry", "what did we do last", "show sessions for task X", or any request to read or modify progress/index.yaml.

- [review-progress](routes/review-progress/SKILL.md) — Read-only aggregated dashboard. Reads the task index and progress history together to show completion counts, recent activity, blocking conditions, and suggested next steps. Use for cold starts when returning to a spec after time away, or when you want an overview of where things stand before deciding what to do. Trigger phrases: "where was I", "what's the status", "show me the dashboard", "how far along are we".

- [compact-lessons](routes/compact-lessons/SKILL.md) — Consolidates the lessons corpus when it has grown unwieldy. Identifies redundant, contradictory, or obsolete lessons; proposes a compaction plan for human review; then merges or removes entries as approved. Run when `total_lessons` in the lessons index exceeds 50, or when the user asks to clean up or reorganise lessons. Trigger phrases: "clean up lessons", "consolidate lessons", "lessons file is getting big", "merge redundant lessons".

## Reflection

Routes for stepping back and examining what happened, after one or more phases are complete.

- [pause](routes/pause/SKILL.md) — Deliberate, open-ended reflection on completed phases without mutating any files. Surfaces patterns across sessions, examines assumptions, and identifies what wants to be said but hasn't been — producing a reflection document and action items. Use after completing a phase, or whenever reflection feels overdue. Accepts phase numbers to scope the reflection. Trigger phrases: "let's reflect", "pause", "step back", "examine what we've built".

- [review-spec](routes/review-spec/SKILL.md) — Updates `spec.md` based on what implementation actually revealed. Compares the original spec against the progress history and task index to surface where implementation diverged, where assumptions proved wrong, and where scope shifted — then revises the spec to match reality. Use when learning reveals the spec no longer matches what was built, not merely for reflection. Trigger phrases: "review the spec", "update the spec", "spec needs changes", "the spec is wrong", "revisit the spec", "check the spec".

## Diagrams

Routes for creating and managing Mermaid diagrams.

- [generate-diagram](routes/generate-diagram/SKILL.md) — Conversational route for generating a new Mermaid diagram from existing code. Guides scoping (what code to analyse, what to exclude) before reading files, then produces the diagram and hands off to mermaid-diagram for file operations. Use when the user wants to visualise how something works and no diagram yet exists. Trigger phrases: "diagram this", "show me how X works", "create a diagram of the auth flow", "visualize the component structure".

- [mermaid-diagram](routes/mermaid-diagram/SKILL.md) — CRUD tool for existing diagram files in `.context/praxis/diagrams/`. Creates, updates, validates, and lists Mermaid diagram files. Use when operating on diagram files directly — updating an existing diagram, validating syntax, or listing what diagrams exist — rather than generating one from scratch. Trigger phrases: "update diagram", "validate diagrams", "list diagrams", "edit a mermaid diagram".

## Bootstrap

Routes for establishing the `.context/praxis/` tree — either when a project first adopts praxis, or when regenerating the scaffold during framework iteration.

- [init](routes/init/SKILL.md) — Scaffolds a fresh `.context/praxis/` directory with the complete seed set of schema files, template stubs, and config placeholders. Use when a project is adopting praxis for the first time and no context tree exists, or when deliberately regenerating the scaffold during framework iteration. Refuses if `.context/praxis/` is already non-empty, so it is safe to invoke without risk of overwriting existing work. Trigger phrases: "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create .context/praxis", "initialise praxis", "initialize praxis", "run init".
