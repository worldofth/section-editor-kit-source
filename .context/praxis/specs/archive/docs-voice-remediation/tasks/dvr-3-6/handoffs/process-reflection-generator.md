agent_step: generator
predecessor_reads:
  - task_id: "dvr-1-2"
    handoff: "N/A — dependency satisfied via the base template (product-docs-content.md) already carrying the voice-authority wiring; no direct handoff read was needed."
    notes: "Prompt states this task depends only on dvr-1-2, and dvr-1-2's contribution (Context list + Discipline 5 + Acceptance Reasoning wiring) is already baked into the template read directly, so no separate handoff file read was load-bearing."
  - task_id: "dvr-3-3 / dvr-3-4 / dvr-3-5"
    handoff: "N/A — glanced at prompt-embedded conventions only (schema-evolution/ is an independent directory per the task prompt); confirmed the 'Where to go next' link-colon convention by reading live already-remediated sibling pages (defining-sections/cli.mdx, config-and-yaml.mdx, etc.) rather than the predecessor handoffs themselves."
tool_friction:
  - pattern: "Shell for-loop with unquoted $FILES variable mis-split across zsh/bash"
    detail: "A `for f in $FILES` loop (FILES as a space-joined string, not an array) fed all four file paths as one concatenated argument to rg, producing an IO error for a nonexistent concatenated filename. Fixed by switching to a bash array (`FILES=(...)`) and `for f in \"${FILES[@]}\"`."
    count: 1
clean_runs:
  - "Batched parallel Reads of all context files (prompt, lessons index, progress index, four target pages, voice-rulebook.md, voice.yaml, product-docs-content.md template) at session start worked cleanly and gave full picture before any edit."
  - "Edit tool calls with large, uniquely-matching old_string blocks (multi-paragraph context) succeeded on first attempt for every one of the ~20 edits across the four files — no retries needed."
  - "Live-source verification of the `content-type` REST query param (rg against RestController.php) resolved the code-identifier-vs-prose-terminology question in one grep, confirming the exemption applied without guessing."
  - "docs-build ran clean on first attempt (exit 0, 32 pages) with no build-breaking edits introduced."
suggestions:
  - "For multi-file confirmatory greps in this repo's shell (zsh, grep aliased to rg per CLAUDE.md), prefer bash arrays over space-joined string variables from the first attempt — the word-splitting footgun is well-known but easy to reintroduce when writing a quick verification loop."
