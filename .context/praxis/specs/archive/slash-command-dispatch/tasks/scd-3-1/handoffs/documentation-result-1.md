session_file: .context/praxis/specs/slash-command-dispatch/progress/session-008.md
session_number: 8
commit_message: |
  [scd-3-1]: chore - Sweep praxis docs for stale slash-command references

  Rewrote all 65 backtick-anchored bare slash-command references across five
  in-scope praxis documentation and diagram files to their namespaced form
  (/praxis <route>). Updated files: getting-started.md (11 refs), 
  skills-reference.md (19 refs), troubleshooting.md (32 refs), 
  philosophy-guide.md (2 refs), orchestrator-control-flow.md (1 ref).
  
  Changes are purely mechanical — no prose reflow, no section reordering.
  Post-sweep verification confirmed zero bare-form references remain and
  all namespaced counts match pre-sweep baseline exactly. Confounder at
  orchestrator-control-flow.md:174 (design-rationale negation "No /review
  suggestion") was left unchanged per investigative review.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 0
  actions: []
audit_summary: null
