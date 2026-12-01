agent_step: documentation
predecessor_reads:
  - task_id: "psl-4-3"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md, maker-review-result-1.md"
    notes: "The maker-review D1 (the only D{n} in the union) is what switched this step to documentation/deviation.md; the generator and evaluator results hold none."
  - task_id: "psl-4-2"
    handoff: "progress/session-030.md"
    notes: "The newest register; its 32 open tokens were the carry-forward source, copied by line number rather than retyped."
tool_friction:
  - pattern: "Template read truncated at the Read size cap"
    detail: "documentation/deviation.md is about 27.7K tokens, so the first Read (offset 1, default limit) returned a truncated view and a second Read at offset 371 was needed. standard.md says to read it in two ranges, but the split it names (1/301, 302) differs from the section map; I used the truncation notice instead."
    count: 1
  - pattern: "Inbound-sweep count differs by pattern"
    detail: "The -F sweep for '→ psl-4-3]' listed 32 lines (17 closed copies of the psl-1-6 note whose owner is psl-4-2, plus prose mentions), the anchored per-owner sweep listed 15, all open. I first wrote the session paragraph from the -F output and had to correct it with two Edits after running the anchored form."
    count: 2
  - pattern: "Gitignored handoff directory"
    detail: "The orchestrator said to stage handoffs/free-stack-logs/, but .gitignore line 3 (*.log) ignores all 19 logs, so a plain git add of the directory stages nothing. Found with git check-ignore after git status omitted the directory."
    count: 1
  - pattern: "Heredoc python for a scratch edit"
    detail: "One python3 heredoc edited the scratch re-carry script's keys (the Write tool had already created it, and a file-change notice followed). Applied cleanly; an Edit would have done."
    count: 1
clean_runs:
  - "Writing the re-carry block by script from session-030's line numbers (assert on prefix and owner, append the newest-token clause) gave 26 verbatim carries with no transcription drift; the self-grep count 41 equalled 6 + 9 + 26."
  - "yaml.safe_load on both indexes after the Edits, and the derived tasks_with_deviations command, caught nothing wrong and made the meta list match the entries."
  - "Reading psl-4-2's session-030 first gave the exact deviation-session shape and the re-carry suffix convention."
suggestions:
  - "In the documentation prompt, name the anchored per-owner sweep as the count to quote and say the -F form over-counts (it matches prose and notes whose owner is a different task), so the session's inbound line is right the first time."
  - "In the orchestrator's staging note, say that handoffs/free-stack-logs/ needs git add -f because *.log is ignored."
  - "In deviation.md, state the Read split that fits the 25K cap (offset 1 limit 370, then offset 371) in the opening paragraph; the 301/302 split in standard.md predates the file's growth."
