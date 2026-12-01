---
title: "Task Execution Pipeline: Generator/Evaluator Loop"
type: sequence
status: prescriptive
created: 2026-04-02
updated: 2026-08-03
spec: .claude/specs/archive/praxis-v3
tasks: [pv3-6-1]
changelog:
  - date: 2026-08-03
    reason: "cg-1-2: Add a main-thread execution path — a step carrying `type: human` or `type: co-authoring` (per task-folder-schema.md's Step Object Fields) runs inline in the orchestrator's own thread instead of being dispatched to a generic subagent. Rendered as an `alt` block alongside the existing Gen/Eval/Doc subagent-dispatch rects; the co-authoring variant loops (present, wait, act, repeat) until the human signals satisfaction, then resumes the normal march. No new participant is added for this path — there is no subagent to represent."
  - date: 2026-04-02
    reason: Rebuilt for v3 — generator/evaluator loop replaces coding/validation, evaluator signals next_step up to 3 times, no separate browser-testing step
---

# Task Execution Pipeline: Generator/Evaluator Loop

This diagram shows the sequential execution pipeline for a single task. The orchestrator reads the task folder's `index.yaml`, launches each pipeline step as a generic subagent via the Task tool, manages handoff artifacts between steps, and handles the evaluator feedback loop within the three-failures guardrail.

The pipeline covers the happy path (generator, evaluator pass, documentation) and the feedback loop (evaluator signals `next_step: generator`, orchestrator loops back to generator with evaluator feedback, re-evaluates). The three-failures guardrail permits up to 3 evaluator calls total (allowing up to 4 generator calls). On the 3rd evaluator call, if issues remain, the verdict is `fail`.

## Pipeline Execution Flow

```mermaid
sequenceDiagram
    autonumber
    participant Orch as Orchestrator<br/>(work-next)
    participant TF as Task Folder<br/>index.yaml
    participant HI as Handoff Index<br/>handoffs/index.yaml
    participant Gen as Generator Agent<br/>(generic subagent)
    participant Eval as Evaluator Agent<br/>(generic subagent)
    participant Doc as Documentation Agent<br/>(generic subagent)
    participant Human as Human<br/>(main-thread, no subagent)

    Note over Orch: Session Start:<br/>Read tasks/index.yaml<br/>Apply priority logic<br/>(retry > blocked > next pending)

    Orch->>TF: Read task folder index.yaml
    Note over TF: Contains pipeline array,<br/>handoffs config,<br/>task_id, title, phase,<br/>model per step

    TF-->>Orch: Pipeline definition<br/>(steps, context paths, dynamic config)

    Orch->>HI: Initialize handoff index<br/>entries: []

    rect rgba(220, 230, 255, 0.3)
        Note over Orch,Human: Alternative path: a step carrying<br/>type: human or type: co-authoring<br/>runs main-thread, no subagent dispatched

        Orch->>Orch: Check step.type field<br/>(task-folder-schema.md Step Object Fields)

        Orch->>Orch: Read the step's own prompt file<br/>No Task tool call, no handoff-path dispatch

        Orch->>Human: Present step surface<br/>(report, draft, or critique)<br/>in the main conversation thread

        Human-->>Orch: Typed response<br/>(a decisions: map key)

        alt type: co-authoring, decisions.continue

            Note over Orch,Human: Loop: re-enter this same step<br/>for another turn -- hand-edit,<br/>delegate a surgical fix, or ask a<br/>lighter inline highlight-and-ask question

            Orch->>Human: Present updated artefact state
            Human-->>Orch: Typed response for next turn

        else decisions.satisfied (or type: human, one-shot)

            Orch->>Orch: Record the decision from the<br/>transcript directly into the handoff<br/>+ handoff index -- no agent re-dispatched

        end

        Note over Orch: Resume the normal pipeline march<br/>at the decisions: map's next step
    end

    rect rgba(200, 255, 200, 0.3)
        Note over Orch,Gen: Step 1: Generator

        Orch->>Orch: Read generator prompt file<br/>Collect static context paths<br/>Resolve dynamic context:<br/>lessons: path<br/>progress: path<br/>Resolve model field

        Orch->>Gen: Launch subagent with<br/>prompt + context paths +<br/>handoff output path +<br/>resolved model

        Gen-->>Orch: Handoff artifact written

        Orch->>Orch: Verify handoff file exists<br/>(do NOT read content)

        Orch->>HI: Append entry:<br/>step: generator, status: complete<br/>timestamp


    end

    rect rgba(255, 240, 200, 0.3)
        Note over Orch,Eval: Step 2: Evaluator

        Orch->>Orch: Read evaluator prompt file<br/>Resolve dynamic context:<br/>handoffs: from:generator<br/>Resolve model field

        Orch->>Eval: Launch subagent with<br/>prompt + generator handoff path +<br/>handoff output path +<br/>resolved model

        Eval-->>Orch: Handoff artifact written

        Note over Eval: Collect-all: runs every check<br/>in validations array,<br/>all failures reported together

        Orch->>Orch: Check handoff for<br/>next_step field and verdict

        alt next_step: generator (verdict: iterate)

            Orch->>HI: Append entry:<br/>step: evaluator, status: complete<br/>next_step: generator<br/>timestamp

    

            rect rgba(255, 200, 200, 0.3)
                Note over Orch: Three-Failures Guardrail<br/>(max 3 evaluator calls total)

                Orch->>Orch: Increment task failure counter

                alt failure_count < 3 (evaluator calls < 3)

                    Note over Orch: Retry permitted.<br/>Loop back to generator step.

                    Orch->>Orch: Re-read generator prompt<br/>Resolve dynamic context again<br/>(now includes evaluator handoff<br/>with mechanical errors +<br/>qualitative feedback)

                    Orch->>Gen: Re-launch subagent with<br/>original context +<br/>evaluator failure feedback +<br/>resolved model

                    Gen-->>Orch: Updated handoff artifact

                    Orch->>HI: Append entry:<br/>step: generator, status: complete<br/>timestamp



                    Orch->>Orch: Re-read evaluator prompt<br/>Resolve dynamic context

                    Orch->>Eval: Re-launch evaluator +<br/>resolved model

                    Eval-->>Orch: Handoff artifact written<br/>(no next_step = pass)

                    Orch->>HI: Append entry:<br/>step: evaluator, status: complete<br/>timestamp

            

                else failure_count >= 3 (3rd evaluator call failed)

                    Note over Orch: HALT: Task exhausted<br/>retry budget.<br/>Evaluator verdict: fail

                    Orch->>Orch: Mark task as failed<br/>in tasks/index.yaml

                    Orch->>Doc: Launch documentation<br/>to record failure

                    Doc-->>Orch: Failure documented

                    Orch->>HI: Append entry:<br/>step: documentation<br/>status: complete

                    Note over Orch: Stop pipeline.<br/>Present failure to human.<br/>Do not continue to next task.

                end
            end

        else No next_step (verdict: pass)

            Orch->>HI: Append entry:<br/>step: evaluator, status: complete<br/>timestamp

    

        end
    end

    rect rgba(230, 220, 255, 0.3)
        Note over Orch,Doc: Step 3: Documentation

        Orch->>Orch: Read documentation prompt<br/>Resolve dynamic context:<br/>handoffs: all<br/>progress: path

        Orch->>Doc: Launch subagent with<br/>all handoff paths +<br/>progress index path

        Doc->>Doc: Write progress session .md<br/>Update tasks/index.yaml<br/>(status: passed)

        Doc-->>Orch: Handoff artifact written<br/>(includes commit message)

        Orch->>HI: Append entry:<br/>step: documentation, status: complete<br/>timestamp


    end

    Note over Orch: Task Completion:<br/>Commit using message from<br/>documentation handoff.<br/>Display result summary.<br/>Apply continuation logic.
```

## Key Points

- **Generator/evaluator loop** -- The evaluator can signal `next_step: generator` with a verdict of `iterate` up to 3 times total. Each iteration gives the generator the evaluator's mechanical errors (all failures, not just the first) and qualitative feedback as additional context. On the 3rd evaluator call, if issues remain, the verdict is `fail` -- the evaluator does not signal another iteration.

- **Collect-all mechanical checks** -- The evaluator runs every check in the task's `validations` array regardless of individual failures. All failed checks (typecheck, lint, test, build) are reported together so the generator can fix all issues in a single iteration rather than discovering failures one at a time.

- **Model resolution per step** -- Each pipeline step can specify a `model` field (opus, sonnet, haiku). The orchestrator resolves the model from the step definition, falling back to the task's `default_model`, and passes it to the Task tool. This allows different steps to use different models (e.g., opus for complex generator work, sonnet for evaluation).

- **Generic subagents** -- Every pipeline step is dispatched through the same mechanism: the Task tool with a prompt and context paths. The orchestrator does not specialize agent types.

- **Paths, not content** -- The orchestrator passes file paths to subagents, not file content. Each subagent reads its own context. This keeps the orchestrator's context window lean across multi-step pipelines.

- **Handoff index as execution trace** -- A clean three-step execution produces three entries. A pipeline with one evaluator iteration produces five entries (generator, evaluator-iterate, generator-retry, evaluator-pass, documentation). The handoff index is the runtime record of what actually happened.
