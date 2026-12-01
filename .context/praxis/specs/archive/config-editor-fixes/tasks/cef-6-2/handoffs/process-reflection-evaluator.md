```yaml
agent_step: evaluator
iteration: 1

tool_friction:
  - pattern: "URL pattern in browser scenarios does not resolve to a valid PHP route"
    detail: "The evaluator prompt specifies admin.php?page=wce-config-edit&type=field-type&path=text.yaml as Scenario A's navigation target. This URL is not defined in AdminPages.php (which only handles type=section and type=content-type). Navigating to it loaded the section editor (the else branch). Required pivoting to the showcase.yaml section editor and expanding a component accordion to reach the equivalent ComponentBody path. This added 3-4 extra tool calls (open URL, snapshot, see wrong page, open sections list, open showcase, expand component, scroll) before reaching the correct observation."
    count: 1

  - pattern: "Stale refs after scroll requiring re-snapshot"
    detail: "After clicking the Text accordion button (ref=e76) and scrolling to see the expanded content, the snapshot refs changed. Had to re-snapshot after scroll before taking the screenshot, adding an extra snapshot call."
    count: 1

clean_runs:
  - "All four mechanical checks (type-check, lint, test, build) ran on first attempt with no flags or retries needed."
  - "agent-browser login sequence (open, snapshot, fill, click) worked cleanly on first attempt using known ref pattern."
  - "Docker pre-checks (make ps, make isAccessible) ran cleanly on first attempt."
  - "git diff on TopLevelFields.tsx provided the full diff in a single call with no truncation or flag issues."

suggestions:
  - "For the tool_friction URL issue: the evaluator prompt should not hardcode type=field-type as the primary navigation target if that PHP route does not exist yet. The fallback instruction ('if unavailable, navigate via the config-editor entry') is buried and should be promoted. Consider rewording Scenario A's step 1 as: 'Navigate to the config editor sections list, open a section that contains a Text field component, and expand that component accordion to observe the field-type editor UI.' This avoids wasting tool calls on a 404-equivalent route."
```

---

```yaml
agent_step: evaluator
iteration: 2

tool_friction:
  - pattern: "viewport command not found"
    detail: "Attempted 'agent-browser viewport 1280 900' — the command does not exist in the CLI. Proceeded without setting viewport; the default viewport was sufficient for all scenarios."
    count: 1

  - pattern: "Snapshot output too large to scan in one pass for large section editor"
    detail: "The showcase.yaml section editor loads 50+ component cards, making snapshot output very long. Had to run snapshot with head/tail pipes and rg filters to find specific refs (tab triggers, component names). Required 3 separate snapshot passes to navigate the list."
    count: 3

  - pattern: "Tab/Sections field-type not present in showcase — had to add via picker"
    detail: "Scenarios C (Tab singular) and D (Sections) require field-type components that are not in showcase.yaml. Had to open the component picker, click Add Tab/Add Sections, and expand the newly added accordion. The approach worked but added 4-5 extra tool calls per scenario."
    count: 2

clean_runs:
  - "All four mechanical checks (type-check, lint, test, build) ran cleanly and passed on first invocation."
  - "Login flow, accordion expand, Options tab click, and screenshot capture all worked first attempt."
  - "git checkout -- showcase.yaml restored the file cleanly in one command."
  - "rg searches for COMMON_OPTION_HANDLES, tab labels, and import paths found results immediately."
  - "Component picker interaction (open, click Add, wait) worked in a single attempt each time."

suggestions:
  - "For 'viewport command not found': remove the 'set viewport to 1280x900' instruction from the evaluator prompt, or replace it with a note that agent-browser does not support a viewport command (the default viewport is sufficient)."
  - "For large snapshot friction: suggest using 'agent-browser snapshot -i 2>&1 | rg \"pattern\"' directly when scanning for specific refs in large pages, rather than raw snapshot output."
  - "For Tab/Sections picker friction: note in the evaluator prompt that these field-type components are not in any existing section fixture; suggest either using a test section YAML that pre-includes one of each structural field type, or acknowledging upfront that the component picker must be used."
```
