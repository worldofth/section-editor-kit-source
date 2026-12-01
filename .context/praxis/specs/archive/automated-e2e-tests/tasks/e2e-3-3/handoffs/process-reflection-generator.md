```yaml
agent_step: generator
tool_friction:
  - pattern: "ESM __dirname discovery loop"
    detail: "Initial files used `path.resolve(__dirname, '../../..')` — CJS pattern. Playwright threw `ReferenceError: __dirname is not defined in ES module scope` on first lifecycle smoke run because package.json declares `\"type\": \"module\"`. Required Edit to both global-setup.ts and global-teardown.ts to switch to `fileURLToPath(import.meta.url)` + `path.dirname()`. ESM module type should have been confirmed by reading `package.json` before writing path resolution code."
    count: 1
  - pattern: "Lint failure on unused parameter"
    detail: "First draft of global-setup.ts included `_config: FullConfig` parameter. ESLint `@typescript-eslint/no-unused-vars` flagged it. Had to remove the import of `FullConfig` from `@playwright/test` and the parameter from the function signature. The underscore prefix does not suppress the rule for function parameters in this project's ESLint config."
    count: 1
clean_runs:
  - "All five Read calls for context loading (spec.md, project-plan.md, playwright.config.ts, Makefile, mu-plugin) returned the needed content first try."
  - "Edit to playwright.config.ts (adding globalSetup/globalTeardown above projects:) succeeded on first attempt with correct old_string/new_string match."
  - "Both Write calls for global-setup.ts and global-teardown.ts created files without issue."
  - "npm run type-check, lint, test, and build all passed on final validation round without iteration."
  - "Docker make up-all and lifecycle smoke (WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free) passed on first run after ESM fix."
suggestions:
  - "For the ESM __dirname friction: the prompt's path-resolution example (`path.resolve(__dirname, '../fixtures')`) is CJS-style. Adding a note to the prompt — 'if package.json type is module, use fileURLToPath(import.meta.url) instead of __dirname' — would prevent the discovery loop. Alternatively, the prompt could instruct reading package.json for module type before writing Node.js file-system code."
  - "For the unused-parameter lint failure: the prompt's example function signature `async function globalSetup(_config: FullConfig)` implies FullConfig should be included. The prompt could note that if config is unused, the parameter may be omitted — Playwright accepts a zero-argument globalSetup."
```
