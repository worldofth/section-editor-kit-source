# Code Review: review-fix-and-lessons - Phase 1: Data Model & Templates

## Summary

Phase 1 introduced lesson tracking into the praxis framework's data model by adding two new fields: a `lessons` array on task index entries (to prescribe relevant lessons per task) and a `lessons_applied` array on progress session index entries (to record which lessons were actually applied). These are template and skill-definition changes only, touching four files with no application code involved. The changes establish the data foundation that Phases 2 through 6 will build upon.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/tasks-index.yaml` | +1 (added `lessons: []`) | PASS |
| `.claude/skills/create-tasks/SKILL.md` | +8/-4 (field definition, examples, process step) | PASS |
| `.claude/templates/progress-index.yaml` | +10 (commented example with `lessons_applied`) | PASS |
| `.claude/templates/session.md` | +12 (Lessons Applied section in all 3 variants) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/index.yaml` | +14/-3 (registered 2 sessions) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-001.md` | +31 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-002.md` | +31 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/tasks/index.yaml` | +2/-2 (status pending -> passed) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Current spec's task entries lack the `lessons` field they introduced.**

The 11 tasks in `.claude/specs/review-fix-and-lessons/tasks/index.yaml` were created before rfl-1-1 added `lessons: []` to the template. None of them have the `lessons` field. This is technically expected since the task was about updating the template for future use, not retroactive migration. However, it creates an immediate inconsistency: the very spec that introduces the field doesn't use it in its own task entries.

This matters because downstream tasks in this same spec (rfl-2-2, rfl-2-3) will be reading and manipulating this field. If work-next or create-tasks agents encounter these entries without the field, they may behave unexpectedly depending on how they handle missing keys.

Recommendation: Add `lessons: []` to all 11 task entries in this spec's `tasks/index.yaml` as a low-effort housekeeping step. This both dogfoods the new field and prevents any edge cases when later phases operate on these tasks.

**M2: Progress index sessions missing `lessons_applied` field.**

The two session entries registered in `.claude/specs/review-fix-and-lessons/progress/index.yaml` don't include `lessons_applied`. The field was introduced by rfl-1-2 to the template, but the sessions for rfl-1-1 and rfl-1-2 themselves were registered without it. Session-002 notes "Not applicable" for lessons, which is correct since no lessons were prescribed for Phase 1 tasks.

This is a minor bootstrap inconsistency. The documentation-agent won't be updated to write this field until rfl-3-2, so it couldn't have been included here. Still, for completeness, the entries could include `lessons_applied: []` to match the template they just updated.

Recommendation: Add `lessons_applied: []` to both session entries, or accept the inconsistency as a bootstrap artifact.

### Low

**L1: Step numbering uses plain digits without alignment padding.**

In `.claude/skills/create-tasks/SKILL.md`, the renumbered step 10 shifts from single-digit to double-digit, which could affect readability for agents parsing the numbered list. The indentation of step 10's sub-items (lines 43-47) aligns correctly, so this is purely cosmetic.

**L2: Session timestamps use placeholder `2026-03-16T00:00:00Z`.**

Both session files and the progress index use `T00:00:00Z` as the time component. Previous specs used actual timestamps. This is consistent within Phase 1 but deviates from the more precise timestamps seen in earlier specs.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No application code changed |
| Lint | N/A | No application code changed |
| Tests | N/A | No application code changed |
| Build | N/A | No application code changed |
| YAML syntax | PASS | All YAML files parse correctly |
| Template consistency | PASS | All three session template variants updated |
| Cross-reference accuracy | PASS | Example lesson IDs (`barrel-files`, `mock-referential-stability`) exist in `lessons/index.yaml` |

## What's Good

The changes follow established patterns precisely. The `lessons` field mirrors the `diagrams` field pattern in both placement and documentation style, making the addition feel native to the existing structure rather than bolted on. The create-tasks skill update is thorough: field definition, two example entries (one empty, one populated), and a new process step with correct renumbering of subsequent steps.

The decision to use real lesson IDs in the example rather than placeholder names is a good practice that grounds the template in the actual system and reduces ambiguity for agents.

The session-002 decision to split structured data (lesson IDs as an array in the YAML index) from narrative data (prose explanation in the markdown file) follows the established metadata-vs-prose separation pattern, maintaining consistency with how `type` and `status` are handled.

The session documentation is thorough and well-written, with clear rationale for placement decisions and good awareness of how the changes connect to downstream tasks.

## Recommendations

1. Consider adding `lessons: []` to the 11 task entries in this spec's own `tasks/index.yaml` to dogfood the field and prevent edge cases in later phases (M1).

2. Consider adding `lessons_applied: []` to the two session entries in this spec's `progress/index.yaml` to match the template format (M2), though this can be accepted as a bootstrap artifact.

3. No structural changes needed. The data model additions are clean and well-integrated.

## Recommendation: APPROVE

The phase delivers exactly what was scoped: data model additions to templates and skill definitions that establish the foundation for lesson tracking. The changes are minimal, focused, and follow established patterns. The two medium-severity items are bootstrap inconsistencies (the spec doesn't yet use the fields it introduces) rather than correctness issues, and they're both easily addressable as part of ongoing work. Neither blocks forward progress since the downstream phases that consume these fields (Phase 2 and beyond) will generate new tasks and sessions that include the fields from the start.
