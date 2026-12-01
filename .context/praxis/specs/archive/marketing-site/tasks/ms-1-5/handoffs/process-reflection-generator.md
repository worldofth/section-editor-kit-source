agent_step: generator
predecessor_reads:
  - task_id: "ms-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for confirming the live scaffold shape — Vitest node-environment config, npm scripts, and that src/pages/index.astro is the only authored content in Phase 1 (no src/content collection yet)."
tool_friction:
  - pattern: "Self-authored file violated its own no-literal-glyph instruction on first draft"
    detail: "The initial Write of no-emdash.test.ts pasted the literal U+2014 glyph into several prose comments and into the em-dash matcher regex itself, directly contradicting the task's explicit 'never the literal glyph' instruction. Caught by grepping the freshly-written file with `rg $'\u{2014}'` immediately after the Write, before running any tests. Fixed via a Python script matching `chr(0x2014)` and rewriting each line to a colon/period-based restructure, executed via Bash so the glyph was never re-typed through the Edit/Write tool parameters."
    count: 1
  - pattern: "Python one-line-match script failed once on a whitespace-prefix mismatch"
    detail: "The fix_emdash.py script's replacement tuple for the `custom` block comment included two leading spaces that weren't in the actual file (top-level `//` comments have no indentation), so `text.count(old) != 1` raised before any writes occurred (safe — the script only writes after all replacements succeed). Corrected the match string's leading whitespace and re-ran; succeeded on the second attempt."
    count: 1
clean_runs:
  - "Reading voice.yaml's terminology-bank.banned array in full and cross-checking it against voice-rulebook.md's independently-authored 'Banned terms (19)' paragraph — both enumerations matched exactly, giving high confidence the 19-term list is complete without needing a third source."
  - "The docs-site source files (no-emdash.test.ts, smoke.test.ts) were read in full on the first pass and their structure (shared fileContents Map, describe-block shape, allowlist shape) was reproduced without needing a second read."
  - "npm run test / type-check / build all passed cleanly on first invocation once the em-dash self-trip was fixed — no dependency or config friction in the marketing-site Vitest setup ms-1-1 scaffolded."
  - "The mutation self-test (plant banned term + raw-byte em dash via a Python script, run test, confirm RED, delete, confirm GREEN) executed cleanly in one pass with no retries."
suggestions:
  - "For any future task that instructs 'author the forbidden character as its escape, never the literal glyph,' the generator should run a self-grep for the literal glyph against its own freshly-written file as a mandatory step immediately after the Write/Edit call, before moving on to the next deliverable — this task's tool_friction entry #1 would have been caught even earlier (before any content was layered on top) with that habit."
