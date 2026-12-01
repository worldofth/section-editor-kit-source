```yaml
session_file: .context/praxis/specs/slash-command-dispatch/progress/session-006.md
session_number: 6
commit_message: |
  [scd-2-3]: refactor - Rewrite routes.md openings for slash-command dispatch

  Rewrite the opening paragraphs of .frameworks/praxis/routes.md and
  .frameworks/discovery/routes.md to remove the
  ".frameworks/README.md has pointed here" cross-references and name
  the /praxis and /discovery dispatch surfaces instead. The two
  files' opening paragraphs were authored in lockstep and remain
  byte-symmetric except at the framework-name substitution
  locations. The line-5 "Route files are lazily loaded" convention
  and the catalogue bodies below survive verbatim in both files.

  Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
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
assumption_log_audit:
  a2_status_change: "Pending → Confirmed"
  a2_evidence: "scd-2-3 generator + evaluator cross-source byte-symmetric parity audit + verbatim grep for 'Route files are lazily loaded' returning exactly two hits."
  a2_reasoning: "The lockstep edit landed cleanly. Both files' opening paragraphs were rewritten identically (except for substitution-table tokens: 'praxis' ↔ 'discovery' and '/praxis <route>' ↔ '/discovery <route>'). The line-5 sentence survives unchanged in both files. No residual 'pointed here' vocabulary. The deliverable IS the line-3 rewrite, and the surviving line-5 + catalogue body confirms the rest of each file survived."
  a4_status: "Remains Pending"
  a4_reasoning: "Partial evidence collected — scd-2-1, scd-2-2, and scd-2-3 collectively addressed all three load-bearing protocol references without surfacing additional dependencies. Full validation surface is the end-of-Phase-2 behavioural re-test (Phase 2 review task scd-2-review), which has not yet run."
  a1_a3_a5_status: "No change — Phase 1 bound; left at whatever state Phase 1 set them to."
```
