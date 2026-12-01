/**
 * Spot-check: clipboard copy between pages persists section data (free build).
 *
 * The clipboard is a REST-backed feature (GET/POST/DELETE /sekeditor/v1/clipboard).
 * This spec verifies that:
 *   1. A clipboard entry can be created via REST (simulating a copy-to-clipboard
 *      action from a post edit page).
 *   2. The entry persists across a page navigation (navigating to a second admin
 *      page and re-fetching the clipboard list via REST).
 *   3. The persisted entry contains the expected section_handle and section_data.
 *
 * Uses page.request (not requestUtils.rest) because page.request shares the
 * BrowserContext cookie jar with the page itself — the storageState's
 * wordpress_logged_in_* cookie travels with the request, satisfying nonce auth.
 * requestUtils has its own APIRequestContext with a separate cookie jar that
 * does NOT share storageState's auth cookies.
 *
 * afterEach deletes the created clipboard entry to leave the DB clean.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';

interface ClipboardEntry {
  id: number;
  section_handle: string;
  section_data: Record<string, unknown>;
  created_at: string;
}

test.describe('spot-check-clipboard-between-pages (free)', () => {
  let createdEntryId: number | null = null;
  let nonce: string | null = null;

  test.afterEach(async ({ page }) => {
    if (createdEntryId !== null && nonce !== null) {
      try {
        await page.request.delete(`/wp-json/sekeditor/v1/clipboard/${createdEntryId}`, {
          headers: { 'X-WP-Nonce': nonce },
        });
      } catch {
        // Best-effort cleanup.
      }
      createdEntryId = null;
    }
  });

  test('clipboard entry persists section data across page navigations', async ({
    admin,
    page,
  }) => {
    const sectionHandle = 'kitchen-sink-free';
    const sectionData = {
      heading: 'Clipboard Spot Check Heading',
      body_text: 'Body copy for clipboard persistence test.',
      button_label: 'Click Me',
    };

    // ── Step 0: Visit an admin page to surface wpApiSettings.nonce ────────────
    // Use a SEK edit page (which renders the React editor with the wp-api-fetch
    // script dependency) rather than the sections list page. The list page does
    // not enqueue wp-api-fetch, so window.wpApiSettings is undefined there.
    await admin.visitAdminPage('admin.php', 'page=sekeditor-config-edit&type=section&action=create');
    nonce = await page.evaluate(() => {
      return (window as unknown as { wpApiSettings?: { nonce: string } }).wpApiSettings?.nonce ?? null;
    });
    expect(nonce, 'wpApiSettings.nonce must be present on the admin page').toBeTruthy();

    // ── Step 1: Create clipboard entry via REST (simulates copy on page 1) ───
    const createResp = await page.request.post('/wp-json/sekeditor/v1/clipboard', {
      headers: { 'X-WP-Nonce': nonce! },
      data: {
        section_handle: sectionHandle,
        section_data: sectionData,
      },
    });
    expect(createResp.ok(), `POST /sekeditor/v1/clipboard failed: ${createResp.status()}`).toBe(true);
    const created = (await createResp.json()) as ClipboardEntry;

    expect(created.id).toBeGreaterThan(0);
    expect(created.section_handle).toBe(sectionHandle);
    createdEntryId = created.id;

    // ── Step 2: Navigate to a second admin page (simulates moving to page 2) ─
    // Use a content-type edit page (not the content-types list page) so that
    // wp-api-fetch is enqueued and window.wpApiSettings is available for the
    // refreshed-nonce read below.
    await admin.visitAdminPage('admin.php', 'page=sekeditor-config-edit&type=content-type&action=create');
    await expect(page.getByLabel('File Path')).toBeVisible();

    // ── Step 3: Re-fetch clipboard via REST (simulates opening clipboard on page 2)
    // Re-read the nonce from the new page context (a fresh nonce is issued per page load).
    const refreshedNonce = await page.evaluate(() => {
      return (window as unknown as { wpApiSettings?: { nonce: string } }).wpApiSettings?.nonce ?? null;
    });
    expect(refreshedNonce).toBeTruthy();
    nonce = refreshedNonce;

    const listResp = await page.request.get('/wp-json/sekeditor/v1/clipboard', {
      headers: { 'X-WP-Nonce': refreshedNonce! },
    });
    expect(listResp.ok(), `GET /sekeditor/v1/clipboard failed: ${listResp.status()}`).toBe(true);
    const entries = (await listResp.json()) as ClipboardEntry[];

    const found = entries.find((e) => e.id === createdEntryId);
    expect(found).toBeDefined();
    expect(found!.section_handle).toBe(sectionHandle);
    expect(found!.section_data).toMatchObject({
      heading: sectionData.heading,
      body_text: sectionData.body_text,
      button_label: sectionData.button_label,
    });
  });
});
