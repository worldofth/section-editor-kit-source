## Iteration 1

```yaml
agent_step: evaluator
tool_friction:
  - pattern: "agent-browser select fails on custom combobox component"
    detail: "The Type dropdown is a custom React combobox, not a native <select>. Using 'agent-browser select @ref value' failed with 'Node is not an <input>, <textarea> or <select> element'. Had to click the combobox to open it, then snapshot to see options, then click the option by ref."
    count: 2

  - pattern: "snapshot -i refs become stale after scroll"
    detail: "After scrolling the page, previously captured @refs returned 'Element not found or not visible'. Required re-running snapshot -i after each scroll before using refs. This added extra round-trips."
    count: 3

  - pattern: "agent-browser scrollintoview fails with @ref selector"
    detail: "scrollintoview @e119 returned 'Unsupported token @e119 while parsing css selector'. The scrollintoview command does not accept @ref selectors unlike click/fill. Had to use scroll up/down instead."
    count: 1

clean_runs:
  - "Reading commands.json and template files in parallel on first attempt"
  - "make isAccessible pre-check succeeded on first attempt"
  - "Login flow (open → snapshot → fill credentials → click login) worked without retries"
  - "Screenshots saved to task handoffs directory without path issues"
  - "DOM eval() inspection of meta-config JSON confirmed correct YAML parse and field counts"
  - "Reading EditorStateContext.tsx revealed root cause of showWhen failure clearly"

suggestions:
  - "Add a note to agent-browser patterns: custom React comboboxes require click-to-open then click-option rather than 'select'. The wp-login-flow note mentions this for login but the general pattern should be documented."
  - "Document that snapshot -i refs expire on scroll — prompt should note to re-snapshot after any scroll before clicking."
  - "Add 'scrollintoview does not support @ref syntax — use scroll up/down instead' to agent-browser patterns section."
```

## Iteration 3

```yaml
agent_step: evaluator

tool_friction:
  - pattern: "Admin page slug discovery loop (same as iteration 2)"
    detail: "Navigated to 'component-editor-sections' (guessed slug) which returned 'Sorry, you are not allowed to access this page.' Had to read AdminPages.php to find the correct slug 'wce-config'. The correct slug was already documented in the iteration 2 process reflection but not retained in the prompt."
    count: 1

  - pattern: "Menu click silently returned to dashboard"
    detail: "Clicked the 'Sections' link via snapshot ref and 'find text Sections click' — both resulted in returning to the admin dashboard instead of navigating. WP admin menu links for hidden/submenu pages do not navigate reliably via agent-browser click. Direct admin.php?page= URL navigation is the only reliable approach."
    count: 2

  - pattern: "agent-browser select @ref failed for custom combobox (same as iterations 1 and 2)"
    detail: "First attempt used 'agent-browser select @e122 text' which failed with 'Element not found or not visible'. Required clicking the combobox first, then snapshot -i to get option refs, then clicking the option ref."
    count: 1

clean_runs:
  - "All 12 browser checkpoints passed on first attempt once correct navigation URL was known"
  - "Screenshot saves to task-folder/handoffs/screenshots/ worked correctly for all screenshots"
  - "git diff commands for qualitative review worked cleanly — all changed files identified immediately"
  - "Schema grep against component.schema.json found all relevant field option definitions first try"
  - "Read on section.yaml (1023 lines) loaded completely in one call"
  - "make isAccessible pre-check and login flow worked without friction"

suggestions:
  - "The WordPress admin slug discovery problem recurred across all 3 evaluator iterations. The evaluator prompt should state: 'Check AdminPages.php for correct page= slug values before navigating' or include the known slugs (wce-config, wce-config-content-types, wce-config-edit) directly in the scenario URLs."
  - "Document that WP admin submenu links are not reliably clickable via agent-browser — always use direct admin.php?page= URLs instead of clicking menu items."
  - "The custom combobox pattern (click-open → snapshot → click-option) has appeared in all 3 evaluator reflections. This should be promoted to the evaluator prompt's Patterns section as a named pattern: 'React custom select: click combobox → snapshot -i → click option ref'."
```

## Iteration 2

```yaml
agent_step: evaluator
tool_friction:
  - pattern: "agent-browser select @ref failed for combobox — needed eval + nativeInputValueSetter"
    detail: >
      The Type combobox snapshot showed as 'combobox [ref=e119]' but 'agent-browser select @e119 "text"'
      failed with 'Element not found or not visible'. Used eval with
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set + dispatchEvent
      to trigger React's onChange handler.
    count: 2
  - pattern: "Wrong WordPress page slug on first Sections navigation"
    detail: >
      Guessed 'admin.php?page=component-editor-sections' from the menu label — returned HTTP 403.
      Had to use eval to inspect anchor href, discovered actual slug is 'admin.php?page=wce-config'.
    count: 1
  - pattern: "agent-browser click ran in background mode"
    detail: >
      'agent-browser click @e47' executed in background, output written to temp file. Required
      separate 'get url'/'get title' calls to verify navigation.
    count: 1

clean_runs:
  - "git diff to inspect source changes — clean output, immediately useful"
  - "python3 eval of component.schema.json to enumerate all *FieldOptions types — worked first attempt"
  - "make isAccessible and login flow — no friction"
  - "Screenshot captures all saved to correct task handoffs directory"

suggestions:
  - >
    Generator prompt should explicitly require 'npm run build' whenever src/ TypeScript files
    are modified and 'browser' is in the validations array. The omission of a rebuild step
    was the sole cause of the iteration 2 browser failure despite correct source-level fixes.
  - >
    Evaluator prompt or MEMORY.md could note that WordPress admin page slugs often differ from
    menu labels — instruct evaluation to use eval to inspect anchor href rather than guessing
    from menu label text.
```
