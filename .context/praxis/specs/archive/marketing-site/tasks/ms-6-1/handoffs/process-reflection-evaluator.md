agent_step: evaluator
predecessor_reads:
  - task_id: "ms-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Generator's packaging contract table, Sage isolation record, exclude/include-set assertion, and activation evidence were the starting claims this evaluation independently re-ran rather than certified from the table alone (per the task's explicit 'do NOT certify from the handoff table alone' instruction)."
tool_friction:
  - pattern: "`find -iname A -o -iname B -o -iname C` without `-o` grouping parens on the exclude-set sweep"
    detail: "Ran `find <dir> -iname node_modules -o -iname vendor -o -iname .git -o -iname .env -o -iname '*-debug.log' -o -iname 'npm-debug.log*'` without wrapping in `\\( ... \\)` — worked fine here only because there was no trailing action (e.g. -print/-delete) that the precedence would have broken, but it's fragile; got lucky rather than being careful."
    count: 1
clean_runs:
  - "`rg -F` sweep for the five forbidden subprocess patterns as one chained Bash invocation worked first try — zero executable hits, both matches cleanly identified as header-comment documentation."
  - "Docker up/isAccessible-poll/down cycle for the `free` site worked exactly per commands.json conventions (make up SITE=free, make isAccessible SITE=free, make down SITE=free) with no flag-discovery friction."
  - "agent-browser screenshot --full <absolute-path> worked first try per the pinned flag-shape memory — no --full-page mistake."
  - "Host-to-container bind-mount path discipline (unzip into site/web/app/themes/<throwaway>, verify via docker exec ls before activating) matched the lesson's prescribed order with no missteps."
  - "Unzip-to-/tmp-throwaway-and-assert pattern for the packaging contract (exclude-set via find, include-set via targeted ls) required no retries."
suggestions: []
