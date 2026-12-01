agent_step: generator
predecessor_reads:
  - task_id: "mwpr-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Iteration 2 was the latest passing handoff, identified via ls of the handoffs directory. Read to confirm disjoint surface — predecessor touched SKILL.md and orchestrator-control-flow.md only; no overlap with lessons corpus or audit categories. Deviations (COUNT_ELIGIBLE removal, SC6-M1 Continuation Logic edit) are scoped to the diagram/SKILL surface. Zero integration risk confirmed."
tool_friction:
  - pattern: "Cross-grep sanity gate returned unexpected substring matches"
    detail: "Check 8 returned 2 hits in .context/praxis/lessons/ for 'parallel-mode-debt'. Both were substring matches on variant lesson names (parallel-mode-debt-generator-auto-commit in agent-git-discipline.md and parallel-mode-debt-vitest-globs in handoff-runtime-read.md), not references to the deleted lesson. Required reading the specific matched lines to confirm Archive classification before recording in Acceptance Reasoning."
    count: 1
clean_runs:
  - "All four rm/Edit calls matched byte-for-byte on first attempt — no anchor drift, no retry needed."
  - "Reverse-order sub-edits 3a → 3b → 3c landed cleanly; subsequent anchors were stable after each sub-edit as predicted."
  - "fixture-isolation-for-round-trip-tests pre-validation returned expected counts (2 index.yaml matches, project-historical framing confirmed in first 20 lines of detail file)."
  - "Predecessor runtime-read (mwpr-4-1 generator-result-2.md) confirmed disjoint surface in a single Read — no multi-iteration carry-forward complication."
suggestions:
  - "For lesson-deletion tasks, the cross-grep gate should explicitly note that substring matches on variant/predecessor lesson names (with suffixes like -generator-auto-commit or -vitest-globs) are expected Archive hits, not Live references. Adding a 'substring match classification' callout to the lesson-deletion-checklist.md template would prevent the brief pause required to verify each hit's Archive status."
  - "The reverse-order discipline rationale in the checklist is clear and correct. No template change needed there. The intra-file analogue to handoff-runtime-read is well-documented and worked as described."
  - "The delete-then-edit-index pattern (inverse of the canonical write-then-edit) is not explicitly documented in the skill-implementation.md template. A note in the template's Pre-authoring Checks section identifying this as a variant for lesson-deletion tasks would help future generators immediately recognise the pattern without deriving it from the task prompt alone."
