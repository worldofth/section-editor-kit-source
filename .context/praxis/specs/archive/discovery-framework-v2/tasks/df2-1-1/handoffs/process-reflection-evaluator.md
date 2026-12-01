```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "df2-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read first to understand what the generator implemented and which deliberate deletions were applied before running structural checks."
  - task_id: "df2-1-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 handoff; documents one-paragraph delta — question-ledger removal from What This Route Does NOT Do"
  - task_id: "df2-1-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "iter-1 result; read to confirm the single iter-1 finding was the one the generator targeted, and to carry forward accepted phase notes"
tool_friction:
  - pattern: "rg -E flag misinterpreted as encoding flag"
    detail: >
      The first attempt to run `rg -nE '^### Phase [0-9]+'` (Phase S4 check) failed
      with "grep config error: unknown encoding: ^### Phase [0-9]+". The shell's grep
      alias was not in play — rg itself was invoked directly — but the -E flag was
      being parsed incorrectly in that shell context. Worked around by splitting into
      two separate rg calls without -E, using fixed-prefix patterns instead:
      `rg -n '^### Phase'` and `rg -n '^### Element'`. These returned correct results
      on the first retry.
    count: 1
  - pattern: "Multi-term pipe search required splitting into individual commands"
    detail: >
      Attempted `rg -n 'questions-deployed\|lenses-touched\|...'` with OR-pipe syntax
      and got no output (empty result). Split into five separate rg calls per field name.
      All five returned hits on first attempt after splitting.
    count: 1
  - pattern: "rg -nE sandbox permission denial (iter-2)"
    detail: >
      iter-2 S4/S5 re-checks attempted 'rg -nE' in a parallel batch call; both were
      denied by sandbox permissions with "Permission for this action has been denied."
      Retried using 'rg -n' with literal prefixes ('### Phase', '### Element') — same
      workaround as iter-1 but triggered by sandbox denial rather than encoding-flag
      misparse. Single retry, succeeded first time with literal prefix form.
    count: 1
clean_runs:
  - "rg -F anti-pattern sweeps (S6) all returned correct results on first attempt — fixed-string mode avoids regex parsing issues."
  - "ls path-existence checks (S7) succeeded first attempt."
  - "git status (S8) succeeded first attempt and clearly showed scope containment."
  - "Context Loading reads (index.yaml, manifest.yaml, generator handoff, deliverable, v1 reference SKILL) all returned on first attempt using Read tool."
  - "H2 section rg check (S3) succeeded first attempt."
  - "iter-2 re-run of all S6 anti-pattern greps (including question-ledger) succeeded first attempt with correct exit-1 results confirming the fix."
suggestions:
  - >
    The S4 command in the evaluator prompt uses `-nE` flag with a regex containing
    `[0-9]+`. In this shell environment, `-E` causes rg to treat the pattern as an
    encoding argument rather than enabling PCRE. Replace the `-E` flag with plain `rg`
    and use a fixed prefix instead: `rg -n '^### Phase [0-9]'` (without -E) works
    reliably. Update the prompt's S4 and S5 command examples to avoid `-E`.
  - >
    The S6 anti-pattern sweep for `question-ledger` conflicts with the generator
    prompt's instruction at line 71 to include "does not write to a question-ledger"
    in `## What This Route Does NOT Do`. The generator prompt should either remove
    that line-71 instruction (making the negative assertion implicit), or the
    evaluator prompt's S6 sweep should note that the sole acceptable occurrence of
    `question-ledger` is a negative-assertion sentence in `## What This Route Does
    NOT Do` — whichever the spec author intends. As written, both prompts cannot
    be simultaneously satisfied. (This friction produced the iter-1 finding; resolved
    in iter-2 by the generator adopting the evaluator's suggested rephrasing, removing
    the term without losing semantic intent.)
```
