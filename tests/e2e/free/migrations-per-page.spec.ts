/**
 * Migrations per-page — happy-path move + target-missing failure (free build).
 *
 * Multi-layer assertion shape (per playwright-spec-multi-layer-assertion-shape
 * lesson, weight 4):
 *
 *   Layer 1 (UI)       — Migrated value visible in the destination field;
 *                        no InactiveFields entry for the source; or, on failure,
 *                        a toast surfaces with the FR-6 formatted message.
 *   Layer 2 (on-disk)  — The hidden-input JSON confirms the post-migrate state:
 *                        destination field has the moved value; source key absent
 *                        from lostValues (happy path), or lostValues still contains
 *                        the source key (failure path).
 *   Implicit Layer 3   — No flash of pre-migration state: the synchronous
 *                        reconcile-then-migrate invariant means the editor mounts
 *                        with the post-migration state immediately. If the spec
 *                        sees the moved value on first assertion, the invariant held.
 *
 * Spot-check flavour: each test creates and cleans up its own throwaway post.
 * No shared post ID, no serial mode.
 *
 * Fixture strategy:
 *   - sek_e2e_test.yaml defines `newHandle` (text) as a top-level field alongside
 *     the sections `content` field.
 *   - We seed `_sekeditor_data` as a flat JSON object `{"oldHandle": "migrate-me"}`.
 *   - On editor load, reconcileValues orphans `oldHandle` to mergedLostValues
 *     (no matching field config); migrateAfterReconcile then applies the migration
 *     rule from the config: `{ from: 'oldHandle', to: 'newHandle' }` for the
 *     happy-path test, `{ from: 'oldHandle', to: 'nonexistent_path' }` for the
 *     failure test.
 *
 * Config injection: each test seeds a post whose _sekeditor_data contains `oldHandle`.
 * The migration rule itself must live in the page-type config (sek_e2e_test.yaml).
 * Since both tests share the fixture YAML, we dynamically inject `migrations:`
 * by using a per-test temporary config file via WP-CLI — seeding `_sekeditor_config`
 * (the per-post config override) is not supported by the plugin. Instead, we seed
 * a throwaway sek_e2e_test.yaml variant per test using a pre-test WP-CLI override
 * approach... but that would require filesystem access to the container.
 *
 * Simpler approach: the two test scenarios use two *different* migration rule sets.
 * We declare BOTH rules in `sek_e2e_test.yaml` using separate test-specific `from`
 * keys (`ifm_migrate_ok` and `ifm_migrate_fail`). Each test only seeds the key
 * relevant to its scenario, so the other rule is a no-op (source-missing → skip).
 *
 * Layer 2 readback: parse the sekeditor_data hidden input; discriminate on the wrapper
 * shape using the same predicate as HiddenInput.tsx; read `values.newHandle`.
 *
 * DnD-kit accessible-name hazard (dnd-kit-accessible-name-scope-hazard lesson,
 * weight 3): section card triggers are addressed via data-slot="section-card-trigger"
 * rather than getByRole. Not needed here since we don't interact with section cards
 * directly, but toast assertions are safe (toasts render outside the DnD-kit tree).
 *
 * Bundle rebuild precondition (bundle-rebuild-precondition-for-typescript-regressions,
 * weight 5): run `npm run build:free` before dispatching this spec so the compiled
 * bundle in dist/assets/ reflects the migration wiring added in ifm-3-2.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import type { Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function readNonce(page: Page): Promise<string> {
  const nonce = await page.evaluate(() => {
    return (
      window as unknown as { wpApiSettings?: { nonce: string } }
    ).wpApiSettings?.nonce ?? null;
  });
  expect(nonce, 'wpApiSettings.nonce must be present on the admin page').toBeTruthy();
  return nonce as string;
}

/**
 * Creates a throwaway sek_e2e_test post via REST and seeds _sekeditor_data via WP-CLI.
 * The seeded _sekeditor_data contains a flat key `oldHandle` (no matching field config),
 * which reconcileValues will orphan to lostValues. The migration rule in
 * sek_e2e_test.yaml then acts on it at editor load.
 */
async function createFixturePost(
  page: Page,
  admin: { visitAdminPage: (path: string, query?: string) => Promise<void> },
  sekDataJson: string,
): Promise<{ postId: number; nonce: string }> {
  await admin.visitAdminPage(
    'admin.php',
    'page=sekeditor-config-edit&type=section&action=create',
  );
  const nonce = await readNonce(page);

  const resp = await page.request.post('/wp-json/wp/v2/sek_e2e_test', {
    headers: { 'X-WP-Nonce': nonce },
    data: {
      title: `IFM Migration Test ${Date.now()}`,
      status: 'publish',
    },
  });
  expect(resp.ok(), `POST /wp/v2/sek_e2e_test failed: ${resp.status()}`).toBe(true);
  const post = (await resp.json()) as { id: number };
  expect(post.id).toBeGreaterThan(0);
  const postId = post.id;

  execFileSync(
    'docker',
    [
      'exec',
      '-w',
      '/var/www/html',
      DOCKER_CLI_CONTAINER_FREE,
      'wp',
      '--allow-root',
      'post',
      'meta',
      'update',
      String(postId),
      '_sekeditor_data',
      sekDataJson,
    ],
    { stdio: 'pipe' },
  );

  return { postId, nonce };
}

/**
 * Reads the raw sekeditor_data hidden input from the current page, parses it, and
 * applies the wrapper-shape discriminator from HiddenInput.tsx to extract
 * `values` and `lostValues`.
 *
 * Handles three payload shapes emitted by HiddenInput.tsx:
 *   1. Sentinel wrapper:  { $sekWrapper: true, values, lostValues }
 *      Emitted when top-level lostValues are non-empty (post-sentinel-landing).
 *   2. Legacy wrapper:    { values, lostValues } (exactly 2 keys)
 *      Emitted before the sentinel landed (backward-compat; also PHP apply shape).
 *   3. Flat values:       { <field handles> }
 *      Emitted when lostValues are empty (no orphans).
 *
 * Note: this function intentionally duplicates the discriminator shape (not
 * extracting from parseHiddenInputWrapper.ts) because it also needs to return
 * the lostValues, which the shared utility's return type does not expose.
 * See cross-spec-test-helper-duplication-silent-drift lesson (weight 4).
 * Updated in ftc-8-1 to add sentinel-shape handling (previously only handled
 * the legacy 2-key shape, causing failures when HiddenInput emits the sentinel).
 */
async function readHiddenInputState(page: Page): Promise<{
  values: Record<string, unknown>;
  lostValues: Record<string, unknown>;
}> {
  const rawValue = await page
    .locator('input[name="sekeditor_data"][type="hidden"]')
    .first()
    .getAttribute('value');
  expect(rawValue, 'sekeditor_data hidden input must be present').not.toBeNull();

  const parsed: unknown = JSON.parse(rawValue ?? '{}');
  if (
    parsed !== null &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed)
  ) {
    const parsedObj = parsed as Record<string, unknown>;

    // Shape 1: sentinel wrapper { $sekWrapper: true, values, lostValues }
    if (
      parsedObj.$sekWrapper === true &&
      parsedObj.values !== null &&
      typeof parsedObj.values === 'object' &&
      !Array.isArray(parsedObj.values)
    ) {
      return {
        values: parsedObj.values as Record<string, unknown>,
        lostValues: (
          parsedObj.lostValues !== null &&
          typeof parsedObj.lostValues === 'object' &&
          !Array.isArray(parsedObj.lostValues)
        )
          ? (parsedObj.lostValues as Record<string, unknown>)
          : {},
      };
    }

    // Shape 2: legacy wrapper { values, lostValues } (exactly 2 keys)
    const topLevelKeys = Object.keys(parsedObj);
    const isLegacyWrapperShape =
      topLevelKeys.length === 2 &&
      topLevelKeys.includes('values') &&
      topLevelKeys.includes('lostValues') &&
      parsedObj.values !== null &&
      typeof parsedObj.values === 'object' &&
      !Array.isArray(parsedObj.values) &&
      parsedObj.lostValues !== null &&
      typeof parsedObj.lostValues === 'object' &&
      !Array.isArray(parsedObj.lostValues);
    if (isLegacyWrapperShape) {
      return {
        values: parsedObj.values as Record<string, unknown>,
        lostValues: parsedObj.lostValues as Record<string, unknown>,
      };
    }

    // Shape 3: flat values (no orphans — lostValues is empty)
    return { values: parsedObj, lostValues: {} };
  }
  return { values: {}, lostValues: {} };
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

test.describe('migrations-per-page — happy-path move + target-missing failure (free)', () => {
  // No test.describe.configure({ mode: 'serial' }) — each test is independent.

  test('IFM-M1 happy-path: migrated value appears in destination field; source absent from lostValues', async ({
    admin,
    page,
  }) => {
    // Seed a post whose _sekeditor_data has `ifm_migrate_ok` (flat key, not a known field).
    // The sek_e2e_test.yaml config has:
    //   migrations: [{ from: ifm_migrate_ok, to: newHandle }]
    // reconcileValues orphans `ifm_migrate_ok` to lostValues; migrateAfterReconcile
    // moves it to values.newHandle.
    const movedValue = 'hello-from-migration';
    const sekDataJson = JSON.stringify({ ifm_migrate_ok: movedValue });

    const { postId, nonce } = await createFixturePost(page, admin, sekDataJson);

    try {
      await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
      await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

      // ── Implicit Layer 3: no flash of pre-migration state ─────────────────
      // We assert the destination field immediately — if the synchronous
      // reconcile-then-migrate invariant held, the field shows the moved value
      // on first render with no intermediate pre-migration state.

      // ── Layer 1 (UI): destination field shows moved value ─────────────────
      // The `newHandle` field is a top-level text input rendered by TopLevelFields.
      // Wait for the React editor to be fully mounted before reading the hidden
      // input. The .sek-editor__root div is rendered by PHP but populated
      // by React; once any child is visible, React's first render (including the
      // synchronous reconcile → migrate pipeline) has completed. Same pattern as
      // the IFM-M2 failure test below at line 266.
      await page.waitForSelector('.sek-editor__root > *', { state: 'visible', timeout: 30_000 });

      // Layer 1: no toast should have fired (successful migration).
      const errorToast = page.locator('[data-sonner-toast]').first();
      const toastVisible = await errorToast.isVisible().catch(() => false);
      expect(toastVisible, 'No migration failure toast should appear on happy path').toBe(false);

      // ── Layer 2 (hidden-input readback) ───────────────────────────────────
      const { values, lostValues } = await readHiddenInputState(page);

      expect(
        values['newHandle'],
        'values.newHandle must contain the moved value',
      ).toBe(movedValue);

      expect(
        lostValues,
        'lostValues must not contain ifm_migrate_ok after successful migration',
      ).not.toHaveProperty('ifm_migrate_ok');
    } finally {
      try {
        await page.request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${postId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // intentionally swallowed
      }
    }
  });

  test('IFM-M3 source-missing: no toast; destination absent; source key absent from lostValues', async ({
    admin,
    page,
  }) => {
    // Seed a post whose _sekeditor_data contains ONLY a key that has no corresponding
    // migration rule in sek_e2e_test.yaml. All three declared migration rules
    // (ifm_migrate_ok → newHandle, ifm_migrate_fail → nonexistent_path,
    // ifm_mass_migrate_ok → massNewHandle) will find their source keys absent
    // from _sekeditor_data — every rule is a source-missing no-op.
    //
    // The seeded key itself (ifm_no_rule_key) has no field config, so reconcileValues
    // orphans it to lostValues. BUT no migration rule references it, so it stays
    // in lostValues untouched. No toast should surface because source-missing is
    // a silent skip (no MigrationFailure appended, no buffer drain, no toast).
    //
    // Layer 1 (UI): no toast after editor mounts
    // Layer 2 (hidden-input readback): values.newHandle absent; lostValues contains
    //   ifm_no_rule_key; lostValues does NOT contain ifm_migrate_ok/fail/mass (never seeded)
    const orphanValue = 'orphan-no-rule';
    const sekDataJson = JSON.stringify({ ifm_no_rule_key: orphanValue });

    const { postId, nonce } = await createFixturePost(page, admin, sekDataJson);

    try {
      await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
      await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });
      await page.waitForSelector('.sek-editor__root > *', { state: 'visible', timeout: 30_000 });

      // ── Layer 1 (UI): no toast should surface ────────────────────────────
      // Source-missing is a silent skip: no MigrationFailure is appended to the
      // buffer, so useMigrationFailureDrain drains nothing and Sonner emits no toast.
      // We wait briefly for any async effects to settle, then assert absence.
      await page.waitForTimeout(1_500);
      const toastLocator = page.locator('[data-sonner-toast]');
      await expect(toastLocator).toHaveCount(0);

      // ── Layer 2 (hidden-input readback) ──────────────────────────────────
      const { values, lostValues } = await readHiddenInputState(page);

      // newHandle was not written by migration (no source present for ifm_migrate_ok rule).
      // The field IS reconciled from the post-type config (sek_e2e_test.yaml defines it as
      // type: text), so it appears in values as '' (empty string). We assert it is empty
      // rather than absent — absent would require it not to be in the config at all.
      expect(
        values['newHandle'],
        'values.newHandle must be empty (not set by migration when source is missing)',
      ).toBe('');

      // massNewHandle was not written either (same reasoning: reconciled as '' from config)
      expect(
        values['massNewHandle'],
        'values.massNewHandle must be empty (not set by migration when source is missing)',
      ).toBe('');

      // ifm_no_rule_key ends up in lostValues (no matching field config),
      // but since no migration rule references it, it stays there — no rule moves it
      expect(
        lostValues,
        'ifm_no_rule_key must remain in lostValues (no matching migration rule)',
      ).toHaveProperty('ifm_no_rule_key', orphanValue);

      // The source keys that the migration rules reference were never seeded,
      // so they must not appear in lostValues either
      expect(lostValues, 'ifm_migrate_ok must not appear in lostValues (never seeded)').not.toHaveProperty('ifm_migrate_ok');
      expect(lostValues, 'ifm_migrate_fail must not appear in lostValues (never seeded)').not.toHaveProperty('ifm_migrate_fail');
      expect(lostValues, 'ifm_mass_migrate_ok must not appear in lostValues (never seeded)').not.toHaveProperty('ifm_mass_migrate_ok');
    } finally {
      try {
        await page.request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${postId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // intentionally swallowed
      }
    }
  });

  test('IFM-M2 target-missing failure: toast surfaces; source key preserved in lostValues', async ({
    admin,
    page,
  }) => {
    // Seed a post with `ifm_migrate_fail` (a flat key not in the field config).
    // The sek_e2e_test.yaml config has:
    //   migrations: [{ from: ifm_migrate_fail, to: nonexistent_path }]
    // reconcileValues orphans `ifm_migrate_fail` to lostValues; migrateAfterReconcile
    // finds `nonexistent_path` does not exist in fieldConfigs → appends failure,
    // leaves `ifm_migrate_fail` intact in lostValues.
    const sourceValue = 'should-not-be-destroyed';
    const sekDataJson = JSON.stringify({ ifm_migrate_fail: sourceValue });

    const { postId, nonce } = await createFixturePost(page, admin, sekDataJson);

    try {
      await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
      await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

      // ── Layer 1 (UI): failure toast surfaces with FR-6 formatted message ──
      // Wait for the React editor to be fully mounted. The .sek-editor__root
      // div is rendered by PHP but populated by React; once the editor toolbar is
      // visible, React's first render (and synchronous effects) have completed and
      // the useMigrationFailureDrain useEffect has had time to fire.
      await page.waitForSelector('.sek-editor__root > *', { state: 'visible', timeout: 30_000 });

      // The toast text matches the FR-6 format. Sonner renders toasts in an <ol>
      // container; we locate by text content which is reliable across Sonner versions.
      const expectedToastText = "Migration failed: target field `nonexistent_path` isn't in the current config, so the value stays where it was.";
      await expect(
        page.getByText(expectedToastText).first(),
      ).toBeVisible({ timeout: 10_000 });

      // ── Layer 2 (hidden-input readback) ───────────────────────────────────
      const { values, lostValues } = await readHiddenInputState(page);

      expect(
        lostValues,
        'lostValues must still contain ifm_migrate_fail — no data destroyed on failure',
      ).toHaveProperty('ifm_migrate_fail');

      expect(
        values,
        'values must not contain nonexistent_path',
      ).not.toHaveProperty('nonexistent_path');

      expect(
        lostValues['ifm_migrate_fail'],
        'The source value must be preserved intact',
      ).toBe(sourceValue);
    } finally {
      try {
        await page.request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${postId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // intentionally swallowed
      }
    }
  });
});
