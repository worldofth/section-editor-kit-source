---
session_file: ".context/praxis/specs/wordpress-integrations/progress/session-018.md"
session_number: 18
commit_message: |
  [wpi-6-1]: chore - Add wordpress-shortcodes feature group + SHORTCODE_FIELD flag
  
  Introduce a new wordpress-shortcodes feature group containing the
  shortcode field. Premium build enables the group; free build disables
  it. The Vite feature-flags plugin will emit __FEATURE_FIELD_SHORTCODE__
  in premium builds and the runtime feature-flags.json manifest reflects
  both profiles correctly.
  
  This task is pure flag-plumbing — no source code consumer exists yet.
  The TypeScript ambient declaration, FieldRenderer lazy registry entry,
  and shortcode.yaml field-type config all land in wpi-6-3 alongside the
  first source-code reference to the flag.
  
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
diagram_updates: null
audit_summary: null
assumption_log_audit: |
  Assumption A4 ("Premium feature-flag system gates new field types the same way existing premium fields are gated") was considered. Current status: Pending. This task does NOT validate A4. Rationale: wpi-6-1 introduces the flag plumbing but does not yet exercise it via a field-component consumer. A4 will be evaluated on wpi-6-3 close when the field component lands and the gate is exercised end-to-end in source code.
