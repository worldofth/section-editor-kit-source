# Session 018: Phase 5 Review Fix

**Task**: pv31-5-review (Phase 5 review — Evaluator Improvements)
**Type**: review-fix
**Status**: passed

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: Missing `not-applicable` status for mechanical checks | Medium | Fixed | Added `not-applicable` to typecheck/lint/test/build enums in evaluator-result template with definitions |
| M2: No instruction for non-validated check status | Medium | Fixed | Added sentence in evaluator prompt Phase 1: set `not-applicable` for checks not in validations array |
| L1: Redundant conditional instruction | Low | Fixed | Removed standalone "Only run a check if..." sentence; kept opening sentence + per-item qualifiers |

## Additional Infrastructure Changes (Human-Requested)

### Handoff Versioning
Changed handoff filenames from static per-step (`generator-result.md`) to iteration-numbered (`generator-result-1.md`). Prior artifacts are preserved instead of overwritten during retry loops.

Files changed:
- `references/handoff-index-schema.md` — updated file field description, updated both examples
- `references/task-folder-schema.md` — updated handoff field description (base path → runtime iteration)
- `skills/work-next/SKILL.md` — updated launch (derive iteration filename), bookkeeping (iteration filename in index), dynamic context (latest entry for from:step)

### Process Reflection Focus Shift
Reflections now capture tool-call friction patterns (failed calls, retries, CLI discovery loops) instead of summarizing implementation work.

Files changed:
- `templates/handoff/process-reflection.md` — full rewrite: new YAML format with `tool_friction`/`clean_runs`/`suggestions`, "What NOT to include" section
- `templates/generator/general.md` — updated reflection instruction
- `templates/generator/react-component.md` — updated reflection instruction
- `templates/generator/refactor.md` — updated reflection instruction
- `templates/generator/skill-implementation.md` — updated reflection instruction
- `templates/evaluator/prompt.md` — updated reflection instruction
- `templates/documentation/standard.md` — updated reflection instruction

## Deviations
- None — all changes were human-approved scope
