agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-4a"
    handoff: "handoffs/generator-result-1.md and evaluator-result-1.md"
    notes: "both read in full; the Deviations section read `None.`, so the standard template was followed"
tool_friction:
  - pattern: "Unbounded rg output over progress/"
    detail: "The first sweep (`rg -n 'COORDINATION-NOTE ...' progress spec.md`) returned 142 KB because each token is one very long line; I had to redo it with `rg -o` and a cut. The prompt's sweep command could carry `-o` or a `cut -c1-160`."
    count: 1
  - pattern: "Unexported shell variable inside perl BEGIN block"
    detail: "`S=...` set in the shell was not visible as `$ENV{S}` to perl, so the first placeholder substitution inserted an empty string and dropped the `@@RECARRY@@` marker; fixed by re-inserting before the Step 3f heading with an exported variable."
    count: 1
  - pattern: "Re-carry copy of 23 long tokens"
    detail: "Copying verbatim by script (rg of the open lines, suffix rewritten) was the only practical route; retyping them would have risked drift."
    count: 1
clean_runs:
  - "Reading shell-hazards.md with the Read tool first; no zsh alias problems."
  - "Flipping five inbound copies in place with a perl one-liner, verified by the anchored sweep and the state-prefix count."
suggestions:
  - "Give the documentation prompt a one-line recipe for the re-carry block (extract open lines from the previous session, rewrite the trailing suffix) since it is the largest hand-copied surface in every Phase 3 session."
