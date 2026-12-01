```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "wpi-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Primary load-bearing artefact — listed deviations (named-import vs property-access for createNonceMiddleware, Heartbeat test isolation, multi-container cmsData sourcing) were critical for correctly assessing scope-boundary and test-coverage dimensions."
  - task_id: "wpi-4-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to find prior main-bundle gzipped size for baseline comparison; the wpi-4-2 evaluator did not record the main bundle's gzipped size explicitly, making the delta unavailable. Only used as a fallback confirmation that no absolute budget was exceeded."

tool_friction:
  - pattern: "Bundle-delta baseline rebuild blocked by permission sandbox"
    detail: "The prompt's documented delta procedure requires `git checkout HEAD~1 -- src package.json package-lock.json`. This command was denied by the evaluator's permission sandbox (reason: overwrites tracked working-tree files — irreversible local destruction). The stash was created successfully but the checkout step failed. The stash was recovered via `git stash pop`. The fallback absolute-size assessment was applied. The prompt documents this fallback path but does not mention that the checkout step is a sandboxed-destructive action requiring explicit permission. The permission profile for evaluator agents should include allowance for `git checkout HEAD~1 -- src package.json package-lock.json` as a standard baseline-measurement tool."
    count: 1
  - pattern: "Test output too large — required Read on saved file path"
    detail: "`npm run test -- --run` produced 43 kB of output that exceeded the Bash tool's inline display limit. The tool saved the full output to a temp file path and showed a truncated preview. A follow-up Read tool call on the saved file path was needed to access the full output. This is a known pattern for large Vitest suite runs."
    count: 1

clean_runs:
  - "All five mechanical checks ran on first attempt with no command-line discovery loops."
  - "Scope-boundary audit via `git diff HEAD -- <file>` ran cleanly for all seven boundary files simultaneously."
  - "Reading the three new source files (apiFetchClient.ts, queryClient.ts, apiFetchClient.test.ts) and two modified files (App.tsx, main.tsx) required no retries."
  - "POST_SIZE capture via `gzip -c ... | wc -c` worked first attempt."
  - "Stash push and stash pop both succeeded without merge conflicts."

suggestions:
  - "Add explicit Bash permission `git checkout HEAD~1 -- <path>` or `git checkout HEAD^ -- <path>` to the evaluator agent's permission profile, scoped to the bundle-delta measurement procedure. Without it, the documented baseline-rebuild procedure cannot execute and evaluators are forced to the less precise absolute-size fallback on every run."
  - "The bundle-growth measurement section of the evaluator prompt should explicitly note that the `git checkout HEAD~1 -- src package.json package-lock.json` step requires a sandbox checkout permission (distinct from destructive git operations like `reset --hard`). This prevents evaluator agents from attempting the step only to be denied mid-procedure, requiring stash recovery."
  - "Consider adding the prior phase's main-bundle gzipped size to the evaluator-result handoff as a standard field (e.g., `free_main_bundle_gzip_kb`). This would make the delta measurement available to the next phase's evaluator without requiring a baseline rebuild."
```
