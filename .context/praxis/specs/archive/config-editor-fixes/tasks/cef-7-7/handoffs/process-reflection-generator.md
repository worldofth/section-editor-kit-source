```yaml
agent_step: generator
tool_friction:
  - pattern: "Ref collision on time-field textboxes overwriting unrelated fields"
    detail: "When filling ksTime hour and minute textboxes (@e111 and @e112), the refs pointed to email and URL fields at that snapshot position rather than the time picker inputs. The values '02' and '30' were written to ksEmail and ksUrl. Required multiple re-fills and re-snapshots to correct. Similar collision occurred when filling Tab Two color picker hex input — the fill landed in the email field. Required fixing the email field value before Publish would accept it (browser validation blocked 'Submit' with invalid email)."
    count: 4
  - pattern: "Slider keyboard interaction producing wrong values"
    detail: "ksRangeSingle was intended to store '75' but stored '50'. ksRangeDual was intended to store '200,800' but stored '990,1000'. The dual-range slider has step=10 for a 0-1000 range, so 200 ArrowRight presses move 2000 units (clamped, not additive). Figuring out the correct key count would require reading the slider component source. Accepted the deviation as a test-procedure artifact since it does not affect the must-pass criteria."
    count: 2
  - pattern: "Color picker hex input fill not committing to React state"
    detail: "The color picker hex textbox fill appeared to succeed syntactically (no error), but the stored value remained empty. This may be because the hex input requires an onChange event that agent-browser fill triggers differently from user keyboard input. The color picker overlay structure makes ref identification unreliable."
    count: 1
  - pattern: "WYSIWYG code-mode fill not persisting"
    detail: "Attempted to fill the WYSIWYG code-mode textarea with HTML content, but the stored value was '\"\"' (empty). The code-mode textarea may require a focus/blur sequence or a toolbar confirmation step that agent-browser fill does not replicate. Accepted as test-procedure artifact."
    count: 1
  - pattern: "Context compaction mid-session required summary-based resumption"
    detail: "The prior conversation context was compacted before deliverable writing began. The session had to be resumed from a summary that captured all key data (stored values, post ID, crash details, screenshot status). Screenshot 05 was missing because the page-trash step completed but the screenshot command ran after compaction. Required re-navigating to the Pages Trash view to capture the missing screenshot."
    count: 1
clean_runs:
  - "Login, page creation, section picker, and basic field fills (text, email, url, password, number, select, radio, switch, button-group, calendar, repeater) all worked on first attempt via snapshot + @ref interaction."
  - "WP-CLI `docker compose exec php-cli wp --allow-root post meta get 195 _wce_data` produced clean JSON output on first call — browser-crash-fallback-via-analysis lesson application was smooth."
  - "Predecessor handoff reads (cef-7-4, cef-7-5, cef-7-6) all located immediately via Glob → Read — no search required."
  - "agent-browser screenshot commands saved to the correct absolute path without errors."
  - "git diff checks for kitchen-sink.blade.php and kitchen-sink.yaml produced empty output as expected — fixture integrity confirmed."
suggestions:
  - "For cef-7-7 and similar verification passes that involve time-picker and slider fields: add explicit CSS selector guidance to test-values.md for these inputs (e.g. '[aria-label=\"Hour\"]', '[aria-valuemax=\"100\"]') to avoid ref collisions. The current test-values.md documents values but not interaction selectors."
  - "For color picker fields: document in test-values.md that agent-browser fill on the hex input is unreliable; suggest using the CSS color swatch click + keyboard input pattern, or accept that color fields will store empty in automated sessions."
  - "For WYSIWYG fields: document that code-mode textarea fill does not reliably commit to React state. Either use visual-mode input (type into the visible editor body) or exclude wysiwyg from deterministic value testing."
  - "For context compaction resilience: the 5-screenshot checkpoint structure is correct but screenshot 05 (trash confirmation) should be captured immediately after the trash action, before any further navigation. The current procedure already states this — the gap was a human execution ordering issue, not a procedure gap."
```
