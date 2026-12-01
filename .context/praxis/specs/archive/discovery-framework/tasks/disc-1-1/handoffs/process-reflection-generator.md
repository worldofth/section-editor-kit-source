```yaml
agent_step: generator
tool_friction:
  - pattern: "Parallel context reads before authoring"
    detail: "Four files were read in the first round (prompt, context-references, lessons index, progress index) and then three more canonical sources in a second round (praxis routes.md, communication-style.md, spec.md) plus two template files in a third round. The split into three Read rounds was correct — the second round couldn't start until the first confirmed which files were needed — but the third round (handoff templates) could have been batched with the second. No failures; just a slightly longer preamble."
    count: 1
clean_runs:
  - "All Write calls succeeded on first attempt. No Edit retries needed. The diff check on communication-style.md confirmed verbatim copy without requiring a re-read."
  - "The portability grep (rg for project identifiers) returned zero hits on the first run with no need for iteration."
  - "The git status check to decide on .gitkeep for routes/ resolved the ambiguity cleanly in one call."
suggestions:
  - "The context-references.md could pre-state that the handoff template files (.context/praxis/templates/handoff/) also need to be read before authoring begins — they are not listed as explicit runtime reads but are required to format the output correctly. Adding them to the context-references runtime-reads list would collapse the third Read round into the second."
```
