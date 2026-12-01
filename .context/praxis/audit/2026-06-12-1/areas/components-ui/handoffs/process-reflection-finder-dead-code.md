```yaml
agent_step: finder
predecessor_reads: []
tool_friction:
  - pattern: "rg --type tsx flag not recognized"
    detail: "Attempted `rg --type ts --type tsx` compound type filter; rg reported 'unrecognized file type: tsx'. Had to split into separate `-g '*.tsx' -g '*.ts'` glob flags instead."
    count: 1
  - pattern: "rg with pipes to grep"
    detail: "CLAUDE.md states grep is aliased and will fail; correctly used rg with a pipe to a second rg for filtering rather than grep."
    count: 0
clean_runs:
  - "LSP findReferences calls all returned on first attempt with clear declaration+export-only results for every ≤2 count candidate — no retries needed"
  - "tsc --noUnusedLocals invocation via node_modules/.bin/tsc ran cleanly and returned zero output (no unused locals), confirming clean area"
  - "rg workspace text-count loop over all exported symbols ran cleanly in a single bash call and correctly sorted candidates by occurrence count"
  - "ToolSearch select:LSP loaded the LSP schema on first attempt"
  - "mkdir -p for the handoffs directory created the full path without error"
suggestions:
  - "The catalogue's Command 1b text-count approach uses `rg -c --type ts` but tsx components in this area are `.tsx` files — the catalogue pre-filter text should note that `--type ts` in rg matches `.ts` files only, not `.tsx`. Since the target area is UI components (all `.tsx`), the pre-filter should use `-g '*.tsx' -g '*.ts'` glob syntax. This is a catalogue entry gap, not a blocker (the LSP findReferences step is authoritative and covers both extensions regardless)."
```
