# Fix All Errors You See, Not Just Your Own

**What we learned**: When running validations (lint, tests, type-check), if errors appear that weren't caused by the current task, they should still be fixed. The goal is a clean validation pass, not just "no regressions from my changes." Pre-existing errors that are left unfixed accumulate and create a broken-windows effect where the next developer also ignores them. Fix errors in the same commit if they're small, or in a separate follow-up commit if they're substantial — but don't leave them.

**Origin story**: Observed across multiple specs (field-refinements, wordpress-fields, theme-integration). During validation steps, pre-existing lint warnings or test failures would appear alongside new changes. The coding agent would sometimes skip them with reasoning like "this error predates my changes" or "not part of the current phase." This left the codebase in a state where errors persisted across multiple task cycles, only getting fixed when a review task explicitly called them out.

**When it applies**:
- When validation output shows errors, regardless of whether the current task caused them
- When lint warnings appear in files you're already touching
- When a test failure is clearly unrelated to your changes but is still failing
- When type errors exist in files adjacent to your work

**Counter-examples**:
- Errors that require significant architectural changes beyond the current scope (flag these for a future task instead)
- Warnings that are intentionally suppressed (e.g., eslint-disable comments with explanations)
- Flaky tests that pass on retry (investigate, but don't necessarily "fix" by changing assertions)

**Validation**: Multiple observations across field-refinements, wordpress-fields, and theme-integration specs.
