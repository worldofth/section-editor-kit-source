# Task Folder Index Schema

This document defines the authoritative schema for `index.yaml` files within task folders. Every task folder must contain an `index.yaml` conforming to this schema. The `create-tasks` skill produces these files by composing templates according to the composition diagram, and the `work-next` orchestrator reads them to execute task pipelines.

For related schemas, see `manifest-schema.md` (template provenance tracking) and `handoff-index-schema.md` (handoff artifact registry).

## Field Reference

### `task_id`

Type: string. Required.

A unique identifier for the task within its spec. Follows the pattern `{spec-prefix}-{phase}-{sequence}`, for example `pv3-1-3` or `uf-2-1`. The orchestrator uses this to locate the task folder and correlate with the tasks index.

### `title`

Type: string. Required.

A human-readable name describing what the task accomplishes. Used in progress sessions, commit messages, and status reporting. Should be concise but specific enough to distinguish from sibling tasks.

### `phase`

Type: number (integer or fractional). Required.

The phase number this task belongs to. Determines execution ordering at the phase level and is used by the orchestrator to detect phase boundaries (triggering review tasks when all tasks in a phase complete). Standard phases use integers (1, 2, 3). Fractional phases (e.g., 3.5) are used for sub-phases created by the review-fix process -- they sort between their parent phase and the next integer phase.

### `pipeline`

Type: array of step objects. Required.

An ordered list of agent steps that define the task's execution pipeline. The orchestrator executes steps in order unless an out-of-order signal redirects flow (within the three-failures guardrail). Each entry in the array is a step object with the fields described below.

#### Step Object Fields

##### `step`

Type: string. Required.

The name of this pipeline step. Standard step names are `generator`, `evaluator`, and `documentation`. The orchestrator uses this name to identify the step in control flow logic, handoff resolution, and status tracking.

##### `type`

Type: string. Optional (defaults to absent).

Declares the step's execution mode. When absent — the case for every step in every pipeline that exists today, including `standard-pipeline.yaml` and `evaluator-first-pipeline.yaml` — a step is an ordinary autonomous step: the orchestrator dispatches it to a subagent and moves on when the subagent returns, exactly as it behaves now. This is strictly additive: absence is not a special case of the field, it is simply the field not being set, and existing flat-dialect pipelines are unaffected because they never set it. "Never pause" remains the default; presence of `type` is what turns "unless the step says to" into a real branch.

Two values are pre-existing informal convention, used today by pipelines authored in the richer `type:`/`decisions:` dialect (`review-pipeline.yaml`, `audit-pipeline.yaml`, and the `gate` step of `human-gate-pipeline.yaml`) but not previously documented here:

- `human` — the orchestrator executes the step in the main conversation thread rather than dispatching a subagent, presenting findings and waiting on a live human decision. It is typically paired with a `decisions:` map (see `review-pipeline.yaml`'s `human-decision` step) whose keys are the human's possible answers and whose values name the `next` step and a `description`. Flat-dialect human-decision steps (e.g. a step literally named `human-decision`) are recognised by **step-name convention only**, not by this field — the flat `pipeline:` array dialect does not set `type` at all, so the two recognition mechanisms coexist without conflict: a flat-dialect reader sees no `type` field and nothing changes for it.
- `orchestrator` — the orchestrator itself performs the step deterministically (e.g. `audit-pipeline.yaml`'s `baseline` step) rather than dispatching a subagent or pausing for a human.

One value is introduced by this field's addition:

- `co-authoring` — the step runs in a main-thread, human-in-the-loop pause-and-loop mode: the orchestrator runs the step inline in the main conversation thread with the human present, looping turn by turn (draft, critique, human chooses hand-edit or a surgical AI-delegated fix, repeat) until the human signals satisfaction, then resumes the pipeline. It is a **richer sibling of `type: human`**: where a human-decision step is a single accept/reject gate, a co-authoring step is a longer-running collaborative loop that may re-enter its own step id for multiple turns before advancing (via its own `decisions:` map, e.g. a `continue` branch that loops back to itself and a `satisfied` branch that proceeds). This value is canonically defined here; `.context/praxis/templates/base/co-authoring-pipeline.yaml` is its realisation in the richer dialect — any drift between the two is a finding.

##### `prompt`

Type: string. Required.

Path to the prompt template file for this step, relative to the task folder root. The orchestrator reads this file and passes its content as the primary instruction to the generic subagent executing the step.

##### `model`

Type: string. Optional.

Specifies which model to use for this step. Values: `"opus"`, `"sonnet"`, `"haiku"`. When omitted, the orchestrator falls back to the task's `default_model` from the global tasks index, or inherits from the parent conversation.

##### `context`

Type: array of strings. Optional (defaults to empty array).

Paths to static context files that the agent should read before executing. Paths are relative to the task folder root. These files contain task-specific information such as architecture notes, pattern references, or validation checklists that the `create-tasks` skill placed in the task folder at authoring time. The orchestrator provides these paths to the subagent alongside the prompt.

##### `dynamic`

Type: object. Optional.

Configuration for dynamic context injection. The orchestrator resolves these at execution time rather than at task-folder creation time. Three keys are supported:

`lessons` accepts `"path"`. When set to `"path"`, the orchestrator passes the path to the lessons index directly.

`progress` accepts `"path"`. When set to `"path"`, the orchestrator passes the path to the progress index directly.

`handoffs` accepts either `"from:{step-name}"` or `"all"`. When set to `"from:{step-name}"`, the orchestrator passes the handoff artifact from that specific preceding step. When set to `"all"`, the orchestrator passes all completed handoff artifacts from earlier steps in the pipeline.

##### `handoff`

Type: string. Required.

Base path pattern for the agent's output artifact, relative to the task folder root. The value uses the format `handoffs/{step}-result.md`. At execution time, the orchestrator appends an iteration number to produce the actual filename: `handoffs/{step}-result-{iteration}.md` (e.g., `handoffs/generator-result-1.md`). When a step re-executes in a retry loop, the iteration number increments, preserving all prior artifacts. The orchestrator registers the actual filename in the handoff index (`handoffs/index.yaml`) after the step completes. See `handoff-index-schema.md` for the registry format.

##### `optional`

Type: boolean. Optional (defaults to `false`).

When `true`, the orchestrator may skip this step based on pipeline configuration. The composition diagram in `templates/composition-diagram.md` defines the criteria for when optional steps should be included or skipped.

### `handoffs`

Type: object. Required.

Configuration for the handoff artifact registry associated with this task folder.

#### `handoffs.index`

Type: string. Required.

Path to the handoff index file, relative to the task folder root. The orchestrator creates this file when the first step completes and appends entries as subsequent steps finish. See `handoff-index-schema.md` for the full schema.

#### `handoffs.directory`

Type: string. Required.

Path to the directory where handoff artifact files are stored, relative to the task folder root. The orchestrator ensures this directory exists before launching the first step.

## Complete Example

This example shows a standard three-step pipeline with all field types in use. The generator step uses sonnet as its model. The evaluator reads the generator handoff. Documentation reads all handoffs and progress paths.

```yaml
task_id: spec-1-1
title: "Implement feature X"
phase: 1

pipeline:
  - step: generator
    prompt: generator/prompt.md
    model: sonnet
    context:
      - generator/architecture-notes.md
      - generator/patterns.md
    dynamic:
      lessons: path
      progress: path
    handoff: handoffs/generator-result.md

  - step: evaluator
    prompt: evaluator/prompt.md
    model: sonnet
    context:
      - evaluator/checklist.md
    dynamic:
      handoffs: from:generator
    handoff: handoffs/evaluator-result.md

  - step: documentation
    prompt: documentation/prompt.md
    model: haiku
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/documentation-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```

## Extended Example: Pipeline with Browser Testing

When a task includes browser testing, the evaluator step handles both mechanical validation and browser tests in a single assessment. There is no separate browser-testing step. This example shows a pipeline where the evaluator includes browser test scenarios in its context.

```yaml
task_id: spec-2-4
title: "Add DateRangePicker field component"
phase: 2

pipeline:
  - step: generator
    prompt: generator/prompt.md
    model: sonnet
    context:
      - generator/field-registry-patterns.md
      - generator/component-architecture.md
    dynamic:
      lessons: path
      progress: path
    handoff: handoffs/generator-result.md

  - step: evaluator
    prompt: evaluator/prompt.md
    model: sonnet
    context:
      - evaluator/browser-scenarios.md
      - evaluator/form-interaction.md
    dynamic:
      handoffs: from:generator
    handoff: handoffs/evaluator-result.md

  - step: documentation
    prompt: documentation/prompt.md
    model: haiku
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/documentation-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```
