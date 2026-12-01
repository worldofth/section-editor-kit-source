# Code Review: parallel-worktrees - Phase 3: Parallel Dispatch

## Summary

Phase 3 added the core parallel execution infrastructure to the work-next skill and updated both the coding-agent and validation-agent to operate within worktree-scoped working directories. Five tasks were completed: pw-3-1 added a comprehensive 170-line "Parallel Execution Mode" section to SKILL.md describing the 11-step parallel flow; pw-3-2 and pw-3-3 added "Working Directory" sections to the coding-agent and validation-agent respectively; pw-3-4 added stale worktree recovery as Step 0 of the session start triage; and pw-3-5 restructured the "Continuation Logic" section to handle parallel batch counting, intra-phase continuation, and interaction between evaluation rules.

All changes are documentation-only (markdown files for skills and agents). No TypeScript, application code, tests, or build artifacts were modified. The changes define the behavioral contract that work-next will follow when executing parallel batches, and that sub-agents will follow when operating inside worktrees. Functional validation of this contract is deferred to Phase 7 (end-to-end testing).

Two tasks had deviations: pw-2-1 (corrected inaccurate worked examples from the brief, already reviewed in Phase 2) and pw-3-1 (corrected script argument signatures to match actual Phase 1 implementations).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +245/-4 | PASS |
| `.claude/agents/coding-agent.md` | +9 | PASS |
| `.claude/agents/validation-agent.md` | +11 | PASS |

## Issues by Severity

### Critical

None identified.

### High

None identified.

### Medium

**M1: Parallel retry loop does not include the "fix all errors" instruction**

In the Parallel Execution Mode section, Step 6 (Retry Handling) lists five items in the retry prompt: the original brief, error output, instruction to work with existing changes, attempt number, and working directory instruction. However, the sequential retry loop in Step 4 of the Execution Sequence includes an additional instruction that is missing from the parallel version: "An instruction to fix all validation errors in the output, including pre-existing errors not caused by the current task (the goal is a clean validation pass)."

This omission means parallel retry prompts would not carry the "fix all errors you see" instruction that sequential retries carry. Given that this instruction was a deliberate addition reflecting a lesson learned (the "Fix All Errors You See" lesson in `lessons.md`), its absence from the parallel path is likely an oversight rather than an intentional difference.

The fix would be adding a sixth bullet to Step 6: "An instruction to fix all validation errors in the output, including pre-existing errors not caused by the current task."

**M2: Post-merge validation runs only type-check and test, omitting lint and build**

In Step 7 (Sequential Merge), item 3, the post-merge validation command is:

```bash
cd <main-worktree-path> && npm run type-check && npm run test
```

This runs type-check and test but not lint or build. The sequential mode delegates all validation to the validation-agent, which respects the task's `validations` array and runs checks in fail-fast order (type-check, lint, test, build). The parallel mode already runs per-worktree validation in Step 5, which covers the full validation suite. However, post-merge validation exists to catch integration failures that only manifest when branches are combined in the main worktree. A type error or test failure caused by conflicting changes would be caught, but a lint violation from conflicting import orders or a build failure from duplicate exports would not.

Whether this is intentional depends on the cost-benefit tradeoff: running all four checks after every merge is slower but catches more integration issues; running only type-check and test is faster but assumes lint and build issues are unlikely from merge integration. Given that lint and build are fast (lint takes ~2s, build takes ~2s), including them in post-merge validation seems worth the small time cost. This is a judgment call rather than a clear defect.

**M3: Phase 2 review findings M2 and L2 were not addressed**

The Phase 2 review recommended two documentation improvements: M2 suggested clarifying the interaction between "array position" and "prefer lower phases" in the batch identification algorithm, and L2 suggested adding an explicit invariant statement about the candidate set being guaranteed non-empty. Neither suggestion was incorporated during Phase 3 implementation. The Phase 2 review was approved with these as optional improvements, so this is not a blocking issue, but it is worth noting for completeness. These are small clarifications that could be addressed in a future polish pass.

### Low

**L1: Documentation repetition of working directory instruction across three sections**

The working directory instruction appears in nearly identical form in three places within SKILL.md: once in Step 3 (Build Briefs), once in Step 4 (Parallel Coding Round), and the validation variant in Step 5 (Parallel Validation Round). Steps 3 and 4 both include the exact sentence: "Your working directory is {worktree-path}. All file reads, edits, writes, and Bash commands MUST use this path as the base. Do not modify files in the main worktree." This repetition is deliberate for clarity -- each step should be self-contained since agents read only their prompt, not the full skill file -- but it does make the document longer. The current approach is the right one; this is noted only as a documentation characteristic, not something to change.

**L2: Stale worktree recovery uses relative script path**

In Step 0 (Check for stale worktrees), the script invocations use relative paths: `bash .claude/scripts/worktree-registry.sh list <main-worktree-path>` and `bash .claude/scripts/worktree-cleanup-all.sh <main-worktree-path>`. This is consistent with how all script invocations appear throughout the skill file (Steps 1, 2, 7, 10 of the Parallel Execution Mode also use `bash .claude/scripts/...`). The spec rule says "shell scripts must use absolute paths for worktree references," which refers to the paths passed as arguments (worktree paths), not the script invocation itself. The relative script paths work because work-next operates from the project root. This is fine as-is.

**L3: Sequential fallback does not specify narration for individual task completion within the batch**

The sequential fallback instruction says "Process each task in the batch one at a time using the standard Execution Sequence described above." This correctly reuses the existing sequential flow, but does not specify whether the aggregate summary (Step 11) should still be displayed after all tasks complete, or whether each task gets its own Step 8 display. Since the fallback says "using the standard Execution Sequence," each task would naturally get its own Step 8 result display. The aggregate summary from Step 11 would be a nice addition for consistency but is not strictly necessary since the user can see each individual result. This is a minor edge case in the fallback path.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | PASS | Built in 2.17s |

## Script Interface Verification

All script invocations in the Parallel Execution Mode section were verified against the actual Phase 1 implementations.

`worktree-setup.sh <task-id> <main-worktree-path>`: Matches. The script takes exactly two positional arguments in this order (lines 4-6 of the script).

`worktree-registry.sh init <main-worktree-path>`: Matches. The init subcommand takes main-worktree-path as the second positional argument (line 18 of the script).

`worktree-registry.sh add <main-worktree-path> <task-id> <worktree-index> <has-browser>`: Matches. After `shift 2` extracts subcommand and main path, the add handler reads three positional arguments: task-id, worktree-index, has-browser (lines 29-35 of the script).

`worktree-merge.sh <task-id> <main-worktree-path>`: Matches. The script takes task-id and main-worktree-path as two arguments (lines 4-6).

`worktree-cleanup.sh <task-id> <main-worktree-path>`: Matches. Same two-argument pattern (lines 4-6).

`worktree-registry.sh clear <main-worktree-path>`: Matches. The clear subcommand uses main-worktree-path to derive the registry file path (lines 98-106).

`worktree-registry.sh list <main-worktree-path>`: Matches. Used in Step 0 for stale detection (lines 72-79 of the script).

`worktree-cleanup-all.sh <main-worktree-path>`: Matches. Takes a single argument (lines 4-6 of the script).

All eight invocation patterns are correct. The deviation in pw-3-1 (correcting the brief's argument signatures to match actual implementations) was the right call.

## Phase 2 Review Finding Follow-Up

The Phase 2 review identified two findings that were relevant to Phase 3:

M1 (sequential fallback for bootstrap scenario): Addressed. The Parallel Execution Mode section opens with an explicit sequential fallback instruction that handles both user opt-out and infrastructure unavailability. This directly implements the Phase 2 review's recommendation.

M2 (clarifying "array position" vs "prefer lower phases" interaction): Not addressed. The batch identification algorithm text is unchanged from Phase 2. This remains a minor clarity improvement that could be made during a future polish pass.

## What's Good

The Parallel Execution Mode section is thorough and well-structured. The 11-step flow maps cleanly onto the existing sequential flow, with clear correspondence between sequential steps and their parallel equivalents. The decision to keep merges sequential while coding and validation run in parallel is architecturally sound, as it prevents the complexity of resolving merge conflicts between concurrent branches.

The hard-stop behavior on merge conflicts and post-merge validation failures is a good safety design. Rather than attempting automatic resolution (which could silently introduce bugs), the system stops and hands control to the human. This is especially important for a parallel execution system where the interaction between independently-developed changes is inherently unpredictable.

The deviation in pw-3-1 demonstrates good verification practice. The coding agent checked every script invocation against the actual Phase 1 implementations rather than trusting the brief's signatures, which had drifted from reality during Phase 1 implementation refinements. All four scripts had argument differences from the brief.

The agent working directory additions (pw-3-2, pw-3-3) are concise and well-placed. The validation-agent's emphasis on "cd for EVERY command" is a crucial detail that prevents a common gotcha with Claude Code's working directory reset behavior. The coding-agent's distinction between shared configuration (read from main worktree) and source code (read/write in working directory) provides clear guidance for the split-context scenario.

The stale worktree recovery (pw-3-4) is positioned correctly as Step 0 -- before any task identification -- and the decision to skip silently when no stale worktrees exist avoids unnecessary noise in the common case. Using `.registry.json` (the actual filename from Phase 1 review fixes) rather than `.registry.yaml` (from the original task brief) shows attention to implementation reality.

The continuation logic restructuring (pw-3-5) handles the pause threshold counting correctly, with parallel batches contributing N rather than 1 to the running count. The intra-phase continuation rule is well-motivated: without it, a phase with dependent tasks would stop at the phase boundary after the first batch, requiring the user to manually restart for tasks that just became eligible. The worked example with tasks A, B, C, D clearly illustrates the two-batch pattern.

The documentation agent sequencing decision in Step 8 (sequential, not parallel, because they write to the same index files) demonstrates awareness of concurrency constraints beyond just the code execution.

## Recommendations

1. (M1) Add the "fix all errors" instruction to the parallel retry prompt in Step 6. This ensures consistency with the sequential retry flow and aligns with the project's established lesson on fixing pre-existing errors during retries.

2. (M2) Consider adding lint and build to the post-merge validation command in Step 7, making it `npm run type-check && npm run lint && npm run test && npm run build`. The additional ~4 seconds per merge is a small price for catching integration issues that type-check and test alone would miss.

3. (M3) The Phase 2 review suggestions M2 and L2 are still valid. Consider adding them during Phase 7 polish (pw-7-3), which is specifically tasked with polishing narration and error messages.

## Recommendation: APPROVE

Phase 3 delivers a comprehensive and well-documented parallel execution pipeline. The 11-step parallel flow, agent working directory contracts, stale worktree recovery, and parallel-aware continuation logic together form a complete behavioral specification for parallel task execution. All script interfaces have been verified against actual implementations. The three medium findings are minor consistency and completeness issues that do not affect the correctness of the parallel dispatch design. None of them block forward progress.

Phase 4 (Multi-Site Docker) and Phase 5 (Post-Merge and Recovery) can proceed.
