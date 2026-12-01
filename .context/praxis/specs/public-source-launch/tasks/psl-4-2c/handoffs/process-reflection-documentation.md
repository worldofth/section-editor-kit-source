# Process Reflection: psl-4-2c documentation

## Friction

- The prompt said to follow the standard template and switch only on a `D{n}` line. generator-result-1.md carried D1, so I read `deviation.md` in two ranges after the standard template; the standard-template read was partly wasted, but the mechanical switch worked as written.
- My first sweep of `COORDINATION-NOTE (open|closed)` printed 268 KB and was persisted to a file instead of showing inline. A second sweep that printed one-line summaries per session was still large. A narrow query, `rg -o` of the token head per session, would have been enough from the start; for the register, only the newest session's `(open)` lines are needed, and the second pass is where I found that.
- Re-carrying 26 notes verbatim required reading session-027 in full and re-typing each line with the Write tool, because the shell-hazards file forbids writing records through the shell. The step could be cheaper if the register carried a pointer to the newest session instead of copying lines each time.
- Counting the re-carried groups by owner by hand gave a wrong first figure (10 to psl-4-2; the correct count is 11). I caught it by re-counting the source lines and fixed the session before registering it.
- The prompt's "read-back" window (`-A16`) stops before `last_failure_reason`; I added the deviation block below it, so the read-back shows only part of the entry.

## Suggestions

- For fix tasks with a before-and-after hash acceptance, the generator prompt should name the order (hash first, then edit) and one line format for the hash, so the evaluator can reproduce the generator's value. Both gaps showed up in D1 and in the mismatching hashes.
