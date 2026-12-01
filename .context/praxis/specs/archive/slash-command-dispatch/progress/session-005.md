## Session 5 - 2026-05-20T17:15:00Z

### Task: scd-2-2 - Rewrite CLAUDE.md frameworks pointer
**Status**: passed
**Complexity**: 15min

### What was done

The pointer at line 7 of `.claude/CLAUDE.md` was successfully rewritten. The original sentence — "Read it first to understand the routing protocol before invoking any framework operation." — has been replaced with an invocation pointer that names the slash-command forms: "Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`."

The edit was implemented as a single-line replacement within the `## Frameworks` section, preserving the paragraph structure and all other content. The file's line count remains at 20 lines (within the required 19–23 range), and the H2 heading, `## Project Pointers`, `### Praxis framework`, and `### Tools` sections are byte-identical to their pre-edit forms.

The git diff shows one hunk on line 7 with no other changes to the file.

### Changes made

- **File**: `.claude/CLAUDE.md` (line 7)
  - Removed: "Read it first to understand the routing protocol before invoking any framework operation."
  - Added: "Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`."

### Validations

All structural and semantic validations passed:

- **Line count**: 20 lines (within 19–23 guardrail)
- **Routing protocol deletion**: No residual "routing protocol" references
- **Slash-command invocation names**: Both `/praxis` and `/discovery` appear at line 7
- **Surviving sections unchanged**: `## Project Pointers`, `### Praxis framework`, `### Tools` and H1 all byte-identical to pre-edit form
- **Coherence**: The two-sentence `## Frameworks` section reads as a coherent pointer with no grammatical breaks or dangling clauses

### Lessons Applied

**`refactors-replace` (weight 4):** The new sentence is forward-facing and states what TO DO at invocation time: use `/praxis <route>` or `/discovery <route> [args]`. No transitional vocabulary ("previously", "used to", "now", "instead of", "superseded") was introduced. No reference to deleted routing-protocol prose or to the skill files by path. No expansion into sub-sections or multi-paragraph explanation. The lesson kept the diff surgical and focused on replacement rather than augmentation.

### Decisions Made

- **Wording choice**: The word "listed" replaces the prompt's suggested "indexed" for the registry reference. This aligns with `.frameworks/README.md`'s own post-scd-2-1 prose ("framework registry" and "each entry below names a registered framework"), making the pointer consistent with the file it references without importing vocabulary from the deleted routing-protocol section.

- **Compound-sentence form**: The replacement was joined to the line-6 sentence via semicolon, creating one compound line at line 7. This is the "merged into a single paragraph" option the prompt explicitly allows; it avoids introducing a new sentence and keeps CLAUDE.md compact.

### Next action

This task passes. The next task, scd-2-3 (Rewrite framework routes.md opening paragraphs), depends on scd-2-2 passing and is now unblocked.
