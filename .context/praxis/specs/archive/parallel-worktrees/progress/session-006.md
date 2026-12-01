## Session 6 - 2026-03-07T19:30:00Z DEVIATION SESSION

### Task: pw-2-1 - Document batch identification algorithm in work-next
**Status**: passed
**Complexity**: 1hr

### What was done

Added a new "Parallel Batch Identification" section to `.claude/skills/work-next/SKILL.md`, positioned after the "Session Start: Context Triage" section and before "Brief-Building". This is the first Phase 2 task, which focuses on dependency graph analysis and establishing the conceptual foundation for parallel dispatch.

The documentation describes a 3-step algorithm that work-next follows after identifying the next pending task: note the phase of that task, collect all eligible tasks in the same phase whose dependencies are fully satisfied, and then decide whether to enter parallel mode (batch > 1) or sequential mode (batch = 1). The section also documents key rules around dependency satisfaction semantics (`passed` or `superseded`), retry exclusion from batching, and how intra-phase dependencies create mixed parallelizable/sequential behavior within a single phase.

Three worked examples ground the algorithm in real data from completed specs: wordpress-fields Phase 5 demonstrating a batch of 4, undo-redo Phase 6 showing a batch of 2 followed by a sequential tail, and compound-fields Phase 2 illustrating a strict chain that always produces batches of 1.

Files changed:
- `.claude/skills/work-next/SKILL.md` (33 lines added)

### Deviations from Plan

**Expected approach:**
The task brief provided two example datasets that the coding agent was expected to use verbatim. Specifically: (1) wordpress-fields Phase 5 was described as having all four tasks depend on wf-4-4, and (2) compound-fields was described as having every phase be linear with a batch of 1 always.

**Reality required:**
The coding agent verified the examples against the actual completed spec data and found discrepancies. For wordpress-fields Phase 5, each task actually has different dependencies (wf-4-1/wf-4-2/wf-4-3 for three of them, and wf-2-5/wf-2-4 for the fourth), not a shared dependency on wf-4-4. The end result is still a batch of 4, but the dependency structure is more nuanced. For compound-fields, Phases 1 and 8 actually have batches of 2, contradicting the brief's claim that every phase is always a batch of 1. The agent used Phase 2 as the specific linear example instead.

**Why the deviation:**
The brief's example data was approximate rather than precise. Since the documentation serves as a reference for future algorithm implementations, accuracy in the worked examples is essential. Incorrect dependency references would be misleading to anyone verifying behavior against historical data.

**What assumption was wrong:**
The brief author likely constructed the examples from memory rather than cross-referencing the actual task index files. The overall algorithmic behavior described was correct; only the specific dependency details were inaccurate.

**What this teaches us:**
When briefs contain worked examples drawn from historical data, the coding agent should always verify against the source files rather than trusting the brief's data verbatim. The corrections here were minor (same batch sizes, just different dependency names), but in a more complex case, unverified example data could lead to documentation that contradicts reality.

**Impact on remaining tasks:**
None. The corrections improve accuracy without changing the algorithm or its behavior. Downstream tasks (pw-3-1 through pw-3-5) that build on this documentation will benefit from having correct example data to reference.

### Validations
- Type-check: PASS

### Learnings
- The batch identification algorithm is positioned as a pure analysis step with no side effects: it produces a set of task IDs, and the dispatch mechanism (Phase 3) decides what to do with them. This clean separation means Phase 2 documentation stands alone without depending on worktree infrastructure.
- Intra-phase dependencies are the key differentiator between parallelizable and sequential phases. The undo-redo Phase 6 example nicely illustrates how a single phase can have both modes across successive cycles.

### Next action
- Remaining Phase 2 has no other tasks (pw-2-1 is the only task in Phase 2), so phase 2 is complete. Phase 3 tasks pw-3-2, pw-3-3, and pw-3-4 become eligible next (they depend on pw-2-1 and/or Phase 1 tasks, all now passed). pw-3-1 also depends on pw-2-1 plus all Phase 1 tasks, so it too becomes eligible.

---
