## Session 25 - 2026-03-07T20:10:00Z DEVIATION SESSION

### Task: pw-7-2 - Sequential fallback verification
**Status**: passed
**Complexity**: 15min

### What was done

A comprehensive verification report was written at `tasks/pw-7-2-verification.md` that traces through the Parallel Batch Identification algorithm with two real specs to confirm that sequential fallback works identically to pre-parallel behavior. The report covers six sections: a linear spec trace using compound-fields, a mixed spec trace using parallel-worktrees itself, code path independence verification between the sequential and parallel execution modes in SKILL.md, pause threshold counting verification, sequential fallback within parallel mode (the explicit graceful degradation clause), and a conclusion summarizing findings.

The compound-fields trace walks through all 8 phases step by step, identifying which tasks become eligible at each point and computing candidate set sizes. The parallel-worktrees trace does the same for all 7 phases, showing the interleaving of sequential and parallel batches as dependency fan-outs appear and collapse. The code path verification confirms that Steps 1-8 of the Execution Sequence contain no references to worktrees, registries, task branches, or rebase operations, and that Steps 1-14 of the Parallel Execution Mode are gated behind a batch size > 1 check. The pause threshold section confirms that sequential counting adds 1 per task (unchanged from pre-parallel behavior) while parallel counting adds N per batch, with the shared threshold of 5.

### Deviations from Plan

**Expected approach:**
The brief stated compound-fields has "0 parallelizable phases" and "every phase linear," making it a clean example of a spec that would never enter parallel mode.

**Reality required:**
Analysis revealed that compound-fields Phase 1 contains a fan-out from cf-1-1 to both cf-1-2 and cf-1-3 (producing a batch of 2), and Phase 8 contains a fan-out from cf-8-1 to both cf-8-2 and cf-8-3 (also a batch of 2). Only 6 of the 8 phases are strict linear chains.

**Why the deviation:**
The brief's characterization was based on a high-level assessment rather than a rigorous trace through the algorithm. When the verification actually walked through dependency resolution step by step, it uncovered that two phases have fan-out patterns that produce parallel-eligible batches.

**What assumption was wrong:**
The assumption that compound-fields would serve as a pure "always sequential" example. While most of its phases are indeed linear chains, the spec is not a zero-parallelism example.

**What this teaches us:**
Verification tasks that trace through algorithms against real data surface inaccuracies in planning documents. The brief's example was directionally correct (compound-fields is mostly sequential) but factually wrong in its absolute claim. This underscores why the algorithm traces against real dependency graphs rather than relying on verbal descriptions of spec structure.

**Impact on remaining tasks:**
None. The finding does not affect the sequential fallback's correctness. The six linear phases still correctly produce batch size 1 and run sequentially, which is the core claim being verified. The SKILL.md itself was more careful in its wording than the brief and does not need correction.

### Validations
- Type-check: PASS

### Learnings
- The batch identification algorithm correctly scopes to a single phase, which means cross-phase parallelism opportunities (such as compound-fields Phase 4 running alongside Phase 2 or 3) are intentionally unexploited. This is a deliberate design choice that simplifies reasoning about task ordering.
- Retry candidates are always processed individually before batch identification runs, which means retries never enter parallel mode regardless of batch size. This is consistent with pre-parallel behavior and ensures retries get focused attention.

### Next action
- Tasks pw-7-1 (end-to-end parallel pipeline test) and pw-7-3 (polish narration and error messages) are the remaining Phase 7 tasks. All three Phase 7 tasks share no intra-phase dependencies and could run as a parallel batch of 3.

---
