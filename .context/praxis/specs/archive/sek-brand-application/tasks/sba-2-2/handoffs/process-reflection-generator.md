```yaml
agent_step: generator
predecessor_reads:
  - task_id: "sba-2-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-3 carry-forward — confirmed no rename-surface work needed redoing; iter-2's Makefile permalink fix and its finding of the TLS/self-signed-cert failure were the direct predecessor to this iteration's task."
  - task_id: "sba-2-2"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "load-bearing for the exact failure signature (apiRequestContext.post: self-signed certificate against POST https://{free.,}sek.dev.tom-hopkins.com/wp/wp-login.php) and the confirmed root cause (Traefik ACME DNS-01 REFUSED at Cloudflare) — re-derived independently rather than trusted blindly, via docker logs traefik and openssl s_client."
tool_friction:
  - pattern: "Verifying whether a Playwright config option reaches a third-party library's internal API-request-context creation required reading playwright's and playwright-core's compiled source, not just documentation"
    detail: "The task brief asserted API request contexts do NOT inherit ignoreHTTPSErrors from the use block, and instructed patching every request.newContext()/apiRequestContext creation site. Grep found zero repo-owned creation sites (the only one is inside node_modules' RequestUtils.setup(), whose signature doesn't forward extra options). Rather than assume the brief's premise or hand-roll a bypass, traced node_modules/playwright/lib/index.js's runBeforeCreateRequestContext instrumentation and playwright-core/lib/client/fetch.js's APIRequest.newContext to confirm the config-level option DOES merge into standalone request.newContext() calls made during a running test. Confirmed empirically with an isolated --project=setup-free run before/after the config change (fail -> pass) rather than trusting the source-reading alone."
    count: 1
clean_runs:
  - "Config-only fix (ignoreHTTPSErrors: true in playwright.config.ts's use block) applied and verified via isolated setup-free run, then both full browser-gate projects (spot-check-free, spot-check-premium) on the first dispatch after the config change — no further iteration needed within this session."
  - "npm run type-check ran clean both before and after the final comment-only edit to playwright.config.ts, confirming the config file's TS syntax stayed valid throughout."
suggestions:
  - "When a retry brief asserts a technical premise about a third-party library's behaviour (e.g., 'API request contexts do NOT inherit X automatically'), the brief should flag it as an assumption to verify rather than a stated fact — this iteration spent a research pass confirming the premise was actually false for the installed Playwright version, which cost tool calls that a 'verify before assuming' framing in the brief would have flagged as expected upfront rather than a deviation to explain after the fact."
```
