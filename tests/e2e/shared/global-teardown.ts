import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { isProPluginPresent } from './site-config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/sek-e2e-fixtures.php');

export default async function globalTeardown(): Promise<void> {
  // Step 1: Remove the mounted mu-plugin.
  // Wrapped in try/catch — if the file does not exist (e.g., setup crashed
  // before mounting), teardown must not throw and must still clear env vars.
  try {
    fs.unlinkSync(MU_PLUGIN_TARGET);
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code === 'ENOENT') {
      console.warn(
        '[globalTeardown] mu-plugin not found at teardown — assuming earlier cleanup or failed setup.',
      );
    } else {
      // Re-throw unexpected errors (permission denied, etc.) but still run
      // env-var cleanup in the finally block.
      throw err;
    }
  } finally {
    // Step 2: Clear environment variables on the runner process.
    delete process.env['SEK_E2E_FIXTURES'];
    delete process.env['SEK_E2E_FIXTURES_PATH'];

    // Step 3: Force-recreate the PHP-FPM containers with the SEK vars absent
    // so they return to inert state for non-E2E development sessions.
    //
    // Symmetric reverse of the globalSetup force-recreate: the teardownEnv has
    // both SEK vars deleted, so docker compose bakes in empty values (matching
    // the ${SEK_E2E_FIXTURES:-} empty-default in the compose file).
    //
    // Wrapped in try/catch so a failed recreate does not mask a real teardown
    // error (the ENOENT warning above). Failures are logged but not re-thrown.
    try {
      const teardownEnv = { ...process.env };
      delete teardownEnv['SEK_E2E_FIXTURES'];
      delete teardownEnv['SEK_E2E_FIXTURES_PATH'];
      const freeCompose = path.resolve(PROJECT_ROOT, 'docker/free-site/docker-compose.yml');
      const premiumCompose = path.resolve(PROJECT_ROOT, 'docker/premium-site/docker-compose.yml');
      execFileSync(
        'docker',
        ['compose', '-f', freeCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm'],
        { stdio: 'inherit', env: teardownEnv },
      );
      // Pro-absent tolerance (psl-1-6): the setup recreated the premium
      // container only when the Pro plugin is present, so the symmetric reverse
      // does the same. The setup logs the skip once; teardown stays quiet.
      if (isProPluginPresent()) {
        execFileSync(
          'docker',
          ['compose', '-f', premiumCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm'],
          { stdio: 'inherit', env: teardownEnv },
        );
      }
    } catch (recreateErr) {
      console.warn(
        '[globalTeardown] PHP-FPM force-recreate failed — containers may still have SEK env vars set. ' +
          'Run `docker compose -f docker/{free,premium}-site/docker-compose.yml up -d --force-recreate php-fpm` manually.\n' +
          String(recreateErr),
      );
    }
  }
}
