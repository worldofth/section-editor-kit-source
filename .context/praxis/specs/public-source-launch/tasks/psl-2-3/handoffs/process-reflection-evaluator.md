# Process reflection: psl-2-3 evaluator (iteration 1)

## What worked
- Reading shell-hazards with the Read tool first avoided the `=====` and `$dc` traps; wrappers as functions and `${=c}` for a command loop worked.
- Building the independent token file straight from `mapping.yaml` (via the `yaml` package) gave a sweep not dependent on the checker's matcher; all 16 hits were psl-2-4 forms.
- The old-token vs diff approach for Sw5 was quick: dump removed-line sek tokens, filter out those containing any psl-2-3 literal, inspect the remainder.

## Friction
1. A shell function named `c` failed in zsh ("defining function based on alias `c`"); the call was lost. Use a non-alias name such as `cnt`.
2. The `plugin-check.sh` starter smoke runs on twentytwentyone with `pagePhpEdited:false`, so the page.php rewrite line is not exercised live; the evaluator prompt's "read the written page.php line" has to fall back to the constant plus its unit pin.
3. Sage has no templates for the showcase handles, so a seeded page is needed for the sage render check; the prompt could name the seed recipe (`commands.json` classic-theme-testing.sek-data-manual-seed).

## Suggestions
- Name `isAccessible` and the mapping-loading snippet in the prompt so the evaluator does not rediscover the mapping's YAML shape (`rows` with `assigned_task`, `match`, `old`).
