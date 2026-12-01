# Process reflection: documentation, psl-1-6

## Friction

1. The prompt said to follow `standard.md`, which then sends a task with any `D{n}` to `deviation.md`. That file is over the Read cap, so the first read was truncated at line 382 and a second ranged read was needed for Steps 5 to 7. The section map at its top says so, but I read it unranged first. A Read with `offset`/`limit` from the start would have saved one call.
2. The prompt expected AVL and note sweeps to be quoted, and the note count in my first draft of the session prose was wrong ("eight lines", "five open", then "six open"). I counted from the sweep output by eye; the real figure was nine lines, three closed and six open. I caught it on re-reading and fixed it with an Edit. Counting with `rg -c` on the sweep before writing prose would have avoided it.
3. The `deviations: []` mechanical check from `deviation.md` Step 4 matches every empty array in the file, and its output is ambiguous without the task id. Piping it through `-B14` and filtering for the id printed psl-1-review's dependency line, which looks like a hit but is not one. Cheaper: the python derivation of `tasks_with_deviations` already proves psl-1-6 has a non-empty array.
4. The Edit on `spec.md` succeeded after a ranged Read of lines 84 to 108, so the read-before-write precondition is satisfied by a partial read of the file.

## Suggestions

- The documentation prompt could state the expected open-note count for re-carries, since "re-carry any other open note" left it to me to decide whether the psl-1-4 original and its re-carry count as one note.
- The deviation template's `rg '^\s*deviations: \[\]'` check could take the task id, for example `rg -A0 -B14 ... | rg '<id>'`, or be replaced by the python one-liner.
