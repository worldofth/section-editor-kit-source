# Process reflection: generator, psl-3-4 retry (iteration 4)

## What worked

The scratch differential scripts from the prior evaluator run were still on disk, so building the widened cross product (62k inputs) and running it against PHP took minutes. Generating the PORT_LENGTH test table from PHP's recorded answers avoided hand-picking rows.

## Friction

1. The old random generator (`gen.mjs`) hung under its LCG seed (the set never reached 4000 distinct entries), costing a 120 s timeout. Bounding the loop fixed it. A generator should always cap its attempts.
2. `pkill -f` on a script path matched my own shell command line and killed the call (exit 144). Per the memory note, locate processes by something other than a command-line string.

## Suggestion

The task prompt for a retry on a parity finding should name the strictest-comparator axes up front (length, shape); this one did, and it made the work one pass.
