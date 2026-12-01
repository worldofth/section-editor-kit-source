# "Fix All Issues" Means All Severities

**What we learned**: When the user says "fix all issues" after a code review, this means every finding regardless of severity — high, medium, AND low. The review skill was skipping low-severity items as "cosmetic/not blocking," but the user's instruction was unambiguous: "all" encompasses every identified issue.

**Origin story**: After Phase 1 review of sections-field spec, the review identified H1, M1-M3, L1-L3. When asked to "fix all the issues," only H1 and M1-M3 were addressed. The lows were skipped with reasoning like "cosmetic and does not affect correctness" and "none require action before Phase 2." The user correctly pointed out that "all" means all.

**When it applies**:
- When the user says "fix all issues," "address all findings," "fix everything," or similar
- When a review report has findings at any severity level
- When the user does not explicitly scope which severities to fix

**Counter-examples**:
- When the user says "fix the high and medium issues" (explicit scoping)
- When a low-severity item is genuinely a no-op (e.g., L3 where the code path doesn't exist yet)
- When the user says "fix the blocking issues" or "fix what matters"

**Validation**: Direct user feedback during sections-field Phase 1 review cycle.
