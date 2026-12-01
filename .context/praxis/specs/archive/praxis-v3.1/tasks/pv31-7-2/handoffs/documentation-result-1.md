---
session_file: .claude/specs/praxis-v3.1/progress/session-022.md
session_number: 22
commit_message: |
  [pv31-7-2]: feat - Update phase-review template — add task-creation context, three prominent sections

  Restructured the phase-review template to consume task-creation-result handoffs as a foundational context input, enabling reviewers to compare task author intent against actual execution outcomes. Added a new Task Design Assessment analysis dimension that guides reviewers to evaluate prompt effectiveness, prompt issues, template catalogue usage, and validations accuracy per task.

  Reorganized the report output from six loose sections into three equally prominent sections separated by horizontal dividers: Section 1 (Code Findings, with explicit note that all severities including lows are equally actionable), Section 2 (Lesson Recommendations), and Section 3 (Template Catalogue Recommendations). Embedded the review-fix-all-scope lesson as a standing instruction in the Code Findings section rather than relying on reviewer discipline.

  Updated feedback-loop.md to reflect task-creation handoffs as a distinct data source (six sources total, up from five), with TASK_CREATION node added to the diagram and edges showing data flow from CREATE_TASKS through task-creation handoffs to REVIEW.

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
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .claude/diagrams/praxis/feedback-loop.md
      action: already_updated_by_generator
      reason: "TASK_CREATION node and edges added by generator; Key Points prose updated to reference six data sources. Changes are accurate and aligned with implementation."
