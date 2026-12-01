# Process Reflection: pds-998-1 evaluator (iteration 1)

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "pds-998-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Cross-check only. Read the generator's before/after CSS, sweep-removed.tsv and b-boundary.tsv from /tmp/pds-998-1-SI8ITi to reconcile counts; every gate and probe was re-run independently."
tool_friction:
  - pattern: "zsh `=====` separator on the very first Bash call"
    detail: "Chained `cat shell-hazards.md; echo ======; cat task.md`: the `======` word was read as =cmd expansion, so the call exited 1 and dropped the second read. This is the exact hazard 1 the file being read describes; I re-ran with `command ls` and Read."
    count: 1
  - pattern: "rg glob flags placed after `--`"
    detail: "Twice I wrote `rg -uu -l -F -- \"$c\" . -g '!…'`. After `--`, rg treats `-g` and the globs as paths, giving 'No such file or directory' and exit 2. The self-signalling `SWEEP_DONE exit=2` caught it the second time; the first time the stderr noise did. The fix is to put every flag before `--`."
    count: 2
  - pattern: "css-tree onParseError noise"
    detail: "The extractor reported 7 parse errors per file, which needed a separate positional probe to show they were only in the `@supports (…) or (…)` at-rule preludes and not in selectors. That cost one extra call."
    count: 1
  - pattern: "Token-boundary regex too strict about Tailwind v4's `!` important suffix"
    detail: "My boundary regex did not treat a trailing `!` as part of the token, so `border-2!` and similar flagged the bare `border-2` as a boundary hit. It took one investigation call to confirm the `\\!` variants survive in the after set."
    count: 1
  - pattern: "curl to dev sites returned 000"
    detail: "A plain `curl -s` to the REST roots gave 000 (self-signed TLS), while `make isAccessible` gave 200. `curl -sk` gave 200 application/json."
    count: 1
clean_runs:
  - "Phase 0 diagnostic swap: the negative control fired first time, and the restore was proven with cmp plus a status diff."
  - "Every heavy gate ran sequentially with logfile + `$?` capture; no re-runs were needed."
  - "Docker teardown verification commands ran verbatim from the prompt and returned the expected values."
  - "The env-guard proofs (manifest/ZIP mtime before and after) settled 'no rebuild' in one call each."
suggestions:
  - "Search-Tool Discipline: add one line saying that in `rg`, every flag (including `-g`) must precede `--`, and that anything after `--` is a pattern or a path (friction 2)."
  - "Selector-diff prompts for Tailwind v4: say that a class written with the `!` important suffix compiles to `.<class>\\!`, so a bare-name sweep hit next to a trailing `!` is a longer-token (class b) hit (friction 4)."
  - "Pre-dispatch permalink fallback: write the curl fallback as `curl -sk` for this repo's self-signed dev sites (friction 5)."
```
