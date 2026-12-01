---
session_file: .context/praxis/specs/audit-remediation/progress/session-011.md
session_number: 11
commit_message: |
  [ar-5-2]: refactor - narrow confirmed over-scoped type-only exports + author TS-export-discipline lesson

  Narrowed 29 export-keyword drops and deleted 1 value-dead const across 24 source files.
  Dropped export from 29 confirmed over-scoped type-only symbols (Props/Options/Return
  interfaces local to their declaring files). Deleted MULTI_VALUE_ARRAY_TYPES const and
  its false "Shared between" framing. Authored ts-export-visibility-discipline lesson
  documenting the dual-build findReferences sweep, the per-symbol LSP 1-ref edge case
  (LSP 1 ref = declaration only → delete, not narrow), and re-export-line deletion
  discipline. Iter-1 surfaced TS6196 on HistoryState (private dead declaration after
  export drop); iter-2 deleted it (only sound remediation). Lesson amended to document
  the TS6196 edge case. All three gates (type-check, lint, build) pass iter-2.

  Co-Authored-By: {orchestrator will substitute}
task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded:
  - type: technical_constraint
    description: "HistoryState interface deleted (pre-approved by iter-1 evaluator). The interface had 1 LSP ref (declaration only) and zero uses; un-exporting it produced a private dead declaration flagged by TS6196. Deletion is the only sound remediation short of re-exporting the dead interface."
  - type: scope_containment
    description: "editUrl dead field on RowActionsProps remains untouched (out-of-scope data-shape change, not export narrowing)."
diagram_updates: null
avl_audit_note: "No AVL row is in scope for ar-5-2. Assumptions A1 and A2 were validated by ar-5-1's dual-build sweep (verdict table); that validation happened in ar-5-1, not in this task. ar-5-2's export narrowings advance no assumption-validation rows. A3 is Phase 2 (complete); A4 is scheduling (not part of audit-remediation spec's scope). No row changes; no git diff -- spec.md verification needed."
next_task: ar-5-review
