agent_step: generator
predecessor_reads:
  - task_id: "ds-9.5-4"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read the latest (iter-2) handoff, not iter-1 alone, to confirm editor-inactive-fields-panel and premium-global-sections-list were captured as real non-empty PNGs post-deferral-discharge before wiring them — iter-1 alone would have left the deferral status ambiguous."
  - task_id: "ds-9.5-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm the exact Tabs/TabItem structure and syncKey convention on core-concepts/handles-and-blade.mdx and getting-started/your-first-section.mdx before embedding images around them, per the task's explicit 'preserve the Tabs structure' boundary."
tool_friction:
  - pattern: "Preview server survived a wildcard pkill and a straight curl re-check, requiring a targeted ps aux + kill by PID"
    detail: "`pkill -f \"astro preview\"` silently matched nothing (the actual process name in ps was the full node invocation path, not a bare 'astro preview' substring in the way pkill -f expected combined with how the background subshell was spawned), and the immediately-following curl still returned 200. Had to `ps aux | rg astro` to find the real PID (65557) and `kill` it directly, then re-curl with --max-time to get a clean connection-refused confirmation."
    count: 1
  - pattern: "Non-reproducible determinism check on first attempt"
    detail: "First determinism comparison captured screenshot #1 after an explicit scroll-to-bottom+settle (left over from the image-load check that preceded it) but captured screenshot #2 with only `open` + a short sleep, no scroll. The two PNGs differed (lazy-loaded image state mismatch), which read at first glance like a real non-determinism finding. Redid both captures with identical open+scroll+settle+screenshot steps and got matching hashes — the original mismatch was a captured-state difference, not renderer nondeterminism."
    count: 1
clean_runs:
  - "Spike-then-scale sequencing for the embed mechanism: added one Markdown image to composing-pages.mdx, ran `npm run build`, confirmed Astro auto-optimized it to webp with the expected relative path depth, then applied the same form to the remaining 18 embeds with zero build failures on the full run."
  - "`agent-browser eval` with `naturalWidth`/`complete` JS reliably distinguished a real render (naturalWidth: 1920, matching the manifest's capture viewport) from a still-loading lazy image (naturalWidth: 0) across every one of the 10 pages checked, with no false positives."
  - "Independent `rg -n 'assets/screenshots/[a-z-]+\\.png'` enumeration across the three track directories cleanly reproduced the expected 19-line count on the first run, no iteration needed to get the regex right."
suggestions:
  - "For 'pattern: preview server survived pkill' — future task prompts that ask a generator to `npm run preview` in the background and then tear it down could note that `pkill -f <substring>` is unreliable against `npm run` wrapper processes (the actual node process name/args often don't contain the substring verbatim); `ps aux | rg <port-or-keyword>` then `kill <pid>` is the more reliable two-step teardown, matching the docker-runner/agent-browser server-teardown discipline already in the lessons index for a different tool (vite)."
  - "For 'pattern: non-reproducible determinism check' — the determinism-check instruction could explicitly say 'use the identical sequence of actions (including any scroll) for both captures,' since a lazy-loading page (the Astro default for Markdown images) makes the capture sequence itself part of what must be held constant, not just the page state at open time."
