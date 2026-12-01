/**
 * Spot-check: config-editor saves valid section YAML (free build).
 *
 * Multi-layer assertion: UI action → on-disk YAML.
 *
 * The spec creates a new section with a unique, timestamp-suffixed handle to
 * avoid touching the committed kitchen-sink-free.yaml fixture.  afterEach
 * deletes the written YAML via fs.unlinkSync, keeping git status clean.
 *
 * Carry-forward prerequisite: the on-disk assertion in Layer 2 requires
 * SEK_E2E_FIXTURES_PATH to reach the PHP-FPM container AND for that path to
 * be accessible (volume-mounted) inside the container.  As of Phase 3 the env-
 * var propagation chain is wired (docker-compose + pool conf), but the host-
 * side absolute path is not mounted into the container.  See
 * handoffs/generator-result-1.md Deviations for the escalation detail.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import fs from 'node:fs';
import path from 'node:path';

const FIXTURES_SECTIONS_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/sections',
);

test.describe('spot-check-section-yaml-save (free)', () => {
  // Unique handle per spec run — prevents fixture collision across parallel runs.
  let handle: string;
  let yamlPath: string;

  test.beforeEach(() => {
    handle = `spot-check-free-${Date.now()}`;
    yamlPath = path.join(FIXTURES_SECTIONS_DIR, `${handle}.yaml`);
  });

  test.afterEach(() => {
    // Clean up: remove the written YAML so git status stays clean.
    // Tolerates ENOENT (spec may have failed before writing the file).
    try {
      if (fs.existsSync(yamlPath)) {
        fs.unlinkSync(yamlPath);
      }
    } catch {
      // Intentionally swallowed — teardown must not shadow the test failure.
    }
  });

  test('saves section YAML and writes expected fields to disk (free)', async ({
    admin,
    page,
  }) => {
    // ── Layer 1: UI ──────────────────────────────────────────────────────────
    // Navigate to the Create New Section page.
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=section&action=create',
    );

    // Fill the standard section metadata fields.
    await page.getByLabel('Label').fill('Spot Check Free');
    await page.getByLabel('Handle').fill(handle);
    await page.getByLabel('Template Path').fill(`blocks.${handle}`);
    await page.getByLabel('Category').fill('content');

    // Fill the _filePath field so the PHP handler knows where to write.
    // The label is "File Path" per AdminPages.php renderEditorPage.
    await page.getByLabel('File Path').fill(`${handle}.yaml`);

    // Submit the form.
    await page.getByRole('button', { name: 'Save Config' }).click();

    // After a successful save the handler redirects to the Sections list page
    // with ?notice=saved.  The admin-notice text is "Config saved successfully."
    await expect(
      page.getByText('Config saved successfully.'),
    ).toBeVisible();

    // ── Layer 2: On-disk YAML ────────────────────────────────────────────────
    // ConfigLoader writes to SEKEDITOR_E2E_FIXTURES_DIR/sections/<handle>.yaml when
    // the mu-plugin's sekeditor/theme_directory filter is active.
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml).toContain(`handle: ${handle}`);
    expect(yaml).toMatch(/label: '?Spot Check Free'?/);
    expect(yaml).toContain('category: content');
  });
});
