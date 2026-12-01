# Feature: Praxis v2 — Task Folder Architecture

## Problem Statement

The current praxis framework uses thick agents and skills that carry general-purpose workflow logic and make runtime decisions about which capabilities to invoke. `work-next` alone is 743 lines of orchestration — 95% workflow logic — assembling briefs from multiple sources, deciding which agents to spawn, managing retry loops, and handling worktree coordination. Skills like `review-fix` and `e2e-test` carry similar overhead. Every executing agent receives context it may not need and must navigate workflow paths that may not apply.

This creates three problems. First, context bloat: agents carry instructions for capabilities they won't use, consuming context window space that could hold richer task-specific information. Second, fragile decision-making: agents decide at runtime which workflow paths apply, leading to recurring failures documented in lessons like `config-enablement` (agents forgetting to enable config flags), `acceptance-criteria` (generic validation not checking what matters), and `out-of-scope-validation` (agents passing with caveats instead of failing). Third, opaque evolution: when workflow improvements are discovered, they're encoded as lessons that agents may or may not remember, rather than structural changes that are guaranteed to apply.

The solution is to move workflow decisions from runtime to authoring time. Each task becomes a folder containing a composed execution pipeline — an index defining agent steps, scoped prompts per step, and handoff artifacts that track what each step produced. A single generic subagent executes each step using only the context provided by the folder. Templates provide reusable workflow fragments that are composed into task folders at creation time. The orchestrator thins down to sequencing, dynamic context injection, and control flow.

## Epistemic Humility

### What We Know (HIGH confidence)

The current thick-agent model creates measurable problems. Lessons exist specifically because agents miss things or make wrong runtime decisions — this is documented across 17 lessons with recurring themes. The spec-to-plan-to-tasks pipeline works well and should be preserved; what changes is the output format of `create-tasks` and the execution model in `work-next`. The task index format (YAML with control-plane metadata) is sound and just needs to point to folders instead of files. The progress and lessons systems were recently tightened and work correctly. The project has 17 completed specs that serve as historical reference without needing migration. Building in `.claude-new` alongside the existing system avoids breaking the working pipeline mid-construction.

### What We're Assuming (MEDIUM confidence)

A single generic subagent with full tool access, constrained only by prompt content, will be sufficient to replace all current named agents. The current agents have structural tool restrictions (validation-agent disallows Edit/Write, browser-testing-agent restricts Bash to `agent-browser:*`) — we're assuming prompt-based constraints are adequate replacements. Template composition at task-creation time will produce task folders specific enough for reliable execution without being so burdensome that it slows the authoring process. The handoff artifact pattern will provide enough structure for agents to pass context between steps without losing important information. A scout agent can meaningfully evaluate context relevance before the executing agent runs, reducing context waste. Context window statistics collected in handoff artifacts will provide actionable diagnostic data about task sizing and context efficiency.

### What We Don't Know (Questions to resolve)

How granular should templates be? Too coarse and they carry unnecessary context; too fine and composition becomes tedious. We'll discover this through the first few task folders. What's the right schema for the handoff index? It needs to support "find last output from agent X" queries efficiently, but the exact format will emerge from use. How much human involvement does template composition in `create-tasks` actually need? Could range from "confirm auto-selected templates" to "manually pick each fragment." How effective is prompt-based tool constraint compared to structural enforcement? The review-agent carries 60% workflow logic — will a generic agent with a review prompt match its quality? How will the scout agent perform on its first runs — will it over-reject useful context or under-reject noise?

### How We'll Learn

Build the template library and task folder structure first, then compose a few task folders by hand and execute them through a thin generic agent. Compare execution quality, context window usage, and handoff artifact quality against the current system. Run scout agent on proposed context for early tasks and check its accept/reject decisions against what was actually useful. After one full phase runs through the new system, do a retrospective comparing frozen snapshots to outcomes. Use context window statistics from handoff artifacts to measure whether the new architecture actually reduces context waste.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Prompt-based tool constraints replace structural enforcement | Assumed (medium) | Confirmed (partial) | Phase 3 (session-020) | Generic agent with coding and validation prompts executed sse-1-1 end-to-end | Coding agent produced correct minimal changes; validation agent read commands from config and ran checks without editing files. One data point on a simple task — adversarial case (complex task where agent is tempted to bypass constraints) untested. Sufficient confidence to proceed; full confirmation deferred to post-cutover usage. |
| A2 | Template composition is manageable for humans | Assumed (medium) | Confirmed (partial) | Phase 3 (session-016, session-021) | create-tasks seven-phase process authored; human used system and requested missing commit step | The composition dialogue works. Human feedback in Phase 3 review-fix was experiential ("I keep having to commit manually") rather than "this is too complex." Template selection criteria in composition-diagram.md are clear enough for autonomous selection with human confirmation. Full confirmation requires a novel feature spec authored by someone who didn't build the system. |
| A3 | Scout agent reduces context waste without over-rejecting | Assumed (medium) | Pending | - | - | Scout has never executed. All test tasks used "skip scout" per plan recommendations for low-complexity work. Defer testing to post-cutover when complex multi-file tasks with 8+ context files provide meaningful test conditions. |
| A4 | Handoff artifacts provide sufficient inter-step communication | Assumed (medium) | Confirmed (partial) | Phase 3 (session-020) | 3-step pipeline (coding → validation → documentation) with handoff passing | Documentation agent successfully consumed coding and validation handoffs to write accurate progress entry. Handoff index entries include context stats and timestamps. Untested under stress: no retry loops, no out-of-order signals, no scout-filtered context. Sufficient for current pipeline shape. |
| A5 | Frozen snapshots enable meaningful retrospective analysis | Assumed (high) | Pending | Phase 4 | Compare frozen task folder against handoff outcomes after first phase | Requires Phase 4's review infrastructure. Task folders are frozen correctly (session-014 hand-composed test folder, session-020 real execution). The data exists; the comparison tooling doesn't yet. |
| A6 | Context window stats are actionable diagnostics | Assumed (low) | Confirmed (partial) | Phase 3 (session-020) | Stats collected from all 3 pipeline steps of sse-1-1 | Coding: ~21k tokens (5%), validation: ~26k (13%), documentation: ~22k (11%). Stats are reasonable, diagnostic, and collected automatically. No task has hit the 75% threshold, so the compaction heuristic is untested. Stats confirmed as useful metadata; actionability under pressure deferred to post-cutover. |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** → Initial state
- **Confirmed** → Evidence supports assumption
- **Challenged** → Evidence questions assumption but not conclusive
- **Invalidated** → Evidence contradicts assumption, requires plan change
- **Refined** → Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Template library and folder structure | Define task folder format (index schema, agent step structure, handoff structure), create initial templates extracted from existing skills/agents, create template composition diagram, establish `.claude-new` directory structure with archive-specs | pending | - | - |
| 2 | Generic subagent and thin orchestrator | Create single generic subagent, implement scout agent, build thin `work-next` that reads folder indexes and executes pipelines with control flow (out-of-order signals, three-failures guardrail), inject dynamic context via paths, collect context window stats in handoffs | pending | 1 | - |
| 3 | Task authoring pipeline | Update `create-tasks` to compose task folders from templates with human dialogue, update `create-plan` for richer task structure, auto-add review tasks at end of each phase, support sub-phase creation (5.5, 5.7) with review tasks | pending | 2 | - |
| 4 | Review and feedback loop | Restructure review as a task folder template (generative — can spawn new tasks and sub-phases), integrate review-fix as part of review pipeline, enable retrospective analysis comparing frozen snapshots against handoff artifacts, evolve templates based on findings | pending | 3 | - |
| 5 | Create-spec and research integration | Add research subagent phase to create-spec (after contemplative rounds, before narrowing), implement research agent suggestions with human selection, update create-spec to leverage new template and context patterns | pending | 1 | - |
| 6 | Context monitoring and diagnostics | Build context window stat collection into handoff format, add orchestrator-level monitoring after task/parallel-batch completion, integrate stats into learning feedback loop, establish heuristics (75% threshold for compaction/new session) | pending | 2 | - |
| 7 | Praxis system diagrams | Create diagrams of the new architecture — template composition flow, task execution pipeline, scout agent flow, feedback loop, orchestrator control flow | pending | 4 | - |
| 8 | Consolidation and cutover | Rename `.claude` to `.claude-old` (gitignored), rename `.claude-new` to `.claude`, verify end-to-end pipeline, compare and contrast old vs new, archive completed specs, remove `.claude-old` after validation | pending | 5, 6, 7 | - |

## Requirements

### Task Folder Structure

Each task is a folder containing an `index.yaml` that defines an ordered pipeline of agent steps. Each step has a subfolder containing its prompt and any static context files. A `handoffs/` subfolder with its own index collects artifacts produced by each agent step, including context window statistics. The folder is a frozen snapshot once created — only the orchestrator adds handoff files during execution.

The `index.yaml` specifies for each step: which agent prompt to use, which static context files that agent should read, which dynamic context to inject (progress paths, lesson paths, previous handoff paths), and the expected handoff output format. Steps are ordered but the orchestrator supports out-of-order execution when an agent signals it conversationally.

### Template Library

Reusable workflow fragments organised by category in `.claude/templates/`. Categories include agent prompts (coding, validation, documentation, browser-testing, review), workflow steps (progress recording, diagram updates, commit message crafting), and composition guidance. A composition diagram shows available templates, their ordering, and when to include each one. Templates are project-specific and evolve based on retrospective analysis.

Templates are extracted from the current skill and agent implementations, decomposed into smaller composable units. The extraction sources and their target fragments:

From `coding-agent.md`: brief reading and interpretation, retry handling with error context, file modification patterns, implementation approach selection, WebSearch for research during coding. From `validation-agent.md`: fail-fast command ordering, structured pass/fail result format, error capture and reporting. From `documentation-agent.md`: progress session writing (two-step pattern), task status updates, commit message crafting, deviation recording. From `browser-testing-agent.md`: agent-browser session lifecycle, snapshot-interact-re-snapshot cycle, screenshot capture, structured test result format. From `review-agent.md`: scope detection (phase vs full-spec), severity categorisation, finding format, lesson prescription analysis, generative task/sub-phase creation. From `diagrams-agent.md`: impact evaluation, diagram update delegation.

From `work-next` skill (workflow logic becomes composition guidance, not template content): parallel batch detection, worktree management, retry loop logic, agent sequencing. These become the orchestrator's behaviour, not template fragments. From `create-tasks` skill: task breakdown patterns, dependency identification, validation selection, complexity estimation. These inform how `create-tasks` selects and composes templates.

The composition diagram lives in `templates/composition-diagram.md` and shows the natural ordering of steps (scout → coding → validation → documentation), which steps are optional (browser-testing, diagram updates), and decision criteria for including or excluding each template. This diagram is the primary reference during `create-tasks` template selection.

### Scout Agent

A first-step agent in the task pipeline that reads all proposed context files (static and dynamic) and evaluates relevance against the task's goal. Produces a handoff artifact listing approved files (with brief rationale), rejected files (with rejection reason), and an overall assessment. Rejection reasons accumulate across tasks as data about template and context quality.

The orchestrator reads the scout's handoff to determine which context files to pass to subsequent steps. This is the one exception to the rule that the orchestrator doesn't read handoff content — the scout's entire purpose is to inform what the orchestrator provides to downstream agents. The flow is: orchestrator launches scout with all proposed context paths → scout produces approval/rejection handoff → orchestrator reads scout handoff → orchestrator launches subsequent steps with only scout-approved paths plus the scout handoff itself as reference. In the task folder index, steps that depend on scout filtering use `dynamic: scout-approved` rather than listing specific files, telling the orchestrator to consult the scout's output.

### Thin Orchestrator

`work-next` reads the task index, finds the next pending task folder, and executes its agent pipeline. For each step it launches a generic subagent with the step's prompt and approved context. It handles control flow: agents return conversationally to signal out-of-order execution (e.g., "validation failed, go back to coding"), and the orchestrator respects this within the three-failures guardrail. After each completed task or parallel batch, the orchestrator checks context window statistics from handoff artifacts.

Dynamic context injection is path-based — the orchestrator passes file paths to progress entries, lessons, and handoff artifacts, and the agent reads what it needs. The orchestrator does not read handoff content for control flow; it acts on conversational signals from agents.

### Generic Subagent

A single generic subagent replaces all current named agents (coding-agent, validation-agent, browser-testing-agent, documentation-agent, diagrams-agent, review-agent). It has full tool access and is constrained only by the prompt it receives from the task folder. No agent-specific tool restrictions — behavioural boundaries come from the prompt content. There is no agent definition file — the subagent is launched via the Task tool with the step's prompt as its instructions and the relevant tool set. Any universal instructions (like "include context window stats in your handoff") are part of every template's base rather than a separate agent definition.

### Review as Task

Review is a task at the end of each phase, composed from templates like any other task. It is generative: the review pipeline can create new tasks to go after itself in the current phase, and if changes are substantial, it can create sub-phases (5.5, 5.7) with their own review tasks at the end. Review-fix workflow is part of the review task pipeline rather than a separate skill.

### Research Subagents in Create-Spec

After the contemplative rounds (Phase 1 complete) and before narrowing (Phase 2), create-spec offers to run research subagents. It suggests research based on what the contemplative rounds surfaced — codebase analysis relevant to the proposed feature, web searches for existing patterns or prior art, documentation review for relevant APIs. The user selects which research agents to run. Results feed into Phase 2 narrowing.

### Context Window Monitoring

Every agent handoff includes a context window statistics section (approximate token usage, percentage of window consumed). The orchestrator checks these after each completed loop (single task or parallel batch). If a task hit high context usage, this is diagnostic data about whether the task folder was too heavy, the scout let through too much, or the task itself was too broad. Feeds into the learning feedback loop for template and task-sizing improvement. The 75% heuristic triggers a recommendation to compact or start a new session.

### Spec Archival

Completed specs move to `.claude/specs/archive/` to reduce directory noise. The `completed.yaml` index remains as the queryable record. Active specs and their full folder structure stay in `.claude/specs/`. Historical specs from the current system are preserved in archive during cutover.

## Architecture Overview

The architecture has four layers.

The template library contains reusable workflow fragments organised by category. A composition diagram shows ordering and selection guidance. Templates evolve based on retrospective analysis of frozen task folders.

Task folders are the unit of execution. Each contains an `index.yaml` defining an agent pipeline, subfolders per agent step with prompt and supporting files, and a `handoffs/` subfolder tracking what each step produced. Once created by `create-tasks`, the folder structure is frozen — only handoff artifacts are added during execution.

The thin orchestrator (`work-next`) handles sequencing, parallel dispatch, dynamic context injection via paths, and control flow based on conversational agent signals. It checks context window stats after each loop. It does not carry workflow logic.

The feedback loop operates through frozen snapshot comparison. Task folders preserve exactly what was planned. Handoff artifacts preserve what happened. Progress entries and lessons capture what was learned. Comparing these three sources enables template evolution, task sizing improvement, and workflow refinement.

### `.claude-new` Directory Structure

```
.claude/
  CLAUDE.md                     # Minimal pointers (unchanged approach)
  README.md                     # System documentation
  config/
    commands.json               # Validation commands (carried over)
  templates/
    composition-diagram.md      # Template ordering and selection guide
    base/                       # Base task folder structure and pipeline templates
      standard-pipeline.yaml    # Default pipeline (scout → coding → validation → docs)
      review-pipeline.yaml      # Review task pipeline template
    coding/                     # Coding step templates
      react-component.md        # React component implementation
      skill-implementation.md   # Skill/agent prompt writing
      refactor.md               # Refactoring with old code removal
      general.md                # General-purpose coding
    validation/                 # Validation step templates
      full-suite.md             # All checks: type-check, lint, test, build
      lightweight.md            # Type-check and lint only
      browser.md                # Browser testing via agent-browser
    documentation/              # Documentation step templates
      standard.md               # Progress session + commit message
      deviation.md              # Deviation recording variant
    review/                     # Review pipeline templates
      phase-review.md           # End-of-phase review
      full-spec-review.md       # Cross-phase holistic review
      review-fix.md             # Fix findings and create follow-up tasks
    scout/                      # Scout agent templates
      default.md                # Standard relevance evaluation
    browser-testing/            # Browser testing workflow templates
      form-interaction.md       # Form filling and submission flows
      navigation.md             # Page navigation and routing
      visual-validation.md      # Screenshot comparison and UI checks
    handoff/                    # Handoff format templates
      coding-result.md          # What coding step produces
      validation-result.md      # What validation step produces
      scout-result.md           # What scout step produces
      documentation-result.md   # What documentation step produces
  skills/
    create-spec/                # Updated with research subagent phase
    create-plan/                # Updated for richer task structure
    create-tasks/               # Major update: template composition into folders
    work-next/                  # Thinned to orchestrator
    manage-tasks/               # Adapted for folder-based tasks
    manage-progress/            # Largely unchanged
    review-progress/            # Updated to read handoff artifacts
    pause/                      # Largely unchanged
    review-spec/                # Largely unchanged
    compact-lessons/            # Largely unchanged
    mermaid-diagram/            # Largely unchanged
    generate-diagram/           # Largely unchanged
    agent-browser/              # Carried over as tool wrapper
  specs/
    active.yaml
    completed.yaml
    archive/                    # Historical completed specs
  lessons/
    index.yaml                  # Carried over
    *.md                        # Carried over
  context/
    research/                   # Carried over
  diagrams/                     # Carried over + new praxis architecture diagrams
  scripts/                      # Worktree scripts carried over
  docs/                         # Updated documentation
  references/                   # Carried over
```

No `agents/` directory exists — the generic subagent has no definition file. It is launched via the Task tool with the step's prompt as instructions. Universal behaviours (context window stats reporting, handoff format compliance) are baked into every template's base.

## Data Models

### Task Folder Index (`index.yaml`)

```yaml
task_id: spec-1-1
title: "Implement feature X"
phase: 1

pipeline:
  - step: scout
    prompt: scout/prompt.md
    context:
      - scout/relevance-criteria.md
    dynamic:
      lessons: path
      progress: path
    handoff: handoffs/scout-result.md

  - step: coding
    prompt: coding/prompt.md
    context:
      - coding/architecture-notes.md
      - coding/patterns.md
    dynamic:
      lessons: scout-approved
      progress: scout-approved
      handoffs: from:scout
    handoff: handoffs/coding-result.md

  - step: validation
    prompt: validation/prompt.md
    context:
      - validation/checklist.md
    dynamic:
      handoffs: from:coding
    handoff: handoffs/validation-result.md

  - step: documentation
    prompt: documentation/prompt.md
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/documentation-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```

### Handoff Index (`handoffs/index.yaml`)

```yaml
entries:
  - step: scout
    file: scout-result.md
    status: complete
    context_stats:
      tokens_used: 12400
      window_percentage: 8
    timestamp: 2026-03-17T10:30:00Z

  - step: coding
    file: coding-result.md
    status: complete
    next_step: validation  # normal flow
    context_stats:
      tokens_used: 84200
      window_percentage: 42
    timestamp: 2026-03-17T10:45:00Z

  - step: validation
    file: validation-result.md
    status: complete
    next_step: coding  # out-of-order signal: go back to coding
    context_stats:
      tokens_used: 28100
      window_percentage: 14
    timestamp: 2026-03-17T10:52:00Z
```

### Scout Handoff Format

```yaml
task_goal: "Brief summary of what this task achieves"

approved:
  - file: coding/architecture-notes.md
    reason: "Directly describes the module being modified"
  - file: lessons/barrel-files.md
    reason: "Task involves import restructuring"

rejected:
  - file: lessons/compound-field-storage.md
    reason: "Task doesn't involve compound fields"
  - file: progress/session-041.md
    reason: "Session covers unrelated phase 3 work"

assessment: "3 of 5 proposed context files are relevant. Removed 2 that would add ~4k tokens of noise."
```

### Template Composition Manifest

Each task folder includes a `manifest.yaml` recording which templates were used:

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    scout: templates/scout/default.md
    coding: templates/coding/react-component.md
    validation: templates/validation/full-suite.md
    documentation: templates/documentation/standard.md
  customisations:
    - "Added architecture-notes.md with compound field context"
    - "Removed browser-testing step — no UI changes"
```

## Testing Strategy

This is a framework change, not a UI feature. Testing is primarily through execution and observation. Compose task folders for a real spec and run them through the new system. Compare execution quality, context window usage, and handoff artifact quality against the current system.

Specific validation points: scout agent accept/reject decisions checked against what the executing agent actually used. Handoff artifacts checked for completeness — does each downstream agent have enough context from upstream handoffs? Context window stats collected and compared across tasks to validate the "smaller, richer context" hypothesis. Out-of-order control flow tested by running a task where validation is expected to fail. Review task tested for its generative capability — can it create new tasks and sub-phases correctly?

The orchestrator's index parsing and pipeline execution logic could have lightweight tests if implemented as code, but the primary validation is real execution through the new system.

## Acceptance Criteria

Task folders can be composed from templates by `create-tasks` and executed by a generic subagent producing correct results. The scout agent meaningfully reduces context waste (measurable through context window stats and accept/reject logs). The orchestrator reads folder indexes and executes multi-step pipelines with correct handoff passing and out-of-order control flow. Context window statistics appear in every handoff artifact. Review tasks at end of phases can create new tasks and sub-phases with their own review tasks. Research subagents in create-spec produce useful context that influences Phase 2 narrowing. The consolidation successfully replaces the old system (`.claude` → `.claude-old`, `.claude-new` → `.claude`). Completed specs are archived with reduced directory noise. Praxis system diagrams exist and accurately reflect the new architecture.

## Review Triggers

- After Phase 1 (reality-test the folder structure and template format with manual composition of a sample task folder)
- After Phase 2 (first tasks execute through the thin orchestrator — validate scout, handoffs, control flow)
- After Phase 3 (first full spec runs through the authoring pipeline end-to-end)
- After Phase 8 (post-cutover verification)
- When 3+ tasks deviate from plan
- User request
