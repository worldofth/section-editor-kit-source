```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Backgrounded `npm run preview` server survives a naive stop attempt"
    detail: >
      `pkill -f "astro preview"` after a Bash-tool-backgrounded `nohup npm run
      preview &` did not actually terminate the process on the first two
      attempts (confirmed via `ps aux` still showing the astro.mjs preview
      process after the pkill). Root cause: each Bash tool call runs in a
      fresh shell/cwd, and job-control backgrounding across those
      boundaries is unreliable for pattern-matching kills. Resolved by
      finding the actual PID via `ps aux | rg astro` and `kill <pid>`
      directly, then confirming via a follow-up `curl` that the port was
      actually closed rather than trusting the kill command's own exit
      status.
    count: 2
  - pattern: "agent-browser has no coordinate-click primitive for 'click outside a specific element'"
    detail: >
      Needed to test click-outside-the-image dismissal specifically (not
      click-anywhere, which the CSS selector click command would trigger
      indiscriminately). agent-browser's `click <sel>` targets a selector's
      bounding-box center, and `--help` showed no coordinate-based click
      command. Used `agent-browser eval` with
      `document.elementFromPoint(x, y)` + a dispatched/native `.click()`
      to hit a specific backdrop pixel, confirming via the resolved
      element's `className` that it was the backdrop div and not the
      image before asserting on the dismiss behaviour.
    count: 1
suggestions:
  - "For future tasks with a browser road-test gate, consider noting in the shared context that agent-browser's stop/probe pattern for a locally-backgrounded dev/preview server should resolve the PID via `ps aux` rather than `pkill -f <pattern>` immediately after a `nohup ... &` inside the same Bash call — the two known-good confirmed patterns (kill-by-PID, then curl-probe) could save a retry."
  - "For lightbox/overlay CSS work generally: flex/grid `align-items: center` on a fixed-fullscreen overlay silently breaks for content taller than the viewport (either clips or makes the top unreachable by scroll, depending on engine) — worth a standing note near other CSS conventions since it's a natural mistake for any future modal/overlay work on tall content (this repo already has several dialog/overlay surfaces)."
clean_runs:
  - "Astro integration authoring (`injectScript` in `astro:config:setup`) worked first try once the installed-source verification located the right hook — no trial-and-error against the API shape."
  - "`npm run build` was green on both the first pass and after both CSS/JS fixes, with no unrelated regressions."
  - "`rg` (ripgrep, no bash `grep`) worked cleanly throughout for source verification (`node_modules` traversal, dist output confirmation, external-asset grep) with the project's documented `-g '*.ext'` glob convention."
```
