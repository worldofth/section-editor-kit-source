---
session_file: .context/praxis/specs/audit-remediation/progress/session-001.md
session_number: 1
commit_message: |
  [ar-1-1]: chore - Uniform execFileSync conversion + lesson folding

  Converted every execSync docker-exec call across both premium e2e specs
  to execFileSync with arguments passed as an array. Decoupled container
  names from hardcoded literals to a shared docker-config.ts source of
  truth. Folded lessons: promoted subprocess-injection-via-args-array to
  weight 3 with explicit partial-application prohibition; added
  test-docker-exec-discipline lesson for test-setup container-name
  discipline and synchronous-API rationale.

  Co-Authored-By: {orchestrator will substitute}
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null
audit_summary: null
assumption_log_audit: |
  Assumption Log rows (A1–A4) were considered. A1 and A2 resolve in
  Phase 5's dual-build sweep (out of scope for ar-1-1). A3 resolves in
  Phase 2's per-field Vitest (out of scope). A4 resolves at cross-spec
  scheduling (out of scope). No AVL rows were in scope for ar-1-1.
  No changes made to AVL.
