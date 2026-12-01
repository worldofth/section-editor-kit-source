agent_step: generator
tool_friction:
  - pattern: "rg --include flag not recognised"
    detail: "Used `rg --include='*.tsx'` in a Bash call, which failed with 'unrecognized flag --include'. Had to rerun using the Grep tool instead (which handles type/glob filtering correctly)."
    count: 1
  - pattern: "Edit failed due to import block mismatch (iteration 2)"
    detail: "First Edit attempt on ComponentBody.tsx tried to match a block starting with `import { useState }` but that import didn't exist in ComponentBody yet (it was a new addition). The old_string assumed the current file state, not the pre-edit state. Had to re-read the file and match only the existing imports before adding the new ones."
    count: 1
clean_runs:
  - "All Read calls succeeded on first attempt — no stale line-number references encountered."
  - "Edit to TopLevelFields.tsx applied cleanly first try (iteration 1); old_string was unique and matched exactly."
  - "Write for TopLevelFields.test.tsx created cleanly (iteration 1)."
  - "All five new TopLevelFields tests passed on the first run."
  - "Appending partition tests to ComponentBody.test.tsx (iteration 2) matched cleanly first try."
  - "All 1572 tests passed on first run in iteration 2. Type check and lint clean."
suggestions:
  - "The CLAUDE.md note says 'use ripgrep (rg)' but doesn't flag that `--include` is not a valid rg flag (use `-g` glob or `-t` type instead). Adding a one-line note to CLAUDE.md that the correct rg flag for file filtering is `-g '*.tsx'` not `--include='*.tsx'` would prevent this class of Bash failure."
  - "When adding new imports to an existing file, the Edit old_string should match only the imports already in the file — not include the new import being added. A brief reminder in the generator prompt template that 'old_string must be the content as it exists before the edit' would prevent the iteration-2 import mismatch."
