agent_step: evaluator
predecessor_reads:
  - task_id: "sba-1-review"
    handoff: "handoffs/review-fix-result-2.md"
    notes: "the iteration-2 remediation under verification — five new rows + two beyond-scope dispositions"
  - task_id: "sba-1-review"
    handoff: "handoffs/review-result-2.md"
    notes: "predecessor re-review's three residual M1 findings (the approved scope)"
  - task_id: "sba-1-review"
    handoff: "handoffs/human-decision-result-2.md"
    notes: "approved scope — fix all three residuals + re-run the FULL inventory-independent enumeration to confirm dry"
tool_friction:
  - pattern: "Passing a captured 668-path file list as rg positional args"
    detail: "First reconcile attempt `rg -F \"$tok\" $FILES` emitted 712KB of garbled output (rg printed the file list, no useful matches). Switched to rg's own --glob exclusion set searching the working tree directly, which reproduced the ledger counts cleanly."
    count: 1
  - pattern: "rg --glob flags stored in a shell variable expand as one unrecognized arg"
    detail: "`GLOBS=\"--glob !.context ...\"; rg ... $GLOBS` failed with `unrecognized flag`. Replaced with a shell function listing each --glob literally."
    count: 1
  - pattern: "Helper function taking pattern as $1 and also forwarding \"$@\" duplicated the pattern; a trailing -l then consumed the token as a filename"
    detail: "`rgc 'wcefhra' -l` errored `IO error ... No such file or directory`. Re-ran rg directly per token with -l separated from the pattern."
    count: 1
clean_runs:
  - "The iter-5 enumeration method reproduced verbatim (git ls-files | rg -v exclusions -> 668 files; rg -oiI 'wce[a-zA-Z_-]*' | tr A-Z a-z | sort -u -> 226 tokens; wpce -> 7) matched the review-fix numbers exactly on first run."
  - "Live-verifying all five new rows in one rg across the cited files reproduced every cited line first time."
  - "Row-count reconcile via rg -c '\\| pending \\| sba-2-1 \\|' etc. returned 91/28/3 cleanly, matching the summary; git status --porcelain | rg -v '^.. \\.context/' confirmed scope discipline in one call."
suggestions:
  - "For large included-path reconciles, reuse the ledger's documented --glob exclusion set with rg directly rather than shelling a 600+ file list as positional args — same result, no arg-length/parse fragility. This is the recipe the Section 3 template recommendation already points at; standardise on it."
