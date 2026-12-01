agent_step: documentation

predecessor_reads:
  - task_id: wpi-review-full
    handoff: "handoffs/review-result-1.md"
    notes: "Review report; read in sections due to 33K token size; executive summary + findings overview + appendices used; full Section 2 lesson-recommendations table read for scope"
  - task_id: wpi-review-full
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Human decision verdicts for each decision gate; routing notes for review-fix eligibility; read in single pass"
  - task_id: wpi-review-full
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Review-fix execution summary; file list, verification results, discrepancies section; single pass"
  - task_id: wpi-review-full
    handoff: "progress/index.yaml"
    notes: "Session history context; previous 25 sessions scanned for typology patterns"
  - task_id: wpi-review-full
    handoff: "spec.md"
    notes: "Assumption Validation Log (A1–A7 rows); read once to confirm all rows closed; no updates needed"
  - task_id: wpi-review-full
    handoff: "tasks/index.yaml"
    notes: "Deviation meta-counter context and wpi-review-full + wpi-final task entries; read once for field schema"

tool_friction:
  - pattern: "Token limits on large review report"
    detail: "Initial Read of review-result-1.md (33K tokens) failed due to token ceiling. Solution: chunked the read — read executive summary first (300 lines), then appendix sections separately. This two-pass approach confirmed the token limit was genuine (full file > 25K limit) and required explicit offset/limit parameters."
    count: 1
  - pattern: "Incomplete field coverage on first task-index edit"
    detail: "Updated wpi-review-full status and current_phase/next_task, but forgot the last_failure_reason field initially had 'null' in YAML (no quotes). Edit succeeded, but strict YAML parsing expectations would have required empty string. Had to inspect raw YAML and re-apply with proper quoting. Future edit: verify all string fields have quotes even when empty."
    count: 1
  - pattern: "Template discrepancy in T6 recommendation (path mismatch)"
    detail: "Review-fix handoff noted the prompt named `.context/praxis/templates/static-context/predecessor-output.md` but the actual canonical path is `.context/praxis/templates/generator/predecessor-output.md`. Did not cause friction in this step (review-fix already resolved it), but surfaced the path variance. Future: confirm template paths before authoring recommendations."
    count: 1

clean_runs:
  - "Progress index append operation (total_sessions + 1, new entry) succeeded on first edit with correct YAML structure (timestamp, task_id, file reference)"
  - "Session-026 markdown file written with proper structure per review-session template; no syntax errors or citation mismatches"
  - "Assumption-log audit walk (A1–A7) was mechanical and required no edits; spec.md rows were already up-to-date from prior phase work"
  - "Reading deviation meta-counter context confirmed the count/list mismatch was a known discrepancy; no edits attempted"
  - "Plural-to-singular lessons_applied field mapping (review-fix had empty list, documentation reflected that correctly)"

suggestions:
  - "Closure-phase prompts should provide an explicit token-count estimate for large reviews (spec-size reviews often reach 30K+ tokens). Recommend structured reading plan: summary + appendices as separate read calls rather than monolithic Read."
  - "YAML field schema validation: clarify whether empty-string vs null is preferred for optional fields like last_failure_reason. A comment in tasks/index.yaml template would prevent empty-field ambiguity (e.g., '# last_failure_reason: empty string for passed tasks, brief reason for failed')."
  - "Template catalogue discrepancies (T2–T6 being no-ops at full-spec review-fix because they landed in prior phases) should be flagged in the review prompt so the documentation step doesn't waste time investigating whether they were missed. The review-fix handoff's discrepancies section did flag this correctly; the suggestion is to highlight it more prominently in the prompt's handoff-reading guidance."
  - "Assumption-log at closure should be stored in YAML alongside markdown (or replaced with YAML entirely) to enable mechanical verification without manual table parsing. This would reduce closure-phase audit friction for future specs."
