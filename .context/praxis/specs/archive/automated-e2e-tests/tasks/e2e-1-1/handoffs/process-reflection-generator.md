```yaml
agent_step: generator
tool_friction:
  - pattern: "npm install peer dependency conflict"
    detail: "First `npm install --save-dev @playwright/test @wordpress/e2e-test-utils-playwright pwtrace` exited with ERESOLVE — @wordpress/e2e-test-utils-playwright@1.45.0 peers against @types/node@^20 but the project has ^24. Required a second call with --legacy-peer-deps to succeed."
    count: 1
clean_runs:
  - "All Read calls for context files succeeded on first attempt (spec.md, project-plan.md, vite.config.ts, package.json, .gitignore, commands.json, lesson files, handoff templates)."
  - "Edit to vite.config.ts succeeded first attempt — file had been read immediately before."
  - "Write for playwright.config.ts succeeded first attempt."
  - "Edit to .gitignore succeeded first attempt."
  - "npx playwright install chromium ran cleanly (170 MiB download), `npx playwright --version` confirmed 1.59.1."
suggestions:
  - "For future tasks that install @wordpress/e2e-test-utils-playwright, the prompt should note that --legacy-peer-deps will be required due to the @types/node version mismatch, saving one failed npm install attempt."
```
