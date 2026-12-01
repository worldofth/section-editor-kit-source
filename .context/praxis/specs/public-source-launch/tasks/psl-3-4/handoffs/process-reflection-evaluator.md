# Process reflection: psl-3-4 evaluator, iteration 4

## What worked
- Scoping to the changed files and using the byte-equal artifact hashes as proof that earlier chapter and package checks still stand.
- A fresh generated differential with a new seed and a wider axis set (port zero-run lengths 0 to 7, build-metadata and file-name path variants), including accept cases, so both sides of the validator were exercised.

## Friction
1. A hand-rolled LCG (`& 0x7fffffff`, `% n`) cycled on its low bits, so the generator's `while (set.size < 6000)` never finished and the Bash call hit its timeout. Use an integer-hash PRNG (`Math.imul` mixing) and a bounded loop.
2. `pkill -f gen.mjs` matched my own shell's command line and killed the call (exit 144). Locate processes by port or PID, not a command-string pattern.
3. zsh hazard 2 again: a `DC="docker compose ..."` string variable failed, and then a function named `dc` was shadowed by the external `dc` calculator when put behind `timeout`. Use a function name that is not a real binary (`fc`) and do not wrap it in `timeout`.
4. The first generator wrote 19 MB of JSON because every case carried the readme `sections` HTML; blank non-validated fields in generated differentials.
5. The heredoc that wrote `ph.php` was lost when the earlier call died; write helper files with the Write tool first.
