```yaml
agent_step: evaluator

tool_friction:
  - pattern: "Media library single-selection behaviour in gallery field"
    detail: >
      Attempted to click multiple gallery image checkboxes in a single media library dialog.
      WordPress's media library only tracks one selected item in the detail pane at a time,
      though multiple can be checked. Ended up selecting one image per dialog open to be safe,
      requiring two round-trips through 'Add Images' instead of one multi-select.
    count: 2

  - pattern: "agent-browser background task auto-fail"
    detail: >
      A 'wait --load networkidle' call was dispatched as a background task (side-effect of a
      prior command chain). It failed with exit code 1. Harmless — the foreground snapshot
      that followed succeeded, confirming the page was already loaded.
    count: 1

clean_runs:
  - "npm run build passed on first attempt (exit 0) — no iteration needed"
  - "git diff --stat HEAD output was immediate and clear — scope check trivially passed"
  - "make up / make isAccessible both passed first try after confirming site was down"
  - "WordPress login flow (open, snapshot, fill, click) completed without any ref staleness"
  - "agent-browser get text '[data-handle=...]' retrieved all three DOM sections accurately on first call"
  - "Page trash action completed cleanly via pages list row action link"

suggestions:
  - >
    For gallery field population: note in the evaluator prompt that the WCE GalleryField uses
    WordPress's standard media library which allows clicking multiple checkboxes but the
    'Add to gallery' button confirms the whole selection at once. Clarify whether a single
    dialog pass with multiple checkboxes works, or whether multiple sequential Add Images
    calls are needed.
```
