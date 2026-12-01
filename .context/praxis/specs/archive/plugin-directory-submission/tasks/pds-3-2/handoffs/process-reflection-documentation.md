# Process Reflection — documentation (pds-3-2)

## What went well
- The prompt's pre-listed copy locations for the two notes matched `rg -n -F '[pds-1-2 → pds-3-2]'` exactly, so the flip of all eight copies was mechanical and verifiable.
- The evaluator's mutation table and allowlist audit gave direct evidence for the closing conditions, so no judgement call was needed.
- Writing the diagram first and parse-checking it with mermaid-cli worked offline-free in this environment (exit 0).

## Friction
- Under zsh, `${PIPESTATUS[0]}` is empty (it is `pipestatus`), so the first parse check printed a blank exit code; I re-ran without a pipe to get a trustworthy `EXIT=0`. Prompts quoting parse-check commands should say to avoid piping the exit status.
- The session file gained a clumsy phrase in my first draft ("4 per note... 2 per session"), fixed by a self-read; drafting counts in prose is error-prone, so derive them from the grep output.
- The `[pds-3-1 → pds-3-2]` note is addressed to this task but the prompt said to leave other notes untouched. Flagging it for the review was the compromise; the template's owner self-check suggests a dedicated instruction for notes addressed to the current task would help.

## Suggestions
- Add to the documentation prompt for tasks that are the owner of any open note: "also sweep `→ <this task>]` for all origins", so the unlisted note is dispositioned deliberately rather than by exception.
