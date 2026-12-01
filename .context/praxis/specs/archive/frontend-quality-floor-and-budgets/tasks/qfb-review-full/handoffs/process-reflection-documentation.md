agent_step: documentation
predecessor_reads:
  - task_id: "qfb-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "Load-bearing for the Appendix C AC table and Appendix E AVL disposition, reproduced verbatim into the closure session per the review-specific documentation template."
  - task_id: "qfb-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Load-bearing for the three-gate decision record (REQUEST_CHANGES on L1; Approve on lessons and templates) and the routing note that fed the single review-fix step."
  - task_id: "qfb-review-full"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Load-bearing for the applied-vs-no-op disposition table and the gate re-validation results after remediation."
tool_friction:
  - pattern: "Diagram-flip ownership ambiguity between two closely-named tasks"
    detail: "The review report and human-decision handoff both describe the flip as performed by 'qfb-final (DOCUMENTATION)', but the actual task-index has two distinct downstream entries — qfb-review-full (this task, whose documentation prompt.md explicitly says 'this step OWNS it') and a separate qfb-final task (spec completion / active-to-completed move). Resolved by trusting the task-specific prompt.md and the top-level orchestrator instructions over the review report's looser phrasing, since prompt.md is the authoritative binding for this step and unambiguously assigns the flip here. No retry was needed, but the mismatch cost a re-read of prompt.md against the review text to confirm the resolution before acting."
    count: 1
  - pattern: "Spec-local diagram mirror content drift"
    detail: "The spec-local architecture/frontend-quality-floor-flow.md mirror is not a byte-identical copy of the shared root — it carries a different title, a different mermaid graph (more granular, with additional nodes), and had not picked up the shared root's Phase-5 changelog entry (stayed at updated: 2026-08-07 while the shared root was at 2026-08-09). Required reading both files in full before flipping, rather than assuming a trivial copy."
    count: 1
clean_runs:
  - "All required context handoffs (review-result-1.md, human-decision-result-1.md, review-fix-result-1.md, reviews/full-spec-review.md, progress/index.yaml) were present at the expected paths on first read, no retries."
  - "tasks/index.yaml edits (top-level current_phase/next_task, qfb-review-full status) applied cleanly via targeted Edit calls against unique anchor strings — no re-reads needed after the initial full read."
  - "Coordination-note sweep (rg -n 'COORDINATION-NOTE \\(open\\)' progress tasks) ran once and returned an unambiguous zero-live-marker result, matching the qfb-4-review and qfb-6-review sweeps already on record."
suggestions:
  - "Where a review-report or human-decision handoff attributes an action to a task ID (e.g. 'qfb-final performs the flip'), and that task ID differs from the current task ID even loosely, the documentation-step prompt template should say explicitly that the task's own prompt.md binding wins over prose in upstream handoffs — this would remove the need to independently reconcile the two on every closure review."
