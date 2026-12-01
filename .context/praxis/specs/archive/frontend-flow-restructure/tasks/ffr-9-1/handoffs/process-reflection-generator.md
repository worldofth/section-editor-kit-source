agent_step: generator
predecessor_reads:
  - task_id: "ffr-2-1"
    handoff: "composition-model.md (framework reference, not a task handoff, but load-bearing runtime read for the new-shape source of truth)"
    notes: "read to ground the reference-entity / altitude / two-tree-split / render-link vocabulary used across both diagram rewrites"
  - task_id: "ffr-3-1"
    handoff: ".frameworks/frontend/templates/pin-meta.yaml and pin-rationale.md (live pin templates, not a task handoff)"
    notes: "read to confirm the exact eight-key field set and the live 'six parity sources' language, which superseded the quality-floor diagram's stale 'four-source parity' phrasing that the task prompt did not flag"
tool_friction:
  - pattern: "mermaid-cli Puppeteer browser version mismatch"
    detail: "First npx @mermaid-js/mermaid-cli run failed with 'Could not find chrome-headless-shell (ver. 150.0.7871.24)' — the cached puppeteer browser was a different version (151.0.7922.71). Ran `npx --yes puppeteer browsers install chrome-headless-shell@150.0.7871.24` once, which resolved it; both subsequent parse runs (framework-flow and quality-floor-flow) succeeded on the first attempt with no diagram-syntax errors."
    detail_2: "This was purely an environment/cache gap, not a Mermaid syntax problem with the authored diagrams — worth noting so a future run in a fresh environment isn't misread as a diagram-authoring failure."
    count: 1
  - pattern: "mermaid-cli output path resolves relative to CWD, not the -o argument's directory prefix alone"
    detail: "The task prompt's Step 6 command specifies `-o /tmp/ffr91-framework.svg`, but mermaid-cli's multi-chart handling (even with exactly one chart) appended a `-1` suffix and wrote the file to the current working directory (`./ffr91-framework-1.svg`) rather than literally to `/tmp/ffr91-framework.svg`. Located it with `find`/`ls` after the first run, then deleted the stray file explicitly (both from repo root and /tmp) as part of Step 7 cleanup."
    count: 2
clean_runs:
  - "Both verbatim-anchor Edit calls per diagram (frontmatter, mermaid block, notes prose) matched on the first attempt — no anchor drift, because I read each file fully at session start rather than relying on the task prompt's paraphrased line numbers."
  - "The cold-read pre-flight grep (Step 4) and post-edit residue grep (Step 7) ran identically against both files with no glob/flag issues — ripgrep's default engine handled the `library/\\{` escape cleanly."
suggestions:
  - "For the 'tool_friction: mermaid-cli output path' entry: a future version of this task's prompt could note that mermaid-cli appends a `-N` suffix to the `-o` filename when scanning a markdown file for embedded charts (even for N=1), and that the file lands relative to CWD unless an absolute directory is guaranteed writable — saves one discovery `find` per run."
  - "For the Puppeteer browser-version friction: if this task (or a sibling diagram-authoring task) recurs in the same sandboxed environment, pre-installing `chrome-headless-shell@150.0.7871.24` (or whatever version the currently-pinned mermaid-cli/puppeteer-core expects) ahead of time would remove the one-time setup step from the critical path."
