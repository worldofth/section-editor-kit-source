agent_step: generator
tool_friction:
  - pattern: "grep alias conflict"
    detail: "CLAUDE.md warns that grep is aliased to rp in zsh, so Bash grep commands return no output. Used bash grep -n for helper function discovery — got empty output, had to switch to sed -n to read specific line ranges instead."
    count: 2
clean_runs:
  - "Read tool worked cleanly for all source file reads — ConfigTransformer.php (multiple passes), field-type YAMLs, React component files, test files, and context handoffs"
  - "Glob tool located all handoff files in predecessor task directories on first attempt"
  - "Edit tool applied all transformer changes cleanly on first attempt (file had been Read before each edit)"
  - "Write tool created hidden.yaml and both handoff files cleanly on first attempt"
  - "All validation commands (make test, npm run type-check, npm run build, npm run lint:config:field-types, npm run test) ran successfully on first attempt with no retries"
suggestions:
  - "For the grep alias issue: the prompt includes rg-based grep examples in the cross-cutting grep section — consistent. But internal investigation using grep (not rg) fails silently. Consider adding a note to the generator prompt: 'For file content inspection, prefer Read + offset/limit over Bash grep; if searching, use rg.'"
