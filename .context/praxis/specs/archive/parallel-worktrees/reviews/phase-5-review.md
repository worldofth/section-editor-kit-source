# Code Review: parallel-worktrees - Phase 5: Post-Merge & Recovery

## Summary

Phase 5 adds post-merge validation and error recovery documentation to the parallel worktree execution pipeline. Two tasks were completed, both modifying a single file: `.claude/skills/work-next/SKILL.md`. Task pw-5-1 replaced the previous batch-end validation approach with per-merge validation that runs the full test suite after each successful rebase. Task pw-5-2 added a comprehensive error recovery section covering five distinct failure scenarios (worktree creation failure, coding-agent crash, post-merge validation failure, session interruption, and merge conflict).

These are purely documentation/specification changes to the work-next skill file. No application code, scripts, tests, or infrastructure files were modified. The changes define behavioral contracts that the work-next orchestrator will follow when executing parallel batches.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +92/-6 | WARN |
| `.claude/specs/parallel-worktrees/progress/index.yaml` | +20/-2 (bookkeeping) | PASS |
| `.claude/specs/parallel-worktrees/progress/session-019.md` | +31 (new) | PASS |
| `.claude/specs/parallel-worktrees/progress/session-020.md` | +36 (new) | PASS |
| `.claude/specs/parallel-worktrees/tasks/index.yaml` | +4/-4 (status updates) | PASS |

## Issues by Severity

### Critical

None identified.

### High

None identified.

### Medium

**M1: Inconsistency between error recovery scenario 3 and the post-merge validation flow**

The post-merge validation flow (pw-5-1, Step 4 in the diff) runs `npm run type-check && npm run test --` after each merge, which is the correct expanded validation. However, error recovery scenario 3 (pw-5-2) describes the detection mechanism as "The `npm run type-check` command run in the main worktree after Step 9 exits with a non-zero status." This only mentions type-check, omitting the test suite. The narration template also says "Type errors detected in integrated codebase" rather than mentioning potential test failures.

Since pw-5-1 explicitly expanded validation from type-check-only to the full suite (`npm run type-check && npm run test --`), scenario 3's description should reflect this. The detection, recovery, and narration should acknowledge that test failures (not just type errors) are a valid trigger.

**M2: No explicit handling of test-suite-specific failures in the per-merge flow**

The post-merge validation (Step 4) chains type-check and tests with `&&`. If type-check passes but tests fail, the error output will only show the test failure. The diagnostic guidance in Step 6 tells the human to look at "the full error output (type-check errors, test failures)" which is fine, but there is no guidance on how to distinguish between a type-level integration failure (which likely means a type signature incompatibility between tasks) and a behavioral test failure (which likely means a runtime interaction bug). These have different root causes and different resolution strategies. This is a minor gap in the documentation, not a functional issue.

**M3: Recovery scenario 3 says "do not proceed with further rebases or cleanup" but Step 10 (Cleanup) has no conditional gate**

The error recovery section says to stop immediately on post-merge validation failure and not proceed with cleanup. However, the main parallel flow's Step 10 (Cleanup) is written unconditionally: "After all rebases and validation pass, clean up the worktrees and registry." A strict reader would understand the ordering (Step 10 comes after Step 9 completes), but the recovery scenario's instruction to "STOP immediately" should be the controlling directive. This is a documentation clarity issue, not a contradiction, since the recovery section explicitly overrides the happy-path flow. But a naive agent reading the steps linearly might miss the recovery section's override.

### Low

**L1: Session timestamp anomaly**

In `progress/index.yaml`, session 19 has timestamp `2026-03-07T25:40:00Z` and session 20 has timestamp `2026-03-07T25:35:00Z`. Session 20 is registered as occurring 5 minutes before session 19, despite having a higher session number. Additionally, both timestamps use hour "25" which is not a valid ISO 8601 time (hours max at 23). This is cosmetic and has no functional impact on session ordering (which uses session numbers, not timestamps), but future tooling that parses timestamps would break.

**L2: The `worktree-cleanup-all.sh` script referenced in recovery scenario 1 removes the registry file**

Recovery scenario 1 says to run `worktree-cleanup-all.sh` after a partial batch creation failure, then fall back to sequential mode. The cleanup-all script removes the registry file (line 44 of the script). This is correct behavior for the recovery case since we are abandoning the parallel batch entirely and the registry should be cleared. Noting this for completeness since the recovery flow then says to "process each task one at a time using the standard Execution Sequence (no worktrees)" which does not use the registry at all.

**L3: Error recovery section title uses em-dash in heading but Markdown convention varies**

The section heading uses `## Error Recovery — Parallel Mode` with an em-dash, while the session notes reference it as `## Error Recovery -- Parallel Mode` with double hyphens. The actual Markdown file uses the em-dash (`—`). This is purely stylistic.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | N/A | No build-affecting changes |

## What's Good

The per-merge validation design (pw-5-1) is a clear improvement over the original batch-end approach. Running the full test suite after each individual merge creates an attribution chain: if validation fails after merging task C, you know the failure was introduced by the interaction between C and the previously-merged tasks A and B. The session notes articulate this tradeoff well, acknowledging the increased validation time while correctly arguing that diagnostic clarity outweighs throughput in a parallel pipeline where cross-task interactions are the primary risk.

The error recovery documentation (pw-5-2) demonstrates thoughtful systems thinking. Five distinct failure scenarios are covered, each with a clear detection mechanism, specific recovery actions, and a narration template for visibility. The scenarios correctly converge on the Step 0 stale worktree detection mechanism for deferred cleanup in cases where immediate cleanup is not appropriate (scenarios 3, 4, 5). This validates the design of the stale worktree detection added in pw-3-4 as a general-purpose recovery hook.

The conservative recovery philosophy is the right call throughout. Rather than attempting automatic recovery (reverting merges, re-running tasks, guessing at conflict resolution), the system consistently stops and presents state to the human for judgment. This avoids the worst-case scenario in any parallel system: automated recovery that makes the state harder to understand than the original failure.

The documentation style is consistent with the rest of SKILL.md. Narration templates follow the same `[prefix]` pattern established in earlier phases. Recovery actions are concrete and reference specific script names with their actual argument signatures.

## Recommendations

1. (M1) Update error recovery scenario 3's detection description to mention both type-check and test failures. Change "The `npm run type-check` command" to "The `npm run type-check && npm run test --` command" and update the narration template from "Type errors detected" to "Validation errors detected" (covering both type errors and test failures).

2. (M2) Consider adding a brief note in the Step 6 failure diagnostics about the distinction between type-check failures (signature incompatibilities between tasks) and test failures (behavioral interaction bugs), since they suggest different investigation approaches. This is optional and could be deferred.

3. (M3) No action required. The relationship between the happy-path steps and the error recovery overrides is clear enough. If future experience shows agents misinterpreting this, add a note to Step 10 saying "This step is skipped if error recovery has halted the pipeline."

4. (L1) Fix the timestamps on the next progress index edit. Use valid ISO 8601 hours and ensure session ordering matches timestamp ordering.

## Recommendation: APPROVE

The Phase 5 changes are well-reasoned documentation that completes the behavioral specification for the parallel execution pipeline's failure handling. The per-merge validation and error recovery procedures are sound in their design, consistent with existing infrastructure (scripts from Phase 1, stale detection from Phase 3), and follow the correct conservative recovery philosophy.

M1 is the only finding worth acting on before proceeding, and it is a documentation inconsistency within the same file rather than a functional defect. The fix is a minor wording update. M2 and M3 are documentation clarity suggestions that could be addressed opportunistically. The low findings are cosmetic.

The phase is approved to proceed. M1 could be addressed as part of the Phase 4 review fix pattern (a small follow-up commit) or folded into a future Phase 6/7 task that touches the same SKILL.md sections.
