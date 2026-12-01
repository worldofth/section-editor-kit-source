```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Edit tool cannot distinguish two identical-looking em-dash-bearing strings when the model itself typed both old_string and new_string with the same glyph"
    detail: >
      When trying to fix the lock-assertion regex from a literal '—' glyph to a
      '—' escape, three consecutive Edit calls failed with "No changes to
      make: old_string and new_string are exactly the same" — because typing the
      em-dash character twice in the tool call produces the identical Unicode
      code point both times, so there is no textual diff for Edit to apply even
      though the *intent* (glyph vs escape sequence) differs. Resolved by
      dropping to a Bash-run Python script that read the file, did a
      str.replace on the literal glyph with the literal ASCII escape-sequence
      text, and wrote the file back — a mechanism that isn't fooled by
      character identity the way the Edit tool's diff match is.
    count: 3
clean_runs:
  - "All Read-then-Edit calls for the six em-dash format-string and comment sites across generate.mjs, generate.test.ts, integration.mjs, and check-field-reference.mjs succeeded on the first attempt using exact marker-based old_string matches."
  - "npm run generate:field-reference, npm run check:field-reference, npm test, and npm run build all ran cleanly with no flag discovery or retries — package.json script names matched the task prompt's Step 1 confirmation exactly."
  - "Full-repo rg -c '—' docs-site/ -g '!node_modules' sweep (self-initiated, not prescribed) correctly surfaced the self-introduced regression before it reached the handoff, and correctly confirmed all remaining matches were legitimately out of scope (Phase 3's content/** prose, unrelated non-subsystem files)."
suggestions:
  - "For any future task that asks an agent to author a regex/string literal asserting the ABSENCE of a specific Unicode character (e.g., a regression-lock test for an em-dash ban), the task prompt could pre-empt the self-reintroduction trap by explicitly naming the Unicode-escape form (\\u2014) as the required authoring convention, rather than leaving the agent to discover mid-task that a literal glyph in a negative-assertion regex still counts as an occurrence under a naive repo-wide character sweep."
```
