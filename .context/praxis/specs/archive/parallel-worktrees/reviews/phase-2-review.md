# Code Review: parallel-worktrees - Phase 2: Dependency Graph Analysis

## Summary

Phase 2 consisted of a single task (pw-2-1) that added a "Parallel Batch Identification" section to the work-next SKILL.md file. This is a documentation-only change that establishes the algorithmic foundation for how work-next identifies parallelizable task batches at runtime. No application code, tests, or build artifacts were modified. The change adds 33 lines to SKILL.md describing a 3-step algorithm (note phase, collect eligible tasks, determine execution mode) with key rules and three worked examples drawn from completed specs.

The task was flagged as a deviation session because the coding agent corrected two inaccurate examples from the brief after verifying against actual completed spec data, which was the right call.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +33 | PASS |
| `.claude/specs/parallel-worktrees/progress/index.yaml` | +10/-2 | PASS |
| `.claude/specs/parallel-worktrees/progress/session-006.md` | +48 | PASS |
| `.claude/specs/parallel-worktrees/tasks/index.yaml` | +8/-3 | PASS |

## Issues by Severity

### Critical

None identified.

### High

None identified.

### Medium

**M1: Algorithm placement creates an ordering gap between triage and brief-building**

The "Parallel Batch Identification" section sits between "Session Start: Context Triage" (which ends with a narration template) and "Brief-Building." Step 3 of the batch identification says to "enter parallel mode and process all tasks in the batch concurrently using separate worktrees," but parallel mode is not yet defined anywhere in SKILL.md. The skill file currently only describes the sequential execution path (Steps 1 through 8 in "Execution Sequence").

This is expected and by design, since Phase 3 (pw-3-1) will add the parallel execution mode to SKILL.md. However, between now and Phase 3 completion, if work-next encounters a batch of more than 1 task, it will hit step 3 with no instructions on what "enter parallel mode" means. This is harmless because the parallel-worktrees spec itself is the only active spec, and its phases are structured such that Phase 3 tasks will be the first batch larger than 1 (all four Phase 3 tasks pw-3-1 through pw-3-4 have dependencies satisfied once Phase 2 completes). That creates a chicken-and-egg situation where the first parallelizable batch encountered would be the very tasks that define parallel mode.

This is not a defect but worth flagging so that when pw-3-1 runs, the implementer understands the skill needs to handle this bootstrap scenario gracefully. The first invocation with a batch > 1 should fall back to sequential processing until the parallel dispatch instructions are in place.

**M2: The "next pending" priority logic finds tasks by array position, but batch identification scans the entire phase**

The existing priority logic in step 1 says "Find the first task (by array position) with `status: pending` whose `dependencies` all have `status: passed` or `status: superseded`. Prefer tasks in lower phases." The batch identification algorithm then says "Scan all tasks in the index that share the same phase number and have `status: pending`." This is consistent, but there is a subtle interaction worth documenting: the "first by array position" selection determines which phase the batch identification targets. If tasks happen to be listed out of phase order in the YAML (e.g., a Phase 4 task appears before a Phase 3 task in the array), the existing priority logic's "prefer tasks in lower phases" instruction takes precedence over array position, but this precedence is described in step 1 as natural language rather than a strict algorithm. The batch identification inherits this ambiguity.

In practice, all task indexes observed in this project list tasks in phase order, so this is a theoretical concern. But since this documentation is meant to serve as an implementable algorithm reference, the interaction between "array position" and "prefer lower phases" could benefit from a brief clarifying sentence.

### Low

**L1: Compound-fields example omits Phase 4 from the "same linear pattern" claim**

The documentation says "Phases 3, 5, 6, and 7 of compound-fields follow the same linear pattern." Phase 4 of compound-fields has only a single task (cf-4-1), which is trivially batch-of-1, and Phases 1 and 8 each have a batch-of-2 cycle. The statement is technically accurate because it names specific phases rather than claiming all phases are linear. However, a reader unfamiliar with compound-fields might wonder why Phases 1, 4, and 8 are not mentioned. This is a minor readability point and not worth changing, but the deviation session's observation about Phases 1 and 8 having batches of 2 is good context for anyone reviewing this documentation.

**L2: No explicit mention of what happens when the candidate set is empty**

The algorithm assumes the candidate set always has at least one member (the task found in step 1). This is true by construction since the step 1 task already passed the dependency check. However, the documentation does not explicitly state this invariant. Adding a sentence like "The candidate set is guaranteed to be non-empty because it always includes the task identified in step 1" would make the algorithm self-documenting for edge-case thinkers.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | PASS | Built in 2.13s |

## Worked Example Verification

All three worked examples were verified against the actual completed spec data.

**wordpress-fields Phase 5**: Confirmed that wf-5-1, wf-5-2, wf-5-3 each depend on `[wf-4-1, wf-4-2, wf-4-3]`, and wf-5-4 depends on `[wf-2-5, wf-2-4]`. The documentation accurately states these form a batch of 4. wf-5-5 depends on all four, confirmed as `[wf-5-1, wf-5-2, wf-5-3, wf-5-4]`. All details match the source data.

**undo-redo Phase 6**: Confirmed that ur-6-1 and ur-6-2 both depend on `[ur-5-1]`, and ur-6-3 depends on `[ur-6-1]`. The batch-of-2 then sequential-1 description is accurate.

**compound-fields Phase 2**: Confirmed the strict chain: cf-2-1 depends on `[cf-1-1]`, cf-2-2 depends on `[cf-2-1]`, cf-2-3 depends on `[cf-2-2]`. Always batch of 1. The deviation session's correction (using Phase 2 instead of claiming all phases are linear) was verified as necessary: Phase 1 has cf-1-2 and cf-1-3 both depending on cf-1-1 (batch of 2 after cf-1-1 passes), and Phase 8 has cf-8-2 and cf-8-3 both depending on cf-8-1 (batch of 2 after cf-8-1 passes).

## What's Good

The algorithm documentation is clean, well-structured, and follows the existing SKILL.md instruction style. The three-step structure (note phase, collect eligible, determine mode) is easy to follow and maps directly to implementable logic. Placing this as a pure analysis step with no side effects is a sound architectural decision that keeps Phase 2 independent of the worktree infrastructure built in Phase 1.

The coding agent's decision to verify the worked examples against actual spec data rather than trusting the brief was excellent judgment. The corrected examples are now accurate and serve as reliable reference material for Phase 3 implementation. This is exactly the kind of verification that prevents subtle documentation drift.

The "Key rules" section anticipates the important edge cases: retry exclusion from batching, dependency satisfaction semantics, and intra-phase mixed parallelizability. The undo-redo Phase 6 example is particularly well-chosen for illustrating the mixed case.

The deviation session documentation is thorough and self-aware. It identifies exactly what was wrong in the brief, explains why the correction matters, and notes that the impact on downstream tasks is positive.

## Recommendations

1. (M1) When implementing pw-3-1, include a fallback instruction in the parallel mode section that says something like: "If the parallel dispatch infrastructure is not yet available (e.g., during bootstrap), fall back to sequential processing of the batch, executing tasks one at a time in the order they appear in the candidate set."

2. (M2) Consider adding a clarifying sentence to the step 2 description along the lines of: "The phase number comes from the task selected by the priority logic in step 1, which always prefers lower-numbered phases."

3. (L2) Consider adding an explicit invariant statement to step 2: "The candidate set is guaranteed non-empty because it always includes the task found in step 1."

## Recommendation: APPROVE

The Phase 2 change is a well-written documentation addition that accurately captures the batch identification algorithm. All three worked examples have been independently verified against the actual completed spec data and are correct. The issues identified are minor suggestions for improving clarity and robustness of the documentation, none of which block forward progress. The deviation from the brief was appropriate and improved the quality of the output. Phase 3 tasks (pw-3-1 through pw-3-5) can proceed.
