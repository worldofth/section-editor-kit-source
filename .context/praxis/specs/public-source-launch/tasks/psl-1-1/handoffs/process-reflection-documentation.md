# Process reflection: documentation, psl-1-1

## Friction

- `deviation.md` is 476 lines and the Read cap truncated it at line 382; one extra ranged Read was needed to reach Steps 5 to 7. The file's own header advises ranged reads, so reading it with an `offset`/`limit` pair on the first call would have saved the call.
- The first `COORDINATION-NOTE` named the target as `src/state`, a guess from the generator's prose. The generator never gave a file path. A named-file check (`rg -l 'function reconcileFields'`) found `src/lib/sectionsDataLayer.ts`, and I corrected the token. The prompt or the generator handoff could name the file for any deferred item.
- Minor: `rg ... | head -5` on a single-run Bash call is fine here, but `reconcileFields` matched many comment lines first, so a `-l` search for the definition was the better first query.

## Suggestions

- The documentation prompt could give the `reconcileFields` file path when it routes a children-field note to psl-1-4.
- The progress index example comment lists `deviation` as a valid type, which matched the deviation template; no confusion there.
