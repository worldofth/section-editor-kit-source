agent_step: evaluator
tool_friction:
  - pattern: "Pin sentence grep required escaping backtick in shell"
    detail: "The pin sentence contains backtick characters around the spec path. Running rg -F with the exact sentence in a bash heredoc-style inline required careful quoting — the backtick is not a special character for rg -F, but embedding it in a bash command string without a heredoc requires awareness. Used escaped backtick in the rg -F pattern string which worked correctly."
    count: 1
clean_runs:
  - "Head-7 + rg H2 batch loop ran cleanly on first attempt for all five files — the combined structural check produced all needed evidence in a single command."
  - "Frontmatter diff loop (comparing each file to lessons-compliance.md via awk field extraction) produced empty diff output for all five files on first run — no retry needed."
  - "30-check H2 presence loop (5 files × 6 headings) ran cleanly with no shell quoting issues — the quoted heading strings with spaces worked correctly inside the inner for loop."
  - "Lesson file ls check returned all four files cleanly on first attempt — paths were correct as given in the prompt."
  - "Pre-filter syntax sanity check (rg -F 'exec(' | wc -l) ran cleanly — exit code 0 from wc -l confirmed the pipeline parsed without error."
  - "Reading all five deliverable files via Read tool worked first time — paths were unambiguous and files were present."
suggestions:
  - "The Phase P.2 frontmatter diff command uses awk -F: to extract field names, but field values containing colons (e.g., 'language: ts' in applicability) would be split incorrectly by awk. The diff happened to be clean for all five files so this was not a problem, but the command's output for a mismatch would be misleading for values containing colons. A future iteration of the evaluator prompt could use awk '/^(id|title|applicability|project_aware):/{print $0}' to capture the whole line instead of splitting on the colon delimiter."
