# Process Reflection — review-fix (mf-5-review)

Friction only.

- **T1's second target was under-specified.** The review report and human-decision record both name "the phase-review template's Search-Tool Discipline note", but `templates/review/phase-review.md` has no Search-Tool Discipline section — it greps heavily without one. Resolved by adding a concise `### Search-Tool Discipline` subsection under `## How to Work` rather than editing a note that did not exist. Cost: one extra grep pass over the review templates to confirm the section's absence before deciding placement. A future review recommending a template edit could name the target section only if it exists, or say "add a section if absent".

- **Coordination-note closure surface count.** The phase-review template's step-9 procedure says to flip the token "in the source session file" (singular), but the documentation register also mirrors the full greppable token into the task's `documentation-result` handoff. Deciding whether to flip the mirror too required checking the Phase 3 measurement-note precedent (which had no full-token handoff mirror, so the question never arose there). Flipping the mirror is the cleaner call — otherwise the next phase's sweep re-surfaces an already-closed note — but the template does not state this explicitly. Cost: two extra precedent-locating greps.

- No tool-call friction otherwise: the leading-dash `rg -F` patterns this task's T1 addresses were themselves avoided by using anchored/`-c` forms and quoted literals throughout; no `grep`/`rg` invocation failed or needed retry.
