agent_step: evaluator
predecessor_reads:
  - task_id: "sba-5-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; load-bearing for the per-surface mechanism table, reduced-motion exemption shape, and stagger implementation shape that Phase R/2/3 verify against."
tool_friction:
  - pattern: "HTTPS cert flag rejected once daemon already running"
    detail: "First `agent-browser --ignore-https-errors open <url>` warned '--ignore-https-errors ignored: daemon already running' and failed the nav with ERR_CERT_AUTHORITY_INVALID. Had to `agent-browser close` first, then re-run `--ignore-https-errors set viewport ...` before `open` for the flag to take effect on a fresh daemon."
    count: 1
  - pattern: "Strict-mode violation on unscoped role-based click"
    detail: "`agent-browser find role button click --name 'Hero Section'` failed with a 5-way strict-mode match (the accordion item, the trigger, and three icon buttons all partially match 'Hero Section'). Fell back to the numbered `@ref` from the prior `snapshot -i` instead of retrying with a more specific name/exact filter."
    count: 1
  - pattern: "Preview-progress animation state race"
    detail: "First `eval` read of `.animate-preview-progress` computed style returned null because the sleep before the eval let the debounced preview reload finish and the element unmount. Removed the `sleep` and ran `fill` immediately followed by `eval` in the same beat — caught the animation mid-flight on the second attempt."
    count: 1
clean_runs:
  - "`agent-browser set media reduced-motion` (discovered via `--help`'s `set media [dark|light] [reduced-motion]` line) worked first try and persisted correctly across a `reload` — confirmed via `matchMedia` before proceeding, avoiding a static-fallback detour."
  - "Drag-and-drop via raw `mouse move`/`down`/`move`/`move`/`up` sequence (no dedicated `drag` command needed) reordered the sortable list correctly on the first attempt, using coordinates read from a prior `eval getBoundingClientRect()` call."
  - "`agent-browser eval` for computed-style checks (animationTimingFunction, animationDuration, animationIterationCount) was reliable throughout and gave stronger evidence than screenshots alone for a temporal-motion task — no retries needed once the pattern was established."
  - "Bundle-freshness stat comparison (`stat -c \"%y %n\"` on modified `src/*` files vs. dist `main-*.js`) worked cleanly first try per the weight-5 lesson's prescribed method."
suggestions:
  - "For agent-browser flag changes (e.g. --ignore-https-errors) on this project, the prompt could note up front that a `close` is required before the flag will apply, saving one failed nav + retry cycle."
  - "For role-based agent-browser actions on component-card headers (accordion trigger + duplicate/copy/remove icon buttons all share the section name as substring), prefer `snapshot -i` + `@ref` over `find role ... click --name` from the start — the strict-mode collision is predictable for this UI pattern (confirmed by this task's own AccordionItem/Trigger/icon-button structure) and could be called out as a known gotcha alongside the existing wysiwyg-scoping lesson in MEMORY.md."
