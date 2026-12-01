# Full-Spec Review: review-fix-and-lessons

## Executive Summary

The review-fix-and-lessons spec successfully delivers a closed-loop lesson lifecycle within the praxis framework. Across 6 phases and 12 tasks (plus 1 fix task and 4 review-fix sessions), the implementation adds lesson prescription to the planning pipeline, lesson application reporting to the coding and documentation agents, lesson analysis to the review-agent, a new `/review-fix` skill for structured remediation, and usage telemetry to compact-lessons. The end-to-end data flow is sound and internally consistent, with one notable gap (the documentation-agent does not know about the `review-fix` session type) and one pre-existing inconsistency that was partially but not fully addressed (early progress sessions using `type: standard` for review-fix work). The overall quality is high; the framework changes are well-integrated, follow established patterns, and degrade gracefully when the new fields are absent.

## End-to-End Data Flow Analysis

The lesson lifecycle traces through eight files in a clean pipeline, and each handoff was verified.

**Planning** (`create-plan/SKILL.md`): Step 5 instructs the planner to review lessons from the full index and detail files (loaded at startup in step 2) and write a "Lesson Suggestions" section per phase in the plan output. The NO_PRIOR_KNOWLEDGE_TEST checklist includes a lesson-specific verification item. The output section name "Lesson Suggestions" is what create-tasks looks for.

**Task creation** (`create-tasks/SKILL.md`): Step 6 references the plan's "Lesson Suggestions" section by name (consistent with create-plan's output) and assigns specific lesson IDs to the task's `lessons` array. The context loading at line 15 reads all lesson detail files, giving the skill sufficient context to make assignment decisions. The task index template at `.claude/templates/tasks-index.yaml` includes `lessons: []`, and the field definition in create-tasks matches.

**Brief-building** (`work-next/SKILL.md`): Step 2b loads lesson summaries (index-only) for all tasks, and additionally loads full detail files (`.claude/lessons/{id}.md`) for lessons listed in the task's `lessons` field. The Brief-Building section (line 121) includes a "Prescribed Lessons" section with full lesson content and an instruction to the coding agent about reporting. This appears in both sequential and parallel (line 389) execution paths.

**Implementation** (`coding-agent.md`): The brief reception section (line 38) notes the presence of prescribed lessons. The Return Summary section includes a "Lessons Applied" paragraph (line 96) with clear instructions for per-lesson reporting, including a good-vs-bad example. The agent is told to be specific about how each lesson influenced implementation.

**Documentation** (`documentation-agent.md`): The "What You Receive" section (lines 22-23) lists both the lesson application report and the prescribed lessons list. Step 2 includes instructions to write a "Lessons Applied" section in the session `.md` file. Step 3 includes `lessons_applied` in the YAML session entry with filtering logic (only genuinely applied lessons, not "not applicable" ones). This field appears in both the template example and the instruction text.

**Work-next handoff to documentation-agent** (`work-next/SKILL.md`): Step 5 (sequential, lines 221-222) and Step 8 (parallel, lines 444-445) both pass the coding agent's lesson application report and the task's prescribed lessons list. Step 12 (parallel progress index, line 567) includes `lessons_applied` in the field list. This was the gap identified in the Phase 3 review (H1/H2) and closed by rfl-3-fix-1.

**Review analysis** (`review-agent.md`): The analysis section (line 57) includes a "Lesson alignment" dimension with three-way cross-referencing (prescribed from task `lessons`, self-reported from progress `lessons_applied` and narrative, actual code from git diff). The report template includes a "## Lesson Recommendations" section with "### Prescribed vs Applied Analysis" and "### Suggested Actions" subsections. The five recommendation types (weight adjustments, summary rewrites, deprecation, merges, new lessons) are comprehensive.

**Review remediation** (`review-fix/SKILL.md`): The skill parses findings by severity prefix (C/H/M/L) and the "Lesson Recommendations" section. It handles both code fixes (via agents) and lesson changes (direct metadata edits) with human approval. The two-step lesson creation pattern (write detail file, then edit index) is correctly specified.

**Compaction** (`compact-lessons/SKILL.md`): Step 4 of context loading reads `lessons_applied` from progress indexes and `lessons` from task indexes across completed specs to build per-lesson usage profiles. The analysis phase presents usage statistics, and the guidelines include usage-based guardrails for removal/preservation decisions.

The pipeline is complete. Every producer of lesson data has a corresponding consumer, and every consumer's expected input format matches what its upstream producer writes.

## Cross-File Consistency

### Field Name Consistency

The field `lessons` (on task entries) appears consistently across all files that reference it: `tasks-index.yaml` template, `create-tasks/SKILL.md` (field definition, example, and process step), `work-next/SKILL.md` (Step 2b, Brief-Building, parallel brief, Step 5 handoff, Step 8 handoff), `coding-agent.md` (brief reception), `documentation-agent.md` (input list), `review-agent.md` (lesson alignment analysis), `review-fix/SKILL.md` (task creation path), and `compact-lessons/SKILL.md` (usage profile building). No spelling variants or naming inconsistencies were found.

The field `lessons_applied` (on progress session entries) appears consistently across: `progress-index.yaml` template, `documentation-agent.md` (YAML example and instruction text), `work-next/SKILL.md` (Step 12 field list), `review-agent.md` (lesson alignment cross-reference), and `compact-lessons/SKILL.md` (usage profile building). No inconsistencies.

The narrative section `### Lessons Applied` appears in all three session template variants (`session.md`), in the documentation-agent's session writing instructions, in the coding-agent's return summary structure, and in the review-agent's cross-referencing instructions. Consistent everywhere.

### Format Consistency

Lesson IDs use kebab-case strings throughout (e.g., `refactors-replace`, `barrel-files`). The examples in create-tasks (`[refactors-replace, barrel-files]`), the progress-index template (`[lesson-id-1]`), and the documentation-agent YAML example (`[lesson-id-1, lesson-id-2]`) all use the YAML flow sequence format consistently.

The review report naming convention `phase-{N}-review.md` and `phase-{N}-re-review.md` is now consistent across review-agent.md (lines 62, 187-188), review/SKILL.md (lines 41-42), and review-fix/SKILL.md (lines 19, 23). This was a Phase 5 review finding (M1) that was resolved during review-fix.

### Template-to-Consumer Alignment

The `tasks-index.yaml` template matches what `create-tasks` documents, what `work-next` reads, what `documentation-agent` updates, and what `review-agent` cross-references. The `progress-index.yaml` template matches what `documentation-agent` writes and what `compact-lessons` reads. The `session.md` template matches what `documentation-agent` produces and what `review-agent` reads for lesson narrative analysis.

## Completeness Check

### Data Producers and Consumers

Every piece of lesson data produced in the pipeline has at least one consumer, and no consumer expects data that nothing produces. The full chain has been verified in the data flow analysis above.

### Skills/Agents Updated

All skills and agents that interact with lesson data were updated. The complete list of modified framework files is: `create-plan/SKILL.md`, `create-tasks/SKILL.md`, `work-next/SKILL.md`, `coding-agent.md`, `documentation-agent.md`, `review-agent.md`, `review/SKILL.md`, `review-fix/SKILL.md` (new), `compact-lessons/SKILL.md`, `tasks-index.yaml`, `progress-index.yaml`, and `session.md`. No skills or agents that should have been updated were missed.

### Plan Task rfl-5-3 Consolidated

The implementation plan defined three Phase 5 tasks (rfl-5-1, rfl-5-2, rfl-5-3), but the task index has only two (rfl-5-1, rfl-5-2). The plan's rfl-5-3 ("Update review skill entry point") was merged into rfl-5-2's scope during task creation. The rfl-5-2 task `.md` file explicitly covers both the review-agent and the review skill, and the commit message confirms both were modified. This is a reasonable consolidation since both files needed coordinated changes, and no work was lost. The plan had 13 tasks across 6 phases; the task index has 12 (11 planned + 1 fix task), which accounts correctly for this merge.

### Phase Review Coverage

All 6 phases received individual phase reviews, and all were approved. Phase 5 also received a re-review after review-fix, which was approved. Phase 3 received an addendum review covering the fix task (rfl-3-fix-1). The review trail is complete.

## Review-Fix / Review-Agent Boundary

The separation of concerns between `/review` and `/review-fix` is clean and well-defined.

The review-agent owns analysis: it gathers context (commits, diffs, progress sessions, task details, lessons), generates a review report with severity-classified findings and lesson recommendations, and presents the report for human review. Its decision paths are APPROVE (no action), REQUEST_CHANGES (directs user to `/review-fix`), and BLOCK (marks task as failed). It does not create fix tasks, extract lessons, or modify any files other than the review report itself (and `tasks/index.yaml` in the BLOCK case).

The review-fix skill owns remediation: it finds the review report, parses findings and lesson recommendations, presents them to the user, gets scope decisions, assesses complexity, executes fixes (inline via agents or deferred via task creation), applies lesson changes, records progress, and recommends re-review. It does not perform analysis or generate the initial review report.

The handoff from review-agent to review-fix is through the review report file itself. The review-agent writes it; the review-fix skill reads it. The review-fix skill's discovery logic (unstaged files first, then active spec lookup, then ask the user) is pragmatic and handles the common case where the review report was just generated and not yet committed.

The re-review loop (review -> review-fix -> re-review) is cleanly supported. The review-agent checks for existing review reports and enters re-review mode automatically, scoping its diff to remediation commits and categorizing previous findings with a four-state system (RESOLVED, PARTIALLY_RESOLVED, UNRESOLVED, REGRESSED). The review-fix skill handles both initial reviews and re-reviews in its discovery logic (preferring re-review files when both exist). The file naming convention (`phase-{N}-review.md` for initial, `phase-{N}-re-review.md` for re-review) preserves the audit trail.

No overlapping responsibilities were found. The EXTRACT LESSONS capability was fully removed from the review-agent (confirmed by reading the current file and the rfl-5-2 commit). The REQUEST_CHANGES task creation logic was fully removed. The review-agent's Output Files section now lists only the review report and task index (BLOCK case only).

## Findings

### F1 (Medium): Documentation-agent does not list `review-fix` as a valid session type

The documentation-agent at line 47 defines the session type enum as `[standard | deviation | retry]`. It does not include `review-fix`. However, the review-fix skill at line 83 explicitly instructs: "Instruct the documentation-agent to use `type: review-fix` for the progress session entry." The progress index shows this type was used in practice (sessions 14 and 15 have `type: review-fix`), so the documentation-agent accepted the instruction when it was passed contextually by the review-fix orchestrator. But the agent's own documentation of valid types is incomplete.

The step 54 type selection guidance says: "Choose the session type based on what happened: use `standard` for normal completions, `deviation` when the coding agent reported deviating from the planned approach, and `retry` when this was a retry of a previously failed task." There is no guidance for when the type should be `review-fix`. When the documentation-agent is spawned from `/review-fix`, the orchestrator instructs it to use `review-fix`, so this works in practice. But if the documentation-agent were asked to determine the type independently (without the instruction), it would not know `review-fix` is a valid option.

Files: `.claude/agents/documentation-agent.md` (line 47, line 54), `.claude/skills/review-fix/SKILL.md` (line 83).

### F2 (Medium): Early review-fix progress sessions use `type: standard` instead of `type: review-fix`

Sessions 3 and 9 in the progress index have `task_id: review-fix` and titles "Phase 1 review remediation" and "Phase 3 review remediation" respectively, but both use `type: standard`. Sessions 14 and 15 (the Phase 5 review-fix sessions) correctly use `type: review-fix`. This inconsistency exists because sessions 3 and 9 were created before the review-fix skill existed (the skill was created in Phase 5, task rfl-5-1), so the documentation agent at that time had no concept of the `review-fix` type. The progress index template's example only shows `type: standard`, providing no hint about other types.

This means compact-lessons or any future consumer that filters sessions by `type: review-fix` would miss the Phase 1 and Phase 3 review remediation sessions. The data is not wrong (the `task_id: review-fix` still identifies them), but the type field is inconsistent within the spec's own data.

Files: `.claude/specs/review-fix-and-lessons/progress/index.yaml` (lines 25, 70).

### F3 (Medium): Compact-lessons usage scan has no recency filter and could exhaust context window

The compact-lessons Step 4 instructs reading `progress/index.yaml` and `tasks/index.yaml` for every completed spec. With 19 specs currently in `completed.yaml` (and growing), this is 38+ file reads before analysis begins. Older specs predate the lesson prescription system entirely and will never have `lessons` fields or `lessons_applied` entries, so scanning them is wasted work. This was raised in the Phase 6 review (M1) and acknowledged but not addressed.

Files: `.claude/skills/compact-lessons/SKILL.md` (context loading step 4).

### F4 (Medium): Compact-lessons "zero prescriptions" removal candidate guideline doesn't account for organic adoption

A lesson can appear in `lessons_applied` without ever being in a task's `lessons` field (organic adoption by the coding agent). The current guideline flags "Lessons with zero prescriptions across all completed specs" as good removal candidates, which would incorrectly flag organically adopted lessons. This was raised in the Phase 6 review (M2) and acknowledged but not addressed. The interactive nature of compact-lessons provides a human safety net, but the instruction as written could mislead the operator.

Files: `.claude/skills/compact-lessons/SKILL.md` (guidelines section).

### F5 (Low): Review-agent communication style inlined rather than referencing shared file

The review-agent at lines 172-183 inlines the communication style prose instead of referencing `.claude/references/communication-style.md`. Four skills (create-tasks, create-spec, review-spec, create-plan) and the review-fix skill use the reference pattern. This creates a maintenance risk if the communication style is updated. The Phase 5 review (M2) addressed this for review-fix but deliberately left the review-agent's inline version as a carryover, noting that agents and skills may follow different patterns. This is a candidate for a future consistency pass.

Files: `.claude/agents/review-agent.md` (lines 172-183).

### F6 (Low): Review-agent re-review diff scoping could match wrong review-fix commits

The re-review instruction at line 44 tells the agent to find the review-fix commit by looking for messages starting with `[review-fix]`, but does not specify that it should find the one for the current phase. Multiple `[review-fix]` commits can exist across different phases. The agent has contextual information to disambiguate (it knows the phase and can read the git log timeline), and the fallback of diffing the entire phase would produce a superset rather than miss anything. Raised as L1 in the Phase 5 re-review.

Files: `.claude/agents/review-agent.md` (line 44).

### F7 (Low): Progress index template shows only `type: standard` in its example

The progress-index template at line 11 shows `type: standard` in the commented example but does not list the other valid types (`deviation`, `retry`, `review-fix`). This provides no guidance to consumers or documentation agents about what types exist. The session template (`session.md`) shows the deviation and retry variants via separate template sections, but the progress index template's example is limited to one type.

Files: `.claude/templates/progress-index.yaml` (line 11).

### F8 (Low): Phase 4 review finding M2 (instruction density for lesson alignment) was not addressed

The Phase 4 review noted that the lesson alignment analysis instruction in review-agent.md is a single dense sentence spanning approximately 400 characters, packing multiple distinct subtasks. It recommended breaking it into sub-bullets for better instruction-following compliance. The Phase 5 review-fix addressed other findings (M1 was renamed from `### Recommendations` to `### Suggested Actions`) but this instruction density concern was not mentioned in any review-fix session. The instruction is now broken into three sub-bullets (cross-reference, flag discrepancies, note effectiveness), which appears to have been addressed during the Phase 4 review-fix without explicit documentation.

Files: `.claude/agents/review-agent.md` (lines 57-60).

## Previous Phase Review Findings: Resolution Status

Across all 7 review reports (6 phases + 1 re-review), the following medium-or-higher findings were raised:

| Finding | Phase | Severity | Resolution |
|---------|-------|----------|------------|
| Tasks lack `lessons` field (bootstrap) | P1 M1 | Medium | RESOLVED: All tasks now have `lessons: []` (fixed in review-fix session-003) |
| Sessions missing `lessons_applied` (bootstrap) | P1 M2 | Medium | RESOLVED: All sessions now have `lessons_applied: []` |
| Session 6 references incomplete tasks | P2 M1 | Medium | ACCEPTED: Cosmetic, no action taken |
| Duplicate timestamps sessions 4/5 | P2 M2 | Medium | ACCEPTED: Parallel batch artifact |
| work-next Step 5/8 missing lesson data handoff | P3 H1 | High | RESOLVED: Fixed by rfl-3-fix-1 |
| work-next Step 12 missing `lessons_applied` | P3 H2 | High | RESOLVED: Fixed by rfl-3-fix-1 |
| Task spec vs implementation (omit vs empty array) | P3 M1 | Medium | RESOLVED: Deviation documented |
| Duplicate `### Recommendations` heading | P4 M1 | Medium | RESOLVED: Renamed to `### Suggested Actions` |
| Dense instruction for lesson alignment | P4 M2 | Medium | RESOLVED: Broken into sub-bullets |
| Review report filename mismatch | P5 M1 | Medium | RESOLVED: Updated to `phase-{N}-review.md` everywhere |
| Communication style inlined in review-fix | P5 M2 | Medium | RESOLVED: Changed to reference pattern |
| Context loading scalability | P6 M1 | Medium | OPEN: Acknowledged, deferred |
| Organic adoption edge case | P6 M2 | Medium | OPEN: Acknowledged, deferred |

All high-severity findings were resolved. Most medium-severity findings were resolved or explicitly accepted. Two Phase 6 findings remain open but are acknowledged as non-blocking due to the interactive nature of compact-lessons and the current manageable scale (19 specs).

## What's Good

The structural parallelism between the lesson pipeline and the existing diagram pipeline is the standout design decision. By following the same pattern at every step (plan suggests, create-tasks assigns, work-next loads, agents use), the lesson system feels native to the framework rather than bolted on. A developer familiar with how diagrams flow through the system immediately understands how lessons flow.

The three-way verification triangle in the review-agent (prescribed vs self-reported vs actual code) is a genuinely useful analysis framework. It goes beyond simple checklist compliance to enable meaningful insight into whether lessons are actually influencing implementation behavior.

The review-fix skill's complexity assessment with human final decision is a well-calibrated interaction point. Rather than always executing inline or always creating tasks, the skill assesses and presents its reasoning, keeping the human in control of how much work happens in the current session.

The additive, optional nature of all data model changes deserves recognition. Every new field (`lessons`, `lessons_applied`, `### Lessons Applied`) is optional and defaults to empty. Existing tasks and sessions without these fields continue to work unchanged. The framework degrades gracefully when lesson data is absent, which means the system will work correctly even for specs created before this infrastructure was in place.

The review trail for this spec is exceptionally thorough. Seven review reports across 6 phases plus a re-review, each with detailed cross-file consistency analysis. The Phase 3 review in particular identified the H1/H2 gaps that, left unfixed, would have silently nullified the entire lesson tracking pipeline. The review process proved its value here.

The session documentation throughout the spec is clear, well-structured, and provides good context for any future reader trying to understand why decisions were made.

## Recommendations

F1 should be addressed: add `review-fix` to the documentation-agent's type enum at line 47 and add a brief type selection note at line 54. This is a one-line change to each location and would make the documentation-agent's self-description accurate.

F2 is a historical data inconsistency that cannot be cleanly fixed without rewriting history. The sessions are correctly identified by `task_id: review-fix`, so consumers can use that field as an alternative filter. No action needed, but worth noting for any future consumer that filters by type.

F3 and F4 are reasonable candidates for a quick refinement to compact-lessons. F3 could be addressed by adding a note that specs predating the lesson prescription pipeline have no lesson data and can be skipped. F4 could be addressed by refining the removal candidate guideline to say "zero prescriptions and zero applications" instead of just "zero prescriptions."

F5 through F8 are low-severity observations that require no immediate action.

## Recommendation: APPROVE

The review-fix-and-lessons spec delivers a coherent, complete lesson lifecycle that integrates cleanly into the existing praxis framework. The end-to-end data flow is sound, field names are consistent across all 12 framework files, and every step in the lifecycle has both a producer and a consumer. The review-fix skill correctly separates remediation from analysis, and the boundary with the review-agent is clean.

The four medium findings are genuine but non-blocking. F1 (missing `review-fix` type in documentation-agent) is the most operationally relevant since it could cause confusion if the documentation-agent is asked to determine its own type without orchestrator instruction, but in practice the review-fix orchestrator always provides the instruction contextually. F2 is historical data that cannot be retroactively fixed. F3 and F4 are deferred Phase 6 findings that are safely mitigated by compact-lessons' interactive nature.

The spec is ready to be marked as completed. The lesson pipeline will receive its first real end-to-end test when the next spec is created using the updated create-plan and create-tasks skills.
