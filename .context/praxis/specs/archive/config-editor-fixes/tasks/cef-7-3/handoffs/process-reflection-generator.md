agent_step: generator
tool_friction:
  - pattern: "Color picker portal corrupts email field ref"
    detail: |
      The nativeValueSetter approach for filling the hex color input (react-colorful HexColorInput rendered in a portal) twice 
      caused the email field to be overwritten. When using `agent-browser fill @e[ref]` for the hex input ref, the ref mapping 
      resolves to the email field's DOM position because the portal element appears at the top of the accessibility tree near the 
      email field's position. Result: email field value becomes the hex color string (e.g., "phase7@example.testff6600").
      Fix: Used JS eval nativeValueSetter targeting the hex input by value (`document.querySelectorAll('input').filter(el => el.value === '000000')`) 
      rather than by ref, which successfully targeted the correct element and fired React's onChange without corrupting email.
    count: 2
  - pattern: "Multi-select cmdk options not in accessibility tree"
    detail: |
      The multi-select field (SelectMultiple) uses cmdk Command component. Options are in the DOM with `data-value` attributes 
      but not in the accessibility tree. `agent-browser click @e[option-ref]` and agent-browser type on the combobox opened 
      wrong dropdowns. Solution: `document.querySelector('input[placeholder="Select options..."]').click()` to open, then 
      wait for `agent-browser snapshot` to show listbox, then `agent-browser click @e[option-ref]` from the listbox.
    count: 1
  - pattern: "TimePicker fill requires JS eval not agent-browser fill"
    detail: |
      The TimePicker component's time inputs use `onBlur` to commit values (not `onChange`). Using `agent-browser fill @e[ref] "2"` 
      followed by Tab closed popup dialogs or moved focus incorrectly. Solution: Used JS eval approach: 
      `document.querySelectorAll('input.flex.h-8.w-12')[0].focus(); input.value = '2'; input.dispatchEvent(new Event('change',...)); input.blur()`. 
      This reliably updated the TimePicker state.
    count: 3
  - pattern: "Calendar navigation required manual 3-click sequences"
    detail: |
      Date pickers (calendar, date-range, datetime) open at the current month (April 2026) and required navigating 3 months 
      to reach July 2026. After each UI interaction or snapshot refresh, the popup might close or refs become stale, requiring 
      re-opening. Multiple navigation sequences were needed for the date-range field (opened/closed 3 times total to set 
      start/end correctly despite UTC offset complications).
    count: 4
  - pattern: "Slider keyboard control — must focus via JS then use native keys"
    detail: |
      Radix Slider does not respond to `slider.dispatchEvent(new KeyboardEvent('keydown', ...))` in JS eval. Must focus via 
      `document.querySelectorAll('[role=\"slider\"]')[N].focus()` in JS eval, then use native `agent-browser key "End"` / 
      `agent-browser key "ArrowRight"` / `agent-browser key "ArrowLeft"`. This worked reliably. 25 ArrowLeft presses for 
      single slider (100→75) and 20 each for dual slider (min 0→200, max 1000→800) were needed.
    count: 1
  - pattern: "Page navigation caused by ksSections 'Add undefined' button"
    detail: |
      Clicking the ksSections "Add undefined" button navigated away from the WCE editor page, destroying all unsaved React 
      state. Happened twice. Each time required navigating back to post.php?post=175&action=edit, re-expanding the Kitchen Sink 
      component, and re-filling several fields (color, calendar, repeater, tabs). The button label "Add undefined" indicates 
      the section handle "cta-1" is not resolving in the test environment.
    count: 2
  - pattern: "Hidden input JSON inspection for state verification"
    detail: |
      The WP post form contains a hidden input with the serialized WCE state JSON. Repeatedly used 
      `document.querySelectorAll('input[type=\"hidden\"]').find(el => el.value && el.value.includes('KEY'))?.value.match(/.../)` 
      to verify individual field values without saving. This was reliable and essential. No friction — documenting as a pattern 
      for future sessions.
    count: 0

clean_runs:
  - "JS eval nativeValueSetter for color picker (once correct element targeted by value not ref) — updated state reliably"
  - "Repeater Add Entry + fill — two rows added cleanly with correct platform/url values"  
  - "Tabs Tab One and Tab Two fill — standard fill on textbox/spinbutton refs worked first try"
  - "Media library selection (image, file, gallery) — standard checkbox click + action button pattern worked reliably"
  - "Block Padding defaults — pre-populated correctly from YAML; no authoring needed"
  - "WP-CLI post meta inspection — confirmed all stored values precisely"
  - "ksChildren 'Add Child Item' — single click added entry to state; the crash was in rendering not in the add action"
  - "Page Move to Trash — single click, confirmed 'moved to Trash' notice"

suggestions:
  - "Add a note to browser-procedure.md that color picker hex inputs rendered in portals CANNOT be targeted by agent-browser fill @ref — must use JS eval with element.value matching. The portal ref misidentification is a systematic issue, not a one-off."
  - "Add a note to test-values.md that ksTextarea should be filled by typing actual newline (Shift+Enter) not using \\n literal in agent-browser fill, to get correctly stored newlines."
  - "Document the TimePicker fill pattern: always use JS eval (focus, set value, dispatch change, blur) rather than agent-browser fill + Tab, because Tab may close popups."
  - "Add to browser-procedure.md: before saving, verify state by inspecting hidden input JSON — this catches state loss from navigation incidents before wasting a save."
  - "Add lesson about ksSections navigation hazard: the 'Add undefined' button fires navigation (not just a React state update) when section handle cannot be resolved. Any sections field with unresolved handles should be documented as a known hazard before browser testing."
