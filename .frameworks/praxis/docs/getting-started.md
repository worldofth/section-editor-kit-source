# Getting Started with Praxis

Praxis is a structured workflow system for AI-assisted software development built natively for Claude Code. It guides feature development through contemplative specification, systematic planning, composed task execution, and feedback-driven improvement.

For the underlying design principles, see [philosophy-guide.md](philosophy-guide.md).

## The Authoring Flow

Starting a new feature follows five steps:

1. `/praxis create-spec` — explore the problem space and produce a spec document
2. `/praxis create-plan` — break the spec into implementation phases with complexity estimates
3. `/praxis create-tasks` — produce the task index with phases, dependencies, and metadata
4. `/praxis create-next-tasks` — author the task folder prompts for the next pending phase
5. `/praxis work-next` — execute the next available task; run repeatedly until the spec is complete

This is the main path. Everything else supports it.

## What to Do First

### 1. Create a spec

```
/praxis create-spec
```

This runs conversationally. Claude will explore the problem with you through open dialogue, then produce a `spec.md` under `.context/praxis/specs/<spec-name>/`. The spec captures what is known, what is assumed, and what remains unknown.

### 2. Create a plan

```
/praxis create-plan
```

Claude reads the spec and works with you to break it into phases and tasks, with complexity estimates. This produces `project-plan.md` in the spec folder.

### 3. Create tasks

```
/praxis create-tasks
```

Claude transforms the plan into a task index — each task gets an ID, phase, dependencies, complexity estimate, and pipeline type. Review tasks are inserted at phase boundaries automatically. This produces `tasks/index.yaml`. Task folders (agent prompts) are authored separately by `/praxis create-next-tasks`.

### 4. Author task prompts

```
/praxis create-next-tasks
```

Claude reads the task index and authors the task folder prompts (generator, evaluator, documentation) for the next pending phase. Run this once per phase, before starting to work tasks in that phase.

### 5. Work through tasks

```
/praxis work-next
```

The orchestrator reads the task index, picks the next available task, and executes its pipeline step by step. Run this repeatedly — each call advances the spec by one task.

## The Three Pipelines

Every task runs one of three pipeline configurations:

**Standard** (generator → evaluator → documentation) — the default pipeline for coding tasks. The generator implements, the evaluator validates, the documentation agent records a progress session and drafts a commit message.

**Review** (review → human-decision → review-fix) — used at phase boundaries and for full-spec review. The review agent produces a severity-categorized findings report. You read it and choose to approve, request changes, or block. If you request changes, the review-fix step remediates findings or creates follow-up tasks.

**Evaluator-first** (evaluator → conditional generator → documentation) — used when a task is primarily a validation or audit. The evaluator runs first; if it finds issues, the generator fixes them.

## Supporting Commands

`/praxis review-progress` — dashboard showing task status, blocking conditions, and suggested next actions. Good for cold starts when returning to a spec.

`/praxis manage-tasks` and `/praxis manage-progress` — targeted read/write access to task and progress indexes without loading entire files.

`/praxis pause` — deliberate reflection after a sequence of tasks; integrates learning across sessions.

`/praxis review-spec` — revisit the spec when implementation reveals that assumptions were wrong.

`/praxis compact-lessons` — consolidate the lessons index when `total_lessons` exceeds 50.

## Configuration

Edit `.context/praxis/config/commands.json` with your project's validation commands (type-check, test, build). All agents read this file — never hardcode commands.

## Key Files

- `.context/praxis/specs/active.yaml` — the spec currently being built
- `.context/praxis/specs/completed.yaml` — historical record of finished specs
- `.context/praxis/config/commands.json` — validation commands
- `.frameworks/praxis/templates/composition-diagram.md` — guide for selecting templates when authoring tasks
- `.context/praxis/lessons/index.yaml` — accumulated project wisdom

## See Also

- [skills-reference.md](skills-reference.md) — trigger phrases and detailed descriptions for every skill
- [troubleshooting.md](troubleshooting.md) — recovery paths for common pipeline failures
- [philosophy-guide.md](philosophy-guide.md) — design principles behind the workflow
