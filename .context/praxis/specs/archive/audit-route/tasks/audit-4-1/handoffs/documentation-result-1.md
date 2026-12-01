```yaml
session_file: .context/praxis/specs/audit-route/progress/session-013.md
session_number: 13
commit_message: |
  [audit-4-1]: feat - Phase 3 (finder wave) procedure

  Expands audit-3-1's Phase 3 stub into the full procedure in
  .frameworks/praxis/routes/audit/SKILL.md. Phase 3 dispatches one finder
  subagent per (area, category) pair using templates/generator/audit-finder.md
  with per-area batching (sequential-across-areas, parallel-within-area)
  modelled on work-next's wave-based parallel dispatch discipline. Each
  finder reads its own catalogue entry and runs its own deterministic
  pre-filter; the orchestrator dispatches, verifies handoff existence at
  audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md, and appends
  agents_dispatched entries — never reads handoff content. handoff-runtime-
  read discipline applied for the SKILL.md Edit following audit-3-3.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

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
```
