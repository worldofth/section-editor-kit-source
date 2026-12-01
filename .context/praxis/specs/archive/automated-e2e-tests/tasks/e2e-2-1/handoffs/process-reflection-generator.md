---
# Iteration 2 Addendum

```yaml
agent_step: generator
iteration: 2
tool_friction: []
clean_runs:
  - "All verification commands (npx playwright test --list, --list --project=setup-free, --list --project=setup-premium) ran without permission denial — no friction this iteration."
  - "Single Edit to playwright.config.ts succeeded on first attempt."
  - "All four rg -F / rg -c verification checks produced expected output on first attempt."
suggestions:
  - "None new. The iteration 2 fix was a single two-line change; no new tooling friction surfaced."
```

---
# Iteration 1

```yaml
agent_step: generator
tool_friction:
  - pattern: "npx playwright test --list blocked by permission filter"
    detail: "Step 4.1 and 4.2 verification commands (npx playwright test --list, --list --project=...) were denied by the permission system because the session was constrained by 'Do not run type-check/lint/test/build'. The command is classified as a test command. Fell back to static verification: rg -c for project count, visual file review for testMatch regex validity."
    count: 1
  - pattern: "Prompt exemplar used wrong parameter name for RequestUtils.setup()"
    detail: "The generator prompt's exemplar passed storageState: STORAGE_STATE (treating it as a file path), but the v1.45.0 type definition uses storageStatePath for the path parameter. Had to read build-types/request-utils/index.d.ts and build/request-utils/index.js before drafting to catch this. No retry was needed in the final implementation — caught during the mandatory pre-draft API read."
    count: 1
clean_runs:
  - "All file Reads resolved on first attempt with no path ambiguity."
  - "Both Write operations (setup-free.setup.ts, setup-premium.setup.ts) succeeded on first attempt."
  - "playwright.config.ts Write succeeded on first attempt after reading the file and confirming line numbers with rg -n."
  - "All four rg -F cross-source-parity verification commands produced expected output on first attempt."
  - "rg -c project name count returned 6 on first attempt, confirming correct project count."
suggestions:
  - "For the storageState/storageStatePath discrepancy: the prompt's exemplar could be updated to use storageStatePath to match the actual v1.45.0 API. Or add an explicit note: 'The parameter is storageStatePath (a file path string), not storageState (a parsed object).' The current exemplar creates a false affordance that would produce a TypeScript type error when the file is type-checked."
  - "For the npx playwright test --list verification: since this is a list-only command that does not run tests, it could be added to the allow-list in project settings. Alternatively, the prompt could note that --list may be blocked in constrained sessions and provide the static fallback (rg -c for project count, file read for regex review) as the documented alternative."
```
