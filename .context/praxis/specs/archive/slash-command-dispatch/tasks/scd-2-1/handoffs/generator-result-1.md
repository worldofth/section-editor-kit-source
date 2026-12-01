# Generator Result — scd-2-1 (iter-1)

## What was implemented

Two targeted edits were applied to `.frameworks/README.md`. First, the intro paragraph's trailing clause — "and the routing protocol Claude uses to navigate them" — was removed, leaving the sentence reading "This file is the framework registry." Second, the entire `## Routing Protocol` H2 section (the heading plus five paragraphs covering the four-case dispatch inference logic and the closing "When in doubt" sentence) was deleted in full. The two surviving H2 sections (`## Framework Registry` and `## Framework and Context Convention`) and the H1 title line were not touched. The deletion is safe because Phase 1's two dispatch skills (`.claude/skills/praxis.md` and `.claude/skills/discovery.md`) are now in place as deterministic dispatch surfaces with three anti-inference directives each, confirmed by reading both files before editing.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/README.md` — Deleted `## Routing Protocol` H2 section; trimmed "and the routing protocol Claude uses to navigate them" clause from intro paragraph.

## Deviations

None. The live file's line numbers (intro clause at line 3, `## Routing Protocol` H2 at line 21) matched the plan's numbers at edit time. No rephrasing of the intro paragraph was needed — the clause excision left a grammatically clean sentence.

## Coordination notes

None. This task owns `.frameworks/README.md` exclusively within Phase 2. The sibling tasks scd-2-2 and scd-2-3 own `.claude/CLAUDE.md` and the framework `routes.md` files respectively; no file is shared.

## Lessons applied

**`refactors-replace` (weight 4):** The lesson kept the following out of the diff entirely:

- No "deprecated" marker or struck-through heading was added to the deleted section.
- No transitional shim paragraph ("the routing protocol has been superseded by `/praxis` and `/discovery`") was inserted anywhere in the file.
- No commented-out copy of the four-case dispatch logic was preserved.
- No fallback prose explaining what the protocol used to do was left in place.

The replacement for the deleted prose is the Phase 1 dispatch skills — `.claude/skills/praxis.md` and `.claude/skills/discovery.md` — authored upstream. Nothing in this edit refers to those files; the surviving `.frameworks/README.md` describes what IS (the registry), not what WAS (the inference layer). The deletion is clean cut.
