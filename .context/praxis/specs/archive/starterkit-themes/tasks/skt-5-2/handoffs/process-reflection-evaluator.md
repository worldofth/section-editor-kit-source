agent_step: evaluator
predecessor_reads:
  - task_id: "skt-5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "the artefact under evaluation — read in full before starting, including the Deviations section, to assess Deviation #1's soundness rather than take it on trust"
  - task_id: "skt-5-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "not formally required by this task's lessons, but read for the lint-config coverage-gap precedent (same finding recurs here) and the status/verdict format to mirror for consistency"
tool_friction:
  - pattern: "WYSIWYG intro field didn't reflect in the live preview iframe after filling the Code-tab textarea"
    detail: "Filled the intro field via the wp-wysiwyg Code-view textarea (per the project's TinyMCE interaction guidance), but the preview iframe's rendered <section> still showed an empty intro <div> until clicking back to the Visual tab, which triggered switchEditors' textarea->TinyMCE sync and only then propagated to the editor's React state / preview fetch. Not a template defect (confirmed backdrop was a pure editor-UI sync quirk) but cost one extra snapshot+read cycle to diagnose."
    count: 1
  - pattern: "Icon-picker popover snapshot required scoping to a floating dialog role, not the ref returned by the trigger click"
    detail: "Clicking 'Select icon' opened a radix popover; a plain 'snapshot -i' after the click returned the entire wp-admin sidebar/menu tree (60+ irrelevant refs) instead of the popover contents. Had to eval-query `[role=dialog]` directly and scope a snapshot to `[role=dialog].bg-popover` to see the actual popover content ('Failed to fetch SVG sprite: 404')."
    count: 1
clean_runs:
  - "wp-login-flow, page creation, Hero section add, and field population via @ref selectors all worked first-try with no retries."
  - "Reading the preview iframe's rendered HTML via `agent-browser eval` on `document.querySelectorAll('iframe')[1].contentDocument` was reliable and fast — avoided several redundant screenshots by reading the DOM directly instead."
  - "Publish -> curl front-end -> cleanup (delete page, reactivate sage, bring containers down) ran cleanly with no surprises, matching the pattern skt-5-1's evaluator already established."
suggestions:
  - "For 'fill a WYSIWYG field via Code tab' steps: add a note that a Code->Visual toggle (not just leaving it on Code) may be needed to force the sync back to the editor's live-preview state before checking preview output — otherwise an evaluator may misdiagnose a real template bug where there is only an editor-UI sync lag."
  - "For any task that touches an `icon`-type field's options.icons[]/svgPath: flag that `svgPath` values without a leading slash (the codebase-wide convention today) are broken via useSvgSprite.tsx's relative fetch() from wp-admin post-edit screens — this is a latent, plugin-wide bug independent of any one task's scope and is worth a dedicated fix task rather than rediscovering it per-block."
