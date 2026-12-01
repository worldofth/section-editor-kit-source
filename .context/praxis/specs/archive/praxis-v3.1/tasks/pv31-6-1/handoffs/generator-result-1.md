# Generator Result

## What was implemented

Created the third base pipeline type (`evaluator-first-pipeline.yaml`) and updated the template catalogue (`composition-diagram.md`) to document it fully, replacing all placeholder references.

The evaluator-first pipeline inverts the standard pipeline's order: the evaluator runs first to assess current state, the generator is optional and only runs when the evaluator verdict is `iterate` or `fail`, and documentation always runs at the end. This suits review/fix phases where the work may already be done (evaluator confirms with `pass`) or may need targeted remediation (evaluator's findings guide the generator). It differs from the review pipeline in that there is no human-decision pause — the generator does the fixing autonomously.

The catalogue update covered three locations in `composition-diagram.md`: the Pipeline Types description section, the Base Pipeline Templates list in the Template Reference, and the former Evaluator-First Pipeline Placeholder section (now a proper entry).

## Files changed

- `/data/projects/wp-component-editor/.claude/templates/base/evaluator-first-pipeline.yaml` — Created. Three-step pipeline: evaluator (required, `dynamic: handoffs: all, progress: path`), generator (optional, `dynamic: handoffs: from:evaluator`), documentation (required, `dynamic: handoffs: all, progress: path`). Header comments explain the orchestrator's conditional logic for the generator step.

- `/data/projects/wp-component-editor/.claude/templates/composition-diagram.md` — Updated in three places: (1) Pipeline Types section now has a full description for the evaluator-first pipeline with path, use cases, and contrast with standard and review pipelines; (2) Base Pipeline Templates list now includes `base/evaluator-first-pipeline.yaml`; (3) Former placeholder section replaced with the actual entry.

## Deviations

None. The implementation followed the task description exactly. The only minor correction during execution was fixing the `handoffs: from:evaluator` format to match the scalar string convention used in `standard-pipeline.yaml` (initially written as a nested YAML mapping).

## Lessons applied

No lessons were explicitly prescribed in the task. The `premature-abstraction` lesson was kept in mind — no shared helpers or reusable fragments were created for content that only appears in one place. The new pipeline YAML is self-contained and follows the existing `standard-pipeline.yaml` format directly.

## Context stats

```yaml
context_stats:
  tokens_used: ~18000
```
