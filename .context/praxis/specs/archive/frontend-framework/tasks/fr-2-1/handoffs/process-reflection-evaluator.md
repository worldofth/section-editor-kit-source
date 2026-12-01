agent_step: evaluator
predecessor_reads:
  - task_id: "fr-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the served port (5173, confirmed live), the exact variant route (website/home/variant-a.html / variant-b.html), and the intended --theme-mode/token-mapping rationale later cross-checked against the actual playground.css file contents."
tool_friction:
  - pattern: "agent-browser screenshot requires an absolute path; a task-relative path is parsed as a CSS selector"
    detail: "First `agent-browser screenshot .context/praxis/specs/.../screenshots/checkpoint-01-variant-render.png` (relative path, matching the working-directory-relative convention used for Bash/Read elsewhere in this prompt) failed with 'Unexpected token \"/\" while parsing css selector' — the tool interpreted the bare relative path as a selector argument, not a file path. Re-ran with the full absolute path (`/data/projects/wp-component-editor/.context/...png`) and it succeeded. Single occurrence, no wasted browser-session work."
    count: 1
clean_runs:
  - "All four mechanical checks (type-check, lint, build, build:free) passed cleanly on first invocation with no retries or stash-test diagnostics needed."
  - "`agent-browser open` on the dev-server URL, `snapshot -i`, and `agent-browser eval` (getComputedStyle signal checks) all worked first try with syntax taken directly from `agent-browser --help`."
  - "Confirmed `git diff vite.config.ts` (root) is empty via a direct wc -l check, matching the generator's claim of zero root-config perturbation."
suggestions:
  - "For the tool_friction pattern: the evaluator template's Screenshot Directory Setup section already says 'using explicit paths' / 'must be absolute' for the screenshot destination — but doesn't call out that a *relative* path is silently reinterpreted as a CSS selector rather than erroring on 'not a valid path'. Adding one sentence noting the selector-reinterpretation failure mode (not just 'use absolute paths') would let a future evaluator recognize the error message immediately instead of needing one round-trip to diagnose it."
