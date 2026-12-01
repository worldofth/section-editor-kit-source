# Process Reflection: pds-4.5-review documentation

## Friction

- The register re-carry is mechanical but long: 15 verbatim notes plus one re-addressed note. I extracted them from session-023 and session-024 with line-range `sed` instead of retyping, which avoids transcription drift. The line numbers were read first from the sweep, so a changed line would have shown up.
- The documentation prompt had been rewritten by the review-fix (next_task, current_phase), which removed the usual guess about `current_phase`. A prompt that is edited mid-pipeline is a good thing to keep in the handoff notes.
- A literal `=====` echo in a zsh one-liner broke the command (zsh treats `=word` as command expansion). Use `---` as a separator in shell output.

## Suggestions

None for templates. The review template's `type` choice (review vs review-fix) is clear when review-fix ran.
