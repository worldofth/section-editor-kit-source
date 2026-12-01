# Handoff Index Schema

This document defines the authoritative schema for `handoffs/index.yaml` files within task folders. The orchestrator creates and maintains this file during pipeline execution, appending an entry each time a step completes. Downstream steps and diagnostic tools read this index to locate handoff artifacts and check step statuses.

For related schemas, see `task-folder-schema.md` (the task folder index that references this file) and `manifest-schema.md` (template provenance tracking).

## Purpose

The handoff index is the runtime state of a task's pipeline execution. While the task folder's `index.yaml` defines what should happen (the plan), the handoff index records what did happen (the execution trace). Each entry captures which step ran, where its output artifact lives, whether it succeeded, and optionally which step should execute next if the normal sequential flow is being overridden.

The orchestrator uses this index for two things: resolving `dynamic.handoffs` references in the pipeline (finding the artifact from a specific step or gathering all artifacts) and detecting out-of-order signals via the `next_step` field.

## Field Reference

### `entries`

Type: array of entry objects. Required.

An ordered list of handoff entries, one per completed pipeline step. Entries are appended in execution order, which normally matches the pipeline order but may differ when out-of-order signals cause steps to re-execute. A step that runs multiple times (due to retry loops) produces multiple entries.

#### Entry Object Fields

##### `step`

Type: string. Required.

The name of the step that produced this handoff. For pipeline execution entries, this matches the `step` field from the corresponding entry in the task folder's `pipeline` array (e.g., `generator`, `evaluator`, `documentation`). For task authoring entries produced by `create-next-tasks` before pipeline execution begins, the value is `task-creation-result`. Standard values are `generator`, `evaluator`, `documentation`, and `task-creation-result`.

##### `file`

Type: string. Required.

Path to the handoff artifact file, relative to the `handoffs/` directory. Filenames include an iteration number to preserve history: `{step}-result-{iteration}.md` (e.g., `generator-result-1.md`, `evaluator-result-2.md`). When a step runs multiple times (retry loops), each execution produces a new file with an incremented iteration number. The orchestrator records the actual filename here; downstream steps use the latest entry for a given step when resolving `dynamic.handoffs` references.

##### `status`

Type: string enum. Required.

The outcome of the step. Valid values:

`"pending"` means the step has been registered but has not yet completed. The orchestrator may pre-populate entries with this status when launching a step.

`"complete"` means the step finished successfully and produced a valid handoff artifact at the path specified in `file`.

`"failed"` means the step did not complete successfully. The handoff artifact may still exist and contain error details or partial output. The orchestrator uses this status in conjunction with the three-failures guardrail.

##### `iteration`

Type: integer. Required.

The iteration number for this step within the task's pipeline execution. The first time a given step runs, `iteration` is `1`. Each subsequent re-execution of the same step (e.g., generator retried after an evaluator failure) increments by one: the second generator run is `2`, the third is `3`, and so on. Iteration counts are per-step rather than per-task, so a task whose generator runs three times but whose evaluator runs twice has generator entries with iterations `1`, `2`, `3` and evaluator entries with iterations `1`, `2`.

The field exists so iteration pairing is explicit rather than inferred from file-name ordering or timestamp sequence. Downstream tooling (review, review-fix, process reflections) can pair generator-N with evaluator-N directly by matching `step` + `iteration`, rather than walking the array and guessing which generator belongs to which evaluator. The `file` field's numeric suffix should agree with `iteration`, but `iteration` is the authoritative source when they disagree.

New handoff indexes created by `create-next-tasks` or by review-fix task authoring MUST include `iteration` on every entry. Historical indexes without the field remain valid reads and do not need to be backfilled.

##### `timestamp`

Type: string (ISO 8601 format). Required.

The time when the step completed, in ISO 8601 format with timezone. The orchestrator records this when appending the entry. Used for execution time analysis and ordering disambiguation when multiple entries exist for the same step.

##### `next_step`

Type: string. Optional.

An out-of-order signal indicating which step should execute next instead of following the normal pipeline sequence. When present, the orchestrator uses this value to determine the next step rather than proceeding to the next entry in the pipeline array.

The most common use case is the evaluator signalling a return to the generator: the evaluator step sets `next_step: generator` to indicate that its checks failed and the generator step should re-execute with the evaluator feedback. The orchestrator respects this signal within the three-failures guardrail -- if three consecutive failures have occurred for a step, the task is marked as failed regardless of `next_step` signals.

When absent, the orchestrator proceeds to the next step in the pipeline's natural order.

## Example: Normal Sequential Flow

This example shows a complete pipeline execution where all three steps succeed in order. No out-of-order signals are present.

```yaml
entries:
  - step: generator
    file: generator-result-1.md
    iteration: 1
    status: complete
    timestamp: 2026-03-17T10:45:00Z

  - step: evaluator
    file: evaluator-result-1.md
    iteration: 1
    status: complete
    timestamp: 2026-03-17T10:52:00Z

  - step: documentation
    file: documentation-result-1.md
    iteration: 1
    status: complete
    timestamp: 2026-03-17T10:58:00Z
```

## Example: Out-of-Order Flow with Evaluator Failure

This example shows a pipeline where the evaluator fails on the first attempt and signals a return to the generator. The generator step re-executes with the evaluator feedback, then the evaluator passes on the second attempt. Note that the `entries` array contains four entries for a three-step pipeline because the generator and evaluator steps each ran twice.

```yaml
entries:
  - step: generator
    file: generator-result-1.md
    iteration: 1
    status: complete
    timestamp: 2026-03-17T10:42:00Z

  - step: evaluator
    file: evaluator-result-1.md
    iteration: 1
    status: complete
    next_step: generator
    timestamp: 2026-03-17T10:52:00Z

  - step: generator
    file: generator-result-2.md
    iteration: 2
    status: complete
    timestamp: 2026-03-17T11:08:00Z

  - step: evaluator
    file: evaluator-result-2.md
    iteration: 2
    status: complete
    timestamp: 2026-03-17T11:15:00Z

  - step: documentation
    file: documentation-result-1.md
    iteration: 1
    status: complete
    timestamp: 2026-03-17T11:22:00Z
```

In this flow, the first evaluator entry has `next_step: generator`, which tells the orchestrator to loop back to the generator step instead of proceeding to documentation. The orchestrator checks the three-failures guardrail (this is only the first failure, so it proceeds). The second generator produces `generator-result-2.md` (preserving the iteration 1 artifact for history), and receives both the original context and `evaluator-result-1.md` as feedback. The second evaluator produces `evaluator-result-2.md` with no `next_step`, so the orchestrator proceeds normally to documentation. The `iteration` field pairs generator iteration 2 with evaluator iteration 2 explicitly, so review and review-fix tooling does not need to infer pairing from file ordering.
