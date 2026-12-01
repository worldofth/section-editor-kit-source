agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "confirmed the lint:config glob extension (package.json positional dir arg) was actually live, rather than re-deriving from the task prompt's summary of the coverage gap"
  - task_id: "skt-6-3"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the format/rigor template for this evaluator result (identical validations array, identical phase structure) — cross-checked the fieldwork-vocabulary.md demo-content shape and the _sek_data plain-string-not---format=json gotcha rather than rediscovering them"
tool_friction:
  - pattern: "rg -F on an escaped-selector literal containing brackets flooded output"
    detail: "`rg -F 'rounded-\\[2px\\]' public/css/app.css` (piped through a shell command substitution) dumped ~130KB of unrelated CSS instead of the expected single match — switched to `grep -oF '...' | wc -l` for a bounded count-only check, which worked cleanly. Root cause not fully diagnosed (likely a quoting/escaping interaction between the backslash-escaped selector and the shell); the count-based grep sidestepped it rather than resolving it."
    count: 1
clean_runs:
  - "lint:config, docker up/isAccessible, theme activate/list, agent-browser login+navigate+snapshot+eval+screenshot all worked first-attempt with no retries."
  - "docker cp + wp post meta update with a large JSON string (three sections including a nested detailTabs object) worked first time — no shell-quoting fights, matching skt-6-3's documented pattern."
  - "curl-based frontend A/B (classic vs Sage) with a text-extraction slice diff cleanly isolated each section's content from unrelated theme-chrome divergence (footer vs. Archives/Categories widget); also correctly distinguished 'tech/handover bodies never render in either theme' (expected, static-design-intent) from an actual divergence, by diffing the same slice end-to-end in both themes rather than assuming a fixed end-anchor string would always be present."
  - "agent-browser eval against the preview iframe's contentDocument (data-section-id count/values, hasFatal/hasWarning body-text checks) required no iframe-selector disambiguation since no wysiwyg field was live-rendered as TinyMCE in this task's three sections (faq's body field renders via sek_text() in front-end/preview context, not a live editor instance)."
suggestions:
  - "For the tool_friction pattern above: when spot-checking Tailwind arbitrary-value selectors in compiled CSS, default straight to `grep -oF '<pattern>' file | wc -l` instead of `rg -F` piped through Bash — avoids whatever quoting interaction caused the flood, and a bounded count is all these coverage checks need anyway."
