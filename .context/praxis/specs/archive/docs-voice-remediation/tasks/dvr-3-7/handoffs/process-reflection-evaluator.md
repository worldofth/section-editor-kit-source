agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-3-7"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for locating the construction-aware disposition rationale and the two named required fixes (sek-yml.mdx block-to-entry, changelog.mdx retired-term reword); every claim (counts, cited commits, cited line numbers) was independently re-verified against live files/diffs rather than trusted at face value."
tool_friction:
  - "rg -c '\\x{2014}' on ripgrep 15.2.0 omits any zero-match file from its output entirely and exits 1 when the whole invocation matches nothing across all targets — running the prompt's exact per-file batch command against six all-clean pages produced silent no-output rather than six ':0' lines. Reconciled by re-running per-file in a loop with an explicit '${c:-0}' fallback, and by confirming the single-file exit=1 behaviour explicitly before trusting the read."
clean_runs:
  - "docs-build gate (Phase 0) ran clean on first attempt, exit 0, 32 pages, matching the generator's claimed count."
  - "Phase S git status matched the generator's file list exactly; no drift, no extra M entries, defining-sections/ copies confirmed untouched via a direct find."
  - "Cross-checking the sek-yml.mdx 'block'->'entry' reword against the live sibling page and its cited commit (d306ea5b) succeeded on the first read — the commit message's own wording ('three block->section/entry terminology leaks corrected') independently corroborated the generator's Deviation 1 narrative without needing a second source."
  - "The changelog.mdx retired-term reword's cross-check against index.mdx's frontmatter (description + hero.tagline) succeeded on the first grep — same exact phrase, confirming consistency rather than a one-off local coinage."
  - "All banned-term and em-dash greps for Phase Q item 5 replayed independently of the handoff's own numbers and reconciled to the same zero-hit / two-allowlisted-hit / one-allowlisted-hit results the generator reported."
suggestions:
  - "The docs-build/em-dash-sweep evaluator-template phrasing (both this task's prompt and prompt-markdown-only.md's worked examples) could note ripgrep's zero-match-omits-file '-c' behaviour explicitly, since every future em-dash-zero-baseline evaluation will hit the same silent-no-output read unless the evaluator already knows to expect it."
