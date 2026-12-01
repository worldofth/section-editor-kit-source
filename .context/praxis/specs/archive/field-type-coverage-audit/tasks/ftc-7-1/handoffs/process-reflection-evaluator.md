```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing — read to understand which tests were inverted, which files changed, and what Deviations were recorded."
tool_friction:
  - pattern: "agent-browser select command failed on combobox ref"
    detail: "Attempted `agent-browser select @e104 'page'` on the Link type combobox. Command failed with 'Element not found or not visible'. Had to use click + snapshot to get fresh option refs, then click the Page option directly. The combobox was a custom shadcn combobox, not a native <select> element."
    count: 1
  - pattern: "agent-browser snapshot too broad to filter inline"
    detail: "Full page snapshots include 150+ elements. Had to pipe through `rg` repeatedly to filter for relevant elements. On one occasion the rg pattern was incorrectly treated as a grep -E flag and failed (shell alias issue). Switched to bare `rg` invocation."
    count: 1
  - pattern: "WPI-5-4 fixture section not yet added to page"
    detail: "Post-343 was a draft page with 'No components added yet'. Had to click Add Component and add the WPI-5-4 fixture section before the relational fields were visible. The generator's screenshots show an already-populated section, suggesting the generator's session state carried the section from a prior run. The evaluator's independent session started from scratch."
    count: 1
clean_runs:
  - "All mechanical checks (type-check, lint, test, build) ran first-try with no retries needed."
  - "Test inversion audit rg commands all returned expected results on first invocation."
  - "git diff commands correctly scoped to hook files and main.yaml — no unexpected modifications."
  - "Bundle freshness stat commands produced clear timestamps confirming bundles newer than sources."
  - "Login, Add Component, and click-on-combobox scenarios all completed without session restarts."
  - "Scenarios 1 and 2 (post-object, user) worked first-try with results visible in 1500ms wait."
  - "Scenario 3 link page-search worked first-try after switching link type to Page."
suggestions:
  - "For evaluator prompts covering LinkField page-search scenario: note that the link type selector is a custom combobox, not a native <select>. The pattern should be `snapshot -i` → click `@eN` (link type combobox) → `snapshot -i` to get option refs → `click @eN` (Page option) — not `select @eN 'page'`."
  - "For evaluator prompts covering browser scenarios on draft pages with fixture sections: note that an independent evaluator session starts with no sections on the page, and must use Add Component to add the fixture section before the relational fields are visible. The prompt should explicitly instruct the evaluator to add the section if not already present."
```
