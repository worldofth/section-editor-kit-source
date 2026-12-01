/**
 * Kitchen-sink scenario suite (free build).
 *
 * Five `test.describe` chains, each running its inner tests sequentially via
 * `test.describe.configure({ mode: 'serial' })`.  Cross-chain state is NOT
 * shared — each chain creates / asserts / cleans up its own artefacts.  The
 * chains here mirror the chain-by-chain breakdown in
 * `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/generator/six-chain-breakdown.md`:
 *
 *   Chain 1 — Section authoring        (UI + on-disk YAML)
 *   Chain 2 — Post-type authoring      (UI + on-disk YAML)
 *   Chain 3 — Live preview             (PREMIUM ONLY — skipped here)
 *   Chain 4 — Publish + render         (UI + REST + fragments data-dump)
 *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
 *   Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)
 *   Chain 5 — Globals (premium-only feature; skipped on free)
 *   Chain 6 — Clipboard variants       (REST-driven)
 *
 * The deliberately omitted Chain 3 is the only chain that exercises the
 * `__FEATURE_LIVE_PREVIEW__` build flag (premium-only); the chain lives in
 * tests/e2e/premium/kitchen-sink.spec.ts.  Free-build globals (Chain 5) are
 * also premium-feature gated (the section-editor-kit-pro plugin owns the
 * Global Sections admin pages); skipped via test.skip with rationale rather
 * than omitted entirely so the chain shape is auditable.
 *
 * Multi-layer assertion shape (per
 * `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md`):
 *
 *   Layer 1 (UI)             — fill form / submit / assert success notice.
 *   Layer 2 (side-effect)    — read on-disk YAML / postMessage buffer / REST.
 *   Layer 3 (cross-system)   — fragments-render data-dump readback.
 *
 * Save-path tests (Chains 1, 2) carry Layer 1 + Layer 2.  Chain 4 carries all
 * three.  Chain 6's clipboard variants carry Layer 1 + Layer 2 (REST list
 * round-trip; rendered HTML is not the contract).
 *
 * Fixture-isolation discipline (per
 * `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md`):
 *
 * - Chain 1 and Chain 2 use timestamp-suffixed handles / filenames so the
 *   committed `kitchen-sink-free.yaml` and `sek_e2e_test.yaml` fixtures are
 *   never overwritten.  `afterEach` unlinks the throwaway YAML.
 * - Chain 4 and Chain 6 create posts / clipboard entries via REST and delete
 *   them via REST in `afterAll` — every captured id is cleared and the
 *   working tree stays empty.
 *
 * Page Object Model: NOT extracted.  Phase 6 precedent + per-chain helpers
 * keep the file readable without introducing a new abstraction layer.
 *
 * `page.request` is used throughout for REST calls (NOT requestUtils.rest)
 * because page.request shares the BrowserContext cookie jar with the page
 * itself, so the storageState's wordpress_logged_in_* cookie travels with
 * the request and satisfies nonce auth.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import type { Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';

const FIXTURES_SECTIONS_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/sections',
);
const FIXTURES_POST_TYPES_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/post-types',
);

// Committed free kitchen-sink fixture — used by Chain 1.0 structural coverage check.
const KITCHEN_SINK_FREE_YAML_PATH = path.join(
  FIXTURES_SECTIONS_DIR,
  'kitchen-sink-free.yaml',
);

interface ClipboardEntry {
  id: number;
  section_handle: string;
  section_data: Record<string, unknown>;
  created_at: string;
}

interface CreatedPost {
  id: number;
  title?: { rendered?: string };
}

/**
 * Reads `wpApiSettings.nonce` from the currently mounted admin page.  Caller
 * MUST have navigated to a `sekeditor-config-edit` page (not a list page) — the
 * list pages do not enqueue `wp-api-fetch`, so `window.wpApiSettings` is
 * undefined there.  A fresh nonce is issued per page load; re-read after
 * every navigation that may issue a new nonce.
 */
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
 * Wrapper around `page.request.post` that captures the response body on
 * failure and surfaces it in the assertion message.  Mirrors the diagnostic
 * pattern in tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:81-93.
 */
async function postJson<T>(
  page: Page,
  url: string,
  nonce: string,
  body: Record<string, unknown>,
  context: string,
): Promise<T> {
  const resp = await page.request.post(url, {
    headers: { 'X-WP-Nonce': nonce },
    data: body,
  });
  if (!resp.ok()) {
    let bodyText = '<unreadable>';
    try {
      bodyText = (await resp.text()).slice(0, 500);
    } catch {
      // ignore
    }
    throw new Error(
      `${context} failed: ${resp.status()} ${resp.statusText()} — body: ${bodyText}`,
    );
  }
  return (await resp.json()) as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Chain 1 — Section authoring (free)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 1 — Section authoring (free)', () => {
  test.describe.configure({ mode: 'serial' });

  let handle: string;
  let yamlPath: string;

  test.beforeAll(() => {
    // Timestamp-suffixed handle keeps Chain 1's round-trip target distinct
    // from the committed `kitchen-sink-free.yaml` fixture so Chains 4-6 can
    // continue to consume the committed fixture without contention.
    handle = `kitchen-sink-free-c1-${Date.now()}`;
    yamlPath = path.join(FIXTURES_SECTIONS_DIR, `${handle}.yaml`);
  });

  test.afterAll(async () => {
    // Per fixture-isolation discipline: unlink the throwaway YAML so
    // `git status tests/e2e/fixtures/sections/` stays clean.
    try {
      if (fs.existsSync(yamlPath)) await fs.promises.unlink(yamlPath);
    } catch {
      // teardown must not shadow a prior test failure
    }
  });

  // ── Chain 1.0: Structural fixture-coverage check ────────────────────────
  //
  // Latitudinal decision (per playwright-kitchen-sink.md §"Latitudinal
  // Decision Points"): the (1.0) shape was chosen over the (1.2) UI-driver
  // shape because the field-builder UI's picker is not deterministic enough
  // for a stable accessible-name-based Playwright interaction across all 27
  // new field types (each picker row has a different label and sub-form).
  // The (1.0) read-only fixture-coverage check is the lower-friction default
  // and pins the fixture's type: markers against the canonical scope list as
  // a regression net.  Recorded as a latitudinal-decision deviation below.
  //
  // This test reads the committed `kitchen-sink-free.yaml` fixture directly
  // (NOT the timestamp-suffixed throwaway used by 1.1 — Chain 1.0 is
  // structurally independent of Chain 1's round-trip state).  It does not
  // call admin.visitAdminPage and does not require `page` or `admin` fixtures.
  test('1.0 committed kitchen-sink-free.yaml contains every in-scope type: marker (Layer 0)', () => {
    // Layer 0: on-disk structural assertion — the committed fixture YAML must
    // contain a `type: <handle>` line for every field type in scope.md's
    // "In scope (26/27 field types)" list (excluding the three intentional
    // absences: auto-uuid, migration-path, section-picker; and excluding the
    // two already-present free types: text, textarea).
    const fixtureContent = fs.readFileSync(KITCHEN_SINK_FREE_YAML_PATH, 'utf-8');

    // Field types added by ftc-8-1 (27 entries). Each must appear as
    // `type: <handle>` somewhere in the fixture.
    const expectedTypes = [
      'email',
      'number',
      'url',
      'password',
      'select',
      'radio',
      'checkbox',
      'switch',
      'button-group',
      'hidden',
      'color',
      'calendar',
      'datetime',
      'date-range',
      'time',
      'range',
      'image',
      'file',
      'gallery',
      'wysiwyg',
      'children',
      'repeater',
      'tabs',
      'sections',
      'block-padding',
      'link',
      'icon',
    ] as const;

    for (const handle of expectedTypes) {
      expect(
        fixtureContent,
        `kitchen-sink-free.yaml must contain "type: ${handle}" — handle missing from fixture`,
      ).toContain(`type: ${handle}`);
    }
  });

  test('1.1 saves new section YAML with metadata round-trip', async ({
    admin,
    page,
  }) => {
    // ── Layer 1: UI ──────────────────────────────────────────────────────────
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );

    await page.getByLabel('Label').fill('Kitchen Sink Free C1');
    await page.getByLabel('Handle').fill(handle);
    await page.getByLabel('Template Path').fill(`blocks.${handle}`);
    await page.getByLabel('Category').fill('content');
    await page.getByLabel('File Path').fill(`${handle}.yaml`);

    await page.getByRole('button', { name: 'Save Config' }).click();

    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2: On-disk YAML (structural markers, not just length) ─────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml).toContain(`handle: ${handle}`);
    expect(yaml).toMatch(/label: '?Kitchen Sink Free C1'?/);
    expect(yaml).toContain('category: content');
    expect(yaml).toMatch(/^fields:/m);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 2 — Post-type authoring (free)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 2 — Post-type authoring (free)', () => {
  test.describe.configure({ mode: 'serial' });

  let fileName: string;
  let yamlPath: string;

  test.beforeAll(() => {
    fileName = `kitchen-sink-pt-free-c2-${Date.now()}.yaml`;
    yamlPath = path.join(FIXTURES_POST_TYPES_DIR, fileName);
  });

  test.afterAll(async () => {
    try {
      if (fs.existsSync(yamlPath)) await fs.promises.unlink(yamlPath);
    } catch {
      // teardown must not shadow a prior test failure
    }
  });

  test('2.1 saves new post-type YAML to a throwaway path', async ({
    admin,
    page,
  }) => {
    // ── Layer 1: UI ──────────────────────────────────────────────────────────
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=content-type&action=create',
    );

    await page.getByLabel('File Path').fill(fileName);
    await page.getByRole('button', { name: 'Save Config' }).click();

    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2: On-disk YAML (structural marker, not just length) ─────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml.length).toBeGreaterThan(0);
    expect(yaml).not.toContain('Fatal error');
    expect(yaml).not.toContain('Warning:');
    expect(yaml).toMatch(/^fields:/m);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 3 — Live preview (PREMIUM ONLY — see premium spec)
// ─────────────────────────────────────────────────────────────────────────────
//
// Chain 3 exercises __FEATURE_LIVE_PREVIEW__, which is compiled out in the
// free build (build-profiles/free.yaml: features.live-preview: false).  The
// chain lives in tests/e2e/premium/kitchen-sink.spec.ts.  A placeholder
// `test.skip(true, ...)` block is authored here for symmetry with Chain 5's
// free skip pattern so the cross-environment chain-number correspondence
// (Chain N free ↔ Chain N premium) is preserved in any failure-summary
// view rather than producing a non-contiguous c1/c2/c4/c5/c6 test list.
test.describe('Chain 3 — Live preview (free)', () => {
  test.describe.configure({ mode: 'serial' });

  test('3.1 live preview chain is premium-only (skip)', () => {
    test.info().annotations.push({
      type: 'scope-skip',
      description:
        'Chain 3 exercises __FEATURE_LIVE_PREVIEW__, which is compiled out in the free build (build-profiles/free.yaml: features.live-preview: false). There is no preview-active wrapper, no postMessage dispatch, and no architecturally meaningful body to author on free. The chain body lives in tests/e2e/premium/kitchen-sink.spec.ts. Placeholder kept so the cross-environment chain-number correspondence (Chain N free ↔ Chain N premium) is preserved in failure-summary views.',
    });
    test.skip(
      true,
      'Live preview is premium-only — see premium kitchen-sink spec for Chain 3.',
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 4 — Publish + render (free)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 4 — Publish + render (free)', () => {
  test.describe.configure({ mode: 'serial' });

  let createdPostId: number | null = null;
  let nonce: string | null = null;

  // Fixed values used by both 4.1 (POST meta write) and 4.2 (fragments
  // readback) so the Layer-3 assertion compares against a known shape.
  // Extended by ftc-8-1 to cover all 27 new free-tier field types.
  // Cross-source-schema-parity (weight 5): handle keys here must match
  // the handle: values in kitchen-sink-free.yaml and in Chain 4.3 sectionValues
  // byte-for-byte.
  const sectionHandle = 'kitchen-sink-free';
  const sectionId = `c4-section-${Date.now()}`;
  const sectionValues = {
    // ── Original three (preserved verbatim per scope.md) ─────────────────────
    heading: 'Chain 4 Free Heading',
    body_text: 'Chain 4 free body text — round-trip verification.',
    button_label: 'Click Here',

    // ── Simple value fields (ftc-8-1) ─────────────────────────────────────────
    email_field: 'test@example.com',
    number_field: '42',
    url_field: 'https://example.com',
    password_field: 'secret123',
    hidden_field: 'hidden-value-123',

    // ── Selection fields (ftc-8-1) ────────────────────────────────────────────
    select_field: 'primary',
    radio_field: 'center',
    // checkbox_field stores string[] (multi-value field)
    checkbox_field: ['feature_a', 'feature_b'],
    // switch_field stores the string 'true' or 'false'
    switch_field: 'true',
    button_group_field: 'md',

    // ── Colour (ftc-8-1) ──────────────────────────────────────────────────────
    color_field: '#ff6600',

    // ── Date / time (ftc-8-1) ────────────────────────────────────────────────
    calendar_field: '2025-06-15',
    datetime_field: '2025-06-15T10:00:00',
    // date-range stores a comma-separated "start,end" string
    date_range_field: '2025-06-15,2025-06-30',
    time_field: '10:30',

    // ── Numeric range (ftc-8-1) ───────────────────────────────────────────────
    range_field: '50',

    // ── Media fields (ftc-8-1) — no real attachments in e2e fixtures ─────────
    // COMPOUND_OBJECT_TYPES (link, image, file) store null when no value.
    image_field: null,
    file_field: null,
    // COMPOUND_ARRAY_TYPES (gallery) stores [] when empty.
    gallery_field: [] as unknown[],

    // ── Rich text (ftc-8-1) ───────────────────────────────────────────────────
    // Note: wysiwyg value must NOT contain HTML tags here because Blade's
    // {{ json_encode($data) }} runs htmlspecialchars on the output, encoding
    // < and > to &lt; and &gt;. The existing Layer-3 parser only decodes
    // &quot; and &amp;. Use plain text to avoid the encoding mismatch.
    wysiwyg_field: 'Rich content for kitchen-sink round-trip.',

    // ── Layout / compound fields (ftc-8-1) ────────────────────────────────────
    // repeater stores an array of row objects (COMPOUND_ARRAY_TYPE)
    repeater_field: [
      { feature_title: 'Feature One', feature_description: 'First feature.' },
    ] as unknown[],
    // tabs stores a TaggedTabsValue: { __kind: 'tabs', [tabHandle]: { [fieldHandle]: value } }
    tabs_field: {
      __kind: 'tabs',
      overview_tab: { summary: 'Overview summary text.' },
      details_tab: { detail_text: 'Detail text content.' },
    } as unknown,
    // sections_field stores an array of Section objects; empty array for kitchen-sink
    sections_field: [] as unknown[],
    // children_field stores an array of child section objects; empty for kitchen-sink
    children_field: [] as unknown[],

    // ── Phase-7.5 reclassified free-tier compound fields (ftc-8-1) ────────────
    // block-padding stores an array of { breakpoint, start, end } entries (COMPOUND_ARRAY_TYPE)
    block_padding_field: [
      { breakpoint: 'mobile', start: '16px', end: '16px' },
    ] as unknown[],
    // link stores an object { url, label, target } (COMPOUND_OBJECT_TYPE)
    link_field: { url: 'https://example.com', label: 'Click Here', target: '_self' } as unknown,
    // icon stores a string identifier (handled via LAZY_FIELD_COMPONENTS, NOT compound)
    icon_field: 'star',
  };

  test.afterAll(async ({ request }) => {
    // REST cleanup — `page.request` is unavailable in afterAll without a
    // page; `request` (the worker-scoped APIRequestContext) is the documented
    // alternative.  We re-attach the nonce captured during the chain because
    // the worker-context jar already holds the storage-state cookies (Phase 6
    // verified this against /wp/v2/sek_e2e_test on both sites).
    if (createdPostId !== null && nonce !== null) {
      try {
        await request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${createdPostId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // best-effort cleanup
      }
      createdPostId = null;
    }
  });

  test('4.1 creates sek_e2e_test post and writes section data via meta', async ({
    admin,
    page,
  }) => {
    // Source nonce from an edit page (REST nonce only available where wp-api-fetch
    // is enqueued).
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );
    nonce = await readNonce(page);

    // ── Layer 1: REST create (post creation) ─────────────────────────────────
    const post = await postJson<CreatedPost>(
      page,
      '/wp-json/wp/v2/sek_e2e_test',
      nonce,
      {
        title: `Kitchen Sink Free C4 ${Date.now()}`,
        status: 'publish',
        meta: {
          // _sekeditor_data is the sek post-meta key SectionRenderer reads when
          // rendering published / preview HTML; we write a single
          // kitchen-sink-free section with known values so Chain 4.2's
          // fragments readback can verify the round-trip.
          _sekeditor_data: JSON.stringify({
            sections: [
              {
                id: sectionId,
                handle: sectionHandle,
                templatePath: `blocks.${sectionHandle}`,
                values: sectionValues,
              },
            ],
          }),
        },
      },
      'POST /wp/v2/sek_e2e_test',
    );

    expect(post.id).toBeGreaterThan(0);
    createdPostId = post.id;

    // ── Layer 2: REST readback of the created post ───────────────────────────
    const readResp = await page.request.get(
      `/wp-json/wp/v2/sek_e2e_test/${createdPostId}?context=edit`,
      { headers: { 'X-WP-Nonce': nonce } },
    );
    expect(
      readResp.ok(),
      `GET /wp/v2/sek_e2e_test/${createdPostId} failed: ${readResp.status()}`,
    ).toBe(true);
    const readBody = (await readResp.json()) as { id: number };
    expect(readBody.id).toBe(createdPostId);
  });

  test('4.2 fragments endpoint renders data-dump JSON for the saved section', async ({
    page,
  }) => {
    // Layer 3 — the rendered-HTML readback that catches PHP→React→PHP cycle
    // regressions Layer 2 alone can miss.  PreviewController's
    // `/sekeditor-preview/{postId}/fragments` endpoint takes a sections payload and
    // renders each through the Blade view at templatePath.  Our kitchen-sink
    // template `@includes _test-data-dump.blade.php`, which emits a
    // `<div class="test-data-dump" data-test-data="{json}">` element.
    if (createdPostId === null || nonce === null) {
      test.info().annotations.push({
        type: 'warning',
        description:
          'Chain 4.1 did not produce a post id / nonce — Chain 4.2 (Layer 3 fragments readback) cannot run.',
      });
      test.skip(true, 'Layer 3 readback requires Chain 4.1 success');
      return;
    }

    const fragResp = await page.request.post(
      `/sekeditor-preview/${createdPostId}/fragments`,
      {
        headers: { 'X-WP-Nonce': nonce },
        data: {
          sections: [
            {
              id: sectionId,
              templatePath: `blocks.${sectionHandle}`,
              values: sectionValues,
            },
          ],
        },
      },
    );
    expect(
      fragResp.ok(),
      `POST /sekeditor-preview/${createdPostId}/fragments failed: ${fragResp.status()}`,
    ).toBe(true);

    const fragBody = (await fragResp.json()) as {
      fragments: Record<string, string>;
    };
    expect(fragBody.fragments).toBeDefined();
    const html = fragBody.fragments[sectionId];
    expect(
      html,
      `Expected a fragment for section id ${sectionId} but got: ${JSON.stringify(Object.keys(fragBody.fragments ?? {}))}`,
    ).toBeDefined();

    expect(html).toContain('class="test-data-dump"');
    expect(html).toContain('data-test-data=');

    // Parse the data-test-data JSON payload and assert against the round-trip.
    const match = html.match(/data-test-data="([^"]*)"/);
    expect(match, 'data-test-data attribute must be present').not.toBeNull();
    // Blade emits `{{ json_encode($data) }}` inside double quotes; htmlspecialchars
    // converts " to &quot; — decode before parsing.
    const decoded = match![1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const parsed = JSON.parse(decoded) as Record<string, unknown>;
    // ── Layer 3 assertion (extended by ftc-8-1) ──────────────────────────────
    // The Blade template includes _test-data-dump.blade.php which emits
    // json_encode($data) — the full sectionValues object round-trips through
    // the fragments endpoint verbatim.  All 27 new field type values are
    // asserted here.  Reachability confirmed: all three checks pass (React
    // component exists / YAML in free directory / Blade data-dump surfaces
    // full $data object via json_encode).
    expect(parsed).toMatchObject({
      // ── Original three ───────────────────────────────────────────────────────
      heading: sectionValues.heading,
      body_text: sectionValues.body_text,
      button_label: sectionValues.button_label,

      // ── Simple value fields ──────────────────────────────────────────────────
      email_field: sectionValues.email_field,
      number_field: sectionValues.number_field,
      url_field: sectionValues.url_field,
      password_field: sectionValues.password_field,
      hidden_field: sectionValues.hidden_field,

      // ── Selection fields ─────────────────────────────────────────────────────
      select_field: sectionValues.select_field,
      radio_field: sectionValues.radio_field,
      checkbox_field: sectionValues.checkbox_field,
      switch_field: sectionValues.switch_field,
      button_group_field: sectionValues.button_group_field,

      // ── Colour ───────────────────────────────────────────────────────────────
      color_field: sectionValues.color_field,

      // ── Date / time ──────────────────────────────────────────────────────────
      calendar_field: sectionValues.calendar_field,
      datetime_field: sectionValues.datetime_field,
      date_range_field: sectionValues.date_range_field,
      time_field: sectionValues.time_field,

      // ── Numeric range ────────────────────────────────────────────────────────
      range_field: sectionValues.range_field,

      // ── Media fields (null/[] round-trip through json_encode) ────────────────
      image_field: sectionValues.image_field,
      file_field: sectionValues.file_field,
      gallery_field: sectionValues.gallery_field,

      // ── Rich text ────────────────────────────────────────────────────────────
      wysiwyg_field: sectionValues.wysiwyg_field,

      // ── Layout / compound fields ─────────────────────────────────────────────
      repeater_field: sectionValues.repeater_field,
      tabs_field: sectionValues.tabs_field,
      sections_field: sectionValues.sections_field,
      children_field: sectionValues.children_field,

      // ── Phase-7.5 reclassified free-tier compound fields ─────────────────────
      block_padding_field: sectionValues.block_padding_field,
      link_field: sectionValues.link_field,
      icon_field: sectionValues.icon_field,
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 4.3 — React reconciliation save round-trip (free)
//
// Regression-net for the pa-8.5-2 silent-data-loss class — specifically the
// TypeScript safety-net layer in src/lib/sectionsDataLayer.ts.  This file is
// bundled into BOTH free and premium builds, so a regression there silently
// affects both.  Cross-environment chain-number correspondence preserved
// (Chain 4.3 free ↔ Chain 4.3 premium); only the section_data shape differs
// (kitchen-sink-free uses three text fields; no compound cta_link).
//
// Trigger: load the wp-admin post-edit screen for a post that already has
// section_data, then click "Update" without making field edits.  This
// load-and-save-without-edits cycle traverses the React reconciliation path
// with existing data — the canonical pa-8.5-2 surface.
//
// Layer 1 (UI):    click #publish, wait for ?message=N redirect, assert
//                  #message.updated notice present.
// Layer 2 (REST):  GET /wp/v2/sek_e2e_test/{id} and assert sections array
//                  still contains the original entry with original values.
//                  This is the load-bearing assertion — pa-8.5-2 regression
//                  silently empties sections; this readback catches it.
//
// See lessons/data-layer-context-flow + lessons/two-layer-data-loss-fix.
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 4.3 — React reconciliation save round-trip (free)', () => {
  test.describe.configure({ mode: 'serial' });

  let createdPostId: number | null = null;
  let nonce: string | null = null;
  // The sek_e2e_test post-type config (tests/e2e/fixtures/post-types/sek_e2e_test.yaml)
  // declares a single sections-type field with handle `content` whose
  // permitted section list includes both kitchen-sink-{free,premium}.  The
  // `_sekeditor_data` JSON envelope is keyed by field handle, not by a literal
  // "sections" key — so the persisted shape is `{ content: [section, ...] }`.
  const fieldHandle = 'content';
  const sectionHandle = 'kitchen-sink-free';
  const sectionId = `c43-section-${Date.now()}`;
  // Cross-source-schema-parity (weight 5): values must be byte-identical to
  // Chain 4's sectionValues so the schema-parity audit is single-source.
  // The reconciliation path is identical to Chain 4 — the load-and-save-
  // without-edits cycle exercises reconcileFields for every field type here.
  const sectionValues = {
    // ── Original three (preserved verbatim) ──────────────────────────────────
    heading: 'Chain 4.3 Free Heading',
    body_text:
      'Chain 4.3 free body — React reconciliation regression-net for pa-8.5-2.',
    button_label: 'Chain 4.3 Button',

    // ── Simple value fields (ftc-8-1) ─────────────────────────────────────────
    email_field: 'test@example.com',
    number_field: '42',
    url_field: 'https://example.com',
    password_field: 'secret123',
    hidden_field: 'hidden-value-123',

    // ── Selection fields (ftc-8-1) ────────────────────────────────────────────
    select_field: 'primary',
    radio_field: 'center',
    checkbox_field: ['feature_a', 'feature_b'],
    switch_field: 'true',
    button_group_field: 'md',

    // ── Colour (ftc-8-1) ──────────────────────────────────────────────────────
    color_field: '#ff6600',

    // ── Date / time (ftc-8-1) ────────────────────────────────────────────────
    calendar_field: '2025-06-15',
    datetime_field: '2025-06-15T10:00:00',
    date_range_field: '2025-06-15,2025-06-30',
    time_field: '10:30',

    // ── Numeric range (ftc-8-1) ───────────────────────────────────────────────
    range_field: '50',

    // ── Media fields (ftc-8-1) ───────────────────────────────────────────────
    image_field: null as unknown,
    file_field: null as unknown,
    gallery_field: [] as unknown[],

    // ── Rich text (ftc-8-1) ───────────────────────────────────────────────────
    // Note: wysiwyg value must NOT contain HTML tags here because Blade's
    // {{ json_encode($data) }} runs htmlspecialchars on the output, encoding
    // < and > to &lt; and &gt;. The existing Layer-3 parser only decodes
    // &quot; and &amp;. Use plain text to avoid the encoding mismatch.
    wysiwyg_field: 'Rich content for kitchen-sink round-trip.',

    // ── Layout / compound fields (ftc-8-1) ────────────────────────────────────
    repeater_field: [
      { feature_title: 'Feature One', feature_description: 'First feature.' },
    ] as unknown[],
    tabs_field: {
      __kind: 'tabs',
      overview_tab: { summary: 'Overview summary text.' },
      details_tab: { detail_text: 'Detail text content.' },
    } as unknown,
    sections_field: [] as unknown[],
    children_field: [] as unknown[],

    // ── Phase-7.5 reclassified free-tier compound fields (ftc-8-1) ────────────
    block_padding_field: [
      { breakpoint: 'mobile', start: '16px', end: '16px' },
    ] as unknown[],
    link_field: { url: 'https://example.com', label: 'Click Here', target: '_self' } as unknown,
    icon_field: 'star',
  };

  test.afterAll(async ({ request }) => {
    if (createdPostId !== null && nonce !== null) {
      try {
        await request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${createdPostId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // best-effort cleanup
      }
      createdPostId = null;
    }
  });

  test('4.3.1 React reconcile-and-save preserves existing data through React data layer', async ({
    admin,
    page,
  }) => {
    // Setup: create the post via REST so React load has existing section_data
    // to reconcile.  This is the equivalent of "user previously saved this post"
    // — the load-and-save-without-edits cycle requires existing data.  Setup
    // lives inside the test body (rather than test.beforeAll) because Playwright
    // forbids `page` / `admin` fixtures in beforeAll (they are per-test).
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );
    nonce = await readNonce(page);

    const post = await postJson<CreatedPost>(
      page,
      '/wp-json/wp/v2/sek_e2e_test',
      nonce,
      {
        title: `Chain 4.3 Free ${Date.now()}`,
        status: 'publish',
      },
      'POST /wp/v2/sek_e2e_test (Chain 4.3 setup)',
    );
    expect(post.id).toBeGreaterThan(0);
    createdPostId = post.id;

    // The wp/v2/{type} REST endpoint silently DROPS the `_sekeditor_data` meta key
    // because PostMeta::register() declares it with `'show_in_rest' => false`
    // (see includes/PostMeta.php:12).  To seed the post with reconcileable
    // section data we shell out to WP-CLI inside the free PHP-CLI container.
    // Envelope is keyed by the post-type's sections-field handle (`content`)
    // so it round-trips intact through HiddenInput's JSON.stringify(values)
    // on save.
    const sekDataJson = JSON.stringify({
      [fieldHandle]: [
        {
          id: sectionId,
          handle: sectionHandle,
          templatePath: `blocks.${sectionHandle}`,
          values: sectionValues,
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
        String(createdPostId),
        '_sekeditor_data',
        sekDataJson,
      ],
      { stdio: 'pipe' },
    );

    // Navigate to wp-admin post-edit.  This triggers the React island mount,
    // which reads the existing _sekeditor_data and runs reconcileFields /
    // reconcileSections.  The pa-8.5-2 regression silently empties the
    // sections array here when resolvedSections.length === 0 with existing
    // currentValue.
    await admin.visitAdminPage('post.php', `post=${createdPostId}&action=edit`);

    // Wait for the React mount to finish reconciling.  The exact selector
    // depends on the React island's mount target; a safe heuristic is to
    // wait for the WP "Update" button to be visible (which means the
    // post-edit screen has finished its initial render).
    await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

    // Layer 1: trigger save without making any field edits.  This is the
    // load-and-save-without-edits cycle — the canonical pa-8.5-2 trigger.
    //
    // Submit the form directly via DOM rather than clicking #publish: the
    // submit input that WP renders (`name="save"`) has a `value="Update"`
    // text that some Playwright versions hit-test incorrectly inside the
    // post-edit submitbox.  `form#post.submit()` bypasses the click hit-test
    // entirely and triggers the same form submission WP expects.  Pre-emptively
    // dismiss any beforeunload dialog that fires (none in modern WP, but
    // safety net for older themes that block navigation).
    page.on('dialog', (dialog) => {
      dialog.accept().catch(() => {});
    });
    await Promise.all([
      page.waitForURL(
        /post\.php(\?.*)?$/,
        { timeout: 30_000, waitUntil: 'load' },
      ),
      page.locator('form#post').evaluate((form: HTMLFormElement) => {
        // Clear the autosave dirty-flag side-effect WP writes during input
        // events, then submit the form synchronously.
        form.submit();
      }),
    ]);

    // Layer 1 verification: success notice present.  Modern WP renders the
    // notice in a #message wrapper with class updated; older themes use
    // .notice-success.  Match either to keep the assertion theme-resilient.
    await expect(
      page.locator('#message.updated, .notice-success'),
    ).toBeVisible({ timeout: 10_000 });

    // Layer 2: read the post meta back via the rendered post-edit page.
    //
    // `_sekeditor_data` is registered with `'show_in_rest' => false` (see
    // includes/PostMeta.php), so the standard /wp/v2/{type}/{id}?context=edit
    // endpoint does NOT expose it.  Instead, MetaBox::render() emits the
    // current post-meta value as the value attribute of a hidden input
    // (`<input name="sekeditor_data" type="hidden" value='{json}'>`, see
    // includes/MetaBox.php:77).  The post-update redirect already landed us
    // on the re-rendered post-edit screen, so the hidden input's value
    // reflects the freshly persisted post-meta state.
    //
    // pa-8.5-2 regression would silently overwrite the sections array with []
    // during reconciliation; this readback catches that overwrite.
    const hiddenValue = await page
      .locator('input[name="sekeditor_data"][type="hidden"]')
      .first()
      .getAttribute('value');
    expect(hiddenValue, 'sekeditor_data hidden input must be present').not.toBeNull();
    const sekData = JSON.parse(hiddenValue ?? '{}') as Record<
      string,
      Array<{ handle: string; values: typeof sectionValues }>
    >;
    const sections = sekData[fieldHandle];

    // The load-bearing assertion: the field's sections array still has the
    // original entry with the original values.  pa-8.5-2 regression: the
    // field array is silently emptied to [] during reconcileSections.
    expect(
      sections,
      'sections must not be silently emptied by React reconcile',
    ).toHaveLength(1);
    expect(sections[0].handle).toBe(sectionHandle);
    expect(sections[0].values).toMatchObject(sectionValues);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 4.4 — React reconciliation null-config-path (free)
//
// Regression-net for the pa-8.5-2 silent-data-loss class — specifically the
// `else` branch of `reconcileFields` in src/lib/sectionsDataLayer.ts (lines
// ~263–277).  Sibling chain to Chain 4.3: Chain 4.3 exercises the `if` branch
// (resolvedSections.length > 0 → reconcileSections); Chain 4.4 exercises the
// `else` branch (resolvedSections.length === 0 → null-config-path), which
// Chain 4.3 cannot reach by design because its seeded section handle is
// resolvable from the sek_e2e_test.yaml fixture.  src/lib/sectionsDataLayer.ts
// is bundled into BOTH free and premium builds, so this regression-net is
// authored cross-environment in parallel with Chain 4.3.
//
// The `else` branch's correct behaviour is `Array.isArray(currentValue)
// ? currentValue : []` — preserves loaded data when the sections list is
// empty.  The pa-8.5-2 regression replaces the preservation with `[]`,
// silently destroying the stored content.
//
// Trigger: seed a sek_e2e_test post with `_sekeditor_data` referencing a section
// handle (`unresolvable-section-handle`) that is NOT in the fixture's
// sections list AND has no fixture file.  resolveSections() returns
// `length === 0`; `reconcileFields` enters the `else` branch.  Saving without
// edits round-trips the data through the regressed (or correct) `else`
// branch.
//
// Layer 1 (UI):    submit the post-edit form via form#post.submit(); assert
//                  redirect + success notice.
// Layer 2 (DOM):   read the sekeditor_data hidden input value after re-render;
//                  parse JSON and assert the unresolvable section is still
//                  present with handle preserved.  This is the load-bearing
//                  assertion — the regression empties the array; this
//                  readback catches it.
//
// See lessons/data-layer-context-flow + lessons/two-layer-data-loss-fix +
// lessons/playwright-spec-multi-layer-assertion-shape.
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)', () => {
  test.describe.configure({ mode: 'serial' });

  let createdPostId: number | null = null;
  let nonce: string | null = null;
  // Same field handle as Chain 4.3 — the sek_e2e_test post-type fixture
  // declares a single sections-type field with handle `content`.  The
  // `_sekeditor_data` envelope is keyed by field handle, so the persisted shape
  // is `{ content: [section, ...] }`.
  const fieldHandle = 'content';
  // Unresolvable handle: deliberately NOT in tests/e2e/fixtures/post-types/
  // sek_e2e_test.yaml's sections list (which only declares
  // kitchen-sink-{free,premium}) AND no tests/e2e/fixtures/sections/
  // unresolvable-section-handle.yaml exists.  resolveSections() returns
  // length === 0, exercising the `else` branch of reconcileFields.
  const sectionHandle = 'unresolvable-section-handle';
  const sectionId = `c44-section-${Date.now()}`;
  const sectionValues = {
    heading: 'Chain 4.4 Free Heading',
    body_text:
      'Chain 4.4 free body — null-config-path regression-net for pa-8.5-2 else branch.',
    button_label: 'Chain 4.4 Button',
  };

  test.afterAll(async ({ request }) => {
    if (createdPostId !== null && nonce !== null) {
      try {
        await request.delete(
          `/wp-json/wp/v2/sek_e2e_test/${createdPostId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // best-effort cleanup
      }
      createdPostId = null;
    }
  });

  test('4.4.1 unresolvable section handle preserves currentValue through React reconciliation', async ({
    admin,
    page,
  }) => {
    // Layer 0: create the sek_e2e_test post via REST so the React mount has
    // a real post to load.  The REST POST silently DROPS `_sekeditor_data`
    // (`'show_in_rest' => false`); meta is seeded separately in Layer 0.5
    // via WP-CLI shell-out.
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );
    nonce = await readNonce(page);

    const post = await postJson<CreatedPost>(
      page,
      '/wp-json/wp/v2/sek_e2e_test',
      nonce,
      {
        title: `Chain 4.4 Free ${Date.now()}`,
        status: 'publish',
      },
      'POST /wp/v2/sek_e2e_test (Chain 4.4 setup)',
    );
    expect(post.id).toBeGreaterThan(0);
    createdPostId = post.id;

    // Layer 0.5: seed `_sekeditor_data` with the unresolvable-section-handle entry
    // via WP-CLI shell-out into the free PHP-CLI container (mirrors
    // Chain 4.3's same workaround for the show_in_rest=false meta key).
    // Envelope keyed by `content` — the post-type's sections-field handle —
    // not by a literal `"sections"` key.
    const sekDataJson = JSON.stringify({
      [fieldHandle]: [
        {
          id: sectionId,
          handle: sectionHandle,
          templatePath: `blocks.${sectionHandle}`,
          values: sectionValues,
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
        String(createdPostId),
        '_sekeditor_data',
        sekDataJson,
      ],
      { stdio: 'pipe' },
    );

    // Navigate to wp-admin post-edit.  React mounts, reads `_sekeditor_data`, and
    // calls reconcileFields.  Because `unresolvable-section-handle` is not
    // in the post-type fixture's sections list AND has no fixture file,
    // resolveSections() returns length === 0, taking the `else` branch.
    // The correct `else` returns `Array.isArray(currentValue) ? currentValue
    // : []` — preserving the loaded data.  The pa-8.5-2 regression returns
    // `[]` outright, silently destroying it.
    await admin.visitAdminPage('post.php', `post=${createdPostId}&action=edit`);

    await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

    // Layer 1: submit form#post directly (matches Chain 4.3's deviation —
    // page.click('#publish') hit-tests incorrectly inside the submitbox; the
    // direct DOM submit bypasses the click hit-test entirely).  Pre-emptively
    // dismiss any beforeunload dialog (modern WP does not raise one, but
    // older themes can).
    page.on('dialog', (dialog) => {
      dialog.accept().catch(() => {});
    });
    await Promise.all([
      page.waitForURL(
        /post\.php(\?.*)?$/,
        { timeout: 30_000, waitUntil: 'load' },
      ),
      page.locator('form#post').evaluate((form: HTMLFormElement) => {
        form.submit();
      }),
    ]);

    // Layer 1 verification: success notice present after redirect.
    await expect(
      page.locator('#message.updated, .notice-success'),
    ).toBeVisible({ timeout: 10_000 });

    // Layer 2: read the sekeditor_data hidden input value back.  After save, WP
    // re-renders the post-edit screen and MetaBox::render() emits the
    // freshly-persisted `_sekeditor_data` as the value attribute of a hidden
    // input.  The regression's silent overwrite-with-[] is observable here.
    const hiddenValue = await page
      .locator('input[name="sekeditor_data"][type="hidden"]')
      .first()
      .getAttribute('value');
    expect(hiddenValue, 'sekeditor_data hidden input must be present').not.toBeNull();
    const sekData = JSON.parse(hiddenValue ?? '{}') as Record<
      string,
      Array<{ handle: string; values: typeof sectionValues }>
    >;
    const sections = sekData[fieldHandle];

    // The load-bearing assertion: the unresolvable section is preserved
    // through the `else` branch's `Array.isArray(currentValue) ? currentValue
    // : []` path.  pa-8.5-2 regression: the field array is silently emptied
    // to [] when resolvedSections.length === 0.
    expect(
      sections,
      'sections must not be silently emptied by null-config-path reconciliation',
    ).toHaveLength(1);
    expect(sections[0].handle).toBe(sectionHandle);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 5 — Globals (premium-only feature) — skipped on free
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 5 — Globals (free)', () => {
  test.describe.configure({ mode: 'serial' });

  test('5.1 globals chain is premium-only (skip)', () => {
    test.info().annotations.push({
      type: 'scope-skip',
      description:
        'Global Sections is owned by the section-editor-kit-pro plugin (admin pages, REST routes, save handler). The free build does not enqueue the global-sections-edit React mount, so a globals round-trip on the free site is not architecturally possible. The Chain 5 body lives in tests/e2e/premium/kitchen-sink.spec.ts.',
    });
    test.skip(
      true,
      'Globals are premium-only — see premium kitchen-sink spec for Chain 5.',
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Chain 6 — Clipboard variants (free)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chain 6 — Clipboard variants (free)', () => {
  test.describe.configure({ mode: 'serial' });

  // Each variant captures its own clipboard id so afterEach can delete by id;
  // that keeps the cleanup contract per-variant rather than relying on a
  // chain-wide id that the next variant would overwrite.
  let createdClipboardIds: number[] = [];
  let nonce: string | null = null;

  test.beforeEach(async ({ admin, page }) => {
    // Re-source the nonce on every variant — a fresh nonce is issued per
    // page load and the prior variant's nonce may have aged out.
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );
    nonce = await readNonce(page);
  });

  test.afterEach(async ({ page }) => {
    if (nonce !== null) {
      for (const id of createdClipboardIds) {
        try {
          await page.request.delete(`/wp-json/sekeditor/v1/clipboard/${id}`, {
            headers: { 'X-WP-Nonce': nonce },
          });
        } catch {
          // best-effort cleanup
        }
      }
    }
    createdClipboardIds = [];
  });

  test('6a page-to-page clipboard round-trip preserves section data', async ({
    page,
  }) => {
    expect(nonce).toBeTruthy();

    const sectionData = {
      heading: 'Chain 6a Free Heading',
      body_text: 'Chain 6a body — page-to-page paste verification.',
      button_label: 'Paste Me',
    };

    // ── Layer 1: REST create (simulates copy from source page) ──────────────
    const created = await postJson<ClipboardEntry>(
      page,
      '/wp-json/sekeditor/v1/clipboard',
      nonce!,
      {
        section_handle: 'kitchen-sink-free',
        section_data: sectionData,
      },
      'POST /sekeditor/v1/clipboard (6a)',
    );
    expect(created.id).toBeGreaterThan(0);
    createdClipboardIds.push(created.id);

    // ── Layer 2: REST readback of the entry ─────────────────────────────────
    const listResp = await page.request.get('/wp-json/sekeditor/v1/clipboard', {
      headers: { 'X-WP-Nonce': nonce! },
    });
    expect(
      listResp.ok(),
      `GET /sekeditor/v1/clipboard failed: ${listResp.status()}`,
    ).toBe(true);
    const entries = (await listResp.json()) as ClipboardEntry[];
    const found = entries.find((e) => e.id === created.id);
    expect(found).toBeDefined();
    expect(found!.section_handle).toBe('kitchen-sink-free');
    expect(found!.section_data).toMatchObject(sectionData);
  });

  test('6b multi-entry clipboard preserves distinct entries independently', async ({
    page,
  }) => {
    expect(nonce).toBeTruthy();

    // Variant 6b in the chain breakdown is "page-to-global"; on the free
    // build globals are not available (see Chain 5).  We re-shape 6b on free
    // as "multi-entry clipboard" — verifying that two distinct copies via
    // REST produce two distinct entries with their own section_data shapes.
    // This still exercises the clipboard's primary contract (per-entry data
    // isolation) without requiring globals.  The 6b deviation is documented
    // in the generator-result handoff.
    //
    // Helper-extraction marker (Phase 7-review L3): Chain 6b and Chain 6c
    // share the REST list + find-by-id Layer-2 readback pattern (~30 lines
    // each). Inline retained per premature-abstraction discipline (only two
    // concrete usages today). If a third Chain 6 variant lands in Phase 7.5
    // or later, revisit and extract `findClipboardEntryById(page, nonce, id)`
    // to a shared helper.
    const dataA = {
      heading: 'Entry A Heading',
      body_text: 'Body A',
      button_label: 'Button A',
    };
    const dataB = {
      heading: 'Entry B Heading',
      body_text: 'Body B',
      button_label: 'Button B',
    };

    const createdA = await postJson<ClipboardEntry>(
      page,
      '/wp-json/sekeditor/v1/clipboard',
      nonce!,
      { section_handle: 'kitchen-sink-free', section_data: dataA },
      'POST /sekeditor/v1/clipboard (6b A)',
    );
    createdClipboardIds.push(createdA.id);

    const createdB = await postJson<ClipboardEntry>(
      page,
      '/wp-json/sekeditor/v1/clipboard',
      nonce!,
      { section_handle: 'kitchen-sink-free', section_data: dataB },
      'POST /sekeditor/v1/clipboard (6b B)',
    );
    createdClipboardIds.push(createdB.id);

    expect(createdA.id).not.toBe(createdB.id);

    // Layer 2: list returns BOTH entries with their distinct data shapes.
    const listResp = await page.request.get('/wp-json/sekeditor/v1/clipboard', {
      headers: { 'X-WP-Nonce': nonce! },
    });
    expect(listResp.ok()).toBe(true);
    const entries = (await listResp.json()) as ClipboardEntry[];

    const foundA = entries.find((e) => e.id === createdA.id);
    const foundB = entries.find((e) => e.id === createdB.id);
    expect(foundA).toBeDefined();
    expect(foundB).toBeDefined();
    expect(foundA!.section_data).toMatchObject(dataA);
    expect(foundB!.section_data).toMatchObject(dataB);
    // Cross-entry isolation — A's data must not leak into B.
    expect(foundA!.section_data).not.toMatchObject(dataB);
    expect(foundB!.section_data).not.toMatchObject(dataA);
  });

  test('6c clipboard delete removes entry from list', async ({ page }) => {
    expect(nonce).toBeTruthy();

    const created = await postJson<ClipboardEntry>(
      page,
      '/wp-json/sekeditor/v1/clipboard',
      nonce!,
      {
        section_handle: 'kitchen-sink-free',
        section_data: {
          heading: 'Chain 6c Free Heading',
          body_text: 'Body for delete-removes-entry verification.',
          button_label: 'Delete Me',
        },
      },
      'POST /sekeditor/v1/clipboard (6c)',
    );
    createdClipboardIds.push(created.id);

    // Layer 1: DELETE returns 200.
    const deleteResp = await page.request.delete(
      `/wp-json/sekeditor/v1/clipboard/${created.id}`,
      { headers: { 'X-WP-Nonce': nonce! } },
    );
    expect(
      deleteResp.ok(),
      `DELETE /sekeditor/v1/clipboard/${created.id} failed: ${deleteResp.status()}`,
    ).toBe(true);

    // Layer 2: GET no longer includes the entry.
    const listResp = await page.request.get('/wp-json/sekeditor/v1/clipboard', {
      headers: { 'X-WP-Nonce': nonce! },
    });
    expect(listResp.ok()).toBe(true);
    const entries = (await listResp.json()) as ClipboardEntry[];
    expect(entries.find((e) => e.id === created.id)).toBeUndefined();

    // Drop the id from the cleanup list (already deleted) so afterEach does
    // not fire a redundant DELETE that would 404 noisily in logs.
    createdClipboardIds = createdClipboardIds.filter((id) => id !== created.id);
  });
});
