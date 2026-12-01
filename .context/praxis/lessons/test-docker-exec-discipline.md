# Test Docker exec Discipline

**What we learned**: WP-CLI docker-exec calls in Playwright e2e test setup (globalSetup, `beforeAll`, `afterAll`, and inline test-body fixture setup) use `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])` with the container name sourced from `tests/e2e/shared/docker-config.ts`, never as a hardcoded string literal. The synchronous `execFileSync` flavour is the canonical choice for this surface — the no-Sync sub-rule of the parent `subprocess-injection-via-args-array` lesson does not apply here.

**Origin story**: Task `ar-1-1` of the `audit-remediation` spec converted two premium e2e specs from `execSync('docker exec …')` shell-string calls to `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', …args])` across every call site in both files (uniform application). The conversion covered six call sites in `tests/e2e/premium/migrations-recursive-descent.spec.ts` and more than twenty call sites across `tests/e2e/premium/mass-migration-admin.spec.ts`, including create/seed calls, `wp post meta update` calls, `wp eval` calls, `wp post meta get` read calls, and post-delete cleanup and section-usage cleanup calls in `catch`/`finally` teardown blocks. The container name was previously hardcoded as the literal `'wce_premium_php_cli'` at every call site (flagged as `docker-exec-container-name-hardcoding-coupling` finding M4 in `e2e-7.5-review`); it is now centralised in `tests/e2e/shared/docker-config.ts` as `DOCKER_CLI_CONTAINER_PREMIUM`.

**When it applies**:
- Any Playwright `beforeAll` / `afterAll` / `test.slow()` / inline-test-body fixture setup that shells out to WP-CLI via `docker exec`.
- globalSetup / globalTeardown scripts that need to seed or clean up WordPress state in a running container.
- Any new e2e test that creates throw-away posts, inserts usage-index rows, reads post meta (`wp post meta get`), or runs `wp eval` for DB operations — all of these follow the same shape.
- The pattern applies to both free and premium container names; `DOCKER_CLI_CONTAINER_FREE` and `DOCKER_CLI_CONTAINER_PREMIUM` are both available from `tests/e2e/shared/docker-config.ts`.

**Why `execFileSync` (synchronous) is correct here**:
The parent lesson `subprocess-injection-via-args-array` lists no-Sync as pattern 4 — preferring async variants in general. For Playwright test-setup hooks this sub-rule is deliberately set aside:
1. Playwright's `beforeAll`/`afterAll` callbacks are sync contexts in which calling `await` is not permitted.
2. Inline test-body setup (outside `async` arrow functions) must also be synchronous for deterministic fixture ordering.
3. The project's two exemplar sites in `migrations-recursive-descent.spec.ts` (the `post meta update _wce_data` calls for WCEDATA_A and WCEDATA_B) established `execFileSync('docker', ['exec', …])` as the canonical shape before this task.
4. `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])` has no shell layer — the OS-level fork/exec passes every argument verbatim. The safety invariant (no shell, args as array) is fully satisfied regardless of sync vs. async flavour.

**Canonical shape**:

```ts
import { execFileSync } from 'node:child_process';
import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';

// Create a post and capture its ID (captures stdout):
const createOut = execFileSync('docker', [
  'exec', DOCKER_CLI_CONTAINER_PREMIUM,
  'wp', 'post', 'create',
  '--post_title=WCE My Test Post',
  '--post_status=publish',
  '--porcelain',
], { encoding: 'utf-8' }).trim();
const postId = parseInt(createOut, 10);

// Write post meta (no stdout capture needed):
execFileSync('docker', [
  'exec', DOCKER_CLI_CONTAINER_PREMIUM,
  'wp', '--allow-root', 'post', 'meta', 'update', String(postId), '_wce_data', JSON_PAYLOAD,
], { stdio: 'pipe' });

// wp eval (single positional element for the eval script — shell layer removed):
execFileSync('docker', [
  'exec', DOCKER_CLI_CONTAINER_PREMIUM,
  'wp', '--allow-root', 'eval',
  `global $wpdb; $wpdb->insert($wpdb->prefix . 'wce_section_usage', [...], [...]);`,
], { stdio: 'pipe' });

// Read post meta (captures stdout):
const metaRaw = execFileSync('docker', [
  'exec', DOCKER_CLI_CONTAINER_PREMIUM,
  'wp', '--allow-root', 'post', 'meta', 'get', String(postId), '_wce_data',
], { encoding: 'utf-8' }).trim();

// Teardown (swallow errors):
try {
  execFileSync('docker', [
    'exec', DOCKER_CLI_CONTAINER_PREMIUM,
    'wp', '--allow-root', 'post', 'delete', String(postId), '--force',
  ], { stdio: 'pipe' });
} catch { /* swallow teardown errors */ }
```

**wp-eval scope boundary**: several call sites run `wp eval "global $wpdb; …"` with post IDs and section paths substituted into the eval-script string. Converting to `execFileSync` passes the entire eval script as a single positional element, which removes the shell layer (the lesson's target). The SQL-string building *inside* the eval script is a separate, pre-existing concern and is out of scope — do not attempt to parameterise it.

**Counter-examples**:
- Non-test Node code that dispatches CLI tools asynchronously (e.g., `triage-summariser.ts` using `execFileAsync`) — use the async form there; the no-Sync sub-rule applies outside test-setup hooks.
- Scripts that already use `docker compose exec <service> wp …` (service-name form) — these are already topology-decoupled and do not require container-name extraction.
- Shell scripts invoked by Makefile targets, not by Node — this discipline is TypeScript/Node-only.

**Relationship to sibling lessons**:
- Sub-discipline of `subprocess-injection-via-args-array` (weight 3) — that lesson sets the four-pattern rule; this lesson codifies the test-setup-specific exception for the no-Sync sub-rule and the container-name sourcing requirement.
- Applies `docker-exec-container-name-hardcoding-coupling` (weight 2) — container names must come from `tests/e2e/shared/docker-config.ts`, never hardcoded. This lesson is the implementation pattern; the coupling lesson is the architectural motivation.

**Validation**: Weight 1 (emerging) — first codified from task `ar-1-1` of `audit-remediation` (2026-06-30), which produced the first comprehensive uniform application across two full spec files. The pattern was applied partially in `migrations-recursive-descent.spec.ts` before this task (two `post meta update` sites used `execFileSync`; the remaining six sites used `execSync`); `ar-1-1` completed the uniform application. Promote when a new e2e spec is authored that follows this shape from the start (no partial-application correction needed).
