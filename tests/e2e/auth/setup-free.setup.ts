// Must be set BEFORE imports — WP_BASE_URL is a module-level constant in
// @wordpress/e2e-test-utils-playwright (read from process.env at require() time).
// setupRest() calls request.head(WP_BASE_URL) as an absolute URL, bypassing the
// request context's baseURL. Set it here to the site root so REST discovery works.
process.env.WP_BASE_URL = 'https://free.sek.dev.tom-hopkins.com';

import { test as setup } from '@playwright/test';
import { RequestUtils } from '@wordpress/e2e-test-utils-playwright';

const STORAGE_STATE = 'playwright/.auth/free.json';

setup('authenticate against free site', async ({ baseURL }) => {
  const username = process.env.WP_USER ?? 'admin';
  const password = process.env.WP_PASS ?? 'admin';

  if (!baseURL) {
    throw new Error('baseURL must be configured at the project level');
  }

  const requestUtils = await RequestUtils.setup({
    user: { username, password },
    baseURL,
    storageStatePath: STORAGE_STATE,
  });

  await requestUtils.setupRest();
});
