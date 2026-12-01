agent_step: evaluator
predecessor_reads:
  - task_id: "ms-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "read first; the quoted entry was verified against the file and the git diff, not trusted"
  - task_id: "ms-review-full"
    handoff: "handoffs/human-decision-result-1.md, handoffs/review-fix-result-1.md"
    notes: "used to corroborate the verdict sequence, M2/M3 fixes and impressum registration"
tool_friction:
  - pattern: "Mixed-purpose compound bash command"
    detail: "Included a stray `grep -c` and a no-op rg in one batch (grep is aliased in this project); harmless, output was empty. Absence of `rg -c` output on zero matches (exit 1) needed interpreting as zero."
    count: 1
clean_runs:
  - "Single batched bash call covered git status, nested-repo status, diffs, YAML parse and sibling indexing."
  - "Targeted rg against full-spec-review.md located every spot-checked figure on the first query."
suggestions: []
