Remove capabilities from the review-agent and review skill entry point that have moved to the review-fix skill. The review-agent's scope narrows to analysis and reporting only — it no longer creates fix tasks, extracts lessons, or modifies the task index. The review-fix skill now owns all remediation actions.

This is a scope reduction, and the `refactors-replace` lesson applies directly: we're replacing the old flow (review-agent does everything) with a new one (review-agent reports, review-fix acts), so the old capabilities should be removed cleanly, not kept alongside.

### Files to modify

**`.claude/agents/review-agent.md`**

1. **Section "3. Human Review"** (lines 107-114): Remove "EXTRACT LESSONS" from the human decision options. The options become:
   - **APPROVE**: Phase passes review, continue to next work
   - **REQUEST_CHANGES**: Issues need to be fixed — user should run `/review-fix`
   Update the REQUEST_CHANGES description to indicate the user runs `/review-fix` to address findings, rather than the review-agent creating tasks.

2. **Section "4. Lessons Extraction"** (lines 116-130): Remove this entire section. Lesson extraction and creation are now handled by the review-fix skill. The review-agent's lesson contribution is the "Lesson Recommendations" section in the report (added in rfl-4-1), not direct lesson creation.

3. **Section "5. Update Status Based on Human Decision"** (lines 132-164):
   - Keep the APPROVE block (no changes needed, lines 134-136)
   - Remove the REQUEST_CHANGES task creation logic (lines 138-159). Replace with: "Note the recommendation in the review report. The user will invoke `/review-fix` to address the findings."
   - Keep the BLOCK logic (mark task failed, lines 161-164)

4. **"Output Files" section** (lines 187-192): Simplify to only the review report:
   - Remove `.claude/lessons/index.yaml` and `.claude/lessons/{id}.md` references
   - Remove `tasks/index.yaml` updates for fix tasks
   - Keep only: `.claude/specs/[feature-name]/reviews/[spec-name]-review.md`

**`.claude/skills/review/SKILL.md`**

1. **"What This Skill Does" section** (lines 13-19): Update the numbered list:
   - Remove "Extract lessons learned (if requested)"
   - Remove "create fix tasks" / "Approve the phase or create fix tasks"
   - Replace with: "Approve the phase, request changes, or block — if changes requested, user runs `/review-fix`"

2. **"Review Report Includes" section** (lines 28-34): Add to the list:
   - "Lesson recommendations (prescribed vs applied analysis, weight changes, new lesson proposals)"

3. **"Output Files Created" section** (lines 38-40): Simplify to:
   - `.claude/specs/[feature-name]/reviews/phase-N-review.md` - Review report
   - Remove references to lesson files and task index updates

### Patterns to follow

The review skill at `.claude/skills/review/SKILL.md` is a thin entry point that describes what the review-agent does. Changes here must mirror the scope reduction in the review-agent. Both files must be consistent about what the review produces (report only) and what it does NOT do (create tasks, extract lessons).

### Testing considerations

Read both modified files. Confirm EXTRACT LESSONS is removed from review-agent's human decision options. Confirm the Lessons Extraction section (old section 4) is fully removed. Confirm REQUEST_CHANGES no longer creates fix tasks but instead directs to `/review-fix`. Confirm Output Files in both files reference only the review report. Confirm the review skill entry point's description matches the review-agent's reduced scope.
