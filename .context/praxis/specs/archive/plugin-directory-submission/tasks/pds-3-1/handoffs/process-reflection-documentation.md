# Process Reflection: documentation (pds-3-1)

## What went well
- The prompt's fixed-string sweep per coordination-note tag found all eight copies (source, numbered re-carries inside backticks, line-start re-carries) in one pass. Flipping them with a scripted exact-token replacement, then re-running both sweeps, gave a mechanical "no (open) copy remains" proof.
- The generator and evaluator handoffs were precise (hashes, comm results, counts), so the session could quote evidence directly.

## Friction
- Numbered-list re-carries wrap the token in backticks and carry no body, so they cannot take a resolution clause. Only the source and line-start copies got a `(resolved: ...)` clause; the template's "append the resolution clause" wording does not address this shape.
- The template's self-grep counts only the session's own file, but a closed-note sweep also hits the new session when its prose names the tag. I avoided naming the full tag in session-016 prose where I could, but the closed-token mention remains visible to `rg -F '(closed: pds-3-1)'`.
- Deciding whether to re-carry the 10 still-open notes into the new session is unspecified for non-deviation steps. I did not re-carry (the original tokens remain the register), emitting only new notes.

## Suggestions
- State in Step 3b how to flip backticked numbered-list re-carries (token only, no clause).
- State whether a documentation step re-carries still-open notes into each new session or relies on origin tokens.
