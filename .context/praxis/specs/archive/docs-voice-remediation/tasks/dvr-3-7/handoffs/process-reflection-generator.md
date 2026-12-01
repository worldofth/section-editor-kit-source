agent_step: generator
predecessor_reads:
  - task_id: "dvr-3-2"
    handoff: "N/A — read the live git commit (f63e2996) directly, not a handoff file"
    notes: "Needed the exact trailing-colon-before-image stacking-hazard precedent; grepped git log for the diff rather than reading a handoffs/ file, since the task prompt pointed at the general convention rather than a specific predecessor handoff path."
  - task_id: "dvr-3-3"
    handoff: "N/A — read the live git commit (d306ea5b) directly"
    notes: "Confirmed the 'block'→'entry' banned-term precedent by diffing the sibling defining-sections/sek-yml.mdx commit, since the two reference/ and defining-sections/ copies share original prose and dvr-3-3 had already resolved the identical phrase."
tool_friction:
  - pattern: "zsh unquoted variable word-splitting in a Bash loop"
    detail: "A `for t in ...; do rg -ni \"$t\" $FILES; done` loop failed with 'IO error ... No such file or directory' because zsh (unlike bash) does not word-split an unquoted $FILES variable by default; rg received the whole space-joined string as one filename. Fixed by inlining the six file paths literally in each rg invocation instead of via a variable."
    count: 1
clean_runs:
  - "All em-dash and banned-term Edit calls landed clean on the first attempt after reading each file in full up front; no old_string mismatches."
  - "docs-build (npm run build) succeeded on the first run after all edits, exit 0, 32 pages, no Astro/MDX parse errors from any of the punctuation conversions."
  - "git status --porcelain after all edits showed exactly the six in-scope files and nothing else, confirming no accidental edits to _generated fragments or the defining-sections/ sibling copies."
suggestions:
  - "For future tasks in this repo running multi-word grep sweeps in a shell loop, prefer inlining literal arguments (or an explicit zsh array with `$=FILES`/`${(z)FILES}`) rather than a plain space-joined string variable — the CLAUDE.md zsh note covers grep-vs-rg aliasing but not this word-splitting difference from bash, and it cost one avoidable failed tool call here."
