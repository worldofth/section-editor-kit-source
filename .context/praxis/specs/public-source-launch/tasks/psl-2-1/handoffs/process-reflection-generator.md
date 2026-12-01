# Process reflection: psl-2-1 generator (iteration 1)

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-1-review"
    handoff: "progress/session-007.md (heading 'Phase-1 identifiers for psl-2-1's mapping')"
    notes: "Load-bearing: every Phase-1 identifier got a row or a rule; the [SEK] log-prefix item was settled by the maker decision in the prompt."
  - task_id: "psl-1-6"
    handoff: "handoffs/generator-result-1.md (section 'The checker: scripts/check-free-source.mjs', Tests, Mutants)"
    notes: "Shape copied: scope constants, tokens assembled from parts, a self-scan test, 0/1/2 exit codes, --root, a scratch-tree test helper."
tool_friction:
  - pattern: "Heredoc or python string literal used for a multi-line file edit"
    detail: "A python heredoc that edited mapping.yaml failed with a SyntaxError (the zsh environment mangled the heredoc's leading lines); I redid the edit with the Edit tool. shell-hazards item 11 already says to write records with Write or Edit."
    count: 1
  - pattern: "Enumeration first run counted binary files"
    detail: "The first rg enumeration used -a, so `wcp` inside two PNG screenshots appeared as forms; I re-ran without -a and filtered rg's 'binary file matches' lines, matching the checker's binary skip."
    count: 1
  - pattern: "Fenced scratch clone failed on a hard-link across devices"
    detail: "`git clone --local` into the scratchpad (a different filesystem) failed with 'Invalid cross-device link'; `git clone --depth 1 file://…` worked."
    count: 1
  - pattern: "Relative OUT path inside a cd'd subshell in a scratch script"
    detail: "The enumeration script's nested-repo loop used `../$OUT`; fixed to the absolute path before the first full run."
    count: 1
  - pattern: "Mutant harness reporting"
    detail: "The first mutant run's failing-test extraction grepped for the × glyph, which vitest wraps in ANSI codes; re-ran with ANSI stripped and keyed on ' FAIL ' lines. The `rg -F <replacement>` quote of the mutated line shows the wrong line when the replacement text is empty or generic (`}`, `return []`); `cmp` against the original was the reliable no-op guard."
    count: 2
clean_runs:
  - "The checker's first real-tree run was fast (about 0.3 s) and did not report itself."
  - "The write, self-scan, test order caught the legacy stem in the test file on the first vitest run, before any gate trusted green."
  - "The residue measurement in reconcile.mjs caught the over-broad `_sek_r` literal row in one pass."
  - "type-check, lint, the targeted test and the full suite were green first time on the final source."
suggestions:
  - "For a gate whose domain is `git ls-files`, the prompt's 'run the checker once and read whether it reports itself' step is vacuous while the new files are untracked (generators never stage). Prescribe the scratch-clone form (`git clone --depth 1 file://…` into the scratchpad, copy the new files in, `git -C <scratch> add -A` after a toplevel assertion, run with --root), and name `--depth 1 file://` because `--local` hard-links fail across filesystems."
  - "Mutant harness templates should strip ANSI before parsing vitest output, and key the no-op guard on `cmp` rather than on quoting the replacement text."
```

## Iteration 2

```yaml
agent_step: generator
iteration: 2
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/evaluator-result-1.md (Feedback F1-F4)"
    notes: "Load-bearing: F1 named the exact two test lines; F2 and F3 named the one-line additions. No re-planning needed."
tool_friction: []
clean_runs:
  - "The evaluator's token-file check (`rg -n -F -f <every row old + the eight sweep tokens>` over the checker and its test) reproduced in one Node call and returned no hit after the fix."
  - "reconcile.mjs regenerated reconciliation.md with a diff of exactly the added note (residue 0, unresolved 0); HEAD and date unchanged."
  - "Every gate green first time; the baseline is identical to iteration 1."
suggestions:
  - "The iteration-1 self-scan only asked the checker whether its own files hit, and the anchored slug row cannot see a slug inside a row id. Add the literal token-file `rg -F -f` check (built from every row's `old` plus the sweep tokens) to the generator prompt's self-containment step, so generators run the same check evaluators run. Row ids that spell an old form are the class to watch."
```
