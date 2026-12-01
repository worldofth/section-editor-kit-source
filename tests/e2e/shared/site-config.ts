/**
 * Site URL resolution for Playwright projects.
 *
 * Resolves the per-environment base URL (free + premium) from a config layer
 * rather than hardcoding the user's personal dev domain in `playwright.config.ts`.
 *
 * Resolution order, per the project's shell-script-patterns memory rule
 * ("Never hardcode credentials or domain names — read from config files
 * (`docker/.env`, `site/.env`) and `exit 1` if missing"):
 *
 *   1. Environment variables `WP_BASE_URL_FREE` / `WP_BASE_URL_PREMIUM` if set.
 *   2. `WP_HOME` from `docker/free-site/.env` / `docker/premium-site/.env`.
 *   3. Throw — never silently fall back to a hardcoded domain.
 *
 * The WordPress install lives at the `/wp/` subpath; the resolved baseURL must
 * end in `/wp/` so that `admin.visitAdminPage()` builds wp-admin URLs against
 * the correct prefix and `requestUtils.rest()` resolves wp-login.php at the
 * correct path. The `/wp/` suffix correction is the deviation history captured
 * by Phase 6 / Phase 7 in `playwright.config.ts` inline comments — preserved
 * here by appending `/wp/` if the resolved URL does not already end with it.
 *
 * The companion `setup-{free,premium}.setup.ts` files set
 * `process.env.WP_BASE_URL` (the @wordpress/e2e-test-utils-playwright module-level
 * constant) to the bare site root — without the `/wp/` suffix — for REST
 * discovery. They consume `getSiteRoot()` for that purpose.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../../..');

type Env = 'free' | 'premium';

/**
 * The Pro plugin's main file. Its presence is the one signal that a checkout
 * carries Pro: `playwright.config.ts` defines the premium projects only when it
 * exists, and the global setup/teardown handle the premium site only then. A
 * free-only checkout (Pro tree deleted, as in a public export) never touches
 * the premium resolver, the premium Docker site or the premium projects.
 *
 * The main file, not the plugin directory: a deleted Pro tree can leave
 * gitignored leftovers (`vendor/`, `dist/`) that keep the directory alive.
 */
const PRO_PLUGIN_MAIN = path.join(
  PROJECT_ROOT,
  'site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php',
);

export function isProPluginPresent(): boolean {
  return fs.existsSync(PRO_PLUGIN_MAIN);
}

const DOCKER_ENV_FILES: Record<Env, string> = {
  free: path.join(PROJECT_ROOT, 'docker/free-site/.env'),
  premium: path.join(PROJECT_ROOT, 'docker/premium-site/.env'),
};

const ENV_VAR_NAMES: Record<Env, string> = {
  free: 'WP_BASE_URL_FREE',
  premium: 'WP_BASE_URL_PREMIUM',
};

/**
 * Parse a simple KEY=VALUE .env file into an object. Strips surrounding
 * single/double quotes and ignores blank lines plus `#`-prefixed comments.
 * No interpolation, no multi-line values — matches the docker-compose env_file
 * shape these files are written for.
 */
function parseDotenv(filePath: string): Record<string, string> {
  const text = fs.readFileSync(filePath, 'utf8');
  const result: Record<string, string> = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

/**
 * Resolve the bare site root (no `/wp/` suffix) for a given environment.
 *
 * Used by `setup-{free,premium}.setup.ts` to set `process.env.WP_BASE_URL`
 * for the @wordpress/e2e-test-utils-playwright REST discovery path.
 *
 * Throws if neither the env var nor the docker `.env` file provides a value.
 */
export function getSiteRoot(env: Env): string {
  const fromEnvVar = process.env[ENV_VAR_NAMES[env]];
  if (fromEnvVar && fromEnvVar.length > 0) {
    return stripWpSuffix(stripTrailingSlash(fromEnvVar));
  }

  const dockerEnvFile = DOCKER_ENV_FILES[env];
  if (!fs.existsSync(dockerEnvFile)) {
    throw new Error(
      `[site-config] Cannot resolve baseURL for ${env}: env var ${ENV_VAR_NAMES[env]} is not set and ${dockerEnvFile} does not exist. ` +
        `Set the env var or restore the docker-site config.`,
    );
  }
  const parsed = parseDotenv(dockerEnvFile);
  const wpHome = parsed.WP_HOME;
  if (!wpHome || wpHome.length === 0) {
    throw new Error(
      `[site-config] Cannot resolve baseURL for ${env}: env var ${ENV_VAR_NAMES[env]} is not set and ${dockerEnvFile} does not contain WP_HOME. ` +
        `Set the env var or add WP_HOME to the docker-site .env file.`,
    );
  }
  return stripWpSuffix(stripTrailingSlash(wpHome));
}

/**
 * Resolve the Playwright project baseURL for a given environment.
 *
 * Always returns a URL ending in `/wp/` (the WordPress install subpath).
 * Used by `playwright.config.ts` for project-level baseURL configuration.
 *
 * Throws if neither the env var nor the docker `.env` file provides a value.
 */
export function getPlaywrightBaseURL(env: Env): string {
  return `${getSiteRoot(env)}/wp/`;
}

function stripTrailingSlash(value: string): string {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

function stripWpSuffix(value: string): string {
  if (value.endsWith('/wp')) {
    return value.slice(0, -3);
  }
  return value;
}
