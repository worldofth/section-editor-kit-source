```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "pds-2-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 evaluated; generator-result-1.md read for the Playwright blocker background"
tool_friction:
  - pattern: "Wrong iframe selected in agent-browser eval"
    detail: "document.querySelector('iframe') returns the TinyMCE iframe once the classic editor loads, so the first probe falsely showed 0 sections; re-ran with iframe.border-0"
    count: 1
  - pattern: "zsh shell quirks"
    detail: "a `$d.dev...` loop variable and a stray '=' in a for-list tripped zsh ('= not found'); re-ran with quoted expansions"
    count: 2
  - pattern: "Pass S JSON parsing"
    detail: "make wp-cli output has a leading text preamble and is a JSON array; first parse attempt assumed an object"
    count: 1
clean_runs:
  - "make test, check-pot, both builds, both Playwright projects (sequential) and type-check/lint/vitest ran first time"
  - "Container names from docker ps; page discovery via wp post meta list"
suggestions:
  - "The evaluator prompt should say the preview iframe selector is `iframe.border-0` (TinyMCE adds a second iframe on pages with the classic editor)."
```
