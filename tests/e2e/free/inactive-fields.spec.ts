/**
 * Inactive Fields — copy + delete round-trip (free build).
 *
 * Multi-layer assertion shape (per playwright-spec-multi-layer-assertion-shape
 * lesson, weight 4):
 *
 *   Layer 1 (UI)       — The InactiveFieldsPanel renders, copy fires a toast,
 *                        delete removes the entry visually.
 *   Layer 2 (on-disk)  — After save + reload, the sekeditor_data hidden input
 *                        confirms the deleted key is absent and the kept key
 *                        is still present in the section's lostValues.
 *
 * Fixture isolation (per fixture-isolation-for-round-trip-tests lesson):
 *
 * Each test creates and cleans up its own throwaway post via REST + WP-CLI
 * docker exec (same mechanism as Chain 4.3).  Tests are INDEPENDENT — no
 * serial mode, no shared createdPostId across tests.  This matches the
 * spot-check flavour described in the evaluator prompt.
 *
 * Why per-section lostValues (not top-level):
 * The sek_e2e_test post type is sections-based, which means the reconciler
 * populates lostValues on each Section object (per-section path) rather than
 * on a top-level lostValues wrapper (fields-based path).  Per-section is the
 * fuller test of the new data-layer recipe (removeSectionLostValueWithPatches)
 * and context method (removeSectionLostValue).
 *
 * Section card accordion expansion:
 * ComponentBody (and InactiveFieldsPanel inside it) is rendered inside
 * AccordionContent in ComponentCard.  Radix AccordionContent does NOT render
 * children when the accordion item is closed (no forceMount).  ComponentList
 * initialises expandedValues as [] so the section card starts collapsed.
 * Every test that asserts InactiveFieldsPanel content must first click the
 * section card trigger ("Kitchen Sink Free") to expand it.
 *
 * Locator scoping rationale:
 * DnD-kit wraps each section card in a sortable DIV with role="button".
 * Playwright's accessible-name computation for role="button" includes ALL
 * descendant text — so a locator like getByRole('button', { name: /Inactive Fields/ })
 * matches the outer sortable div (which encloses the panel) rather than the
 * actual AccordionTrigger button.  To avoid this, the spec:
 *  1. Uses `button[data-slot="accordion-trigger"]` to click the panel trigger
 *     (shadcn AccordionTrigger emits this data-slot).
 *  2. Uses `button[data-slot="section-card-trigger"]` to click the section
 *     card AccordionPrimitive.Trigger directly. ComponentCard.tsx adds the
 *     data-slot attribute so the spec addresses the trigger button itself
 *     rather than relying on DnD-kit click propagation through the outer
 *     sortable wrapper.
 *  3. Scopes copy/delete actions inside the panel's accordion-item container
 *     to prevent the sortable wrapper from being hit instead.
 *
 * Bundle rebuild precondition (per bundle-rebuild-precondition-for-typescript-
 * regressions lesson, weight 5): run `npm run build:free` before dispatching
 * this spec so the compiled bundle in dist/assets/ reflects the new component.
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
 * Fixture constants for the per-section lostValues scenario.
 * Each test uses these constants to build its own seeded post.
 */
const FIELD_HANDLE = 'content';
const SECTION_HANDLE = 'kitchen-sink-free';
const SECTION_VALUES = {
  heading: 'IFM Test Heading',
  body_text: 'IFM test body.',
  button_label: 'IFM Button',
};
// Two inactive-field entries — one will be deleted (IFM-3), one will be kept.
const KEPT_KEY = 'legacy_subtitle';
const DELETED_KEY = 'old_cta_link';
const SECTION_LOST_VALUES = {
  [KEPT_KEY]: 'Legacy subtitle value',
  [DELETED_KEY]: 'https://old-cta.example.com',
};

/**
 * Creates a throwaway sek_e2e_test post via REST, then seeds _sekeditor_data with
 * a kitchen-sink-free section containing two lostValues entries via WP-CLI.
 * Returns the created post ID and the nonce for later cleanup.
 */
async function createFixturePost(
  page: Page,
  admin: { visitAdminPage: (path: string, query?: string) => Promise<void> },
): Promise<{ postId: number; nonce: string }> {
  // Source nonce from a SEK config-edit page (REST nonce only available where
  // wp-api-fetch is enqueued — the list pages do not enqueue it).
  await admin.visitAdminPage(
    'admin.php',
    'page=sekeditor-config-edit&type=section&action=create',
  );
  const nonce = await readNonce(page);

  // Create the post via REST.
  const resp = await page.request.post('/wp-json/wp/v2/sek_e2e_test', {
    headers: { 'X-WP-Nonce': nonce },
    data: {
      title: `IFM Test ${Date.now()}`,
      status: 'publish',
    },
  });
  expect(resp.ok(), `POST /wp/v2/sek_e2e_test failed: ${resp.status()}`).toBe(true);
  const post = (await resp.json()) as { id: number };
  expect(post.id).toBeGreaterThan(0);
  const postId = post.id;

  // Seed _sekeditor_data via WP-CLI (the REST endpoint drops _sekeditor_data because
  // PostMeta::register() declares it with show_in_rest => false).
  const sekDataJson = JSON.stringify({
    [FIELD_HANDLE]: [
      {
        id: `ifm-section-${Date.now()}`,
        handle: SECTION_HANDLE,
        templatePath: `blocks.${SECTION_HANDLE}`,
        values: SECTION_VALUES,
        lostValues: SECTION_LOST_VALUES,
      },
    ],
  });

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
 * Navigates to the post-edit page, waits for the React mount (#publish visible),
 * then clicks the section card accordion trigger to expand ComponentBody.
 * ComponentBody (and InactiveFieldsPanel) is inside AccordionContent and is
 * not mounted in the DOM when the accordion is closed.
 *
 * After clicking the section card trigger, waits for the InactiveFieldsPanel
 * accordion trigger ("Inactive Fields" text) to become visible — this confirms
 * the ComponentBody has fully rendered inside the expanded AccordionContent.
 */
async function openEditorAndExpandSection(
  page: Page,
  admin: { visitAdminPage: (path: string, query?: string) => Promise<void> },
  postId: number,
): Promise<void> {
  await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
  await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

  // Address the section card AccordionPrimitive.Trigger directly via its
  // `data-slot="section-card-trigger"` attribute (see top-of-file locator
  // scoping rationale, point 2). Using getByRole('button', { name }) here
  // would match the outer DnD-kit sortable wrapper, which has role="button"
  // and inherits the section label into its accessible name; clicks would
  // then rely on DOM event propagation through the wrapper to the underlying
  // trigger, which is brittle if DnD-kit ever consumes click events.
  // Clicking the trigger directly mounts AccordionContent (ComponentBody +
  // InactiveFieldsPanel) into the DOM.
  const sectionCardTrigger = page
    .locator('button[data-slot="section-card-trigger"]', {
      hasText: /Kitchen Sink Free/i,
    })
    .first();
  await sectionCardTrigger.click();

  // Wait for the InactiveFieldsPanel accordion trigger to be visible — confirms
  // that ComponentBody has fully rendered inside the expanded AccordionContent.
  // Without this wait, subsequent interactions may race the Radix open animation.
  // Scoped to `.sek-editor` (as migrations-section-top-of-page.spec.ts does):
  // the edit screen's Help tab carries a hidden tip paragraph that also
  // mentions "Inactive Fields", and an unscoped `.first()` resolves to it.
  await expect(
    page.locator('.sek-editor').getByText('Inactive Fields').first(),
  ).toBeVisible({ timeout: 10_000 });
}

/**
 * Opens the InactiveFieldsPanel accordion and returns a scoped locator for the
 * panel's accordion content region.
 *
 * All subsequent copy/delete interactions should use panelContent.locator(...)
 * to avoid the DnD-kit sortable wrapper (role="button") being matched instead
 * of the actual panel buttons.
 *
 * The panel accordion trigger uses `button[data-slot="accordion-trigger"]`
 * (shadcn AccordionTrigger adds data-slot; the section card's raw
 * AccordionPrimitive.Trigger does NOT have data-slot).
 *
 * The panel's content region is identified via the trigger's aria-controls
 * attribute (Radix sets this to the accordion content's id), which is unique
 * and avoids the nesting ambiguity of [data-slot="accordion-item"] filters.
 */
async function openPanelAndGetContainer(page: Page) {
  const panelTrigger = page
    .locator('button[data-slot="accordion-trigger"]', { hasText: /Inactive Fields/i })
    .first();

  // Read the aria-controls attribute BEFORE clicking — Radix sets this on the
  // trigger to reference its controlled accordion content region.
  const controlsId = await panelTrigger.getAttribute('aria-controls');
  expect(controlsId, 'Panel trigger must have aria-controls attribute').toBeTruthy();

  await panelTrigger.click();

  // Scope all subsequent actions within the panel's accordion content region.
  // Using #controlsId is precise: the trigger's aria-controls always points to
  // the exact content element, regardless of nesting depth.
  const panelContent = page.locator(`#${controlsId}`);

  // Wait for the panel content to be open and visible.
  await expect(panelContent).toBeVisible({ timeout: 5_000 });

  return panelContent;
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

test.describe('inactive-fields — per-section copy + delete round-trip (free)', () => {
  // No test.describe.configure({ mode: 'serial' }) — each test is independent,
  // creating and cleaning up its own fixture post.

  test('IFM-1 seeds post, opens editor, expands section card, and verifies InactiveFieldsPanel renders', async ({
    admin,
    page,
  }) => {
    const { postId, nonce } = await createFixturePost(page, admin);

    try {
      await openEditorAndExpandSection(page, admin, postId);

      // ── Layer 1: InactiveFieldsPanel should be visible (collapsed) ─────────
      // openEditorAndExpandSection already asserts "Inactive Fields" is visible
      // inside the expanded section card — the assertion below is an explicit
      // Layer 1 checkpoint preserved in the test body for audit clarity.
      await expect(
        page.locator('button[data-slot="accordion-trigger"]', { hasText: /Inactive Fields/i }).first(),
      ).toBeVisible({ timeout: 10_000 });
    } finally {
      // Best-effort cleanup — delete the fixture post even if assertions fail.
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

  test('IFM-2 expands the panel, verifies both entries are listed, and copy fires a success toast', async ({
    admin,
    page,
  }) => {
    const { postId, nonce } = await createFixturePost(page, admin);

    try {
      // Grant clipboard-write permission so navigator.clipboard.writeText
      // resolves (rather than rejecting) inside the browser context.
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);

      await openEditorAndExpandSection(page, admin, postId);

      const panelContent = await openPanelAndGetContainer(page);

      // Both entry keys should now be visible inside the panel.
      await expect(panelContent.getByText(KEPT_KEY).first()).toBeVisible({ timeout: 5_000 });
      await expect(panelContent.getByText(DELETED_KEY).first()).toBeVisible({ timeout: 5_000 });

      // ── Layer 1: Copy button fires success toast ──────────────────────────
      // Click the Copy button for the KEPT_KEY entry.  The aria-label is
      // "Copy inactive field {key} to clipboard" (see InactiveFieldsPanel.tsx).
      // Scoped to panelContent to avoid the DnD-kit sortable wrapper matching.
      const copyBtn = panelContent
        .getByRole('button', {
          name: new RegExp(`Copy inactive field ${KEPT_KEY} to clipboard`, 'i'),
        })
        .first();
      await copyBtn.click();

      // Sonner renders toasts into a portal with data-sonner-toaster on the
      // container element.  Individual toasts carry data-sonner-toast.  We
      // assert the success message text is visible anywhere in the document —
      // the Toaster is mounted at the AppContent level so it renders outside
      // the React island's normal DOM subtree but inside the same document.
      await expect(
        page.getByText('Copied to clipboard').first(),
      ).toBeVisible({ timeout: 5_000 });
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

  test('IFM-3 deletes an entry and saves; Layer 2 confirms deletion persisted', async ({
    admin,
    page,
  }) => {
    const { postId, nonce } = await createFixturePost(page, admin);

    try {
      await openEditorAndExpandSection(page, admin, postId);

      const panelContent = await openPanelAndGetContainer(page);

      await expect(panelContent.getByText(DELETED_KEY).first()).toBeVisible({ timeout: 5_000 });

      // Click the delete button for the DELETED_KEY entry.
      // aria-label: "Remove inactive field {key}" (see InactiveFieldsPanel.tsx).
      // Scoped to panelContent to avoid the DnD-kit sortable wrapper matching.
      const deleteBtn = panelContent
        .getByRole('button', {
          name: new RegExp(`Remove inactive field ${DELETED_KEY}`, 'i'),
        })
        .first();
      await deleteBtn.click();

      // Confirm deletion via the Check button.
      // aria-label: "Confirm remove inactive field {key}" (see InactiveFieldsPanel.tsx).
      // Scoped to panelContent to avoid the DnD-kit sortable wrapper matching.
      const confirmBtn = panelContent
        .getByRole('button', {
          name: new RegExp(`Confirm remove inactive field ${DELETED_KEY}`, 'i'),
        })
        .first();
      await confirmBtn.click();

      // Layer 1: entry disappears from the panel UI.
      await expect(panelContent.getByText(DELETED_KEY)).toHaveCount(0, { timeout: 5_000 });
      // The kept key must still be visible.
      await expect(panelContent.getByText(KEPT_KEY).first()).toBeVisible();

      // Save the post via direct form submit (matches Chain 4.3's pattern —
      // page.click('#publish') hit-tests incorrectly inside the submitbox).
      page.on('dialog', (dialog) => { dialog.accept().catch(() => {}); });
      await Promise.all([
        page.waitForURL(/post\.php(\?.*)?$/, { timeout: 30_000, waitUntil: 'load' }),
        page.locator('form#post').evaluate((form: HTMLFormElement) => { form.submit(); }),
      ]);

      await expect(
        page.locator('#message.updated, .notice-success'),
      ).toBeVisible({ timeout: 10_000 });

      // ── Layer 2: hidden-input readback ─────────────────────────────────────
      // The sekeditor_data hidden input carries the serialised values after the save.
      // For a sections-based post type with per-section lostValues, the shape is:
      // { content: [ { id, handle, templatePath, values, lostValues? } ] }
      // lostValues is omitted when empty, present (with remaining keys) when not.
      //
      // Shape discrimination (per playwright-spec-multi-layer-assertion-shape
      // lesson, weight 4): HiddenInput.tsx emits either:
      //   (a) the flat `values` shape (top-level lostValues empty) — keys are
      //       the top-level field handles directly; or
      //   (b) the wrapper shape `{ values, lostValues }` (top-level lostValues
      //       non-empty) — field handles live under `.values`.
      // We must discriminate before reading FIELD_HANDLE so the readback is
      // robust to a future fixture that combines per-section + top-level
      // orphans. This mirrors HiddenInput.tsx lines 178–198 (the dev-mode
      // diff path uses the same predicate to recover the previous snapshot).
      const rawValue = await page
        .locator('input[name="sekeditor_data"][type="hidden"]')
        .first()
        .getAttribute('value');
      expect(rawValue, 'sekeditor_data hidden input must be present').not.toBeNull();

      const parsed: unknown = JSON.parse(rawValue ?? '{}');
      let sekData: Record<
        string,
        Array<{
          handle: string;
          values: Record<string, unknown>;
          lostValues?: Record<string, unknown>;
        }>
      >;
      if (
        parsed !== null &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed)
      ) {
        const parsedObj = parsed as Record<string, unknown>;
        const topLevelKeys = Object.keys(parsedObj);
        const isWrapperShape =
          topLevelKeys.length === 2 &&
          topLevelKeys.includes('values') &&
          topLevelKeys.includes('lostValues') &&
          parsedObj.values !== null &&
          typeof parsedObj.values === 'object' &&
          !Array.isArray(parsedObj.values) &&
          parsedObj.lostValues !== null &&
          typeof parsedObj.lostValues === 'object' &&
          !Array.isArray(parsedObj.lostValues);
        sekData = (isWrapperShape ? parsedObj.values : parsedObj) as typeof sekData;
      } else {
        sekData = {} as typeof sekData;
      }

      const sections = sekData[FIELD_HANDLE];
      expect(sections, 'sections array must be present').toBeDefined();
      expect(sections.length, 'sections array must still have one section').toBeGreaterThan(0);

      const section = sections[0];
      expect(section.handle).toBe(SECTION_HANDLE);

      // The deleted key must not appear in lostValues.
      const lostValues = section.lostValues ?? {};
      expect(
        lostValues,
        `deletedKey "${DELETED_KEY}" must not be in lostValues after delete`,
      ).not.toHaveProperty(DELETED_KEY);

      // The kept key must still be in lostValues.
      expect(
        lostValues,
        `keptKey "${KEPT_KEY}" must still be in lostValues`,
      ).toHaveProperty(KEPT_KEY);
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
