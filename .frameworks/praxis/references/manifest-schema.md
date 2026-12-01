# Manifest Schema

This document defines the authoritative schema for `manifest.yaml` files within task folders. Every task folder includes a manifest that records which templates were used to compose it. The `create-tasks` skill writes this file during task folder creation, and it serves as provenance metadata for retrospective analysis and template evolution.

For related schemas, see `task-folder-schema.md` (the task folder index) and `handoff-index-schema.md` (handoff artifact registry).

## Purpose

The manifest answers the question "how was this task folder built?" It records the base pipeline template, the specific template variant selected for each step, and any human-requested customizations applied during composition. This information is used in two ways: retrospective analysis compares the manifest against handoff outcomes to evaluate whether template selections were appropriate, and template evolution uses accumulated manifests to identify patterns in customizations that should become first-class template variants.

## Field Reference

### `created_from`

Type: object. Required.

The top-level container for all provenance metadata. Contains three fields describing the template composition that produced this task folder.

#### `created_from.base`

Type: string. Required.

Path to the base pipeline template that served as the starting point for composition. Relative to the `.frameworks/praxis/` directory. This is `templates/base/standard-pipeline.yaml` for implementation tasks (or one of its variants when the task's shape calls for it: `templates/base/evaluator-first-pipeline.yaml`, or `templates/base/human-gate-pipeline.yaml` for a task with an in-pipeline `type: human` maker gate, or `templates/base/irreversible-operation-pipeline.yaml` for a rehearse-then-execute irreversible operation), or `templates/base/review-pipeline.yaml` for review tasks. The composition diagram in `templates/composition-diagram.md` defines the selection criteria.

#### `created_from.steps`

Type: object (map of step name to template path). Required.

A mapping where each key is a step name from the pipeline and each value is the path to the template variant selected for that step. Paths are relative to the `.frameworks/praxis/` directory. Every step in the pipeline should have a corresponding entry. The composition diagram defines the selection criteria for each step's template variant.

#### `created_from.customisations`

Type: array of strings. Optional (defaults to empty array).

Prose descriptions of any human-requested modifications applied during `create-tasks` composition. Each entry is a free-text string describing one customization. These capture adjustments that go beyond template selection, such as adding task-specific context files, removing optional steps, or modifying the default pipeline structure for the task's particular needs.

## Complete Example

This example shows a manifest for a React component task where `create-tasks` selected the standard pipeline, chose React-specific generator and full-suite evaluator templates, and applied two human-requested customizations.

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    generator: templates/generator/react-component.md
    evaluator: templates/evaluator/prompt.md
    documentation: templates/documentation/standard.md
  customisations:
    - "Added architecture-notes.md with compound field context"
    - "Removed browser testing scenarios -- no UI changes"
```

## Example: Skill Implementation Task

A manifest for a task that creates praxis infrastructure (templates, reference docs, skill prompts). The generator step uses `skill-implementation.md` and the evaluator uses `prompt.md` (the single evaluator template handles all cases — full suite, lightweight, and browser — internally).

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    generator: templates/generator/skill-implementation.md
    evaluator: templates/evaluator/prompt.md
    documentation: templates/documentation/standard.md
  customisations: []
```

## Example: Task with Browser Testing

When browser testing is needed, the evaluator's browser phase activates automatically based on the task's `validations` array. There is no separate browser-testing step and no separate browser template; `templates/evaluator/prompt.md` handles mechanical checks, browser tests, and qualitative review in one integrated step.

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    generator: templates/generator/react-component.md
    evaluator: templates/evaluator/prompt.md
    documentation: templates/documentation/standard.md
  customisations:
    - "Added form-interaction.md scenario template for date picker testing"
```

## Example: Review Task

Review tasks use the review pipeline base and have a different step structure.

```yaml
created_from:
  base: templates/base/review-pipeline.yaml
  steps:
    review: templates/review/phase-review.md
    review-fix: templates/review/review-fix.md
  customisations: []
```
