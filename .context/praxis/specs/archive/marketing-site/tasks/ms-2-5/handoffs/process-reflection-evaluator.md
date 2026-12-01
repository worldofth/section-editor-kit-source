agent_step: evaluator
predecessor_reads:
  - task_id: "ms-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the Lightbox trigger contract (data-lightbox-full/data-lightbox-alt attribute names, one-instance-per-page id=\"sek-lightbox\" constraint) cross-checked against ms-2-5's usage; also read Lightbox.astro itself directly rather than trusting paraphrase."
  - task_id: "ms-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "referenced only indirectly (confirmed via code read that the seven sections import Button/ArrowLink/Icon from ../elements/ rather than reimplementing); did not need to re-read the full handoff text since the import-path check was sufficient."
tool_friction:
  - pattern: "agent-browser scroll/rect eval reported a stale (collapsed) element rect immediately after scrollIntoView"
    detail: "Called element.scrollIntoView({block:'center'}) then read getBoundingClientRect() in the same eval call; got a 2x2px rect, suggesting the layout/scroll hadn't settled before the rect was read. A second eval call moments later returned the correct ~976x550px rect. Worked around by re-querying after a short pause rather than trusting the first post-scroll read."
    count: 1
  - pattern: "Full-page screenshot appeared to truncate before the last mounted section"
    detail: "agent-browser screenshot --full on a 6070px-tall page produced an image that visually ended mid-page without showing the last section (ProductShowcase). Root cause was scroll position, not truncation: a plain (non-full) screenshot right after was still showing an earlier scrollY because the page hadn't scrolled where expected. Resolved by explicitly reading window.scrollY/scrollHeight via eval and calling window.scrollTo(0, document.body.scrollHeight) before the follow-up screenshot, rather than assuming --full captures the true full document regardless of current scroll state."
    count: 1
clean_runs:
  - "Locating the real preview-server PID via `ps aux | grep astro` (rather than pgrep -f \"astro preview\") worked first try, per the documented lesson that the process command line is node .../astro.mjs preview, not a literal 'astro preview' string."
  - "Port-probe cleanup confirmation (curl -s -o /dev/null -w \"%{http_code}\" → 000, exit 7) worked cleanly as the down-confirmation signal both times."
  - "Editing src/pages/index.astro to mount sections for the probe, rebuilding, and reverting via Edit (confirmed with git diff showing empty output) was a smooth two-round cycle with no failed tool calls."
  - "rg sweeps (residual-path, URL, traversal, prefers-reduced-motion presence) all ran correctly first try using -g/brace-expansion conventions from CLAUDE.md; no grep-alias mistakes."
suggestions:
  - "For the 'Full-page screenshot appeared to truncate' friction: a future prompt for browser spot-checks on long single-page probes could note explicitly that agent-browser screenshot --full captures from the current scroll position's document state, not always the bottom, and that confirming window.scrollY/scrollHeight via eval before capturing the target section is the reliable way to locate a specific section on a tall page rather than assuming --full alone finds it."
