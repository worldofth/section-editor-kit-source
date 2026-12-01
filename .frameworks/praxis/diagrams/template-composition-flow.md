---
title: "Template Composition Flow: How create-next-tasks Selects and Composes Templates"
type: flowchart
status: current
created: 2026-04-02
updated: 2026-04-03
spec: .claude/specs/archive/praxis-v3.1
tasks: [pv3-6-1, pv31-3-1, pv31-3-2]
changelog:
  - date: 2026-04-02
    reason: Rebuilt for v3 — generator template selection with single evaluator template, no browser-testing additive, model field in pipeline steps
  - date: 2026-04-03
    reason: Updated for architect/builder split — create-tasks is now a pure architect (index-only), create-next-tasks consumes the catalogue and creates task folders.
---

# Template Composition Flow

This diagram shows how `create-next-tasks` composes task folders by selecting and combining templates from the composition catalogue. The catalogue at `.frameworks/praxis/templates/composition-diagram.md` is the authoritative prose reference; this flowchart visualises the standard pipeline pattern as described there.

The flow has three major phases: pipeline base selection, per-step template selection (generator, evaluator, documentation), and task folder instantiation with manifest recording. Note that the composition catalogue is advisory — `create-next-tasks` has full freedom to adapt or combine patterns as reasoning dictates.

## Pipeline Base Selection

Every task starts by choosing a pipeline base. Implementation tasks use the standard pipeline; review tasks (created at phase boundaries) use the review pipeline.

```mermaid
flowchart TD
    TASK_INPUT(["Task input: next task from<br/>tasks/index.yaml via work-next"])

    TASK_INPUT --> READ_COMP["Read composition-diagram.md<br/>(advisory pattern catalogue)"]
    READ_COMP --> IS_REVIEW{"Review task?<br/>(phase boundary)"}

    IS_REVIEW -->|Yes| REVIEW_PIPE["base/review-pipeline.yaml<br/>Steps: review, human-decision, review-fix"]
    IS_REVIEW -->|No| STANDARD_PIPE["base/standard-pipeline.yaml<br/>Steps: generator, evaluator, documentation"]

    REVIEW_PIPE --> REVIEW_VARIANT{"Review scope?"}
    REVIEW_VARIANT -->|"Single phase"| PHASE_REVIEW["review/phase-review.md"]
    REVIEW_VARIANT -->|"Full spec"| FULL_REVIEW["review/full-spec-review.md"]
    PHASE_REVIEW --> RECORD_REVIEW["Record in manifest.yaml"]
    FULL_REVIEW --> RECORD_REVIEW

    STANDARD_PIPE --> GEN_SELECT

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef pipeline fill:#f5f3ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95
    classDef review fill:#ecfeff,stroke:#0891b2,stroke-width:1px,color:#164e63

    class TASK_INPUT start
    class IS_REVIEW,REVIEW_VARIANT decision
    class READ_COMP process
    class STANDARD_PIPE,REVIEW_PIPE pipeline
    class PHASE_REVIEW,FULL_REVIEW,RECORD_REVIEW review
```

## Generator Template Selection

Check criteria top-to-bottom; use the first match. This is the core decision tree for choosing which template the generator agent uses.

```mermaid
flowchart TD
    GEN_SELECT(["Select generator template<br/>(first match wins)"])

    GEN_SELECT --> CHECK_SKILL{"Creates/modifies praxis<br/>infrastructure?<br/>(routes, templates,<br/>reference docs under .frameworks/praxis/)"}

    CHECK_SKILL -->|Yes| SKILL["generator/skill-implementation.md"]
    CHECK_SKILL -->|No| CHECK_REACT{"Touches React components,<br/>hooks, or JSX?"}

    CHECK_REACT -->|Yes| CHECK_REFACTOR_REACT{"Also a refactor?<br/>(replace/migrate/restructure)"}
    CHECK_REFACTOR_REACT -->|Yes| REFACTOR["generator/refactor.md<br/>(refactor overrides react)"]
    CHECK_REFACTOR_REACT -->|No| REACT["generator/react-component.md"]
    CHECK_REACT -->|No| CHECK_REFACTOR{"Explicitly refactor,<br/>migrate, replace,<br/>or restructure?"}

    CHECK_REFACTOR -->|Yes| REFACTOR
    CHECK_REFACTOR -->|No| GENERAL["generator/general.md<br/>(default fallback)"]

    SKILL --> MODEL_SELECT
    REACT --> MODEL_SELECT
    REFACTOR --> MODEL_SELECT
    GENERAL --> MODEL_SELECT["Select model for generator step"]

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef template fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef refactor fill:#fdf2f8,stroke:#db2777,stroke-width:1px,color:#831843

    class GEN_SELECT start
    class CHECK_SKILL,CHECK_REACT,CHECK_REFACTOR_REACT,CHECK_REFACTOR decision
    class SKILL,REACT,GENERAL template
    class REFACTOR refactor
```

## Model Selection

Each pipeline step can specify a model. The generator and evaluator steps may use different models depending on task complexity.

```mermaid
flowchart TD
    MODEL_SELECT(["Select model per step"])

    MODEL_SELECT --> GEN_MODEL{"Generator<br/>complexity?"}
    GEN_MODEL -->|"Complex (2hr+)"| GEN_OPUS["model: opus"]
    GEN_MODEL -->|"Standard"| GEN_SONNET["model: sonnet"]
    GEN_MODEL -->|"Trivial"| GEN_HAIKU["model: haiku"]

    GEN_OPUS --> EVAL_SELECT
    GEN_SONNET --> EVAL_SELECT
    GEN_HAIKU --> EVAL_SELECT["Evaluator template"]

    EVAL_SELECT --> EVAL_TEMPLATE["Single template:<br/>evaluator/prompt.md<br/>(runs type-check, lint,<br/>test, build as needed)"]

    EVAL_TEMPLATE --> EVAL_MODEL{"Evaluator model?"}
    EVAL_MODEL -->|"Default"| EVAL_INHERIT["Inherits from task<br/>default_model or parent"]
    EVAL_MODEL -->|"Explicit"| EVAL_EXPLICIT["model: specified in<br/>pipeline step definition"]

    EVAL_INHERIT --> DOC_SELECT
    EVAL_EXPLICIT --> DOC_SELECT["Select documentation template"]

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef template fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef model fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class MODEL_SELECT start
    class GEN_MODEL,EVAL_MODEL decision
    class EVAL_SELECT,EVAL_TEMPLATE template
    class GEN_OPUS,GEN_SONNET,GEN_HAIKU,EVAL_INHERIT,EVAL_EXPLICIT model
```

## Documentation Template Selection

Documentation template defaults to standard. The documentation agent autonomously detects deviations from the generator handoff and applies the deviation format when needed -- no orchestrator-level template switching is required.

```mermaid
flowchart TD
    DOC_SELECT(["Select documentation template"])

    DOC_SELECT --> SET_DEFAULT["Default: documentation/standard.md"]
    SET_DEFAULT --> NOTE_AGENT["Documentation agent reads generator handoff<br/>and autonomously applies deviation format<br/>if a substantive deviation occurred"]

    NOTE_AGENT --> HUMAN_DIALOGUE

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef note fill:#f5f3ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95

    class DOC_SELECT start
    class SET_DEFAULT process
    class NOTE_AGENT note
```

## Task Folder Instantiation

After selecting templates, `create-next-tasks` creates the task folder with a manifest recording template provenance.

```mermaid
flowchart TD
    CREATE_START(["Create task folder"])

    CREATE_START --> CREATE_FOLDERS["Create task folder structure"]

    CREATE_FOLDERS --> WRITE_INDEX["Write tasks/{id}/index.yaml<br/>(pipeline definition with steps,<br/>model per step)"]
    CREATE_FOLDERS --> WRITE_MANIFEST["Write tasks/{id}/manifest.yaml<br/>(template provenance:<br/>base pipeline, each step's<br/>template variant, model choices,<br/>customisations)"]
    CREATE_FOLDERS --> WRITE_PROMPTS["Write step prompt files:<br/>generator/prompt.md<br/>evaluator/prompt.md<br/>documentation/prompt.md"]
    CREATE_FOLDERS --> WRITE_HANDOFFS["Write handoffs/index.yaml<br/>(entries: [] -- populated at runtime)"]

    WRITE_INDEX --> DONE
    WRITE_MANIFEST --> DONE
    WRITE_PROMPTS --> DONE
    WRITE_HANDOFFS --> DONE(["Task folder ready for execution"])

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef output fill:#ecfeff,stroke:#0891b2,stroke-width:1px,color:#164e63

    class CREATE_START start
    class CREATE_FOLDERS,WRITE_INDEX,WRITE_MANIFEST,WRITE_PROMPTS,WRITE_HANDOFFS process
    class DONE output
```

## Key Points

- **Standard template selection pattern** -- This diagram shows the first-match-wins approach: generator template selection checks skill-implementation, then react-component, then refactor, then general (with refactor overriding react-component when both apply). This is the default pattern described in the composition catalogue, but `create-next-tasks` may adapt or combine patterns based on task context and reasoning. `create-tasks` serves as the architect (producing the global task index), while `create-next-tasks` is the builder that consumes this catalogue when composing individual task folders.

- **Single evaluator template** -- Unlike v2 which had separate validation templates (full-suite, lightweight, browser), v3 uses a single evaluator template (`evaluator/prompt.md`). The evaluator reads the generator's handoff to understand what changed and runs the appropriate checks. No browser-testing additive step exists; browser validation scenarios are included in the evaluator's context when needed.

- **Model field per step** -- Each pipeline step can specify a `model` field (opus, sonnet, haiku). This allows tasks to use different models for different steps -- e.g., opus for complex generator work, sonnet for evaluation. The model selection is presented to the human during the composition dialogue and recorded in the manifest.

- **Documentation handled by agent intelligence** -- The documentation template is always set to standard at composition time. The documentation agent reads the generator handoff and autonomously applies the deviation format when needed.

- **Manifest records provenance** -- Each task folder's `manifest.yaml` records which base pipeline was used, which template variant was selected for each step, which model was assigned, and any customisations.

- **Review tasks are auto-created** -- At the end of each phase, a review task using `base/review-pipeline.yaml` is automatically added. Review tasks depend on all tasks in their phase and always require human review.
