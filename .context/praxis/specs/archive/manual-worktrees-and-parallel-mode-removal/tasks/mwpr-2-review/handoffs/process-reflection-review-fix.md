agent_step: review-fix
predecessor_reads:
  - task_id: "mwpr-2-1"
    handoff: "progress/session-003.md"
    notes: "Lifted D1-D5 deviation descriptions into the tasks/index.yaml deviations array — session-003.md was the load-bearing source for the M1 fix"
  - task_id: "mwpr-2-review"
    handoff: "tasks/mwpr-2-review/handoffs/review-result-1.md"
    notes: "Full review report; parsed all findings by severity and the Section 3 template catalogue recommendations"
  - task_id: "mwpr-2-review"
    handoff: "tasks/mwpr-2-review/handoffs/human-decision-result-1.md"
    notes: "Authoritative scope — followed verbatim; did not re-ask for scoping"
tool_friction:
  - pattern: "Human-decision named wrong filename for L3"
    detail: "Human-decision said L3 fix lives in scripts/worktrees/wp-setup.sh; the actual literal '<APP_URL>' token lives in create-docker.sh (per review report and a fresh rg sweep). Required cross-referencing review report + sweeping the directory to disambiguate before applying the fix."
    count: 1
  - pattern: "Initial rg with HTML entities in pattern returned no matches"
    detail: "First sweep for the literal '<APP_URL>' token used the literal angle brackets but rg's regex parser interpreted them — switched to a direct grep via Bash to confirm location. Should have used rg -F from the start."
    count: 1
clean_runs:
  - "YAML edit for M1 (multi-entry deviations array) landed cleanly on first attempt with Edit tool"
  - "Template edits (4 files, 5 recommendations) all applied via single Edit calls without re-reads"
  - "Bash syntax check (bash -n) and validation suite (type-check, lint, test) all green on first run"
  - "Mechanical verification check from the newly-added documentation/deviation.md Step 4 (rg empty-array sweep + awk task-id map-back) confirmed the M1 fix on first invocation"
suggestions:
  - "Review-fix prompts should expect human-decision filename references to be authoritative on intent but not on exact filename — when in doubt, defer to the review report's file:line citations. Recommend the review-fix template add: 'When human-decision and review report disagree on file path for a named finding, defer to the review report (which is grounded in line-level evidence) and note the disambiguation in the handoff.'"
  - "For sweeps targeting literal tokens with angle brackets or other regex metacharacters, default to rg -F. The evaluator template already names this convention; the review-fix template could echo it once for symmetry."
