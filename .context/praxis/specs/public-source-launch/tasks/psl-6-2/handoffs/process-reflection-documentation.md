# Process reflection: psl-6-2 documentation

## Friction

1. The prompt's exposure sweep predicted `exit=1`, but `google-site-verification[=]` matches the chapter's own description of the TXT value's form (`operations/launch.md:199`, present at HEAD) and two frozen task-creation reviews, so the sweep exits 0 with three prefix-only hits. A "must be exit 1" check over `operations/` and `handoffs/` cannot hold while those lines exist. Suggestion: scope the pattern to a value shape (`google-site-verification=[A-Za-z0-9_-]{20,}`) or exclude the known description lines.
2. My first re-check of the sweep piped through `cut`, which swallowed `rg`'s exit code (`exit=$?` read `cut`). I re-ran it with `${pipestatus[1]}` and `-o`. The shell-hazards file has no hazard for pipe-swallowed exit codes outside `pipefail`.
3. The prompt's "rewrite only the trailing `(newest token at session-NNN.md:L)` citation" does not match the register, where the older notes carry `(original token at session-036.md:NN)` or no citation. I copied them verbatim and left them unchanged; the prompt could say which form to expect.
4. The session file changed on disk between two of my calls (the harness reported it after my append and after the index edit). It was my own appends, so no action; the notice made me re-verify the 15-token count with `rg -c`.
5. Writing the session in one Write and then fixing a sloppy line-number phrase in the chapter-corrections paragraph cost one extra Edit; I should have read the step 2 line number with `rg -n` before drafting the paragraph.
