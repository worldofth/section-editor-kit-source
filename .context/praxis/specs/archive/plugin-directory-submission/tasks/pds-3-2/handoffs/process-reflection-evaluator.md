# Process Reflection — evaluator, pds-3-2

- What worked: a small scratch `run.sh` (copy base, mutate, run checker, filter FAIL lines) made ~20 serial mutation runs cheap and consistent.
- What was slow: each run rebuilds `FREE/dist`, so serial runs dominate the time; unavoidable by design.
- Pitfall: piping `rg` into `cut` makes `$?` the exit of `cut`, so the `SWEEP_DONE` marker is not trustworthy on piped sweeps; use unpiped sweeps for the zero-match markers.
- No issues found in the generator output; the prompt was complete.
