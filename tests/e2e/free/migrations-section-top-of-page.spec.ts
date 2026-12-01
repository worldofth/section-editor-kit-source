/**
 * Section-level field migration — top-of-page section, no tabs wrapper (ifm-7.6-2).
 *
 * Closes the middle-left cell in the migration coverage matrix:
 *
 *   | Shape                             | Free / React reconcile |
 *   |-----------------------------------|------------------------|
 *   | Top-level post-type field         | ✅ migrations-per-page |
 *   | Section field, top-of-page (no tabs) | ✅ THIS SPEC        |
 *   | Section field, nested in tabs     | ✅ recursive-descent   |
 *
 * The `migrateFieldsLevel` walker in `src/lib/migrations/migrateSections.ts`
 * (shipped in ifm-7.5-1) already handles the top-of-page descent shape
 * uniformly. This spec pins the assertion.
 *
 * Descent shape under test:
 *   post_type_root → sections_field("content") → section_instance(handle="migrations-top-of-page-test") → migration_rule_fires
 *
 * This is the simpler shape — no tabs wrapper between the post-type root and
 * the sections field. Contrast with tests/e2e/premium/migrations-recursive-descent.spec.ts
 * Test A, which exercises the tabs-wrapped shape:
 *   post_type_root → tabs_field("page_tabs") → tab("content_tab") → sections_field("content") → section_instance
 *
 * Fixture strategy — Option B (new section yaml):
 *   Created `tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml` with
 *   a minimal field set (title_text + body) and one migration rule (old_title → title_text).
 *   The section is added to `sek_e2e_test.yaml`'s content.sections array (additive-only).
 *   Rationale: kitchen-sink-free.yaml is exercised by the kitchen-sink chain spec
 *   with section-authoring round-trips; adding migrations there risks silent coupling.
 *   A clean isolation fixture is safer and easier to reason about.
 *
 * Seed data shape:
 *   { "values": { "content": [{ "id": "...", "handle": "migrations-top-of-page-test",
 *     "values": { "old_title": "migrate-me" }, "lostValues": {} }] }, "lostValues": {} }
 *   On editor load: reconcileFields orphans `old_title` to the section instance's
 *   lostValues (not a declared field). migrateFieldsLevel then descends into content[0],
 *   finds the migrations-top-of-page-test config carries `{ from: old_title, to: title_text }`,
 *   and fires the runner, moving the value to values.title_text.
 *
 * Multi-layer assertion shape (playwright-spec-multi-layer-assertion-shape, weight 4):
 *   Layer 1 (UI)     — section card renders title_text field with migrated value;
 *                      no InactiveFieldsPanel for old_title.
 *   Layer 2 (JSON)   — hidden-input readback via wrapper-shape discriminator confirms
 *                      content[0].values.title_text = "migrate-me" and old_title absent.
 *
 * Wrapper-shape discriminator (parseHiddenInputWrapper):
 *   Copied verbatim from tests/e2e/premium/mass-migration-content-type-scope.spec.ts
 *   (the structural-key-presence form). Key difference from migrations-recursive-descent.spec.ts:
 *   the lostValues constraint does NOT require !Array.isArray(parsedObj.lostValues) because
 *   PHP encodes an empty PHP array as JSON [] rather than {}; requiring !Array.isArray
 *   would reject post-migration state where lostValues was drained. This spec reads
 *   React-reconciled state (JS objects, so lostValues is a JS object or omitted), but
 *   using the looser form is more defensive and aligns with the ifm-7.6-1 lesson.
 *   Only parsedObj.values needs the non-array constraint (Layer 2 reads from it).
 *
 * Spot-check flavour: no shared state, no serial mode. Each test creates and cleans
 * up its own throwaway post via REST + WP-CLI docker exec.
 *
 * Bundle rebuild precondition (bundle-rebuild-precondition-for-typescript-regressions,
 * weight 5): run `npm run build:free` before dispatching this spec. No src/** edits
 * were made in this task — the walker is proven; the bundle rebuild is not required
 * unless a src/** file was edited. Recorded in handoff per the lesson's requirement.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import type { Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
import { parseHiddenInputWrapper } from '../utils/parseHiddenInputWrapper';

// ─── Constants ────────────────────────────────────────────────────────────────

const POST_TYPE = 'sek_e2e_test';
const SECTION_HANDLE = 'migrations-top-of-page-test';
const ORPHAN_HANDLE = 'old_title';
const DESTINATION_HANDLE = 'title_text';
const MIGRATED_VALUE = 'migrate-me-top-of-page';

// ─── Layer 2 wrapper-shape discriminator ─────────────────────────────────────
//
// Imported from tests/e2e/utils/parseHiddenInputWrapper.ts (extracted to a shared
// module during ifm-7.6-review remediation M1). The shared definition uses the
// relaxed lostValues constraint that works against both live React state and
// PHP post-apply state. Non-negotiable per the
// playwright-spec-multi-layer-assertion-shape lesson.

// ─── Seed-and-cleanup helpers ─────────────────────────────────────────────────

/**
 * Reads the REST nonce for wp/v2 operations from the current admin page.
 */
async function readNonce(page: Page): Promise<string> {
  const nonce = await page.evaluate(() => {
    return (
      window as unknown as { wpApiSettings?: { nonce: string } }
    ).wpApiSettings?.nonce ?? null
  })
  expect(nonce, 'wpApiSettings.nonce must be present on the admin page').toBeTruthy()
  return nonce as string
}

/**
 * Creates a throwaway sek_e2e_test post via REST, then seeds _sekeditor_data via WP-CLI.
 *
 * The seed embeds a section instance under content[0] with the orphan source key
 * `old_title` inside the instance's values. On editor load:
 *   1. reconcileFields sees `old_title` is not in migrations-top-of-page-test's
 *      declared field set and moves it to the instance's lostValues.
 *   2. migrateFieldsLevel descends into content[0], finds the section config has
 *      `migrations: [{ from: old_title, to: title_text }]`, fires the runner,
 *      and moves `old_title` from lostValues to values.title_text.
 *
 * Returns the created post ID and the nonce used to create it (for cleanup).
 */
async function seedTestPost(
  page: Page,
  admin: { visitAdminPage: (path: string, query?: string) => Promise<void> },
): Promise<{ postId: number; nonce: string }> {
  // Navigate to an admin page to get the REST nonce.
  await admin.visitAdminPage(
    'admin.php',
    'page=sekeditor-config-edit&type=section&action=create',
  )
  const nonce = await readNonce(page)

  // Create the post via REST.
  const resp = await page.request.post(`/wp-json/wp/v2/${POST_TYPE}`, {
    headers: { 'X-WP-Nonce': nonce },
    data: {
      title: `IFM Top-of-Page Section Migration Test ${Date.now()}`,
      status: 'publish',
    },
  })
  expect(resp.ok(), `POST /wp/v2/${POST_TYPE} failed: ${resp.status()}`).toBe(true)
  const post = (await resp.json()) as { id: number }
  expect(post.id).toBeGreaterThan(0)
  const postId = post.id

  // Seed _sekeditor_data via WP-CLI. The wrapper shape is seeded so the editor
  // loads with the correct parsedValues/parsedLostValues split.
  // The section instance's values contain the orphan `old_title` key; reconcile
  // will move it to the instance's lostValues, and migrateFieldsLevel will then
  // apply the rename migration.
  const sectionInstanceId = `top-of-page-${Date.now()}`
  const sekData = JSON.stringify({
    values: {
      content: [
        {
          id: sectionInstanceId,
          handle: SECTION_HANDLE,
          values: {
            [ORPHAN_HANDLE]: MIGRATED_VALUE,
          },
          lostValues: {},
        },
      ],
    },
    lostValues: {},
  })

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
      sekData,
    ],
    { stdio: 'pipe' },
  )

  return { postId, nonce }
}

// ─── Suite ────────────────────────────────────────────────────────────────────

test.describe('Section-level migration — top-of-page section, no tabs (ifm-7.6-2)', () => {
  // Spot-check flavour: no serial mode; each test manages its own state.

  test('IFM-TP1 happy-path: section-level migration fires at top-of-page depth (Layer 1 + Layer 2)', async ({
    admin,
    page,
  }) => {
    test.slow() // migration pipeline on first load

    const { postId, nonce } = await seedTestPost(page, admin)

    try {
      // Navigate to the post edit screen.
      await admin.visitAdminPage('post.php', `post=${postId}&action=edit`)

      // Wait for the section editor container to mount. The pre-mount migration
      // pipeline is synchronous — the first observable frame is post-migration.
      await page.locator('.sek-editor').waitFor({ state: 'attached', timeout: 30_000 })

      // Wait for the section editor root to have children — React has fully mounted.
      await page.waitForSelector('.sek-editor__root > *', { state: 'visible', timeout: 30_000 })

      // Wait for the section card trigger for the top-of-page section.
      // data-slot="section-card-trigger" is emitted by ComponentCard's
      // AccordionPrimitive.Trigger (dnd-kit-accessible-name-scope-hazard lesson:
      // address the trigger via data-slot, not by role + label text).
      const sectionCardTrigger = page.locator('[data-slot="section-card-trigger"]').first()
      await sectionCardTrigger.waitFor({ state: 'visible', timeout: 30_000 })

      // Open the section card so its fields render (AccordionContent is not rendered
      // when the accordion item is closed — same pattern as inactive-fields.spec.ts).
      await sectionCardTrigger.click()

      // ── Layer 1 (UI render) ─────────────────────────────────────────────────
      //
      // The rename migration (old_title → title_text) must have fired.
      // The "Title Text" field should display the migrated value.
      const titleField = page.getByLabel('Title Text')
      await expect(titleField).toBeVisible({ timeout: 10_000 })
      await expect(titleField).toHaveValue(MIGRATED_VALUE)

      // The control field "Body" should not be affected.
      const bodyField = page.getByLabel('Body')
      await expect(bodyField).toBeVisible({ timeout: 10_000 })
      await expect(bodyField).toHaveValue('')

      // InactiveFieldsPanel absence: after successful migration, old_title must
      // NOT appear as an inactive field in the section. InactiveFieldsPanel renders
      // null when there are no lostValues keys. Assert no "Inactive Fields" trigger
      // is visible in the section editor.
      const inactivePanel = page.locator('.sek-editor').getByText('Inactive Fields')
      await expect(inactivePanel).toHaveCount(0)

      // No migration failure toast (successful migration path).
      const errorToast = page.locator('[data-sonner-toast]').first()
      const toastVisible = await errorToast.isVisible().catch(() => false)
      expect(toastVisible, 'No migration failure toast should appear on happy path').toBe(false)

      // ── Layer 2 (hidden-input JSON readback) ────────────────────────────────
      //
      // Read the sekeditor_data hidden input and parse via the wrapper-shape discriminator.
      // Navigate to values.content[0].values.title_text to confirm the migrated
      // value is present, and confirm old_title is absent.
      const rawValue = await page
        .locator('input[name="sekeditor_data"][type="hidden"]')
        .first()
        .getAttribute('value')
      expect(rawValue, 'sekeditor_data hidden input must be present').not.toBeNull()

      const parsedTopValues = parseHiddenInputWrapper(rawValue ?? '{}')

      // Confirm the top-level sections field is present.
      const contentField = parsedTopValues['content'] as unknown[] | undefined
      expect(
        Array.isArray(contentField),
        'values.content must be an array after migration',
      ).toBe(true)
      expect(
        (contentField ?? []).length,
        'values.content must have at least one section instance',
      ).toBeGreaterThan(0)

      const sectionInstance = (contentField ?? [])[0] as {
        id: string
        handle: string
        values: Record<string, unknown>
        lostValues?: Record<string, unknown>
      }

      // Confirm the section instance handle.
      expect(
        sectionInstance.handle,
        'section instance handle must be migrations-top-of-page-test',
      ).toBe(SECTION_HANDLE)

      // Destination field carries the migrated value.
      expect(
        sectionInstance.values[DESTINATION_HANDLE],
        `values.${DESTINATION_HANDLE} must carry the value migrated from ${ORPHAN_HANDLE}`,
      ).toBe(MIGRATED_VALUE)

      // Source key must be absent from values after migration.
      expect(
        Object.prototype.hasOwnProperty.call(sectionInstance.values, ORPHAN_HANDLE),
        `${ORPHAN_HANDLE} source key must be absent from values after migration`,
      ).toBe(false)

      // Source key must be absent from the section instance's lostValues.
      const sectionLostValues = sectionInstance.lostValues ?? {}
      expect(
        Object.prototype.hasOwnProperty.call(sectionLostValues, ORPHAN_HANDLE),
        `${ORPHAN_HANDLE} must not appear in section lostValues after successful migration`,
      ).toBe(false)

      // Top-level lostValues must not contain the orphan key.
      // Re-parse the outer wrapper to access top-level lostValues.
      const outerParsed = JSON.parse(rawValue ?? '{}') as Record<string, unknown>
      const topKeys = Object.keys(outerParsed)
      const isWrapperShape =
        topKeys.length === 2 &&
        topKeys.includes('values') &&
        topKeys.includes('lostValues')
      if (isWrapperShape) {
        const topLostValues = outerParsed['lostValues']
        // PHP may encode empty lostValues as [] — check either empty array or empty object.
        const topLostValuesKeys =
          Array.isArray(topLostValues) ? [] : Object.keys(topLostValues as Record<string, unknown> ?? {})
        expect(
          topLostValuesKeys.some((k) => k.includes(ORPHAN_HANDLE)),
          `Top-level lostValues must not contain ${ORPHAN_HANDLE}`,
        ).toBe(false)
      }
    } finally {
      // Clean up the throwaway post.
      try {
        await page.request.delete(
          `/wp-json/wp/v2/${POST_TYPE}/${postId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        )
      } catch {
        // intentionally swallowed — don't shadow prior test failures
      }
    }
  })
})
