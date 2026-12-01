```yaml
agent_step: generator
predecessor_reads:
  - task_id: "dvr-2-1"
    handoff: "no direct handoff file read — the em-dash regex idiom was sourced from the live docs-site/src/lib/field-reference/generate.test.ts file per the task prompt's Step 1/3 instructions, not from dvr-2-1's handoff artefact"
    notes: "the prompt names dvr-2-1's recorded deviation (literal-glyph-in-regex) as the cautionary precedent; I read the live generate.test.ts source directly rather than dvr-2-1's handoff, since the prompt pointed at the source file as the authoritative form to copy"
tool_friction:
  - pattern: "Accidental literal em-dash glyph pasted into new file content"
    detail: "The first Write of no-emdash.test.ts contained two literal U+2014 glyphs (one in a doc comment, one in the regex source itself) instead of the JS Unicode escape, despite explicitly intending to avoid this per the prompt's Step 3 warning. Caught by running the self-sweep rg command immediately after Write, before running any test. Fixing it via the Edit tool failed once because old_string/new_string were reported as identical (the tool's own text rendering produced the same glyph on both sides), so I switched to a small Python script operating on raw bytes to force the ASCII escape sequence in unambiguously."
    count: 1
  - pattern: "Edit tool no-op due to old_string == new_string on glyph text"
    detail: "Attempting an Edit to replace the literal em-dash glyph with itself (because my own text generation reproduced the same glyph in both old_string and new_string) errored with 'No changes to make'. Resolved by dropping to a Python script that explicitly writes the four-character ASCII sequence \\u2014 instead of relying on the assistant's own text generation to produce an escape sequence, since generating an escape sequence in prose reliably risks producing the glyph it denotes instead."
    count: 1
clean_runs:
  - "Read all five Step-1 static-context files (smoke.test.ts, check-field-reference.mjs, generate.mjs, generate.test.ts, package.json) without any path or content surprises versus the prompt's description."
  - "readdirSync(dir, { recursive: true, withFileTypes: true }) worked first try on Node v24.9.0 for both the nested content/docs tree and the flat _generated tree, with entry.parentPath resolving correctly (entry.path was undefined/deprecated but unused)."
  - "npm test / npm run type-check / npm run build all ran clean on first invocation once the module was correct; no dependency, config, or path resolution issues."
  - "rg -oi '\\bcomponent\\b' word-boundary probes against the live tree matched the prompt's pre-solved allowlist counts exactly (one hit in composing-pages.mdx, two hits on one line in config-and-yaml.mdx) with no discrepancy to reconcile."
suggestions:
  - "For any task whose deliverable is itself a file that must carry zero em-dash glyphs (the self-trip-guard class of task), the prompt could explicitly recommend authoring the escape sequence via a non-prose tool path (e.g., a short script writing the four ASCII characters) rather than relying on the Write/Edit tool's text parameters, since an assistant's own text generation for describing 'the escape form' is itself prone to producing the literal glyph it is describing — this bit dvr-2-1 and then nearly bit dvr-4-1 the same way despite the explicit warning already being present in the prompt."
```
