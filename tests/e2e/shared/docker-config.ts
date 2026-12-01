/**
 * Docker container-name configuration for `execFileSync('docker', ['exec', ...])`
 * call sites in the kitchen-sink specs.
 *
 * Phase 7.5 e2e-7.5-4 introduced WP-CLI shell-out via
 * `execFileSync('docker', ['exec', '-w', '/var/www/html', '<container>', 'wp', ...])`
 * with hardcoded `sek_free_php_cli` and `sek_premium_php_cli` container names.
 * Phase 7.5-review M4 flagged the coupling; Phase 8 codified it as the
 * `docker-exec-container-name-hardcoding-coupling` lesson. This module is the
 * architectural fix the lesson alerts to: the container names are extracted to
 * named constants here so a future container rename only requires editing one
 * file (or setting the matching env var).
 *
 * Resolution order:
 *
 *   1. Environment variables `DOCKER_CLI_CONTAINER_FREE` /
 *      `DOCKER_CLI_CONTAINER_PREMIUM` if set.
 *   2. Project defaults matching the canonical Docker setup at
 *      `docker/{free,premium}-site/docker-compose.yml`.
 *
 * Defaults are project-canonical (not personal-dev-machine-coupled) — the
 * container names are part of the committed compose-file shape, not a
 * developer's local environment. Env-var override is provided for contributors
 * who rename containers locally.
 */

const DEFAULTS = {
  free: 'sek_free_php_cli',
  premium: 'sek_premium_php_cli',
} as const;

export const DOCKER_CLI_CONTAINER_FREE: string =
  process.env.DOCKER_CLI_CONTAINER_FREE ?? DEFAULTS.free;

export const DOCKER_CLI_CONTAINER_PREMIUM: string =
  process.env.DOCKER_CLI_CONTAINER_PREMIUM ?? DEFAULTS.premium;
