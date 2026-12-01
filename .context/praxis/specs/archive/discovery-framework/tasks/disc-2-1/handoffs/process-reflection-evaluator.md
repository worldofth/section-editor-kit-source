agent_step: evaluator
tool_friction:
  - pattern: "rg -L (files-without-matches) returning matching content instead of non-matching files"
    detail: "Ran `rg -L '## Purpose' .frameworks/discovery/templates/questions/*/*.md` expecting an empty output (no files without the section) but the Bash tool returned matching content lines, not a list of files lacking the pattern. Appears to be a shell alias interaction or environment quirk where `-L` is not behaving as the ripgrep inverse-match flag. Fell back to the Grep tool (which uses ripgrep internally) to count files with the section heading, then used that count against the known total to confirm no files were missing. No retry needed — the workaround was immediate."
    count: 2
clean_runs:
  - "Reading all four index.yaml files and four framework definition files in a single batch of parallel Read calls — no friction."
  - "Portability grep via Bash ran cleanly and returned exactly the pre-flagged Peter Docker hits."
  - "All Grep tool calls for section-heading presence (## Purpose, ## Expectation, ## History, ## Coverage map, ## Primary sources) returned accurate counts on first attempt."
  - "git status and git diff --stat ran cleanly, scope containment confirmed in one pass."
  - "Lens coverage verification via rg across all four index.yaml files returned clean results in one pass per framework."
suggestions:
  - "For the `rg -L` (inverse-match, files-without-matches) pattern: the evaluator prompt uses this pattern to find files MISSING a required section. Since the Bash environment appears to have an alias that interferes, the prompt could note that `rg -l` (files WITH matches) should be used and the count compared to the known total as the equivalent check, or suggest using the Grep tool with output_mode: files_with_matches and comparing the count to total."
