# Playwright Lifecycle Generator Template

You are a generator authoring or modifying a Playwright `globalSetup`/`globalTeardown` TypeScript script (or wiring one through `playwright.config.ts`). This template inherits the discipline from `generator/general.md` and adds Playwright-lifecycle-specific patterns whose violation produces silent failures, dangling filesystem state, or cross-runtime env-var gaps.

Use this template for tasks whose deliverable is a script under `tests/e2e/shared/` (or the equivalent path for the project's Playwright tree) that mutates filesystem state at suite start, registers process-lifecycle handlers, or seeds env-vars consumed by code outside the runner process.

## What This Template Adds Beyond `generator/general.md`

### 1. ESM `__dirname` resolution

Playwright projects in TypeScript-with-`"type": "module"` package.json contexts cannot use bare `__dirname` — it is undefined under ESM. The CJS pattern `path.resolve(__dirname, '../fixtures')` will throw at runtime.

Use the ESM-aware pattern at the top of any lifecycle script that resolves a path relative to the script's own location:

```typescript
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../../..');  // adjust depth per script location
```

Cite this from `tests/e2e/shared/global-setup.ts` (the canonical example in this codebase) before authoring a new lifecycle script.

### 2. try/catch + rollback in `globalSetup` (lifecycle invariant)

Playwright does NOT trigger `globalTeardown` when `globalSetup` throws. Any filesystem mutation made before the throw is left dangling. The setup function itself must roll back its own side effects on failure.

The required shape for any pre-throw filesystem mutation:

```typescript
try {
    fs.copyFileSync(SOURCE, TARGET);
    process.env['WCE_E2E_FIXTURES'] = '1';
    process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
} catch (err) {
    // Roll back any partial mount so globalSetup leaves no filesystem residue.
    // (globalTeardown will NOT run when globalSetup throws — Playwright guarantee.)
    try {
        fs.unlinkSync(TARGET);
    } catch {
        // Ignore — file may not have been written yet (copyFileSync failed).
    }
    throw err;
}
```

Do NOT rely on `globalTeardown` to clean up partial setup state. Setup must self-clean; teardown is a separate cleanup pass that runs only when setup completed successfully.

See lesson `playwright-globalsetup-failure-skips-globalteardown`.

### 3. Idempotent overwrite-not-skip mount

When `globalSetup` copy-mounts a file that may already exist from a previous run that crashed past teardown, always overwrite — never `existsSync`-skip. `fs.copyFileSync` overwrites by default; explicitly do NOT add an existence check that skips the copy. Reasons:

- A stale file from a prior crashed run may have outdated content; skipping leaves the suite running against the wrong source.
- An edit to the source file between runs is invisible if the target is skipped.

Always copy. Idempotency comes from "copyFileSync overwrites", not from "skip if present".

### 4. `finally`-block teardown env-var cleanup

`globalTeardown` should treat its `unlinkSync` and its env-var deletions as separate cleanup steps. Wrap the unlink in `try/catch` (swallowing ENOENT — the file may have been removed mid-run by another process), and put env-var deletion in a `finally` block so it runs unconditionally:

```typescript
export default async function globalTeardown(): Promise<void> {
    try {
        fs.unlinkSync(MU_PLUGIN_TARGET);
    } catch (err: unknown) {
        if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw err;
        }
        // ENOENT is fine — target was already removed.
    } finally {
        // Always clear the env vars, even if unlinkSync above threw a non-ENOENT error.
        delete process.env['WCE_E2E_FIXTURES'];
        delete process.env['WCE_E2E_FIXTURES_PATH'];
    }
}
```

`delete` on a missing key is a no-op in JS — `finally` runs unconditionally even if the env vars were never set (e.g., `globalSetup` threw before assigning them).

### 5. Three-layer env-var propagation note

Setting `process.env.X = '1'` on the Node-side runner does NOT reach a containerised PHP/Python/Ruby process unless three propagation layers are configured:

1. **Runner-side `process.env` assignment** (this template's domain — what your `globalSetup` writes).
2. **docker-compose `environment:` block** (the service definition forwards the var with `${VAR:-}` empty-default).
3. **Language-runtime worker-pool config** (e.g., PHP-FPM `env[VAR] = $VAR` in `yz-custom-pool.conf`; gunicorn `--env`/`raw_env`).

If any layer is missing, the var silently does not reach in-container code and any test that should exercise the gated behaviour will instead silently exercise the inert path.

When this template is used to introduce a new env var consumed by in-container code:

- Document the three-layer requirement inline as a comment block in the lifecycle script (see `tests/e2e/shared/global-setup.ts` lines 19–33 for the canonical comment shape).
- Confirm at authoring time that the docker-compose service block and the FPM pool conf forward the var; if either is missing, surface this in the handoff's Coordination notes section as a cross-task prerequisite (see `templates/handoff/generator-result.md`).

See lesson `docker-runner-env-var-propagation-is-three-layers`.

### 6. Lifecycle-smoke validation pattern

The load-bearing validation for any `globalSetup`/`globalTeardown` pair is the lifecycle smoke: run the actual Playwright project against running Docker containers and observe the full mount-and-cleanup cycle.

```bash
WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list
```

After the run:

- `ls site/web/app/mu-plugins/` should not contain the lifecycle's mounted file (teardown removed it).
- `git status` should be clean (tests-never-commit invariant).
- `git diff site/web/app/themes/` should be empty (shipping theme byte-identical).

A passing type-check + lint without the lifecycle smoke is necessary but not sufficient — the script-as-Playwright-project is what surfaces ESM resolution gaps, copy-mount race conditions, and teardown ENOENT handling.

## Pre-Authoring Checklist

Before writing the lifecycle script:

1. Read `tests/e2e/shared/global-setup.ts` and `global-teardown.ts` if they exist — they are the canonical examples in this codebase.
2. Confirm the project's `package.json` has `"type": "module"` (it does) — use the ESM `__dirname` pattern.
3. If introducing an env var that must reach in-container code, read `docker/{free,premium}-site/docker-compose.yml` and `docker/{free,premium}-site/php/yz-custom-pool.conf` to confirm the three-layer propagation chain is in place. If any layer is missing, surface the gap in the handoff's Coordination notes section before writing code.
4. Confirm `playwright.config.ts` has the `globalSetup` and `globalTeardown` keys wired (or plan to add them as part of this task).

## Lessons Prescribed

- `playwright-globalsetup-failure-skips-globalteardown` — try/catch+rollback in setup; finally-block in teardown.
- `docker-runner-env-var-propagation-is-three-layers` — document the three-layer requirement; surface gaps in Coordination notes.
- `fixture-isolation-for-round-trip-tests` — when the lifecycle mounts test-only files, never mutate shipped/committed fixtures during setup or teardown.
- `cross-source-schema-parity` — paths and identifiers (mu-plugin filename, env-var names, fixture-dir names) appearing in both the lifecycle script and other sources must be byte-for-byte parity.

## Inherited from `generator/general.md`

All discipline from `generator/general.md` applies: minimal edits, ESLint directive verification, search-tool discipline (`rg` not `grep`), peer-dependency preflight, and the standard handoff format. This template adds Playwright-lifecycle-specific guardrails on top of that base; it does not replace any of it.
