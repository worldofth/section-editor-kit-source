agent_step: generator
tool_friction:
  - pattern: "Edit left blank line after removing a JSON script entry"
    detail: "First Edit on package.json removed 'dev:harness' line but left a blank line in place of it. Required a second Edit to collapse the blank line. The issue was that the matched old_string ended with a newline, leaving the preceding blank line of the entry boundary visible."
    count: 1
clean_runs:
  - "Read calls for all target files (package.json, commands.json, ARCHITECTURE.md, README.md, composition-diagram.md, php-evaluator.md) all succeeded first attempt with full content visible."
  - "rm -rf on src/dev/ and rm -f on dev.html both succeeded first attempt."
  - "All five Edit calls for partial removals succeeded on first attempt (after the one blank-line cleanup in package.json)."
  - "All five rg verification searches ran cleanly first attempt and produced the expected zero-hit results."
  - "Pre-verification rg searches (production imports, vite.config.ts references) ran cleanly first attempt."
suggestions:
  - "For JSON script removal: the target-files.md instruction could include a note that removing a JSON key line should match the full line including the trailing comma and newline, to avoid leaving orphan blank lines. The current instruction lists the script keys to remove but doesn't address JSON whitespace handling."
