# Process reflection: evaluator pds-2.5-1

Tool-call friction only.

- First embed/voice sweep failed because a zsh variable holding several paths was quoted as one word; a zsh array fixed it.
- The first source read of StarterInstaller.php was truncated by output size; reading line ranges worked better.
- The voice-rulebook banned-term list was not in the prompt; found at `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` lines 111-117.
