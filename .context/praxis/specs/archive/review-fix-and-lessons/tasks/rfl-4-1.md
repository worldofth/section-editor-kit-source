Add lesson alignment analysis to the review-agent. The agent already loads all lesson detail files at startup (line 19). The new capability cross-references three data sources — the task's `lessons` field (prescribed), the progress entry's `lessons_applied` and narrative (self-reported), and the actual code (reality) — to produce lesson recommendations in the review report.

### Files to modify

`.claude/agents/review-agent.md`

**"Analyze changes" section** (after line 53, "Test coverage gaps") — Add a new analysis dimension:

```
- Lesson alignment: For each task in the phase that has a non-empty `lessons` field in `tasks/index.yaml`, cross-reference three data sources: (1) the task's `lessons` array (what was prescribed), (2) the matching progress session's `lessons_applied` field and `### Lessons Applied` narrative from the session `.md` file (what the coding-agent claimed to apply and how), (3) the actual code changes from git diff (whether the lesson was genuinely followed in practice). Flag discrepancies where a lesson was claimed as applied but the code contradicts it, or where a non-prescribed lesson was clearly violated. Also note where lessons were effective — prescriptions that demonstrably prevented known mistakes.
```

**Review Report Template** (after the "## Recommendations" section at line 96, and before the "## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK" line at line 98) — Add a new section:

```markdown
## Lesson Recommendations

### Prescribed vs Applied Analysis
[For each task with prescribed lessons, summarize: what was prescribed, what the coding-agent
reported applying, and whether the code confirms or contradicts the self-report. Note where
lessons were effective (prevented a known mistake) or ineffective (lesson prescribed but
pattern still violated).]

### Recommendations
[Specific actionable suggestions, each with rationale:]
- Weight adjustments: increase or decrease by 1 (e.g., "Increase refactors-replace from 2→3, applied successfully in 3 tasks this phase")
- Summary rewrites: if the one-liner isn't clear enough to guide implementation
- Deprecation suggestions: lesson hasn't been prescribed or violated across recent specs
- Merge suggestions: two lessons cover overlapping ground
- New lesson proposals: patterns observed in review not captured by existing lessons
```

### Patterns to follow

The existing analysis dimensions (security, type safety, logic, patterns, error handling, performance, test coverage) are listed as bullet points in the "Analyze changes" section at `.claude/agents/review-agent.md:47-53`. Lesson alignment follows the same bullet-point pattern. The new report section follows the existing section hierarchy in the Review Report Template at `.claude/agents/review-agent.md:59-105`.

### Testing considerations

Read the modified file. Confirm "Lesson alignment" appears as an analysis dimension in the "Analyze changes" section. Confirm the "Lesson Recommendations" section exists in the report template between "Recommendations" and the final "Recommendation: APPROVE" line. Confirm the section describes the three-way cross-referencing approach and the five recommendation types.
