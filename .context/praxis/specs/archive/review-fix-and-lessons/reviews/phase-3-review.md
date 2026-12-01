# Code Review: review-fix-and-lessons - Phase 3: Coding & Documentation Agents

## Summary

Phase 3 completes the lesson application reporting pipeline by updating the two leaf-level agents. The coding agent now knows to internalize prescribed lessons before implementation and to self-report how each lesson influenced its work (rfl-3-1). The documentation agent now receives lesson application data from work-next and records it in both the session `.md` file and the progress index entry (rfl-3-2). Together with the Phase 2 pipeline (plan -> tasks -> work-next brief), the coding agent receives lessons at implementation time and the documentation agent captures what happened, closing the feedback loop. All changes are markdown documentation edits with no application code involved.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/agents/coding-agent.md` | +3 (1 brief bullet, 1 return summary paragraph, 1 blank line) | PASS |
| `.claude/agents/documentation-agent.md` | +7 (2 input bullets, 1 session writing paragraph, 1 YAML example line, 1 instruction paragraph, 2 blank lines) | PASS with note |
| `.claude/specs/review-fix-and-lessons/progress/index.yaml` | +18/-2 (2 session entries, counter updates) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-007.md` | +33 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/progress/session-008.md` | +27 (new session file) | PASS |
| `.claude/specs/review-fix-and-lessons/tasks/index.yaml` | +3/-3 (status updates, phase advancement) | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: work-next Step 5 (sequential documentation agent) does not pass lesson data.**

The documentation agent now expects to receive "The coding agent's lesson application report" and "The task's prescribed lessons list" (lines 22-23 of `documentation-agent.md`). However, work-next's Step 5 (sequential mode, lines 212-220 of `SKILL.md`) does not include these in the list of data to pass. The documentation agent prompt includes task context, coding agent output, validation results, retry status, overall status, and last session number, but makes no mention of lesson application data or the task's `lessons` field.

The same omission exists in Step 8 (parallel documentation round, lines 433-441). The parallel prompt includes the same items as sequential plus the pre-assigned session number and working directory instruction, but again does not include lesson data.

This means work-next will not pass the lesson information to the documentation agent, so the agent will never have the data it needs to populate the `lessons_applied` field or write the "Lessons Applied" section in sessions. The documentation agent's new instructions are correct in isolation, but the upstream handoff that feeds them is missing.

This is classified as high severity rather than critical because the system degrades gracefully: when no lesson data is provided, the documentation agent will use `lessons_applied: []` and omit the Lessons Applied section, which is the correct behavior for tasks without prescribed lessons. No data corruption or breakage occurs. However, the entire value proposition of Phase 3 (recording lesson usage) is unrealized until work-next passes this data through.

Note: This gap was not introduced by Phase 3 and was not part of Phase 3's scope. The rfl-3-2 task specification only covered changes to `documentation-agent.md`, not to `work-next/SKILL.md`. The work-next handoff should arguably have been part of rfl-2-3 (which updated work-next) or a separate task. However, it is worth surfacing here because it blocks the end-to-end pipeline from functioning.

**H2: work-next Step 12 (parallel progress index update) does not include `lessons_applied`.**

Step 12 (lines 562-564) describes the fields to include when appending session entries to the progress index: "session number, task_id, task_title, status, type, and file." The `lessons_applied` field is not listed. In parallel mode, the documentation agent cannot update the progress index (it's told explicitly not to, to avoid merge conflicts), so the orchestrator does it in Step 12. Without `lessons_applied` in the enumerated fields, the orchestrator will produce session entries missing this field.

This is related to H1 but is a distinct gap: even if the documentation agent received and processed lesson data correctly, the parallel-mode progress index update would still lose the information.

### Medium

**M1: Task spec says "omit this field" but implementation says "use an empty array."**

The rfl-3-2 task specification (line 26) says: "If no lessons were applied or no lessons were prescribed, omit this field." The actual implementation in `documentation-agent.md` (line 52) says: "If no lessons were applied or no lessons were prescribed, use an empty array `[]`." The spec itself (line 122) marks `lessons_applied` as "optional," which aligns more with the "omit" approach.

The implementation choice of always including `[]` is arguably better than omitting, because it makes downstream querying simpler (no need to handle both missing-field and empty-array cases). All existing session entries in this spec's progress index already use `lessons_applied: []`, establishing a consistent pattern. However, this is a deliberate deviation from the task specification that was not documented as a deviation in the progress session.

### Low

**L1: Session 8 omits "Lessons Applied" section from session template.**

Session 8 has "Decisions Made," "Validations," and "Next action" sections, but no "Lessons Applied" section. Session 7 includes the section (with "No lessons were prescribed for this task"), which is the correct approach per the session template. Session 8 omits it entirely, which is acceptable per the documentation agent's new instruction ("If no lessons were prescribed for the task, omit this section"), but is inconsistent with Session 7's approach within the same phase. Minor stylistic inconsistency.

**L2: Session 8 missing "Issues encountered and fixed" and "Learnings" sections.**

Session 7 includes both "Issues encountered and fixed" (with "None") and "Learnings" sections. Session 8 omits both. The session template includes these as optional sections, so omission is technically valid, but the two sessions in the same phase follow different conventions. This is purely cosmetic.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No application code changed |
| Lint | N/A | No application code changed |
| Tests | N/A | No application code changed |
| Build | N/A | No application code changed |
| YAML syntax | PASS | All YAML files parse correctly |
| Cross-file consistency (coding-agent) | PASS | Return summary topics match brief contents: the coding agent is told it will receive prescribed lessons and is told to report on them |
| Cross-file consistency (doc-agent inputs) | WARN | Documentation agent expects lesson data from work-next but work-next does not pass it (H1) |
| Cross-file consistency (parallel index) | WARN | Parallel progress index update does not include `lessons_applied` (H2) |
| Template conformance | PASS | Session files follow template structure |

## What's Good

The coding agent additions are well-placed and well-worded. The new brief bullet integrates naturally into the existing list of brief contents, and the "Lessons Applied" return summary topic follows the same bolded-heading pattern as the three existing topics (implementation, files, deviations). The instruction to be specific with a concrete good-vs-bad example ("applied refactors-replace by removing the legacy path entirely instead of adding a fallback" vs. "followed the lesson") sets a clear quality bar for reporting without being overly prescriptive.

The documentation agent changes are thoughtfully structured across the three insertion points. The Step 2 addition correctly ties the session `.md` content to the coding agent's output presence, and the Step 3 addition cleanly extends the YAML entry example. The decision to filter out "not applicable" lessons from the `lessons_applied` array is the right call: it means the field captures genuine application rather than mere prescription, making downstream aggregation by compact-lessons more meaningful.

The separation of concerns between the `.md` file (prose narrative of how each lesson influenced implementation) and the index entry (list of IDs for machine-queryable aggregation) follows the established pattern used for all other session metadata.

Both tasks were executed as a clean batch with no deviations, retries, or unexpected issues. The changes are minimal and surgical, adding exactly what's needed without touching surrounding content.

## Recommendations

H1 and H2 should be addressed before these changes deliver their intended value. The fix requires updating work-next's Step 5 and Step 8 to include lesson data in the documentation agent prompt, and updating Step 12 to include `lessons_applied` in the parallel progress index entry fields. These are small changes (adding 2-3 bullet points in two locations, adding one field name in one location) but are essential for the pipeline to function end-to-end.

Since this was not in Phase 3's scope (Phase 3 only covered the two agent files), the recommended approach is to create a fix task or note this as a required addition to a future phase. The rfl-4-1 task (Phase 4, review-agent lesson analysis) does not address this gap either, so it may warrant a standalone fix task.

M1 is a deviation from the task spec that is actually an improvement. The "always use `[]`" approach is more robust than "omit when empty." No action needed beyond noting the deviation.

L1 and L2 are stylistic inconsistencies between the two session files in this phase. No action warranted.

## Recommendation: APPROVE

Phase 3 delivers the agent-level changes as specified: the coding agent knows about prescribed lessons and reports on their application, and the documentation agent knows how to receive and record lesson usage data. The implementations are clean, well-integrated, and follow existing conventions.

The high-severity findings (H1, H2) identify a real gap in the end-to-end pipeline, but this gap is upstream of Phase 3's scope. The two agents are correctly wired to handle lesson data when they receive it; the issue is that work-next does not yet pass that data through. This should be tracked as a fix task to be addressed before the lesson pipeline is exercised in production, but it does not block approving Phase 3's changes, which are correct within their stated scope.

---

## Addendum: Fix Task Review (rfl-3-fix-1 + review remediation)

### Review Remediation (session-009, commit 663b2e2)

All three non-high findings from the original review were addressed inline.

M1 was resolved by adding a deviation note to session-008 documenting the deliberate choice of empty array over field omission. The deviation is genuinely an improvement and is now properly recorded rather than silently present.

L1 was resolved by adding a `### Lessons Applied` section to session-008 matching session-007's approach, establishing consistency across the phase.

L2 was resolved by adding `### Issues encountered and fixed` and `### Learnings` sections to session-008, again matching session-007's structure.

All three fixes are appropriate and proportionate.

### Fix Task rfl-3-fix-1 (session-010, commit bf1f41b)

This task closed the pipeline gap identified by H1 and H2. Three changes were made to `.claude/skills/work-next/SKILL.md` totaling 5 insertions and 1 deletion.

| Location | Change | Assessment |
|----------|--------|------------|
| Step 5 (lines 221-222) | Added lesson application report and prescribed lessons list to sequential doc-agent handoff | PASS |
| Step 8 (lines 444-445) | Added identical lesson data bullets to parallel doc-agent handoff | PASS |
| Step 12 (line 567) | Added `lessons_applied` to field list for parallel progress index entries | PASS |

The wording in Steps 5 and 8 is identical, which is correct since the two modes should pass the same data. The parenthetical descriptions ("the 'Lessons Applied' section from the coding agent's return summary, describing which prescribed lessons were applied and how" and "the `lessons` field from the task's entry in `tasks/index.yaml`") provide enough context for the orchestrator agent to locate the right data without ambiguity.

The Step 12 change is a single-word addition (`lessons_applied`) to an existing comma-separated field list, which is clean and minimal.

### Cross-File Consistency Verification

The lesson data pipeline now has complete coverage across all three execution paths.

For sequential mode, work-next loads lessons in Step 2b, passes them to the coding agent in Step 3 (line 121), receives the lesson application report in the coding agent's return summary, and forwards both the report and the prescribed list to the documentation agent in Step 5 (lines 221-222). The documentation agent writes the narrative in the session `.md` file (Step 2) and records the IDs in the progress index entry (Step 3).

For parallel mode, the same data flows through Step 4 (line 389) to the coding agent, then Step 8 (lines 444-445) to the documentation agent, which writes the session `.md` and updates the task index in its worktree. The progress index is updated centrally in Step 12 (line 567) with `lessons_applied` now included.

No gaps remain. The original WARN entries for "Cross-file consistency (doc-agent inputs)" and "Cross-file consistency (parallel index)" are now resolved.

### Updated Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Cross-file consistency (doc-agent inputs) | PASS | work-next now passes lesson data in both sequential (Step 5) and parallel (Step 8) modes |
| Cross-file consistency (parallel index) | PASS | Step 12 now includes `lessons_applied` in field list |
| Wording parity (Step 5 vs Step 8) | PASS | Identical bullet text in both modes |
| Session consistency (007 vs 008) | PASS | Both sessions now have matching section structure |

### Addendum Recommendation: APPROVE

The fix task and review remediation together resolve all findings from the original Phase 3 review. The lesson data pipeline is now complete end-to-end: from plan (Phase 2a) through task creation (Phase 2b) through work-next brief-building (Phase 2c) through coding agent internalization and reporting (Phase 3a) through documentation agent recording (Phase 3b) through work-next handoff to the documentation agent (Phase 3-fix). Phase 3 is fully closed and ready for Phase 4.
