# Process Reflection: psl-6-4 evaluator (iteration 1)

## What worked

- Reading the generator's table last, after running the five sweeps myself, caught two count errors in its handoff (15 vs 14 distinct notes, 13 vs 12 lines) without anchoring on them.
- The bare-versus-suffix positive control (0 vs 93) confirmed at once that the suffix pattern is needed.
- The awk heading script gave a mechanical structure verdict for all 22 items in one call.

## Friction

1. Defining a shell function named `s` failed ("defining function based on alias `s`") because of the user's zsh aliases; I renamed it `ln1`. Cost one Bash call. Worth a line in shell-hazards.md: do not name helper functions with one-letter names that may be aliased.
2. `rg -c` prints nothing (not 0) when there is no match, so the structure check's negative form needed care reading ("printed nothing" means pass).
3. The prompt's "every citation if 30 or fewer" rule: the file cites 52, so I read the lot anyway; a stated count in the prompt would have saved the tally.

## Suggestions

- Add to the evaluator prompt for markdown follow-up records: state the expected distinct-note count from the authoring-time sweep, so a miscount is a check, not a discovery.
