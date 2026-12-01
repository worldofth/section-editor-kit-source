```yaml
agent_step: evaluator
iteration: 4

tool_friction:
  - pattern: "git diff does not show untracked new files"
    detail: "The generator's setup spec files (setup-free.setup.ts, setup-premium.setup.ts) are untracked — git diff tests/e2e/auth/ returned no output. Had to use git status --short tests/e2e/auth/ to discover they were untracked, then Read each file directly to inspect contents. This is a recurring friction point across all four evaluator iterations."
    count: 1

clean_runs:
  - "All four Phase 1 commands (type-check, lint, test, build) ran in parallel with no Bash retries."
  - "Docker pre-checks (make ps, make isAccessible SITE=free, make isAccessible SITE=premium) all succeeded first attempt."
  - "Both Playwright setup projects (npx playwright test --project=setup-free, --project=setup-premium) exited 0 on first run."
  - "Storage state materialisation checks (ls -la, wc -c, rg -F) all produced results first attempt."
  - "Phase 3 structural greps all succeeded first attempt — no ambiguous patterns required reformulation."

suggestions:
  - "For evaluator prompts: Note explicitly that new setup spec files will be untracked (not staged) — they were created by the generator but never committed. The evaluator should use 'git status --short <path>' to discover untracked files and 'Read' to inspect them, rather than expecting 'git diff' to show their contents."
```
