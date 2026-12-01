---
session_file: .context/praxis/specs/sek-brand-application/progress/session-006.md
session_number: 6
commit_message: |
  [sba-2-2]: refactor - Infrastructure rename and fresh WordPress sites (iteration 3 pass)

  All 30 sba-2-2 ledger rows executed (28 authored + 2 discovered during execution): docker
  containers renamed (wce_* → sek_*), dev domains migrated to sek.dev.tom-hopkins.com,
  Makefile CONTAINER_PREFIX updated, three-layer env vars renamed atomically (compose +
  pool config + host runner), Playwright fixtures and specs updated (mount class, REST
  namespace, postMessage protocol, fixture post types), mu-plugin renamed internally,
  CLI identity and bundle rebuilt, commands.json domains updated, worktree scripts
  corrected. Fresh WordPress installs on both sek_free and sek_premium sites with
  all gates green: type-check, lint, Vitest 2048/2048, PHPUnit free 462/462 + premium
  255/255, CLI 51/51, Playwright spot-check-free 25 passed + 2 skipped, spot-check-premium
  33 passed. Assumption A5 (fresh-database suite pass) validated. Iteration 3 applied
  human-authorized ignoreHTTPSErrors: true to playwright.config.ts after iterations 1–2
  flagged Traefik ACME DNS-01 failure for sek.* subdomains as outside-repo blocker.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 2
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded:
  - type: validation_failure
    description: "TLS-ignore application (human-authorized, iteration 3). Traefik ACME DNS-01 fails for new sek.* subdomains (Cloudflare zone-scope gap), served self-signed cert rejected by Playwright apiRequestContext. Iterations 1–2 correctly flagged to human. Iteration 3 retry brief authorized in-repo fix: ignoreHTTPSErrors: true in playwright.config.ts. Verified setting reaches internal @wordpress/e2e-test-utils-playwright RequestUtils.setup() call via Playwright instrumented singleton."
  - type: implementation_approach
    description: "Retry-brief Step 2 (edit .setup.ts files) not followed. Generator verified zero repo-owned request.newContext() creation sites. Only site is in node_modules RequestUtils.setup() which doesn't forward options. Config-level use.ignoreHTTPSErrors reaches internal call via instrumented Playwright request singleton (verified via code read + isolated before-after dispatch)."
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 0
  actions: []
audit_summary: null
