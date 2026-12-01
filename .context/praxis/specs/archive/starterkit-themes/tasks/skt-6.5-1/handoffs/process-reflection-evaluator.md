agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6.5-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration-2 generator handoff; load-bearing for locating exactly which two findings were addressed and where, before independently re-deriving the same verification."
  - task_id: "skt-6.5-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "own prior iteration's findings; used as the checklist to confirm against, not as a source of truth to be trusted without re-verification."
tool_friction: []
clean_runs:
  - "The fast-path for targeted-fix iterations (re-verify only the named fixes plus a lighter S/P re-check) worked cleanly here: the generator's handoff named exactly two findings and one file, `git status` confirmed no other tracked file changed, and both fixes were independently re-verifiable in a small number of direct greps/reads without needing a full from-scratch Phase Q pass."
  - "Re-deriving Finding 1's provenance check from scratch (rather than trusting the generator's claim that it re-verified) took four commands: `rg -F` absence-check against both callout files, `rg -n -F` presence-check against both hero files (confirming the exact line numbers the doc now cites), `git show HEAD:<doc>` for the pre-edit Hero example text, and a direct read of the corrected bullet — all converged cleanly on the generator's claimed fix being accurate."
  - "Re-verifying Finding 2's five verbatim quotes was fast because the generator's handoff already gave line numbers; reading both live callout files in full (`cat -n`) and eyeballing each of the five quoted phrases against their cited lines was a single-pass confirmation with no ambiguity."
suggestions:
  - "Iteration 1's suggestion (scope the Phase Q.6 grep to the Worked-example section's line range to avoid a doc-wide hit from the new forbidden-forms bullet's own illustrative quote) was not incorporated into this iteration's prompt, and the same disambiguation had to be redone manually this round (confirming the doc-wide `matches ksIcon|Hero\\.astro` hits at lines 211/214 fall inside the new bullet, not the Hero worked-example section at lines 75-133). Since this doc is now stable (iter-2 passes), this is low-value to fix further for this task, but the pattern is worth carrying forward: when a task's own new content is expected to name a forbidden phrase as an illustrative quote, a doc-wide grep for that phrase will always need a manual location check, and the prompt should say so once rather than leaving each iteration's evaluator to rediscover it."
  - "Confirming Fix 1 required knowing the exact live-file line numbers the corrected doc cites ('line 4' / 'line 5'). Because the generator's handoff already stated these, cross-checking was a direct lookup rather than a search; a generator handoff that names precise, checkable coordinates (file + line) rather than just 'confirmed via rg -F' descriptions meaningfully speeds up evaluator re-verification and is worth continuing to require in this task family's generator prompts."
