```yaml
agent_step: generator
tool_friction:
  - pattern: "agent-browser auth expiry on direct navigation"
    detail: "Attempted to navigate to the section-create page via agent-browser using a stored cookie from playwright/.auth/premium.json; the session had expired (302 redirect to wp-login). Required an interactive fill+click login sequence before the target page was reachable. The runbook's Step 2 assumes an authenticated agent-browser session; in practice the storageState cookies are scoped to the Playwright request context, not the agent-browser context, and may be stale."
    count: 2
  - pattern: "Console warning capture — Playwright does not show console events on passing tests by default"
    detail: "The dispatch output (--reporter=list) showed console.error lines interleaved with test result lines, but the interleaving timing made it ambiguous which test emitted each warning. A chain-isolation run (`--grep 'Chain 1'`) was needed to pin the 1:1 correlation. The runbook notes this but the chain-specific grep required a second dispatch, adding ~30 seconds."
    count: 1
  - pattern: "rg abbreviated output (F placeholders) in PHP files"
    detail: "When running rg -rF 'cf-section-editor' against the PHP plugin files, the Grep tool returned 'F' placeholder strings in some output lines (abbreviating class names mid-result). This was a display artifact in the Grep output — the actual file content was correct as confirmed by Read. The rg -rF search did not show 'cf-section-editor' in the PHP files directly, but the Read of the PHP files showed the correct strings. This created momentary confusion about whether the PHP renderer was emitting the class correctly."
    count: 1
clean_runs:
  - "Playwright dispatch (Step 0): single command, output captured cleanly to /tmp/ via tee, rg search confirmed warning presence on first attempt"
  - "Read of src/main.tsx: complete file read on first attempt, all candidate warn sites visible at lines 38/46/71/79"
  - "Read of AdminPages.php (free and premium): both read on first attempt, DOM structure understood correctly"
  - "AssetLoader.php read and edit: file read on first attempt, Edit applied cleanly, verified by re-read"
  - "PHP test suite (make test): 166 passed on first run after fix, no failures or surprises"
  - "Vitest suite: 1777 passed on first run, clean"
  - "git status verification: confirmed only expected files modified/untracked"
suggestions:
  - "agent-browser Step 2 in runbook should note that storageState cookies from playwright/.auth/*.json are NOT usable in agent-browser — they are scoped to Playwright's request context. The runbook should provide an alternative login sequence (interactive fill+click) as the default path, not a cookie-extraction approach."
  - "Playwright reporter for diagnostic console captures: the --reporter=list output interleaves console events with test results but doesn't label which test emitted them. A follow-up prompt improvement: suggest using --reporter=html or --reporter=json for console capture analysis, which associates console events with their test context. For quick chain isolation, `--grep` + `--reporter=list` remains the lightest approach."
```
