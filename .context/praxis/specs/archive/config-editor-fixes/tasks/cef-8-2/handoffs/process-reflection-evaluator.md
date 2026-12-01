```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Working directory prefix not needed — single repo, cwd already set"
    detail: "Prompt says to prefix all commands with 'cd {working-directory} &&'. In practice, the shell's cwd is already the project root and all npm/make commands ran cleanly without an explicit cd. No failures from this, but the instruction caused a brief mental pause before each command."
    count: 1
clean_runs:
  - "git diff ran first-try and showed the exact three-file diff the generator described."
  - "All four mechanical checks (type-check, lint, test, build) ran sequentially without failures or retries."
  - "Docker pre-check (make ps, make isAccessible) confirmed containers up on first try."
  - "agent-browser open/snapshot/click/screenshot sequence worked without CLI discovery loops — --help was read proactively per the prompt, but no unknown flags were encountered."
  - "Both browser checkpoints (F-1 repeater picker, F-2 tabs Add Tab) passed on first navigation attempt."
  - "Screenshot paths under handoffs/screenshots/ set correctly on first attempt."
suggestions:
  - "The 'Prefix ALL commands with cd {working-directory}' instruction creates friction when the evaluator runs in an environment where cwd is already set. Consider making this conditional: 'Prefix commands with cd {working-directory} && if the working directory may differ from the shell cwd'."
```
