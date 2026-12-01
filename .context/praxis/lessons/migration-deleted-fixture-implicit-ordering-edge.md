# Migration that deletes a fixture creates an implicit ordering edge among siblings sharing a full-suite gate

**What we learned**: When a foundational task removes or relocates a fixture that a *sibling* task's committed test reads, and multiple siblings' validations run the **shared full test suite** (not just their own file), the sibling that owns the fix to that broken test becomes an implicit predecessor of every other sibling — even though the task DAG shows them all merely depending on the foundational task and therefore parallel-eligible.

**Origin story**: In `frontend-flow-restructure` Phase 1, ffr-1-1's Astro migration deleted `playground/website/home/variant-a.html`, which `design-motion.test.ts` (ffr-1-4's file) reads — reddening the suite at HEAD. ffr-1-2 and ffr-1-4 both depend only on ffr-1-1 (parallel-eligible per the DAG), but ffr-1-2's validations run the whole `scripts/` suite, so ffr-1-2 could not PASS until ffr-1-4 (the `design-motion.test.ts` owner) landed. The ffr-1-2 iteration-1 evaluator correctly refused to pass with `baseline:true`, diagnosed the red as owned by sibling ffr-1-4 via a `git stash` A/B against HEAD, and handed the orchestrator a three-option in-pipeline blocker (widen boundaries / resequence / accept the iterate-wall). The human chose resequence: ffr-1-4 was run ahead, and ffr-1-2 passed on iteration 2.

**When it applies**:
- A foundational/migration task deletes, moves, or renames a fixture that a sibling task's already-committed test consumes.
- Sibling tasks' validation gates run a shared full suite rather than only their own new/changed test files.
- The task DAG models the siblings as depending only on the foundational task (parallel-eligible), with no edge to the sibling that owns the affected test.

**Counter-examples**:
- If each sibling's gate runs only its own test file (not the shared suite), the red stays contained to the owning task and no cross-sibling ordering edge is induced.
- If the migration task itself repairs (or re-points) the fixture in the same commit, no sibling inherits the red and no implicit edge exists.
- This is the *preventive* complement to the *detective* weight-5 lessons `test-failures-never-out-of-scope` and `out-of-scope-validation`: those correctly force the blocked sibling to iterate/fail rather than pass a pre-existing red, but neither tells the task-author to add the ordering edge up front. Mitigation at task-creation time: (a) sequence the test-owning rework first, (b) scope the fixture-fix into the migration task, or (c) record the implicit edge explicitly in the DAG.

**Validation**: One instance so far — `frontend-flow-restructure` Phase 1 (ffr-1-1 migration → ffr-1-2 blocked on ffr-1-4), surfaced by the Phase 1 review as a resequencing-event process finding and approved as a lesson at the human-decision gate.
