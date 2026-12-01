## Session 39 - 2026-03-19T10:33:07Z

### Task: pv2-7-5 - Create orchestrator control flow diagram
**Status**: passed
**Complexity**: 1hr

### What was done

Created the orchestrator control flow diagram at `.claude/diagrams/praxis/orchestrator-control-flow.md`, a comprehensive Mermaid flowchart that maps the entire `/work-next` decision tree from session startup through task completion. The diagram weighs in at approximately 17k and is organized into seven subgraphs: Session Start Triage (stale worktree detection and cleanup), Task Priority Evaluation (retry candidates, blocked tasks, pending selection, completion detection), Execution Mode Decision (parallel eligibility checks), Sequential Pipeline Execution with a nested Per-Step Processing sub-flow, Sequential Task Completion, Parallel Execution Mode with four nested subgraphs covering worktree setup and per-task pipelines, and Continuation Logic for chaining additional tasks.

Every branching point uses decision diamonds with labeled edges. Error recovery paths are shown inline at each failure point: merge conflicts and post-merge validation failures route to STOP nodes that require human intervention, while worktree setup failures fall back gracefully to sequential mode. The diagram uses color-coded styling to visually distinguish different node types (start/stop, decisions, actions, error states).

The file follows the standard diagram format with YAML frontmatter including title, type, status, creation date, spec reference, and changelog.

### Decisions Made

The diagram was created as a prescriptive reference (status: prescriptive in frontmatter) rather than descriptive, since it maps the intended control flow as defined in the work-next skill rather than observed behavior. This aligns with how the other Phase 7 diagrams are structured.

### Validations

No validations defined for this task. Diagram creation is a documentation-only deliverable verified through structural inspection.

### Next action

The remaining Phase 7 diagram tasks (pv2-7-1 through pv2-7-4) can proceed in parallel. Once all five Phase 7 tasks pass, Phase 8 consolidation and cutover becomes unblocked starting with pv2-8-1.

---
