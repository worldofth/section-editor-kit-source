```yaml
agent_step: finder
predecessor_reads: []
tool_friction:
  - pattern: "rg returns abbreviated regex patterns in output (not full regex)"
    detail: >
      When searching for the handle-pattern constraint regex
      (^[a-zA-Z_][a-zA-Z0-9_-]*$), rg output showed it as 'n_-]*$' — the
      square-bracket character class is truncated in terminal output due to
      ANSI/display rendering. This made confirming the exact regex form across
      files require reading the source files directly rather than trusting rg
      output. Not a tool failure — a display artifact. Count: 1 occurrence
      across multiple search attempts.
    count: 1
  - pattern: "LSP hover error at end-of-file range"
    detail: >
      hover at src/lib/migrations/migrateSections.ts:162:10 (the return
      statement on the last line of migrateFieldsLevel) returned a TypeScript
      server internal error (Debug Failure / computePositionOfLineAndCharacter).
      The hover at line 59 (function declaration) succeeded cleanly. The error
      was transient and did not block the audit — the function signature was
      already established from the successful hover at line 59.
    count: 1
clean_runs:
  - "findReferences on migrateFieldsLevel (line 59) returned 15 references across 3 files on first call — confirmed main.tsx call site and test coverage cleanly."
  - "All five source file reads succeeded first-attempt; no re-reads required."
  - "rg searches for appendFailure and REASON_ constants in runner.ts returned clean, targeted output for confirming failures.ts JSDoc accuracy."
  - "sectionsDataLayer.ts read (offset+limit) to verify reconcileFields tabs-branch parity with migrateSections.ts tabs handling — confirmed accurate on first read."
suggestions:
  - "For future finder dispatches on the comments category: the catalogue's 'Do NOT flag non-obvious WHY' rule is the primary decision gate for this area. Adding an explicit note to the catalogue or dispatch context that design-choice rationale blocks (Option X labels, phase-tagged invariants) typically qualify as load-bearing WHY would reduce time spent on borderline exclusion assessment."
```
