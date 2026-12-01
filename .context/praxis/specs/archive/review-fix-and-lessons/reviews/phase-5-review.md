# Code Review: review-fix-and-lessons - Phase 5: Review-Fix Skill

## Summary

Phase 5 created the `/review-fix` skill and narrowed the review-agent's scope to analysis-only. Task rfl-5-1 produced a new 172-line conversational skill at `.claude/skills/review-fix/SKILL.md` that owns the complete review remediation cycle: finding the review report, presenting findings, getting human decisions, executing fixes via agent delegation (or creating tasks for deferred execution), applying lesson changes, and committing. Task rfl-5-2 then cleaned up the review-agent and review skill entry point by removing capabilities that migrated to review-fix, specifically the EXTRACT LESSONS option, the Lessons Extraction section, the REQUEST_CHANGES task creation logic, and the corresponding output file references.

Together these two tasks complete the separation of concerns between review (analysis) and review-fix (action), matching the architecture described in the project plan.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/review-fix/SKILL.md` | +172 (new file) | PASS |
| `.claude/agents/review-agent.md` | +4/-50 (net -46) | PASS |
| `.claude/skills/review/SKILL.md` | +4/-6 (net -2) | WARN |
| `.claude/specs/.../progress/index.yaml` | +18/-2 | PASS |
| `.claude/specs/.../progress/session-012.md` | +43 (new file) | PASS |
| `.claude/specs/.../progress/session-013.md` | +33 (new file) | PASS |
| `.claude/specs/.../tasks/index.yaml` | +2/-2 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Review report filename convention mismatch between review-agent and review-fix skill.**

The review-agent template at line 59 says `**Generate review report** and save to reviews/[spec-name]-review.md` and the Output Files section at line 173 repeats `reviews/[spec-name]-review.md`. However, the review-fix skill searches for `reviews/phase-*-review.md` (line 19) and `reviews/phase-{N}-review.md` (line 23). Every actual review report in both the current spec and the parallel-worktrees spec uses the `phase-N-review.md` naming convention. The review/SKILL.md output files section at line 38 also says `[spec-name]-review.md`.

This means the review-agent's documented output filename doesn't match either its actual behavior or the review-fix skill's discovery logic. If a future review-agent instance follows its own instructions literally and writes a file named `review-fix-and-lessons-review.md`, the review-fix skill would fail to find it in both Step 1 (glob wouldn't match) and Step 2 (phase-based lookup wouldn't match).

This is a pre-existing inconsistency (it was already wrong before Phase 5), but Phase 5 introduced the consumer that depends on the phase-based naming, making the mismatch operationally consequential rather than merely cosmetic. Both the review-agent.md (lines 59, 173) and review/SKILL.md (line 38) should be updated to say `reviews/phase-{N}-review.md` to match actual practice.

**M2: Communication style inlined instead of referencing the shared file.**

The task specification (rfl-5-1.md line 71) explicitly says "Reference `.claude/references/communication-style.md`" for the Communication Style section. The implementation instead inlines the communication style content at lines 158-164 of the review-fix SKILL.md. While the inlined content is functionally equivalent, four other skills (`create-tasks`, `create-spec`, `review-spec`, `create-plan`) use the pattern `Read and follow .claude/references/communication-style.md`, which keeps the style definition DRY and ensures consistency when the reference file is updated.

The review-agent also inlines its communication style, so the review-fix skill is following the agent precedent rather than the skill precedent. Since review-fix is a skill (not an agent), the reference pattern would be more appropriate. If the communication style is ever updated in the reference file, the inlined copies in review-fix and review-agent would become stale.

This is medium rather than high because the content is identical today and the communication style rarely changes.

### Low

**L1: The review-fix skill says "run /review to verify the fixes" but /review spawns in a forked context.**

At lines 116-118, the skill recommends running `/review` after fixes are applied. This is sensible as a workflow recommendation, but it's worth noting that `/review` operates in a forked context (it spawns the review-agent as a sub-agent), while `/review-fix` is conversational. If the user follows this recommendation immediately, the review-agent will see the committed review-fix changes and generate a new report which is correct behavior. This is purely informational and the recommendation is sound.

**L2: The review-fix SKILL.md's "What You Do NOT Do" section lists `git status` as an allowed command but the skill never uses it.**

Line 172 says "The only git commands you execute directly are `git diff --name-only` (during report discovery), `git status` (checking state), and `git add -A && git commit`." The `git status` command is not mentioned elsewhere in the skill's workflow sections. Including it doesn't cause harm (it's reasonable to check state), but it's a minor imprecision. Either the workflow should mention when `git status` is useful, or it should be dropped from the allowed list.

**L3: Progress session 012 says section 8 "references the shared communication-style.md file" but the implementation inlines it.**

The progress documentation claims the skill references the shared file, but the actual SKILL.md inlines the content instead (see M2). This is a minor documentation-vs-reality mismatch in the progress narrative.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No application code changed |
| Lint | N/A | No application code changed |
| Tests | N/A | No application code changed |
| Build | N/A | No application code changed |
| YAML frontmatter | PASS | review-fix/SKILL.md has correct fields: name, description, argument-hint, no context/agent fields (conversational pattern) |
| Conversational pattern | PASS | No `context: fork` or `agent:` fields present, matching work-next pattern |
| Agent delegation | PASS | All implementation work delegated via Task tool with `subagent_type` parameter |
| Two-step lesson pattern | PASS | New lesson creation correctly specifies writing detail file first, then editing index |
| Review-agent scope reduction | PASS | EXTRACT LESSONS removed, Lessons Extraction section deleted, REQUEST_CHANGES directs to /review-fix, Output Files simplified |
| Cross-file consistency (review-agent vs review/SKILL.md) | PASS | Both files agree on the three decision paths (APPROVE, REQUEST_CHANGES, BLOCK) and both reference /review-fix for changes |
| Spec compliance | PASS | Implementation matches task specifications and project plan |
| Session quality | PASS | Both sessions accurately describe work done, decisions made, and next steps |

## What's Good

The review-fix skill is well-structured and comprehensive. The three-step fallback for finding the review report (unstaged files, active spec lookup, ask the human) is pragmatic and handles the common scenarios without being brittle. The severity prefix parsing convention (`C`/`H`/`M`/`L`) creates a clean interface between the review-agent's output format and the review-fix skill's input expectations.

The complexity assessment step is a good design decision. Rather than always executing fixes inline or always creating tasks, the skill assesses and presents the assessment to the human, letting them make the final call. This keeps the human in control of how much work happens in the current session.

The inline execution path follows the established coding-agent, validation-agent, documentation-agent sequence from work-next, making the two orchestration skills feel like siblings rather than unrelated tools. The retry logic (3 total attempts with error context) is consistent with work-next's retry pattern.

The task rfl-5-2 cleanup is thorough and follows the `refactors-replace` lesson correctly. The old capabilities were fully removed rather than being left alongside the new /review-fix path. The resulting review-agent is cleaner and more focused, with a clear scope boundary: it analyzes and reports, but does not act.

The "What You Do NOT Do" section in the review-fix skill is a good addition. Explicitly listing the boundaries between the orchestrator and its delegated agents reduces the risk of the skill trying to implement fixes directly, which would bypass the agent architecture.

The session documentation for both tasks is clear, well-written, and accurately reflects what was done and why.

## Recommendations

M1 should be addressed. The filename convention mismatch between the review-agent's documented output name and the review-fix skill's discovery logic is a real interoperability risk. The fix is simple: update `reviews/[spec-name]-review.md` to `reviews/phase-{N}-review.md` in both the review-agent's generate line (line 59) and its Output Files section (line 173), and in the review/SKILL.md output files section (line 38). This is a three-line change across two files.

M2 is lower priority and could be addressed as part of a broader consistency pass. The choice of inlining vs referencing communication style should ideally be consistent across all skills, but standardizing that is outside the scope of this phase.

L1, L2, and L3 are observational.

## Lesson Recommendations

### Prescribed vs Applied Analysis

Neither task in Phase 5 had prescribed lessons (both have empty `lessons: []` fields). The progress sessions note that two lessons were organically incorporated: `review-fix-all-scope` influenced the scope handling in the review-fix skill, and `conversational-vs-autonomous` was reflected in the architectural pattern choice. For rfl-5-2, the session notes that `refactors-replace` was followed naturally (removing old capabilities cleanly rather than keeping them alongside the new flow).

Since no lessons were formally prescribed, there is no prescribed-vs-applied cross-reference to perform. The organic uptake of three relevant lessons is a positive signal that these lessons have sufficient weight and clarity to influence implementation even without being formally assigned to a task.

### Suggested Actions

Increase `review-fix-all-scope` from weight 3 to weight 4. This lesson has now been organically applied in two consecutive contexts (the review-fix skill's scope handling and the Phase 4 review remediation) and was specifically codified based on a real incident. Its summary is clear and actionable. The pattern of organic uptake without formal prescription suggests it has become internalized.

Increase `conversational-vs-autonomous` from weight 3 to weight 4. This lesson guided the architectural decision for the review-fix skill and has been consistently applied across all orchestration skills in the project. It captures a fundamental pattern distinction that affects every new skill or agent created.

No deprecation, merge, or new lesson proposals for this phase. The changes are well-aligned with existing lesson coverage.

## Recommendation: APPROVE

Phase 5 delivers a well-designed review-fix skill and a clean scope reduction of the review-agent, exactly matching the project plan's intent. The two medium-severity findings are real but not blocking. M1 (filename convention mismatch) is a pre-existing inconsistency that Phase 5 made consequential rather than introduced, and the fix is trivial. M2 (inlined vs referenced communication style) is a pattern consistency preference that doesn't affect functionality. Neither issue introduces incorrect behavior or risk to the existing workflow.

The architecture is sound, the separation of concerns between review and review-fix is clear, and the implementation follows established patterns consistently.
