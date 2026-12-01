```yaml
session_file: .claude/specs/praxis-v3.1/progress/session-024.md
session_number: 24
commit_message: |
  [pv31-7-4]: chore - Update review-fix template to handle three categories of approved changes
  
  Aligned the review-fix template with the three-decision structure established in human-decision.md. The template now explicitly handles three coordinate categories: code fixes, lesson changes, and template catalogue updates.
  
  Updated context loading to parse "Template Catalogue Recommendations" from review reports. Expanded Step 2 scoping dialogue with three labelled category groups, each with explicit scope options. The "fix all" directive now unambiguously covers all three categories at all severity levels. Updated Step 3 notes to mark lesson changes and template catalogue updates as "always applied inline" since they are metadata edits. Added "Apply Template Catalogue Changes" section in the Inline Execution Path covering pattern additions, modifications, and deprecations. Updated output format sections to use "Template Catalogue Changes Applied" terminology throughout, replacing all residual "process improvement" language.
  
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
