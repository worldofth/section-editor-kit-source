session_file: .claude/specs/config-editor-fixes/progress/session-012.md
session_number: 12
commit_message: |
  [cef-4-4]: fix - Stabilise select.options key ordering on save

  The transformer's select case now appends options before display/searchable/
  multiple, matching the canonical authoring order in showcase.yaml. Resolves
  SD-1 (fontSize select keys reordered on round-trip) from the Phase 3 audit.

  The generator applied fix-all-errors discipline to inspect sibling cases
  (radio, checkbox, button-group, color, icon, block-padding, link) for the
  same structural ordering issue. Only select had a confirmed mismatch between
  PHP output and authoring convention.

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
