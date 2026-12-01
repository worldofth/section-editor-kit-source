agent_step: generator
predecessor_reads:
  - task_id: "dvr-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the construction-aware em-dash conversion conventions this batch mirrors (definition-list colon pattern, double-dash-to-parentheses, nested-paren-to-comma, trailing-colon-before-image split-sentence hazard, '— so' comma pattern, block-always-reword disposition). Read in full before editing any page."
tool_friction:
  - pattern: "rg -E flag conflict with alternation pattern"
    detail: "First banned-term-bank grep attempt used `rg -ni -E 'pattern|pattern|...'`; ripgrep doesn't support -E (that's a grep/GNU flag, not a ripgrep one) and errored with 'unknown encoding'. Dropped -E (ripgrep's default regex is already alternation-capable) and the same command ran clean."
    count: 1
  - pattern: "Edit old_string mismatch on multi-line block"
    detail: "One Edit call for config-editor.mdx assumed a two-line 'and a `migrations:` repeater for declarative rename/delete rules — see [...]' wrapping that didn't match the actual line wrap in the file (the 'and a migrations: repeater...' clause was on its own line, not appended to the prior sentence as assumed). Edit failed with 'string not found'; re-grepped the exact surrounding lines and retried with the corrected old_string, which succeeded."
    count: 1
clean_runs:
  - "Byte-precise U+2014 grep via `rg -o $'\\xe2\\x80\\x94' <file> | wc -l` and `rg -n $'\\xe2\\x80\\x94' <file>` worked first try for locating every em dash with line numbers across all three pages."
  - "All other Edit calls (20 of 22) matched old_string on the first attempt after reading full-file content up front via the initial parallel Read batch."
  - "docs-build ran clean on the first attempt post-edit; redirecting output to a scratchpad log file and checking $? separately confirmed exit 0 unambiguously."
suggestions:
  - "For prompts instructing banned-term-bank sweeps, note explicitly that ripgrep's default regex already supports alternation and -E is a grep-only flag agents may reach for out of grep habit — would have saved one failed command."
