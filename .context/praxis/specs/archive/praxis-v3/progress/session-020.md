# Session 020: Full-Spec Review Fix

**Task**: pv3-review-full
**Type**: review-fix
**Date**: 2026-04-02
**Status**: passed

## Summary

Applied remediation for the full-spec review of praxis-v3. The review identified a medium-severity inconsistency (M1): the live generator templates resided at `templates/coding/` but the manifest schema examples and other documentation referenced `templates/generator/`. The fix was to rename the directory and update all live infrastructure references to match.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `templates/coding/` directory doesn't match `generator/` naming convention | Medium | Fixed | Renamed directory and updated 6 infrastructure files |
| M2: `date:` vs `timestamp:` field in progress index template | Medium | No-op | Templates already used `timestamp:` |
| L1: `plan.md` → `project-plan.md` reference in full-spec-review template | Low | No-op | Template already referenced `project-plan.md` |
| Fix 4: `window_percentage` negations in evaluator templates | N/A | No-op | Not present in live templates |
| Fix 5: `window_percentage` in review template tables | N/A | No-op | Not present in live templates |
| Fix 6: "validation agent" → "evaluator" in generator templates | N/A | No-op | Not present in live templates |

## Changes Made

### Directory Rename
Renamed `.claude/templates/coding/` to `.claude/templates/generator/`. The four generator template files (general.md, react-component.md, refactor.md, skill-implementation.md) are now at their semantically correct paths.

### Reference Updates (6 files)
All references to `templates/coding/` and `coding/` template paths in live infrastructure were updated to `templates/generator/` and `generator/` respectively:

1. `templates/base/standard-pipeline.yaml` — updated 2 comment references and the default generator prompt path
2. `templates/composition-diagram.md` — updated all 9 occurrences of `coding/` template paths in section headers, template reference list, and worked example
3. `templates/review/phase-review.md` — updated 1 example reference in recommendation instructions
4. `templates/review/review-fix.md` — updated 3 occurrences in template selection instructions, manifest example, and worked example
5. `references/manifest-schema.md` — updated all 3 example manifest entries
6. `skills/create-tasks/SKILL.md` — updated 5 generator template name references in template selection criteria

### No-op Findings
The full-spec review was conducted against infrastructure that had already been built correctly for most of the identified issues. Fixes 2-6 were validated as no-ops because:
- Documentation templates already use `timestamp:` (not `date:`)
- Full-spec review template already references `project-plan.md`
- `window_percentage` negation instructions were not in the live evaluator templates
- "validation agent" terminology was not in the live generator templates

## Validation Results

| Check | Status |
|-------|--------|
| Type-check | PASS |
| Lint | PASS (2 pre-existing warnings, 0 errors) |

No runtime source code was modified — only markdown and YAML files under `.claude/`.
