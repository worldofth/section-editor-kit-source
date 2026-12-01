# Generator Result — scd-2-2 (iter-1)

## What was implemented

The sentence at line 7 of `.claude/CLAUDE.md` — "Read it first to understand the routing protocol before invoking any framework operation." — was replaced with a single-sentence invocation pointer: "Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`." The sentence sits on the same line as the paragraph's opening sentence (which names `.frameworks/README.md` as the registry), preserving the existing paragraph shape exactly. The file's line count remains 21 — no lines were added or removed.

## Files changed

- `/data/projects/wp-component-editor/.claude/CLAUDE.md` — Replaced "Read it first to understand the routing protocol before invoking any framework operation." with a slash-command invocation pointer naming `/praxis <route>` and `/discovery <route> [args]`.

## Deviations

None. The live file's line numbers matched the plan at edit time (target sentence on line 7). The replacement was authored as a continuation of the existing line-6 sentence, semicolon-joined, forming one compound line at line 7. This is the "merged into a single paragraph" option the prompt explicitly allows ("one merged sentence is also fine"). Wording varies slightly from the prompt's suggested shape — the word "listed" replaces "indexed" for the registry reference — chosen because `.frameworks/README.md`'s own prose uses "framework registry" and "each entry below names a registered framework", so "listed" fits the file's post-scd-2-1 tone naturally without importing vocabulary from the deleted routing-protocol section.

## Coordination notes

None. This task owns `.claude/CLAUDE.md` exclusively within Phase 2. scd-2-1's deletion of the routing protocol from `.frameworks/README.md` landed cleanly (confirmed by reading the live file and the scd-2-1 generator-result-1.md handoff); no carry-forward deviations affect this task's framing.

## Lessons applied

**`refactors-replace` (weight 4):** The lesson kept the following out of the diff entirely:

- No "previously you would have read the routing protocol" framing or transitional clause was added.
- No reference to the deleted routing protocol section — not as a struck-through heading, not as a parenthetical "the routing protocol has been replaced by slash commands", not as an archived pointer.
- No expansion into a sub-section like "### Slash Commands" explaining the dispatch mechanism.
- No mention of the skill file paths (`.claude/skills/praxis.md`, `.claude/skills/discovery.md`) — the slash-command form is the user-facing surface; the implementation files are not the pointer's subject.

The new sentence states what TO DO at invocation time: use `/praxis <route>` or `/discovery <route> [args]`. It does not describe what was removed. The pointer is forward-facing and self-contained.
