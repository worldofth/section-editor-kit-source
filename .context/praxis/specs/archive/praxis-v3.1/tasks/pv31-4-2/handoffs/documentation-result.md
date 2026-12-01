session_file: .claude/specs/praxis-v3.1/progress/session-013.md
session_number: 13
commit_message: |
  [pv31-4-2]: fix - Add Step 3b to create-next-task skill for evaluator and documentation prompt authoring

  The Core Flow in create-next-task SKILL.md had clear instructions for authoring the generator prompt (Step 3) but left the evaluator and documentation prompts implicit. The evaluator identified that while the "Output Files Per Task" section required both files, agents had no step-by-step guidance on how to create them.

  Added Step 3b — Write the Evaluator and Documentation Prompts immediately after Step 3. The evaluator prompt requires copying the canonical template verbatim. The documentation prompt requires reading both template variants (standard.md and deviation.md) then choosing based on task nature and generator latitude. The fix is surgical: Step 3b plugs the gap without restructuring the existing flow.

  This is a retry after evaluator feedback revealed the missing gap in the initial implementation.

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
