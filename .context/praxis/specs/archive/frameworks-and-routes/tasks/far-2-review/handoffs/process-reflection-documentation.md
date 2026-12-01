agent_step: documentation

tool_friction:
  - pattern: "Index file structure deduction"
    detail: "Progress index has entry list under 'sessions:', but entry field order is not strict. On first edit, had to infer correct field order (number, timestamp, task_id, task_title, status, type, file, lessons_applied) by reading existing entries rather than relying on YAML schema docs."
    count: 1
  - pattern: "YAML timestamp format validation"
    detail: "Session-004 used ISO format (2026-04-22T00:30:00Z); maintained same format for session-005 without explicit verification. Correct format, but timestamp handling could be clearer in template guidance."
    count: 1

clean_runs:
  - "Read-before-Edit workflow: all Read calls on index files and handoffs before Edit calls; no retry needed."
  - "Task index update: located far-2-review entry by id match; updated status field directly; edit was atomic and precise."
  - "Session file creation: file path was unambiguous; single Write call succeeded without prior context reads needed."
  - "Index field updates: current_phase and next_task updated in single Edit call using unique string patterns; no collision risk."

suggestions:
  - "Provide example YAML entry in progress/index.yaml as inline comment showing all required fields and expected data types to eliminate timestamp-format guessing."
  - "Clarify in CLAUDE.md or .claude/templates/ which session-level fields are required vs. optional (e.g., is 'deviations' field ever used on progress entries?)."
