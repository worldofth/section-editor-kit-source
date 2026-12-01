# pw-7-2: Sequential Fallback Verification Report

## 1. Linear Spec Trace: compound-fields

The compound-fields spec has 23 tasks across 8 phases. Below is a phase-by-phase trace through the Parallel Batch Identification algorithm (SKILL.md lines 63-96), demonstrating that the batch size is always 1 and the spec never enters parallel mode.

### Phase 1: Select Combobox Variant

**cf-1-1** (dependencies: `[]`): No dependencies, so cf-1-1 is eligible. Scan all Phase 1 tasks with status pending and satisfied dependencies:
- cf-1-1: eligible (no deps)
- cf-1-2: depends on cf-1-1 (pending) -- NOT eligible
- cf-1-3: depends on cf-1-1 (pending) -- NOT eligible

Candidate set: {cf-1-1}. Batch size = 1. **Sequential mode.**

After cf-1-1 passes:
- cf-1-2: depends on cf-1-1 (passed) -- eligible
- cf-1-3: depends on cf-1-1 (passed) -- eligible

Candidate set: {cf-1-2, cf-1-3}. Batch size = 2. **This would actually be a parallel batch.**

Note: This is an important finding. The brief stated compound-fields has "0 parallelizable phases" and "every phase linear." This is incorrect. Phase 1 contains a fan-out from cf-1-1 to both cf-1-2 and cf-1-3, which have no dependency on each other. The SKILL.md itself acknowledges this indirectly -- the worked example on line 96 only claims Phases 2, 3, 5, 6, and 7 "follow the same linear pattern," and the compound-fields Phase 4 example on line 96 discusses Phase 2 specifically.

After cf-1-2 and cf-1-3 pass, Phase 1 is complete.

### Phase 2: Block Padding Field

**cf-2-1** (dependencies: `[cf-1-1]`): cf-1-1 is passed, so cf-2-1 is eligible. Scan Phase 2:
- cf-2-1: eligible (cf-1-1 passed)
- cf-2-2: depends on cf-2-1 (pending) -- NOT eligible
- cf-2-3: depends on cf-2-2 (pending) -- NOT eligible

Candidate set: {cf-2-1}. Batch size = 1. **Sequential mode.**

After cf-2-1 passes: only cf-2-2 becomes eligible (cf-2-3 still depends on cf-2-2). Batch size = 1. Sequential.
After cf-2-2 passes: only cf-2-3 becomes eligible. Batch size = 1. Sequential.

Phase 2 is a strict chain: cf-2-1 -> cf-2-2 -> cf-2-3. **Always sequential.**

### Phase 3: Link Field

cf-3-1 (deps: `[cf-1-1]`) -> cf-3-2 (deps: `[cf-3-1]`) -> cf-3-3 (deps: `[cf-3-2]`).

Same pattern as Phase 2. Strict chain. Each step produces a candidate set of exactly 1. **Always sequential.**

### Phase 4: Google Maps Setup

Only one task: cf-4-1 (deps: `[]`). Single task, batch size = 1. **Sequential.**

Cross-phase note: cf-4-1 has no dependencies at all. When the algorithm first encounters it as "next pending," it will be the only pending task in Phase 4. Batch size = 1.

However, there is a cross-phase parallelism opportunity that the algorithm does NOT exploit: cf-4-1 could theoretically run alongside Phase 2 or Phase 3 tasks since they are in different phases. But the batch identification algorithm explicitly scopes to a single phase (SKILL.md line 74: "Collect all eligible tasks in that phase"). This is by design -- cross-phase parallelism is not supported.

### Phase 5: Address Field

cf-5-1 (deps: `[cf-4-1]`) -> cf-5-2 (deps: `[cf-5-1]`) -> cf-5-3 (deps: `[cf-5-2]`).

Strict chain. **Always sequential.**

### Phase 6: Map Pin Picker Field

cf-6-1 (deps: `[cf-4-1]`) -> cf-6-2 (deps: `[cf-6-1]`) -> cf-6-3 (deps: `[cf-6-2]`).

Strict chain. **Always sequential.**

Cross-phase note: Phase 5 and Phase 6 both depend only on cf-4-1, and they are independent of each other. But since they are in different phases, the algorithm processes them sequentially. Within each phase, all three tasks form a chain.

### Phase 7: Combined Location Field

cf-7-1 (deps: `[cf-5-2, cf-6-2]`) -> cf-7-2 (deps: `[cf-7-1]`) -> cf-7-3 (deps: `[cf-7-2]`).

Strict chain. **Always sequential.**

### Phase 8: Final Testing & Validation

**cf-8-1** (deps: `[cf-1-2, cf-2-3, cf-3-3, cf-5-3, cf-6-3, cf-7-3]`): All are last tasks in their respective phases. When all pass, cf-8-1 is eligible. Scan Phase 8:
- cf-8-1: eligible
- cf-8-2: depends on cf-8-1 (pending) -- NOT eligible
- cf-8-3: depends on cf-8-1 (pending) -- NOT eligible
- cf-8-4: depends on cf-8-2 and cf-8-3 (pending) -- NOT eligible

Candidate set: {cf-8-1}. Batch size = 1. **Sequential.**

After cf-8-1 passes:
- cf-8-2: depends on cf-8-1 (passed) -- eligible
- cf-8-3: depends on cf-8-1 (passed) -- eligible
- cf-8-4: depends on cf-8-2 and cf-8-3 (pending) -- NOT eligible

Candidate set: {cf-8-2, cf-8-3}. Batch size = 2. **This is also a parallel batch.**

After cf-8-2 and cf-8-3 pass:
- cf-8-4: depends on cf-8-2 (passed) and cf-8-3 (passed) -- eligible

Candidate set: {cf-8-4}. Batch size = 1. **Sequential.**

### Linear Spec Trace Summary

The brief's claim that compound-fields has "0 parallelizable phases" is inaccurate. Two phases contain fan-out patterns that produce batches of 2:
- **Phase 1**: cf-1-2 and cf-1-3 are both independent after cf-1-1 passes (batch of 2)
- **Phase 8**: cf-8-2 and cf-8-3 are both independent after cf-8-1 passes (batch of 2)

The remaining 6 phases (2, 3, 4, 5, 6, 7) are indeed strict chains that always produce batch size 1 and always run in sequential mode. The SKILL.md's worked example on line 96 correctly limits its "same linear pattern" claim to "Phases 3, 5, 6, and 7" (and Phase 2 by the primary example), which is accurate.

This finding does not invalidate the sequential fallback -- it confirms the algorithm correctly distinguishes between sequential and parallel execution modes based on actual dependency structure.


## 2. Mixed Spec Trace: parallel-worktrees

The parallel-worktrees spec has 24 tasks across 7 phases. Below is a trace showing the mix of parallel and sequential batches.

### Phase 1: Worktree Lifecycle (batch of 4)

All four tasks (pw-1-1, pw-1-2, pw-1-3, pw-1-4) have `dependencies: []`.

When the algorithm identifies pw-1-1 as the next pending task (first by array position), it records Phase 1. It then scans all Phase 1 tasks with status pending and satisfied dependencies:
- pw-1-1: eligible (no deps)
- pw-1-2: eligible (no deps)
- pw-1-3: eligible (no deps)
- pw-1-4: eligible (no deps)

Candidate set: {pw-1-1, pw-1-2, pw-1-3, pw-1-4}. Batch size = 4. **Parallel mode.**

### Phase 2: Dependency Graph Analysis (batch of 1)

Only one task: pw-2-1 (deps: `[]`). Even though it has no dependencies, it is the only task in its phase.

Candidate set: {pw-2-1}. Batch size = 1. **Sequential mode.**

Cross-phase note: pw-2-1 has no dependencies and could theoretically run in parallel with Phase 1 tasks. But the algorithm scopes batch identification to a single phase. Phase 2 only becomes "eligible" after Phase 1 completes (because pw-2-1 is the first pending task by array position only after all Phase 1 tasks pass). Actually, pw-2-1 has no dependencies at all, so it would be eligible as soon as the algorithm looks at it. However, the priority logic finds the first pending task by array position, which would be pw-1-1 (Phase 1) before pw-2-1 (Phase 2). Only after Phase 1 completes does pw-2-1 become the "next pending" task and the algorithm scopes to Phase 2.

Wait -- this requires closer analysis. The priority logic says "Find the first task (by array position) with status: pending whose dependencies all have status: passed or superseded. Prefer tasks in lower phases." Since pw-2-1 has `dependencies: []`, its dependencies are trivially satisfied. pw-2-1 would be identified as a candidate in the very first cycle alongside Phase 1 tasks -- but the algorithm first identifies a single task by array position (pw-1-1, since it comes first), then scopes batch collection to Phase 1. So pw-2-1 is not included in the Phase 1 batch despite being eligible.

This is the correct behavior: the algorithm explicitly scopes batches to a single phase.

### Phase 3: Parallel Dispatch (mixed batches)

Phase 3 tasks and their dependencies:
- pw-3-1: deps `[pw-1-1, pw-1-2, pw-1-3, pw-1-4, pw-2-1]` -- all Phase 1 + Phase 2
- pw-3-2: deps `[pw-2-1]`
- pw-3-3: deps `[pw-2-1]`
- pw-3-4: deps `[pw-1-3, pw-1-4]`
- pw-3-5: deps `[pw-3-1]` -- intra-phase dependency

When Phase 1 and Phase 2 are all passed, the algorithm identifies the first pending task. Assuming all Phase 1 and Phase 2 tasks passed, scan Phase 3:
- pw-3-1: all 5 deps passed -- eligible
- pw-3-2: pw-2-1 passed -- eligible
- pw-3-3: pw-2-1 passed -- eligible
- pw-3-4: pw-1-3 and pw-1-4 passed -- eligible
- pw-3-5: pw-3-1 is pending -- NOT eligible

Candidate set: {pw-3-1, pw-3-2, pw-3-3, pw-3-4}. Batch size = 4. **Parallel mode.**

After this batch completes (assuming all pass):
- pw-3-5: pw-3-1 is now passed -- eligible
- No other Phase 3 tasks remaining (all passed)

Candidate set: {pw-3-5}. Batch size = 1. **Sequential mode.** This runs via the intra-phase continuation rule before the phase boundary stop.

### Phase 4: Multi-Site Docker (mixed batches)

Phase 4 tasks and their dependencies:
- pw-4-1: deps `[pw-1-1]`
- pw-4-2: deps `[pw-4-1]` -- intra-phase
- pw-4-3: deps `[pw-4-1]` -- intra-phase
- pw-4-4: deps `[pw-4-1]` -- intra-phase
- pw-4-5: deps `[pw-4-3, pw-4-4]` -- intra-phase
- pw-4-6: deps `[pw-4-1]` -- intra-phase

When Phase 3 is complete and pw-1-1 is passed, scan Phase 4:
- pw-4-1: pw-1-1 passed -- eligible
- pw-4-2: pw-4-1 pending -- NOT eligible
- pw-4-3: pw-4-1 pending -- NOT eligible
- pw-4-4: pw-4-1 pending -- NOT eligible
- pw-4-5: pw-4-3 and pw-4-4 pending -- NOT eligible
- pw-4-6: pw-4-1 pending -- NOT eligible

Candidate set: {pw-4-1}. Batch size = 1. **Sequential mode.**

After pw-4-1 passes:
- pw-4-2: pw-4-1 passed -- eligible
- pw-4-3: pw-4-1 passed -- eligible
- pw-4-4: pw-4-1 passed -- eligible
- pw-4-5: pw-4-3 pending -- NOT eligible
- pw-4-6: pw-4-1 passed -- eligible

Candidate set: {pw-4-2, pw-4-3, pw-4-4, pw-4-6}. Batch size = 4. **Parallel mode.**

After that batch completes (all pass):
- pw-4-5: pw-4-3 and pw-4-4 both passed -- eligible

Candidate set: {pw-4-5}. Batch size = 1. **Sequential mode.**

### Phases 5-7 (abbreviated)

Phase 5 has 2 tasks (pw-5-1 and pw-5-2), both depend on pw-3-1 but pw-5-2 also depends on pw-3-4. Both deps satisfied after Phase 3 completes. Batch of 2: **parallel mode.**

Phase 6 has 3 tasks: pw-6-1 (deps: pw-4-5, pw-4-6, pw-5-1), pw-6-2 (deps: pw-6-1), pw-6-3 (deps: pw-6-1). After pw-6-1 passes, pw-6-2 and pw-6-3 form a batch of 2: **parallel mode.**

Phase 7 has 3 tasks: pw-7-1 (deps: pw-5-2, pw-6-2, pw-6-3), pw-7-2 (deps: pw-3-5), pw-7-3 (deps: pw-5-1, pw-5-2). When all deps are satisfied, the first pending task is pw-7-1. Scan Phase 7:
- pw-7-1: all deps passed -- eligible
- pw-7-2: pw-3-5 passed -- eligible
- pw-7-3: pw-5-1 and pw-5-2 passed -- eligible

Candidate set: {pw-7-1, pw-7-2, pw-7-3}. Batch size = 3. **Parallel mode.**

### Mixed Spec Summary

The parallel-worktrees spec demonstrates the algorithm correctly producing both sequential (batch=1) and parallel (batch>1) results depending on the dependency structure within each phase. Phases with fan-out patterns produce parallel batches; phases with strict chains or single tasks produce sequential execution.


## 3. Code Path Verification

The SKILL.md is structured into clearly separated sections. The sequential code path and the parallel code path are independent.

### Sequential path (Steps 1-8 in "Execution Sequence")

Lines 98-279 define the sequential execution flow:
- Step 1: Spawn coding agent (line 126)
- Step 2: Spawn validation agent (line 138)
- Step 3: Spawn browser-testing agent (line 148)
- Step 4: Handle failures with retry loop (line 166)
- Step 5: Spawn documentation agent (line 180)
- Step 6: Spawn diagrams agent (line 200)
- Step 7: Execute git commit (line 225)
- Step 8: Display structured result (line 244)

None of these steps reference:
- Worktree paths or working directories
- The worktree-setup, worktree-merge, worktree-cleanup, or worktree-registry scripts
- The registry file (`.registry.json`)
- Branch creation (`praxis/task-*`)
- The `worktree-merge.sh` rebase flow
- Post-merge validation

The sequential path commits directly on the current branch with `git add -A && git commit` (line 232). There is no rebase step, no cross-task validation, and no cleanup phase.

### Parallel path (Steps 1-14 in "Parallel Execution Mode")

Lines 281-576 define the parallel execution flow. This section begins with the explicit gate on line 283: "When the Parallel Batch Identification step produces a batch of more than 1 task."

The parallel path uses worktree-specific operations:
- Step 1: `worktree-setup.sh` (line 292)
- Step 2: `worktree-registry.sh` (line 303)
- Step 3: Browser site provisioning (line 317)
- Step 9: Commit in worktrees (line 417)
- Step 10: Sequential rebase via `worktree-merge.sh` (line 432)
- Step 13: Cleanup via `worktree-cleanup.sh` and registry clear (line 539)

### Independence confirmation

The two paths share no state:
- Sequential mode never creates worktrees, registry entries, or task branches
- Sequential mode commits directly to the current branch; parallel mode commits to task branches and rebases
- Sequential mode's documentation agent updates `progress/index.yaml` as part of its normal flow; parallel mode's orchestrator updates it centrally (Step 12, line 522) to avoid conflicts
- The "Parallel Batch Identification" section (lines 63-96) acts as the decision gate: candidate set size > 1 enters parallel mode, size = 1 enters sequential mode (line 82-83)

The only shared element is the Continuation Logic (lines 647-679), which handles both modes but with mode-aware counting: "A sequential task adds 1 to the count. A parallel batch of N tasks adds N to the count." (line 653).

**Verdict: The sequential and parallel code paths are completely independent. No worktree references, registry operations, or parallel-specific logic leaks into the sequential flow.**


## 4. Pause Threshold Verification

The pause threshold is defined at line 653:

> "Maintain a running count of tasks completed in the current conversation session. A sequential task adds 1 to the count. A parallel batch of N tasks adds N to the count. The threshold is 5: when the running count reaches or exceeds 5, trigger a pause."

### Sequential counting

In sequential mode, each completed task adds 1 to the running count. After 5 individual tasks, the threshold is reached. This is identical to the pre-parallel behavior -- the only change is the explicit mention that a "parallel batch of N tasks adds N" which is a new clause but does not alter the sequential counting logic.

### Parallel counting

A parallel batch of 3 tasks adds 3 to the running count. If a previous sequential task already contributed 1, and then a parallel batch of 4 runs, the running count becomes 5 and triggers a pause. This ensures that the total work volume (not just the number of cycles) drives the pause decision.

### Evaluation rule ordering (lines 657-664)

The rules are evaluated in order:
1. Blocking condition (failure_count >= 3 or requires_human_review)
2. All tasks complete
3. Intra-phase continuation (parallel mode only)
4. Phase boundary
5. Pause threshold (running count >= 5)
6. Otherwise: continue

For sequential mode, rule 3 (intra-phase continuation) only applies to parallel mode. A sequential task completing within a phase does not trigger intra-phase continuation scanning -- it proceeds directly to rule 4 (phase boundary) or rule 5 (pause threshold). This is correct because in sequential mode, the batch identification runs fresh at the top of each cycle ("Return to Session Start: Context Triage and repeat the full sequence for the next task" -- line 664).

### Verification result

The pause threshold counting is mode-aware but functionally equivalent for sequential execution. Each sequential task adds exactly 1, matching pre-parallel behavior. The threshold of 5 is shared across both modes.

**Verdict: Pause threshold counting works identically for sequential tasks. The parallel batch counting clause is additive and does not alter sequential behavior.**


## 5. Sequential Fallback in Parallel Mode

Line 285 defines an explicit sequential fallback within parallel mode itself:

> "Sequential fallback: If the user opts out of parallel execution, or if the worktree infrastructure is unavailable (scripts missing, git worktree not supported), fall back to sequential mode. Process each task in the batch one at a time using the standard Execution Sequence described above."

This ensures that even when a batch of > 1 is identified, the system can gracefully degrade to sequential processing. The fallback uses "the standard Execution Sequence described above" (Steps 1-8), which are the same sequential steps verified in section 3 above.


## 6. Conclusion

### Sequential fallback is verified as equivalent to pre-parallel behavior

The sequential execution path (SKILL.md Steps 1-8 in "Execution Sequence") is completely independent of the Parallel Execution Mode section. When the batch identification algorithm produces a candidate set of exactly 1 task, the system follows the identical code path it would have followed before parallel worktrees were implemented:

- No worktrees are created
- No registry operations occur
- No branches are created for tasks
- No rebase or merge steps are needed
- The commit happens directly on the current branch
- Documentation agents update progress normally
- The structured result display is unchanged
- The pause threshold counting adds 1 per task, matching pre-parallel behavior

### Finding: compound-fields is not fully linear

The brief's claim that compound-fields has "0 parallelizable phases" is inaccurate. Phase 1 (cf-1-2 and cf-1-3 after cf-1-1) and Phase 8 (cf-8-2 and cf-8-3 after cf-8-1) both contain fan-out patterns that produce batches of 2. The remaining 6 phases are indeed strict linear chains. This does not affect the verification conclusion since those linear phases correctly produce batch size 1 and run sequentially, but it means compound-fields is not a pure example of a "0 parallelizable phases" spec.

### Edge cases considered

1. **Cross-phase independence**: Tasks like cf-4-1 (no deps) and cf-2-1 (deps: cf-1-1) could theoretically run in parallel across phases, but the algorithm correctly scopes batch identification to a single phase. This is by design and prevents complex cross-phase interaction issues.

2. **Intra-phase continuation rule**: Only applies when there are remaining eligible tasks after a batch completes within the same phase. For sequential tasks, the standard "otherwise continue" rule at line 664 handles progression to the next task without needing the intra-phase continuation logic.

3. **Empty dependency arrays**: Tasks with `dependencies: []` have trivially satisfied dependencies and are always eligible. The algorithm handles these correctly in both batch identification (they contribute to the candidate set) and sequential priority logic (they are immediately eligible).

4. **Retry candidates bypass batching**: The priority logic explicitly handles retry candidates (status: failed, failure_count < 3) before batch identification runs. Retries are always processed individually, never batched. This is consistent with pre-parallel behavior.

**Overall verdict: PASS. The sequential fallback is verified as functionally equivalent to pre-parallel behavior. No regressions or concerns identified in the sequential code path.**
