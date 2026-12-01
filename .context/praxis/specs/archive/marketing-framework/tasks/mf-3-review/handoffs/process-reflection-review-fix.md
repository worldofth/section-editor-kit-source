agent_step: review-fix
predecessor_reads:
  - task_id: "mf-3-review"
    handoff: "handoffs/review-result-1.md"
    notes: "review handoff — M1 finding text, L1 lesson-summary recommendation, T1 template recommendation with the measurement.md origin story that grounds the register"
  - task_id: "mf-3-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing scoping — Decision 1 (fix M1 now, edit authority granted), Decision 2 (lessons: approve), Decision 3 (templates: approve); A2 ratification routes to documentation step, not here"
  - task_id: "mf-2-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "read for the established review-fix handoff format/style (Findings Addressed / Deferred / Lesson Changes / Template Catalogue Changes / Validation / Intended Commit) so this handoff matched the spec's precedent"
tool_friction:
  - pattern: "Lesson detail file not found by first fd guess"
    detail: "fd 'cross-category-schema-parity' returned nothing because the lessons live under .context/praxis/lessons/ (not a globbed name pattern that matched); resolved by rg -l for the lesson id and fd -H -t d lessons, which located the directory immediately."
    count: 1
clean_runs:
  - "Parallel Read of the two context handoffs + base template + process-reflection template in one batch — all resolved first try, no re-reads."
  - "Edit of measurement.md line 7 — unique old_string matched on the first attempt; no Read-back needed."
  - "Verification greps (M1 consistency, kpis.yaml reader check, marker-convention count, YAML safe_load) all ran clean in single batched Bash calls."
suggestions:
  - "The review-fix prompt (or CLAUDE.md pointers) could name the lessons directory path (.context/praxis/lessons/) explicitly alongside the two-step write/edit discipline already documented — it would save the one directory-discovery step when a lesson change is in scope."
