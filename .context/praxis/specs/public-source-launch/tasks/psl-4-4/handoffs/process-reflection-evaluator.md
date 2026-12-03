# Process reflection: psl-4-4 evaluator, iteration 1

## What worked

- Reading the shell-hazards file with the Read tool first, and keeping each Bash call free of `echo =====`, avoided every known hazard.
- Auditing the script (guards, the early-exit-reader sweep) before running it meant the run itself was a pure confirmation.
- Writing the dry run and rehearsal logs to my scratchpad and then reading targeted `rg -n` lines kept long (minutes) outputs out of context.

## Friction

- The prompt's key-line quoting differs slightly from the generator's pasted log (line-number prefixes 68 to 70 vs 69 to 71); I had to judge it cosmetic. A note in the generator result that line numbers are not values would remove the doubt.
- The sweep's `rg` run without `--hidden` is fine for this task folder (no dot-prefixed paths), but I added `--hidden` anyway; the prompt's command omits it.

## Suggestions

- The evaluator prompt could state that the evaluator's own result and reflection files fall in the same `handoffs/` folder as the sweep target, so a sweep hit in them is possible if they quote a pattern; mine quote none.
