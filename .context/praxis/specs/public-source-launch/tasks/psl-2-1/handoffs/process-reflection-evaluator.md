agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: baseline counts, deviation D1, the decision-needed item, mutant table"
  - task_id: "public-source-launch (spec)"
    handoff: "progress/session-007.md, spec.md Data Models, project-plan.md psl-2-1 to psl-2-6"
    notes: "read for the Phase-1 identifier list, D5/D6/P8 and the slice scopes"
tool_friction:
  - pattern: "Unbounded output from a spot-check query"
    detail: "The first multi-disposition print and the hyphen-form query each dumped about 140 lines because I did not cap them; the multi-line list was mostly unread-tree splits. Re-filtering would have been cheaper than reading it."
    count: 2
  - pattern: "Wrong YAML module path for a scratch script"
    detail: "First scratch script imported node_modules/yaml, which is not installed; the checker uses js-yaml. Fixed after reading the checker's import line."
    count: 1
  - pattern: "Naive overlap count disagreed with the generator's"
    detail: "My substring-over-display-old pairing gave 187 pairs because regex rows' display olds are bare tokens; the real set needs the anchored regex semantics. I switched to planting the cross-slice pairs instead of reconciling counts."
    count: 1
clean_runs:
  - "Reading shell-hazards.md with the Read tool before the first Bash call; no zsh special-parameter, `=====` or `$var` word-splitting problems."
  - "Scratch repos built with mktemp -d -p <scratchpad>, realpath asserted outside the repo; every plant ran with --root and never touched the real tree (git status identical before and after)."
  - "A mutate script that refuses to edit unless the target string occurs exactly once, printing the mutated line, avoided silent no-op mutants and sed-bracket problems."
  - "Rebuilding the tracked tree plus untracked new files into a scratch git repo with node_modules symlinked let me run vitest mutants without writing into the repo."
suggestions:
  - "In the evaluator prompt's self-containment bullet, say whether row ids count: a token file built from row `old` values matches ids such as slug-sek-config, which is the only hit this time. Either exclude ids or tell the generator to avoid them."
  - "Prompt Phase 2 step 2 and the generator's deviation D1 conflict (one disposition per form versus context-split bare words). State in the prompt how to treat share-split lines so the evaluator does not have to decide the severity."
  - "Add a ready-made scratch-build recipe (tracked plus untracked files via git ls-files --cached --others --exclude-standard, git init, symlink node_modules) to the sweep-verification template; it is the only way to mutant-test a task whose new files are still untracked."

## Iteration 2

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "delta-only; iteration-1 evaluator and generator results were load-bearing for what to re-check"
tool_friction:
  - pattern: "Token-file build with a missing module"
    detail: "First node -e used require('yaml'); the repo depends on js-yaml. Read the checker's imports, then succeeded."
    count: 1
  - pattern: "Scratch mutant repo missing full tree"
    detail: "Minimal scratch copy made two unrelated contract tests fail alongside the target; only the target mattered."
    count: 1
clean_runs:
  - "All mechanical gates and slice counts ran sequentially with exact-match comparison against the baseline."
suggestions:
  - "Name js-yaml in the prompt's token-file instruction so the evaluator does not guess the parser."
```
