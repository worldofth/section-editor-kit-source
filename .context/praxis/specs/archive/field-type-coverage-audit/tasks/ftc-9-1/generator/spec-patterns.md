# Spec Patterns — Distilled from existing spot-checks

This file consolidates the page.request + nonce + afterEach REST cleanup patterns proven across the two existing spot-checks. Both spec files are also available for runtime reading at:

- `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` — clipboard REST round-trip
- `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` — postMessage Layer 2 + REST POST a `wce_e2e_test` post

When the patterns below feel underspecified, open the spec files at runtime — these excerpts cover the load-bearing mechanics, not the surrounding context.

## Imports

Mirror existing spot-checks:

```typescript
import { test, expect } from '@wordpress/e2e-test-utils-playwright';
```

Do NOT import `requestUtils` for the REST calls — see "Why page.request, not requestUtils.rest" below.

## Why page.request, not requestUtils.rest

`page.request` shares the BrowserContext cookie jar with the page itself — the storageState's `wordpress_logged_in_*` cookie travels with the request, so nonce auth works. `requestUtils.rest` has its own APIRequestContext with a separate cookie jar that does NOT share the storageState's auth cookies.

This distinction is load-bearing for any test that needs both nonce + storage-state auth (which is every WCE REST call).

## Nonce extraction pattern

Visit a WCE config-edit admin page first to surface `window.wpApiSettings.nonce` — list pages (wce-config, wce-config-content-types) do NOT enqueue `wp-api-fetch` and the nonce is undefined there.

```typescript
await admin.visitAdminPage(
  'admin.php',
  'page=wce-config-edit&type=section&action=create',
);
const nonce = await page.evaluate(
  () =>
    (window as unknown as { wpApiSettings?: { nonce: string } }).wpApiSettings?.nonce ?? null,
);
expect(nonce, 'wpApiSettings.nonce must be present on the admin page').toBeTruthy();
```

If the spec later navigates to a different admin page and needs to issue another REST call, re-read the nonce from the new page context — a fresh nonce is issued per page load.

## REST POST — create a `wce_e2e_test` post

The premium live-preview spec (lines 65–93) creates a `wce_e2e_test` post via REST in `beforeEach`. The shape:

```typescript
const resp = await page.request.post('/wp-json/wp/v2/wce_e2e_test', {
  headers: { 'X-WP-Nonce': nonce },
  data: {
    title: `Spot Check Post ${Date.now()}`,
    status: 'publish',
  },
});
// apiFetch rejection-shape discipline:
expect(
  resp.ok(),
  `POST /wp-json/wp/v2/wce_e2e_test failed: status=${resp.status()}`,
).toBe(true);
const post = (await resp.json()) as { id: number };
const createdPostId = post.id;
```

For this spot-check, use `status: 'publish'` (NOT `'draft'`) — WP indexes posts for `/wp/v2/search` on publish; a draft post would not appear in the Layer 2 REST search readback.

If the POST fails, capture the response body up to 500 chars for diagnostic surfaces — mirror the live-preview spec's `restCreateBody` capture (lines 80–87) and surface via `test.info().annotations.push`. Without the body, a parallel-mode 401 / 403 / 500 is indistinguishable from a missing post type in the failure report.

## REST GET — server-side search readback

Layer 2 of this spec asserts the new post is server-side queryable:

```typescript
const encodedTitle = encodeURIComponent(testPostTitle);
const searchResp = await page.request.get(
  `/wp-json/wp/v2/search?search=${encodedTitle}&type=post`,
  { headers: { 'X-WP-Nonce': nonce } },
);
expect(searchResp.ok(), `GET /wp/v2/search failed: status=${searchResp.status()}`).toBe(true);
const results = (await searchResp.json()) as Array<{ id: number; title: string }>;
const found = results.find((r) => r.id === createdPostId);
expect(found, 'newly-created post must appear in REST search results').toBeDefined();
```

URL-encode the title — titles with spaces or special characters break unquoted query strings.

## REST DELETE — afterEach cleanup

The shape proven in both existing spot-checks:

```typescript
test.afterEach(async ({ page }) => {
  if (createdPostId !== null && nonce !== null) {
    try {
      await page.request.delete(
        `/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true`,
        { headers: { 'X-WP-Nonce': nonce } },
      );
    } catch {
      // Best-effort cleanup.
    }
    createdPostId = null;
  }
});
```

`force=true` bypasses trash. Best-effort cleanup — catch errors, don't fail the teardown, but surface as an annotation if the spec author wants the orphan visible.

## Editor mount + dropdown interaction pattern

The live-preview spec (lines 229–270) navigates to a `wce_e2e_test` post edit screen and asserts the editor root + preview wrapper visible:

```typescript
await admin.visitAdminPage('post.php', `post=${createdPostId}&action=edit`);
const editorRoot = page.locator('.cf-section-editor__root');
await expect(editorRoot).toBeVisible({ timeout: 15_000 });
```

For this spec, the dropdown interaction is a shadcn Combobox — see the evaluator template's "Shadcn Custom-Combobox Interaction Pattern" section if you author this via agent-browser (you should not — Playwright is the right tool here).

In Playwright, the SearchCombobox renders as a `<button role="combobox">` (or similar trigger) that opens a portalled popover containing the option list. The interaction sequence:

1. Locate the SearchCombobox trigger inside the `referenced_post` field's section. The field label is "Referenced Post" per the fixture; the trigger is reachable via a role + label combination — verify the exact locator at runtime via `page.pause()` or by reading SearchCombobox's render output.
2. Click the trigger (focuses input + opens popover). Do NOT type into the input.
3. Assert the option corresponding to the test post title appears within a generous timeout (e.g., `page.getByRole('option', { name: testPostTitle })`).

If the option locator pattern doesn't resolve (e.g., the SearchCombobox's portal uses a different role), inspect the component at `src/components/ui/search-combobox.tsx` lines 145–240 (or current location) and adapt — the canonical assertion is "newly-created post appears in the visible dropdown surface".

## Independent-spec shape

Use a single `test.describe` block, with `let` declarations inside, scoped to per-test lifecycle:

```typescript
test.describe('spot-check-relational-dropdown-data-refresh (premium)', () => {
  let createdPostId: number | null = null;
  let nonce: string | null = null;

  test.afterEach(async ({ page }) => { /* … */ });

  test('newly-created post appears in post-object dropdown without typing', async ({
    admin,
    page,
  }) => {
    /* … */
  });
});
```

No `test.describe.serial`, no `test.describe.configure({ mode: 'serial' })`, no module-level `const` cache across tests.

## What NOT to copy from the existing spot-checks

- The clipboard spec uses `status: 'draft'` for the `wce_e2e_test` post (live-preview spec does); your spec MUST use `'publish'` so the post is indexed for `/wp/v2/search`.
- The live-preview spec installs a `postMessage` interceptor via `addInitScript`; your spec does NOT need any init scripts.
- The live-preview spec asserts on `.cf-section-editor--preview-active`; your spec asserts on the dropdown surface, not the preview wrapper (though the editor root mount must succeed first).

## Reminders

- Helpers >5 lines that are not already extracted should go to `tests/e2e/utils/` — but for this spec, the only "helpers" are the four named patterns above (nonce extract, REST POST, REST GET, REST DELETE), and they are all short enough to be inline. Do NOT introduce a new `tests/e2e/utils/*.ts` file unless a clear extraction case emerges.
- Annotate any diagnostic state via `test.info().annotations.push({ type, description })` — never via silent `return` or `if (path-exists)` guards around Layer 2.
