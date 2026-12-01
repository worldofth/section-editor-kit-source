agent_step: review-fix
predecessor_reads:
  - task_id: "lpl-2-review"
    handoff: "handoffs/review-result-1.md"
    notes: "review handoff — findings summary + L1 detail + lesson/template recommendations"
  - task_id: "lpl-2-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "the work order — REQUEST_CHANGES scoped to L1; Decisions 2 and 3 approved as written; scoping final, no re-ask"
tool_friction:
  - pattern: "Edit old_string dollar-sign escaping mismatch"
    detail: "First Edit against lessons/index.yaml failed because the copied old_string anchored on a summary line containing literal `$wp_styles`/`$wp_scripts` and my old_string carried backslash-escaped `\\$`; the harness could not match either form. Re-anchored on the shorter unique line `file: negative-enqueue-assertion-discipline.md` and it applied cleanly."
    count: 1
clean_runs:
  - "L1 comment rewording via a single targeted Edit on MassMigrationPreviewDialog.tsx — matched first try."
  - "All seven validation gates (type-check, lint, test, build:free, build:premium, lint:config, make test) ran green first invocation; Docker was already up (HTTP 200) so no preflight start needed."
  - "New lesson two-step (write detail file, then append index entry + increment total_lessons) applied without friction."
  - "commands.json JSON edits validated cleanly with python3 -m json.tool."
suggestions:
  - "When appending to a long YAML index, anchor Edits on a short structural line (e.g. the trailing `file:` line of the last entry) rather than copying a long summary line that may contain shell-metacharacter-laden literals — avoids the dollar-sign / escape mismatch class entirely."
