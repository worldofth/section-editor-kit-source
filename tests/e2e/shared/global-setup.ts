import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync, execFileSync } from 'node:child_process';
import { isProPluginPresent } from './site-config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const MU_PLUGIN_SOURCE = path.join(PROJECT_ROOT, 'tests/e2e/mu-plugin/sek-e2e-fixtures.php');
const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/sek-e2e-fixtures.php');
// Container-side mount target (see docker/{free,premium}-site/docker-compose.yml php-fpm volumes).
// The host directory tests/e2e/fixtures is bind-mounted to this path inside both PHP-FPM
// containers so that PHP getenv('SEK_E2E_FIXTURES_PATH') resolves to a real directory.
const FIXTURES_PATH = '/var/www/e2e-fixtures';

/**
 * Polls `make isAccessible SITE=<site>` until the site responds (max 30s).
 *
 * After `docker compose up --force-recreate php-fpm`, Docker reports "Started"
 * but PHP-FPM takes ~1–2 s more to bind its socket.  Tests that navigate
 * immediately after the force-recreate race this window and get
 * `net::ERR_NETWORK_CHANGED` at ~170 ms.  This poll loop waits until both
 * nginx → php-fpm are fully ready before globalSetup returns.
 *
 * Note: `make isAccessible` probes via HTTP (nginx layer), which typically
 * responds before PHP-FPM is 100% bound.  To ensure the FPM socket is live we
 * allow the first probe to succeed and then add a short flat wait of 1 s.  This
 * is robust against the ~1–2 s FPM bind window without introducing a fixed sleep
 * in the happy-path where FPM was already up.
 */
async function waitForSiteAccessible(
  site: 'free' | 'premium',
  timeoutMs = 30000,
): Promise<void> {
  const start = Date.now();
  let lastErr: unknown = null;
  while (Date.now() - start < timeoutMs) {
    try {
      execFileSync('make', ['isAccessible', `SITE=${site}`], {
        stdio: 'pipe',
        cwd: PROJECT_ROOT,
      });
      // nginx is up — give PHP-FPM its final ~1 s to bind the socket before
      // tests start navigating.  This flat wait fires only once (after the
      // first successful probe) and adds negligible time in normal conditions.
      await new Promise<void>((r) => setTimeout(r, 1000));
      return;
    } catch (err) {
      lastErr = err;
      await new Promise<void>((r) => setTimeout(r, 500));
    }
  }
  throw new Error(
    `[globalSetup] Site "${site}" not accessible within ${timeoutMs}ms: ${String(lastErr)}`,
  );
}

export default async function globalSetup(): Promise<void> {
  // Step 1: Verify the Docker sites this run needs are up.
  // Uses `make isAccessible SITE=free` and, when the Pro plugin is in the
  // checkout, `make isAccessible SITE=premium`. Non-zero exit is treated as a
  // hard failure — the test suite cannot run against Docker sites that are not
  // accessible.
  //
  // Pro-absent tolerance (psl-1-6, plan decision P3). Playwright's globalSetup
  // config does not expose the `--project` selection (it lives on Playwright's
  // internal config; verified against playwright 1.59.1 lib/common/config.js
  // and lib/runner/tasks.js), so this keys on Pro's presence, the same signal
  // playwright.config.ts uses to define the premium projects. With Pro present
  // both sites are required, as before; with Pro absent only the free site is,
  // and the skip is logged once. Every early branch below sits before the
  // mu-plugin mount, so a skip leaves no half-mounted state.
  const proPresent = isProPluginPresent();
  if (!proPresent) {
    console.log(
      '[globalSetup] Pro plugin not found: skipping the premium site check and the premium PHP-FPM recreate.',
    );
  }

  try {
    execSync('make isAccessible SITE=free', {
      cwd: PROJECT_ROOT,
      stdio: 'pipe',
      encoding: 'utf8',
    });
  } catch (err) {
    const output = (err as { stdout?: string; stderr?: string }).stdout ?? '';
    const errOutput = (err as { stdout?: string; stderr?: string }).stderr ?? '';
    throw new Error(
      `[globalSetup] Free Docker site is not accessible. Run \`make up SITE=free\` first.\n` +
        `stdout: ${output}\nstderr: ${errOutput}`,
    );
  }

  if (proPresent) {
    try {
      execSync('make isAccessible SITE=premium', {
        cwd: PROJECT_ROOT,
        stdio: 'pipe',
        encoding: 'utf8',
      });
    } catch (err) {
      const output = (err as { stdout?: string; stderr?: string }).stdout ?? '';
      const errOutput = (err as { stdout?: string; stderr?: string }).stderr ?? '';
      throw new Error(
        `[globalSetup] Premium Docker site is not accessible. Run \`make up SITE=premium\` first.\n` +
          `stdout: ${output}\nstderr: ${errOutput}`,
      );
    }
  }

  // Step 2: Copy-mount the mu-plugin.
  // If the source file does not exist (sibling e2e-3-1 has not yet executed),
  // surface the failure with a clear error — the suite cannot run without it.
  if (!fs.existsSync(MU_PLUGIN_SOURCE)) {
    throw new Error(
      `[globalSetup] Expected mu-plugin source path missing: ${MU_PLUGIN_SOURCE}\n` +
        `The sibling task e2e-3-1 must run before this suite can proceed.`,
    );
  }

  // copyFileSync overwrites an existing target — idempotent on repeated runs.
  // We always copy (never skip) so edits to the source file are picked up.
  //
  // Wrapped in try/catch with rollback: Playwright does NOT trigger globalTeardown
  // when globalSetup throws. Any successful copy that is followed by a thrown error
  // must be rolled back here, otherwise the mu-plugin remains mounted permanently
  // until the next successful suite run.
  try {
    fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET);

    // Step 3: Set environment variables on the Playwright runner process.
    //
    // SEK_E2E_FIXTURES=1: the mu-plugin's env-gate check.
    // SEK_E2E_FIXTURES_PATH: container-side path (see FIXTURES_PATH const).
    //   The mu-plugin (e2e-3-1) reads getenv('SEK_E2E_FIXTURES_PATH') as
    //   primary and falls back to dirname(__FILE__) . '/../fixtures' when the
    //   env var is absent. The fallback resolves incorrectly at the mounted
    //   location, so this env var is the live bridge ensuring SEKEDITOR_E2E_FIXTURES_DIR
    //   is correct in PHP.
    process.env['SEK_E2E_FIXTURES'] = '1';
    process.env['SEK_E2E_FIXTURES_PATH'] = FIXTURES_PATH;

    // Step 4: Force-recreate the PHP-FPM containers so they start with the
    // SEK_E2E_FIXTURES env vars baked in.
    //
    // Docker compose reads ${VAR:-} from the HOST environment at container
    // CREATION time only. If the containers are already running (started by
    // `make up-all` when the vars were absent), simply setting process.env
    // above has no effect on the already-running containers — the three-layer
    // chain (runner env → compose environment: → PHP-FPM pool env[]) is
    // established at startup, not at runtime. The only way to propagate the
    // vars without requiring manual intervention is to force-recreate the
    // PHP-FPM containers here, after setting process.env, so compose picks up
    // the current host environment.
    //
    // --force-recreate: recreates the container with the current env (a simple
    //   `restart` does NOT re-evaluate env vars; only `up --force-recreate` does).
    // --no-deps: skips restarting MySQL / nginx / etc. that don't need SEK vars.
    // env: { ...process.env }: critical — Node inherits parent env by default
    //   but being explicit prevents CI env-stripping in some runner wrappers.
    //
    // After this step, `docker exec sek_free_php_fpm env | grep SEK_E2E_FIXTURES`
    // will show both vars set. globalTeardown performs the symmetric reverse to
    // restore the containers to inert state after the suite.
    const freeCompose = path.resolve(PROJECT_ROOT, 'docker/free-site/docker-compose.yml');
    const premiumCompose = path.resolve(PROJECT_ROOT, 'docker/premium-site/docker-compose.yml');

    execFileSync(
      'docker',
      ['compose', '-f', freeCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm'],
      { stdio: 'inherit', env: { ...process.env } },
    );
    if (proPresent) {
      execFileSync(
        'docker',
        ['compose', '-f', premiumCompose, 'up', '-d', '--no-deps', '--force-recreate', 'php-fpm'],
        { stdio: 'inherit', env: { ...process.env } },
      );
    }

    // Step 5: Wait for the PHP-FPM containers to be fully ready.
    // Docker reports "Started" before the FPM socket is bound — tests that
    // navigate within ~170 ms of the force-recreate hit ERR_NETWORK_CHANGED.
    // These polls block globalSetup until both sites are accepting connections.
    await waitForSiteAccessible('free');
    if (proPresent) {
      await waitForSiteAccessible('premium');
    }
  } catch (err) {
    // Roll back any partial mount so globalSetup leaves no filesystem residue.
    // (globalTeardown will NOT run when globalSetup throws — Playwright guarantee.)
    try {
      fs.unlinkSync(MU_PLUGIN_TARGET);
    } catch {
      // Ignore — file may not have been written yet (copyFileSync failed).
    }
    throw err;
  }
}
