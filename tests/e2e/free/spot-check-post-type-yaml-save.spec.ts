/**
 * Spot-check: config-editor saves valid post-type YAML (free build).
 *
 * Multi-layer assertion: UI action → on-disk YAML → REST meta (Layer 3 optional).
 *
 * Uses a throwaway filename to avoid touching the committed sek_e2e_test.yaml.
 * afterEach deletes the written YAML via fs.unlinkSync.
 *
 * Carry-forward prerequisite: requires SEK_E2E_FIXTURES_PATH to be accessible
 * inside the PHP-FPM container — see handoffs/generator-result-1.md Deviations.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import fs from 'node:fs';
import path from 'node:path';

const FIXTURES_POST_TYPES_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/post-types',
);

test.describe('spot-check-post-type-yaml-save (free)', () => {
  let fileName: string;
  let yamlPath: string;

  test.beforeEach(() => {
    // Use a timestamp-scoped filename distinct from the committed fixture.
    fileName = `spot-check-pt-free-${Date.now()}.yaml`;
    yamlPath = path.join(FIXTURES_POST_TYPES_DIR, fileName);
  });

  test.afterEach(() => {
    try {
      if (fs.existsSync(yamlPath)) {
        fs.unlinkSync(yamlPath);
      }
    } catch {
      // Intentionally swallowed.
    }
  });

  test('saves post-type YAML and writes expected structure to disk (free)', async ({
    admin,
    page,
  }) => {
    // ── Layer 1: UI ──────────────────────────────────────────────────────────
    // Navigate to the Create New Content Type page.
    await admin.visitAdminPage(
      'admin.php',
      'page=sekeditor-config-edit&type=content-type&action=create',
    );

    // The content-type editor exposes File Path (the _filePath handle) and
    // top-level scalar fields (Enable Preview switch, Preview Debounce number).
    // Fill the file path so ConfigFileManager writes to the correct location.
    await page.getByLabel('File Path').fill(fileName);

    await page.getByRole('button', { name: 'Save Config' }).click();

    // After a successful save the handler redirects to sekeditor-config-content-types
    // with ?notice=saved.
    await expect(
      page.getByText('Config saved successfully.'),
    ).toBeVisible();

    // ── Layer 2: On-disk YAML ────────────────────────────────────────────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    // The YAML is produced by ConfigTransformer::editorToConfig; for a content-
    // type created with no fields, it should be a valid (possibly empty) document
    // with no PHP-error residue.  We assert that the file is non-empty and does
    // not contain a PHP error trace.
    expect(yaml.length).toBeGreaterThan(0);
    expect(yaml).not.toContain('Fatal error');
    expect(yaml).not.toContain('Warning:');
    // Structural assertion: editorToConfig always emits a top-level `fields:`
    // key for content-type configs (even when empty).  Asserting on the key's
    // presence aligns the post-type Layer-2 assertion with the section-spec
    // standard (handle/label/category) — verifies the transformer produced
    // valid editor-shape YAML rather than raw PHP fallthrough.  Phase 6
    // review-fix L1.
    expect(yaml).toMatch(/^fields:/m);
  });
});
