```yaml
agent_step: generator
tool_friction:
  - pattern: "File written to wrong directory"
    detail: "The philosophical-problem question for storybrand was initially written to `.frameworks/discovery/templates/questions/` (the parent directory) instead of `.frameworks/discovery/templates/questions/storybrand/`. Required a subsequent `mv` command to relocate. Caused by not double-checking the file_path parameter before Write."
    count: 1

  - pattern: "WebFetch 404 on summary site"
    detail: "One WebFetch call to samuelthomasdavies.com/book-summaries/business/building-a-storybrand/ returned HTTP 404. Required falling back to the innatemarketinggenius.com/storybrand-framework/ URL, which succeeded on the first attempt. No information was lost; the fallback URL provided equivalent chapter-level SB7 structure detail."
    count: 1

  - pattern: "ToolSearch required before WebSearch and WebFetch"
    detail: "Both WebSearch and WebFetch required a ToolSearch call to load their schemas before they could be invoked. This is a structural two-step (search schema then use tool) that adds overhead at the start of any research-heavy generator task. Not a failure but a consistent friction pattern across research calls."
    count: 2

clean_runs:
  - "All Read calls for predecessor context files (handoffs, index.yamls, detail files, framework definitions) succeeded on first attempt with no path errors"
  - "All Write calls for the 20 question detail files and 3 framework-definition files succeeded on first attempt (after the one mv correction)"
  - "Portability grep (rg -i) returned exit code 1 (zero matches) on the first run — no iterations needed to clean violations"
  - "Directory creation (mkdir -p) for three Category 4 question subdirectories succeeded on first attempt"
  - "Bash ls checks for predecessor file existence all returned correctly, confirming 10 existing directories and files before authoring began"

suggestions:
  - "For the wrong-directory friction: the prompt could include a note reminding the generator to verify the full file_path before Write, particularly when inside a loop authoring many files to similar but distinct paths. A simple 'double-check your file_path before each Write' reminder in the process discipline section would prevent this."
  - "For the ToolSearch overhead: if WebSearch and WebFetch are consistently needed for research-heavy generator tasks, pre-loading their schemas in the initial context (rather than requiring ToolSearch discovery) would save two tool-call round trips per task."
```
