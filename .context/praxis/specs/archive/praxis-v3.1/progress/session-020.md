# Session 020: Review Fix — Phase 6 finding M1

## Task
pv31-6-review (review-fix step)

## What Was Done
Fixed M1: Added missing `lessons: path` to the generator step's dynamic context block in `.claude/templates/base/evaluator-first-pipeline.yaml`, matching the convention established in `standard-pipeline.yaml`.

## Findings Addressed
- **M1** (Medium): Generator step missing `lessons: path` -- fixed with one-line addition

## Findings Deferred
- **M2** (Medium): Not actionable (monitoring note)
- **L1** (Low): Not scoped by human decision

## Files Changed
- `.claude/templates/base/evaluator-first-pipeline.yaml` -- added `lessons: path` to generator dynamic block
