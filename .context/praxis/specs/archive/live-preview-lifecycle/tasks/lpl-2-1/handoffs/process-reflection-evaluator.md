agent_step: evaluator
predecessor_reads:
  - task_id: "lpl-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read before starting mechanical checks — load-bearing for the target file list, the Sweep Table (used to pre-validate the two documented deviations), and the callView() seam rationale (needed to correctly read the SectionRenderServiceTest diff without flagging the new test helper as scope creep)."
tool_friction:
  - pattern: "Prompt-named test posts (222/224) did not exist in this DB snapshot"
    detail: "wp post list --post__in=222,224 returned an empty table. Had to fall back to wp post list --post_type=any to discover the actual available pages, then inspect wp post meta list 5 for _sek_data to confirm it had multiple top-level sections with genuinely unmigrated templates before committing to it as the browser target. Cost two extra discovery round-trips."
    count: 1
  - pattern: "agent-browser click/snapshot by label text failed and had to fall back to ref-based interaction"
    detail: "One click attempt used a bare text label ('Hero Section') per an old habit rather than a snapshot ref; it errored out (background task failed, exit 1). Re-ran agent-browser snapshot -i -s '#field-page_tabs' to get a proper @ref, then click succeeded. Also needed to scope the snapshot to #field-page_tabs (discovered via a DOM eval sweep for div[id] matching /sek|editor|layout/) to avoid the full admin-nav accessibility tree drowning out the actual editor fields."
    count: 1
  - pattern: "network requests log did not show the iframe's fetch until requests --clear + reload"
    detail: "First 'network requests --filter sek-preview' returned nothing right after page load — the request had already fired before the filter/list call. Clearing the log and reloading captured it cleanly on the next attempt."
    count: 1
  - pattern: "Iframe console.warn capture required a live discovery step"
    detail: "No dedicated iframe-console flag exists in the CLI (checked --help). Tried the top-level 'agent-browser console' command speculatively (uncertain whether CDP console events cross frame boundaries) — it worked: console.warn calls from the injected <script> tags inside the same-origin, src-less iframe (populated via document.write) were captured by the page-level console log. Confirmed by console --clear + reload + grep for the expected warning text."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free/premium, make isAccessible) — all idempotent, zero friction across two separate invocations (mechanical-phase precheck and browser-phase precheck)."
  - "make test / npm run type-check / npm run lint / npm run test / npm run build:free / npm run build:premium all ran clean on the first attempt with the documented redirect-to-logfile + echo exit=$? pattern — no truncation issues, no retries needed."
  - "PHPUnit --testdox invocations via docker compose exec worked first try to confirm new test discovery, once the correct docker-compose.yml path and container/plugin-dir were known from the mechanical-phase run."
  - "Reverting the browser-drafted field edit required no DB write at all — the SEK editor only persists on explicit Update click, so fill('') + a wp post meta get sanity check was sufficient confirmation, no risk of a destructive edit needing repair."
suggestions:
  - "For the 'tool_friction: network requests log' pattern — the evaluator prompt could note that agent-browser's network log is a rolling buffer relative to when 'requests' is first queried on a session, not from page-navigation start, so a --clear + reload immediately before the check avoids a false 'no requests captured' read."
  - "For the 'target-resolvability' pattern — since named fixture post IDs (222/224) can drift across DB resets between task iterations, the prompt's fallback instruction ('list pages via wp post list') already covers this, but could additionally suggest checking wp post meta list <id> _sek_data for multiple top-level sections up front, since not every listed page necessarily has sections (this task's DB only had one: post 5)."
