import { defineConfig, devices } from '@playwright/test';
import { getPlaywrightBaseURL, isProPluginPresent } from './tests/e2e/shared/site-config';

// Per-environment baseURLs are resolved from a config layer at module load
// (M1 fix, Phase 999 e2e-review-full): env vars `WP_BASE_URL_{FREE,PREMIUM}`
// take precedence; otherwise `WP_HOME` is read from
// `docker/{free,premium}-site/.env`. The `/wp/` subpath suffix is appended by
// the resolver — the resolved baseURL must end in `/wp/` so that
// `admin.visitAdminPage()` builds wp-admin URLs against the correct prefix
// (`https://…/wp/wp-admin/…`) and `requestUtils.rest()` resolves wp-login.php
// at `https://…/wp/wp-login.php`. The `/wp/` suffix correction is the
// deviation history captured by Phase 6 / Phase 7 (see prior inline comments
// preserved in git history). The resolver throws at config-load time if
// neither source provides a value — never silently falls back to a hardcoded
// domain.
const FREE_BASE_URL = getPlaywrightBaseURL('free');

// Pro-absent tolerance (psl-1-6, plan decision P3): the premium projects exist
// only when the Pro plugin is in the checkout, and the premium baseURL is
// resolved lazily inside this branch, so a free-only checkout (no premium
// Docker site, no Pro plugin) never calls the throwing resolver at config load.
// Playwright's globalSetup receives a config that does not carry the `--project`
// selection (the selection lives on Playwright's internal config), so the setup
// keys on this same Pro-presence signal instead. The skip is logged once, by
// the runner process only: workers re-load this file.
const PRO_PRESENT = isProPluginPresent();
if (!PRO_PRESENT && !process.env['TEST_WORKER_INDEX']) {
  console.log(
    '[playwright.config] Pro plugin not found: the setup-premium and spot-check-premium projects are not defined.',
  );
}
const PREMIUM_BASE_URL = PRO_PRESENT ? getPlaywrightBaseURL('premium') : null;

// Keeps today's project order (setup-free, setup-premium, spot-check-free,
// spot-check-premium) when Pro is present.
const setupPremiumProjects =
  PREMIUM_BASE_URL === null
    ? []
    : [
        {
          name: 'setup-premium',
          testDir: 'tests/e2e/auth',
          testMatch: /setup-premium\.setup\.ts$/,
          use: {
            baseURL: PREMIUM_BASE_URL,
          },
        },
      ];
const spotCheckPremiumProjects =
  PREMIUM_BASE_URL === null
    ? []
    : [
        {
          name: 'spot-check-premium',
          testDir: 'tests/e2e/premium',
          dependencies: ['setup-premium'],
          use: {
            baseURL: PREMIUM_BASE_URL,
            storageState: 'playwright/.auth/premium.json',
          },
        },
      ];

export default defineConfig({
  testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**'],
  use: {
    ...devices['Desktop Chrome'],
    // Retain trace zip for every failing test so the triage-summariser
    // (e2e-5-1 / e2e-5-2) has trace.zip input when failures occur.
    trace: 'retain-on-failure',
    // Human-authorized deviation (sba-2-2 iteration 3): Traefik cannot obtain
    // Let's Encrypt certs for the new sek.* dev subdomains (ACME DNS-01
    // REFUSED at Cloudflare — an outside-repo host-infra condition, not a
    // regression from this rename). The dev sites serve Traefik's
    // self-signed TRAEFIK DEFAULT CERT until that DNS/zone gap is fixed
    // outside this repo. This covers browser contexts directly. It also
    // covers `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setup()`
    // (used by tests/e2e/auth/setup-*.setup.ts), whose internal
    // `request.newContext()` call goes through the SAME module-level
    // Playwright `request` singleton that every in-test API call uses —
    // Playwright's per-test instrumentation (`runBeforeCreateRequestContext`
    // in playwright/lib/index.js) merges any `use`-block option not
    // explicitly overridden (including `ignoreHTTPSErrors`) into every
    // `request.newContext()` call made during a test run, standalone or
    // fixture-sourced. Verified empirically: `setup-free` failed with
    // "self-signed certificate" before this line and passed after it, with
    // no other file changed. No `request.newContext()`/`apiRequestContext`
    // creation call exists in this repo's own files (grep-verified) — the
    // one real creation site is inside node_modules and is covered by this
    // config-level setting; see generator-result-3.md for the verification.
    ignoreHTTPSErrors: true,
  },
  globalSetup: './tests/e2e/shared/global-setup.ts',
  globalTeardown: './tests/e2e/shared/global-teardown.ts',
  projects: [
    {
      name: 'setup-free',
      testDir: 'tests/e2e/auth',
      testMatch: /setup-free\.setup\.ts$/,
      use: {
        baseURL: FREE_BASE_URL,
      },
    },
    ...setupPremiumProjects,
    {
      name: 'spot-check-free',
      testDir: 'tests/e2e/free',
      dependencies: ['setup-free'],
      use: {
        baseURL: FREE_BASE_URL,
        storageState: 'playwright/.auth/free.json',
      },
    },
    ...spotCheckPremiumProjects,
  ],
});
