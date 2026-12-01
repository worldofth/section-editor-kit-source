```yaml
agent_step: evaluator

tool_friction:
  - pattern: "Docker not running at evaluator start"
    detail: "First 'make test' invocation exited 2 with 'service php-cli is not running'. Had to run 'make up' and 'make isAccessible' before proceeding. The prompt advises checking but does not pre-start containers."
    count: 1

  - pattern: "Scroll invalidates visible-region snapshot refs"
    detail: "After initial snapshot to find Post Object button, scrolled to it, clicked to expand, then scrolled further. Refs e293/e296 (Value textboxes) from before the second scroll were no longer in scope — attempts to query them returned no output. Had to re-snapshot, read the expanded field data from the button aria label text, and scroll to the correct vertical position for the screenshot."
    count: 2

  - pattern: "Post Object repeater entries visible only in button aria label on first scroll position"
    detail: "The first snapshot after expanding the Post Object included 'Entry 1 ... Value posts ... Entry 2 ... Value pages' embedded in the button aria label for e276, not as separate textbox refs. The repeater textbox refs only appeared after a re-snapshot at the expanded scroll position. This led to an extra scroll + re-snapshot cycle to locate the right refs for the screenshot framing."
    count: 1

clean_runs:
  - "Login flow worked first try: snapshot → fill username/password → click Log In → wait networkidle → navigate."
  - "make test ran and passed in under 2 minutes with no retry needed."
  - "Save Config click → success banner appeared immediately; checkpoint-02 screenshot captured without waiting."
  - "Byte-level diff command worked cleanly; post_type block visually confirmed in saved YAML."
  - "git checkout -- restore worked cleanly in one command."

suggestions:
  - "For Docker pre-check friction: add 'make up && make isAccessible' as a mandatory first step in the evaluator prompt before any PHP test or browser test — not just a 'check if running' advisory."
  - "For scroll/ref invalidation friction: the prompt could note that after expanding a collapsed field and scrolling to it, a re-snapshot is required before any ref-based interaction. The current instructions say 'Re-snapshot after scrolling (refs are stale after scroll)' but the step ordering around 'scroll to the relatedPost field' should make it explicit that refs from before the scroll cannot be used for value reads."
```
