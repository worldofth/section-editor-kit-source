# Playwright globalSetup failure skips globalTeardown

**What we learned**: Playwright's `globalSetup` has a documented but easy-to-miss lifecycle quirk: if `globalSetup` throws, `globalTeardown` is NOT triggered. Any filesystem mutation made by `globalSetup` before the throw is left dangling. The setup function itself must roll back its own side effects on failure (try/catch with cleanup) — relying on a separate teardown to clean up partial setup state is a silent half-measure.

**Origin story**: `automated-e2e-tests` Phase 3 (e2e-3-3) authored `tests/e2e/shared/global-setup.ts` to copy-mount the test mu-plugin into `site/web/app/mu-plugins/` and assign `process.env.WCE_E2E_FIXTURES = '1'`. The first iteration's evaluator (Q2 finding) caught the gap: the copy happened before the env-var assignments, and if the env-var line had thrown for any reason (it does not in practice, but the discipline applies symmetrically), the file would have remained mounted with `globalTeardown` never firing. Iteration 2 wrapped the copy + env assignments in try/catch and added an `unlinkSync` rollback in catch, then re-threw.

The teardown side already had `try { unlink } catch (ENOENT swallow / other rethrow) finally { delete env vars }` — the env-var cleanup is unconditional via `finally`. The lesson is symmetric: setup must self-clean on failure, teardown must run unconditional cleanup steps in `finally`.

**When it applies**:
- Any Playwright project with a `globalSetup` that mounts files, registers SIGINT handlers, writes a baseline-state capture, or otherwise mutates filesystem/process state outside the runner process.
- Phase 5+ tasks that may add additional `globalSetup` logic (test-results directory creation, baseline-state captures, schema-stamp writes).
- Any per-suite preflight that has multiple sequential side effects — the second-or-later side effect can throw with the first already committed.

**Counter-examples**:
- `globalSetup` that performs only read-only checks (e.g., `make isAccessible` probes via `execSync`) — no rollback needed because no state was mutated before the throw.
- `globalTeardown` itself — already runs via Playwright's hook, no symmetric "teardown of teardown" needed; just keep its body idempotent (ENOENT-tolerant unlinks) and its env-var cleanup in `finally`.

**Formal procedure**: Wrap any pre-throw filesystem mutation in `try/catch` with an in-`catch` rollback; only re-throw after the rollback succeeds (or its inner-catch swallows ENOENT). Example shape from `tests/e2e/shared/global-setup.ts`:

```typescript
try {
    fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET);
    process.env['WCE_E2E_FIXTURES'] = '1';
    process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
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
```

The teardown's `finally` block ensures env-var deletion is unconditional even when `unlinkSync` fails mid-cleanup; the setup's catch ensures any partial filesystem mutation is reversed before the throw propagates and Playwright skips teardown.

**Validation**: One incident (e2e-3-3 iteration 1 missing rollback) resolved by iteration 2's try/catch+rollback shape, confirmed clean by the lifecycle smoke at e2e-3-3 evaluator iteration 2 and re-verified at e2e-3-review. Pattern is established (weight 3) and likely to recur in Phase 5+ Playwright lifecycle work.
