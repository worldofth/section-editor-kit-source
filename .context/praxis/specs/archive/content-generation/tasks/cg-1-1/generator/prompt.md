# Generator — cg-1-1: Schema step-type field + co-authoring-pipeline.yaml dialect

You are a generator extending praxis infrastructure. Your deliverables are two files: a targeted insertion into an existing reference-schema document, and a new base-pipeline YAML authored in the richer `type:`/`decisions:` dialect. This is the first task of the content-generation spec's enablement phase — you are making the opt-in co-authoring/pause step primitive real at the schema and pipeline-dialect layer. The work-next execution branch that consumes this primitive is a separate downstream task (cg-1-2); the two framework diagrams are also cg-1-2's concern. Do not touch work-next or the diagrams.

Read `.context/praxis/specs/content-generation/spec.md` (especially the Data Models and Architecture Overview sections) and `.context/praxis/specs/content-generation/project-plan.md` (Phase 1, task cg-1-1) before you begin, so the flag's intent is grounded in the spec rather than this prompt alone.

## Deliverables

1. **Add a step-type / co-authoring-pause field to the task-folder step-object schema** in `.frameworks/praxis/references/task-folder-schema.md`. The step-object fields are documented under the `#### Step Object Fields` heading (currently `step`, `prompt`, `model`, `context`, `dynamic`, `handoff`, `optional`). Add the new field alongside these, following the exact documentation shape the existing fields use (an `##### fieldname` heading, a `Type: ... Optional/Required.` line, then prose explaining semantics and default).

2. **Author a new base-pipeline template** at `.context/praxis/templates/base/co-authoring-pipeline.yaml`, in the richer `type:`/`decisions:` dialect (the dialect used by `review-pipeline.yaml` and `audit-pipeline.yaml`), NOT the flat `pipeline:`-array dialect used by `standard-pipeline.yaml`. Open it with a header comment block (matching the sibling base templates' comment style) that explains what the pipeline is for and how the co-authoring/pause step differs from a normal autonomous step.

## Runtime-Read List (read these live before writing — do not trust quoted excerpts)

Your `context` array is intentionally empty. Read each of these at session start, locating content by identifier rather than by line number (files drift):

- `.frameworks/praxis/references/task-folder-schema.md` — the schema you are extending. Locate the `#### Step Object Fields` section and read every existing `##### fieldname` sub-block to match its documentation shape exactly. This file is authoritative over anything quoted in this prompt.
- `.context/praxis/templates/base/review-pipeline.yaml` — the canonical `type:`/`decisions:` dialect. Study the `type: human` step (its `note:` block explaining main-thread execution, and its `decisions:` map with per-branch `next:`/`description:`). Your co-authoring/pause step is a richer sibling of this human-decision step.
- `.context/praxis/templates/base/audit-pipeline.yaml` — a second `type:`/`decisions:` example (`type: orchestrator` and `type: human` steps) to cross-check the dialect's shape.
- `.context/praxis/templates/base/standard-pipeline.yaml` — the flat `pipeline:`-array dialect that work-next reads today. Your new field MUST NOT disturb this dialect: a step object with no co-authoring flag must mean exactly what it means now (autonomous, fire-and-forget). Read it to understand precisely what "inert by default" has to preserve.

## Resolving the flag name and semantics (a design decision this task owns)

The spec deliberately leaves the exact flag name and its schema semantics open ("name to be resolved during Phase 1" — spec Data Models). Choose the name and semantics, and document your reasoning in the handoff (this is why the documentation step uses the deviation format). Constraints that bind the choice:

- **Opt-in, default-absent = autonomous.** When the field is absent from a step object, behaviour is exactly today's autonomous fire-and-forget. Presence (and only presence, with the flagging value) opts a step into main-thread co-authoring/pause. Frame the field so "never pause" becomes "never pause unless the step says to."
- **It must express a step type, not merely a boolean toggle bolted onto the flat dialect.** The spec is explicit that content pipelines use the richer `type:`/`decisions:` dialect precisely because the flat `pipeline:` dialect cannot express step types. Decide whether the primitive is a `type:` value (a co-authoring step type, sibling to `type: human`), a dedicated flag field, or both, and justify the choice against how work-next (cg-1-2) will branch on it. Prefer the shape that reads naturally as "a richer sibling of the human-decision step" (per the spec's Architecture Overview).
- **The current schema has no `type` field on step objects and human-decision steps are recognised by name convention only.** Whatever you add must not break that existing name-convention recognition for the flat dialect — document explicitly how the two coexist.
- **Name it once, use it everywhere.** The exact field/value name you choose becomes a cross-source-parity anchor: cg-1-2 will read it back from your deliverables and wire work-next + the two diagrams to it. Pick a name that is unambiguous and greppable.

## Cross-Source Schema Parity (lesson: cross-source-schema-parity)

The flag's name and semantics must be byte-symmetric across the two files you author now, and forward-consumable without ambiguity by cg-1-2. Apply the discipline:

- Use the identical field/value spelling in `task-folder-schema.md` and `co-authoring-pipeline.yaml` — no hyphen-vs-underscore drift, no rename between the two.
- Pin the canonical source in prose: add a one-line "this step type/flag is defined in `task-folder-schema.md`; the co-authoring-pipeline.yaml realises it; any drift is a finding" anchor so downstream tasks (cg-1-2, and the cg-1-review parity audit) have a single authoritative source.
- In your Acceptance Reasoning, enumerate the parity points (field name, its documented values/semantics) with the location in each file.

## Deterministic dispatch vs dynamic execution (lesson: deterministic-dispatch-vs-dynamic-execution)

The co-authoring/pause primitive introduces a dynamic, main-thread execution mode alongside the deterministic autonomous-dispatch default. Keep the two cleanly separated in how you document the field: the flag/type is the *declaration* that a step runs in the dynamic main-thread mode; the flat-dialect steps remain the deterministic autonomous default. Do not describe the new mode as replacing or reinterpreting the autonomous default — it is strictly additive. The schema prose should make it obvious that a reader of an existing flat pipeline sees no behavioural change.

## Surgical-diff scope discipline (from praxis-route-update.md)

Before editing `task-folder-schema.md`, note which sections you will touch and which you must leave byte-identical:

- **TOUCH**: the `#### Step Object Fields` section — a single new `##### fieldname` sub-block inserted among the existing step-object field sub-blocks. Optionally the `### pipeline` intro paragraph if it must acknowledge the two dialects (only if genuinely needed; prefer minimal).
- **DO NOT TOUCH**: `task_id`, `title`, `phase`, the `handoffs` section, the `## Complete Example` and `## Extended Example` blocks, and every existing `##### fieldname` sub-block's prose. If the co-authoring field's presence would make the existing flat-dialect examples misleading, do NOT rewrite them — instead note the observation in your handoff for cg-1-2 or a later task to reconcile.

Run a cold-read pre-flight: grep `task-folder-schema.md` for any existing text that would become stale or self-contradictory once the field is added (e.g., a sentence asserting "each entry is a step object with the fields described below" that now needs the new field to be in that set). Surface any such hit in your handoff before making the edit, and make the minimal carve-out rather than a broad rewrite.

## What you do NOT do

- Do NOT modify `.frameworks/praxis/routes/work-next/SKILL.md` — that is cg-1-2.
- Do NOT modify `task-execution-pipeline.md` or `orchestrator-control-flow.md` — those are cg-1-2.
- Do NOT change the flat `standard-pipeline.yaml` / `evaluator-first-pipeline.yaml` dialects.
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include an Acceptance Reasoning section enumerating: the chosen flag/type name and semantics with your rationale; the cross-source parity points (name + semantics located in both files); confirmation that the flat dialect is undisturbed (default-absent = autonomous); the Sections-NOT-To-TOUCH scope confirmation; and any cold-read pre-flight observations deferred to cg-1-2.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
