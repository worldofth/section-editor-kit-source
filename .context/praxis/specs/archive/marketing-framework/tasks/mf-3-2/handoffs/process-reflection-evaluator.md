agent_step: evaluator
predecessor_reads:
  - task_id: mf-3-2
    handoff: handoffs/generator-result-1.md
    notes: single generator iteration; read in full before starting Phase S. No mf-3-1 handoffs were re-read directly — the definition files' live Coverage map / registry state (`.frameworks/marketing/templates/frameworks/*.md`, `.frameworks/marketing/routes/init/SKILL.md`) were the authoritative source per the prompt's Phase S §1 instruction, and reading them directly (rather than mf-3-1's handoffs) was sufficient to verify every claim.
tool_friction: []
clean_runs:
  - "Coverage map lens extraction: first attempt used a line-numbered grep pattern (`rg '^\\d+:- \\`'`) against `rg -n` output and returned nothing because the numbered-output lines don't start with digits followed by the pattern in that shape; second attempt used `awk` to scope to the `## Coverage map` block then `rg -o '\\`[a-z-]+\\`'` and worked cleanly on the first retry across all eight files."
  - "All git/rg sweeps (underscored-variant anti-grep, portability anti-grep, RACE 4-stage grep, debt-ledger grep, generic-attribution grep, frontmatter sweep) ran clean on first attempt using the `; echo \"SWEEP_DONE exit=$?\"` convention from the prompt — zero ambiguity about clean-zero vs silent-error."
  - "Bulk per-file H2-spine and H1-count checks via small bash for-loops (rather than eyeballing 56 files individually) completed in two commands with zero retries."
  - "Reading the two repeatable-framework corpora (channel-plan, campaign-plan) in full via a single `for f in ...; do cat; done` loop per directory was efficient and gave complete Phase A Pass-2 / Phase Q coverage in two tool calls."
suggestions: []
