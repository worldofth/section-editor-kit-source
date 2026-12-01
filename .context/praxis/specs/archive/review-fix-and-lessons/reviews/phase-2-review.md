# Code Review: review-fix-and-lessons - Phase 2: Lesson Prescription Pipeline

## Summary

Phase 2 wired the lesson prescription pipeline through three skills: create-plan now suggests relevant lessons per phase during planning, create-tasks now assigns lesson IDs from the plan to individual tasks, and work-next now reads full lesson detail files for prescribed lessons and includes them in coding-agent briefs. Together these three changes establish the flow from planning-time lesson suggestion through to coding-time lesson delivery. All changes are markdown skill definition edits with no application code involved.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/create-plan/SKILL.md` | +9/-8 (new step 5, renumbered 6-11, new checklist item) | PASS |
| `.claude/skills/create-tasks/SKILL.md` | +1/-1 (refined step 6 wording) | PASS |
| `.claude/skills/work-next/SKILL.md` | +5/-1 (Step 2b modification, Brief-Building addition, parallel brief addition) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/index.yaml` | +21/-2 (3 new session entries, counter updates) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-004.md` | +35 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-005.md` | +30 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-006.md` | +33 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/tasks/index.yaml` | +4/-4 (status updates, phase advancement) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Session 6 next-action section references tasks that are already complete.**

The "Next action" section in `session-006.md` states: "Tasks rfl-2-1 and rfl-2-2 (the other Phase 2 tasks) need to be completed to finish the Lesson Prescription Pipeline phase." However, all three Phase 2 tasks were executed as a parallel batch and all passed. The progress index confirms sessions 4, 5, and 6 all have `status: passed`. This text appears to have been written without awareness that the other two tasks were running simultaneously, which is expected for parallel execution. The session file is a historical record, and the information doesn't affect any downstream logic, but it is factually incorrect at the time the session was committed.

**M2: Duplicate timestamps across sessions 4 and 5.**

Sessions 4 and 5 both show `2026-03-16T11:15:00Z` as their timestamp. These were part of a parallel batch so they likely started around the same time, but identical timestamps obscure the actual sequencing. Session 6 has a distinct timestamp (`T11:30:00Z`). This is the same class of issue as Phase 1's L2 finding, though these timestamps are more realistic than the midnight placeholders that were fixed.

### Low

**L1: Session 4 missing `timestamp` field in progress index entry.**

Sessions 4, 5, and 6 in `progress/index.yaml` are missing the `timestamp` field, while session 3 includes one (`timestamp: 2026-03-16T10:50:00Z`). The template format does not strictly require this field, and sessions 1 and 2 also lack it (they were created in Phase 1 before the review-fix session established the pattern). This is a minor inconsistency rather than a correctness issue, since the timestamp also appears in each session's `.md` file header.

**L2: create-plan step 5 references "detail files" but the Context Loading section already covers this.**

Step 5 of create-plan says "Review the lessons loaded at startup (`.claude/lessons/index.yaml` and detail files)." The Context Loading section (line 14) already specifies that the planner reads all lesson detail files at startup. The step 5 wording is a helpful reminder but could be read as a redundant instruction. This is minor since the repetition reinforces rather than contradicts.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No application code changed |
| Lint | N/A | No application code changed |
| Tests | N/A | No application code changed |
| Build | N/A | No application code changed |
| YAML syntax | PASS | All YAML files parse correctly |
| Step numbering | PASS | create-plan steps correctly renumbered 1-11 |
| Cross-file consistency | PASS | create-plan output ("Lesson Suggestions") matches the section name referenced by create-tasks step 6 |
| Brief-building parity | PASS | work-next includes prescribed lesson detail in both sequential and parallel execution paths |

## What's Good

The three-skill pipeline is cleanly designed and internally consistent. Create-plan produces a "Lesson Suggestions" section, create-tasks explicitly references that section by name when assigning lesson IDs to tasks, and work-next consumes the `lessons` field to read detail files and include them in briefs. The chain of custody from planning through delivery is clear and traceable.

The structural parallelism between diagrams and lessons is well-executed and was noted as a deliberate design choice across all three sessions. Steps 4 and 5 of create-plan (diagram discovery and lesson suggestion), steps 5 and 6 of create-tasks (diagram assignment and lesson assignment), and the brief-building components in work-next all follow matching patterns. This makes the framework easier to extend if a third plan-driven metadata type is added in the future.

The decision to lift the "index-only access" restriction from work-next's Step 2b rather than adding a conditional override is the right call. The original restriction existed to limit context size, and the new approach preserves that for the general case (summaries only) while allowing full detail only for the specifically prescribed lessons. The coding agent gets rich context where it matters without bloating every brief with all 17 lesson detail files.

The NO_PRIOR_KNOWLEDGE_TEST checklist addition in create-plan is well-calibrated. The bad example ("All lessons suggested for all phases") targets the exact failure mode the spec warned about, and the good example shows genuinely targeted suggestion with specific rationale.

The create-tasks wording refinement in rfl-2-2 was a smart consolidation. Rather than restructuring, the coding agent aligned the wording to match the parallel diagram assignment step, making both steps read identically in structure. This is the kind of polish that reduces cognitive overhead for future agents.

## Recommendations

The M1 finding (session-006 next-action referencing incomplete tasks that were actually complete) is cosmetic and doesn't affect any downstream logic. It could be corrected for historical accuracy but has zero functional impact. If you prefer clean session records, a one-line edit would fix it.

The M2 finding (duplicate timestamps) is similarly cosmetic. Parallel batch sessions are inherently concurrent, so identical timestamps are not wrong per se, just imprecise. No action needed unless you want to differentiate them.

L1 and L2 are informational and don't warrant fixes.

No structural or logical issues were found. The pipeline is complete and ready for Phase 3 to build on.

## Recommendation: APPROVE

The phase delivers the complete lesson prescription pipeline as specified. Create-plan suggests lessons per phase, create-tasks assigns them to individual tasks, and work-next reads full detail for prescribed lessons and includes it in coding-agent briefs for both sequential and parallel execution paths. The cross-file references are consistent (the "Lesson Suggestions" section name matches across create-plan and create-tasks), the structural parallelism with the existing diagram pipeline is clean, and the brief-building additions maintain parity between sequential and parallel modes. The two medium-severity findings are cosmetic issues in progress session documentation that don't affect functionality or downstream phases. Phase 3 (coding and documentation agent updates) can proceed without any changes.
