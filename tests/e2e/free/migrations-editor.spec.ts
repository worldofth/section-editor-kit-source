/**
 * Migrations editor surface — config editor round-trip (free build).
 *
 * Validates AC-5: the migrations editor surface is authorable in both the
 * section config editor and the content-type config editor.
 *
 * Multi-layer assertion shape (playwright-spec-multi-layer-assertion-shape,
 * weight 4):
 *
 *   Layer 1 (UI)      — migrations repeater is visible; rules are editable.
 *   Layer 2 (on-disk) — saved YAML contains the expected `migrations:` key
 *                       shape; `_id` is NOT present in the saved file.
 *
 * Fixture isolation (fixture-isolation-for-round-trip-tests, weight 5):
 *
 *   Each test clones a minimal section/post-type YAML to a throwaway path in
 *   `tests/e2e/fixtures/{sections,post-types}/` (inside the host filesystem,
 *   which is volume-mounted into the PHP-FPM container).  afterEach deletes the
 *   file.  Committed fixtures (kitchen-sink-free.yaml, sek_e2e_test.yaml) are
 *   never mutated.
 *
 * Bundle rebuild precondition (bundle-rebuild-precondition-for-typescript-
 * regressions, weight 5): run `npm run build:free` before dispatching this
 * spec so the compiled bundle reflects the new migration-path field type.
 *
 * Radix Select interaction (PathPickerDropdown uses Radix Select):
 *   1. Click the SelectTrigger (combobox role).
 *   2. Await the option to become visible.
 *   3. Click the option.
 *   NEVER use userEvent.selectOptions / page.selectOption on a Radix dropdown.
 *
 * DnD-kit accessible-name hazard (dnd-kit-accessible-name-scope-hazard,
 * weight 3): drag handles use aria-label `Drag entry N`; we target them via
 * getByRole('button', { name: /Drag entry/ }) scoped inside the entry row,
 * NOT by accessible name on the outer sortable wrapper.
 *
 * Accordion: the migrations repeater is NOT inside an AccordionContent at the
 * top-level config-editor view — TopLevelFields renders fields directly.  No
 * accordion expansion is needed before asserting on migrations rows.
 */

import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Fixture directories (host-side paths; volume-mounted into PHP-FPM container)
// ---------------------------------------------------------------------------

const FIXTURES_SECTIONS_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/sections',
);
const FIXTURES_POST_TYPES_DIR = path.resolve(
  process.cwd(),
  'tests/e2e/fixtures/post-types',
);

// ---------------------------------------------------------------------------
// Minimal seed YAML content
// A section with two primitive fields so usePathOptions produces at least
// two destination options in the PathPickerDropdown.
// ---------------------------------------------------------------------------

const SEED_SECTION_YAML = `label: Migrations Test Section
handle: migrations-test-placeholder
templatePath: blocks.migrations-test-placeholder
category: content
fields:
  - label: Heading
    handle: heading
    type: text
  - label: Body
    handle: body
    type: textarea
`;

const SEED_POST_TYPE_YAML = `fields:
  - label: Title
    handle: title
    type: text
  - label: Subtitle
    handle: subtitle
    type: text
`;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function createSectionFixture(): { fileName: string; yamlPath: string } {
  const fileName = `migrations-test-section-${Date.now()}.yaml`;
  const yamlPath = path.join(FIXTURES_SECTIONS_DIR, fileName);
  fs.writeFileSync(yamlPath, SEED_SECTION_YAML, 'utf-8');
  return { fileName, yamlPath };
}

function createPostTypeFixture(): { fileName: string; yamlPath: string } {
  const fileName = `migrations-test-pt-${Date.now()}.yaml`;
  const yamlPath = path.join(FIXTURES_POST_TYPES_DIR, fileName);
  fs.writeFileSync(yamlPath, SEED_POST_TYPE_YAML, 'utf-8');
  return { fileName, yamlPath };
}

function cleanupFixture(yamlPath: string): void {
  try {
    if (fs.existsSync(yamlPath)) {
      fs.unlinkSync(yamlPath);
    }
  } catch {
    // Intentionally swallowed — teardown must not shadow the test failure.
  }
}

// ---------------------------------------------------------------------------
// Scenario 1: Round-trip happy path (section editor)
// ---------------------------------------------------------------------------

test('section editor: add migration rule, save, and read back YAML (Layer 2)', async ({
  admin,
  page,
}) => {
  const { fileName, yamlPath } = createSectionFixture();

  try {
    // Navigate to the section config editor for the cloned fixture.
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );

    // Wait for the React editor to mount — the Migrations repeater's "Add
    // entry" button is React-rendered.  The PHP submit input uses
    // `<input type="submit">` not `<button type="submit">`, so CSS selector
    // `button[type="submit"]` never matches; use the ARIA-role wait instead.
    const addBtn = page.getByRole('button', { name: 'Add entry' });
    await addBtn.waitFor({ state: 'visible', timeout: 30_000 });
    await addBtn.click();

    // ── Fill "From" field (plain text input for the first sub-field) ────────
    // Entry 1 is now visible with a "From" text field.
    const fromInput = page.getByLabel('From');
    await fromInput.fill('heading');

    // ── Select "To" via Radix Select (three-step interaction pattern) ───────
    // "Delete" switch defaults to off → "To" picker should be visible.
    const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
    await toTrigger.click();
    // Wait for the dropdown option to appear.
    const bodyOption = page.getByRole('option', { name: 'body' });
    await bodyOption.waitFor({ state: 'visible', timeout: 10_000 });
    await bodyOption.click();

    // ── Save ────────────────────────────────────────────────────────────────
    await page.getByRole('button', { name: 'Save Config' }).click();

    // Layer 1: success notice after save.
    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2: read back the YAML from disk ────────────────────────────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');

    // migrations key must be present.
    expect(yaml).toContain('migrations:');
    // Rule shape: from + to present, _id absent.
    expect(yaml).toContain('from: heading');
    expect(yaml).toContain('to: body');
    expect(yaml).not.toContain('_id');
    // Structural assertion: from/to and not delete: true.
    expect(yaml).not.toMatch(/delete:\s*true/);

    // ── Layer 3: reload and confirm UI reflects saved rule ───────────────────
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );
    await page.getByLabel('From').waitFor({ state: 'visible', timeout: 30_000 });
    await expect(page.getByLabel('From')).toHaveValue('heading');
    await expect(page.getByRole('combobox', { name: 'Migration destination path' })).toHaveText('body');
  } finally {
    cleanupFixture(yamlPath);
  }
});

// ---------------------------------------------------------------------------
// Scenario 2: Round-trip happy path (content-type editor)
// ---------------------------------------------------------------------------

test('content-type editor: add migration rule, save, and read back YAML (Layer 2)', async ({
  admin,
  page,
}) => {
  const { fileName, yamlPath } = createPostTypeFixture();

  try {
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=content-type&path=${fileName}`,
    );

    // Wait for React to mount (same ARIA-role pattern as Scenario 1).
    const addBtn = page.getByRole('button', { name: 'Add entry' });
    await addBtn.waitFor({ state: 'visible', timeout: 30_000 });
    await addBtn.click();

    const fromInput = page.getByLabel('From');
    await fromInput.fill('title');

    const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
    await toTrigger.click();
    const subtitleOption = page.getByRole('option', { name: 'subtitle' });
    await subtitleOption.waitFor({ state: 'visible', timeout: 10_000 });
    await subtitleOption.click();

    await page.getByRole('button', { name: 'Save Config' }).click();

    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2 ──────────────────────────────────────────────────────────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml).toContain('migrations:');
    expect(yaml).toContain('from: title');
    expect(yaml).toContain('to: subtitle');
    expect(yaml).not.toContain('_id');

    // ── Layer 3: reload and confirm UI reflects saved rule ───────────────────
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=content-type&path=${fileName}`,
    );
    await page.getByLabel('From').waitFor({ state: 'visible', timeout: 30_000 });
    await expect(page.getByLabel('From')).toHaveValue('title');
    await expect(page.getByRole('combobox', { name: 'Migration destination path' })).toHaveText('subtitle');
  } finally {
    cleanupFixture(yamlPath);
  }
});

// ---------------------------------------------------------------------------
// Scenario 3: Delete-rule shape (delete: true, no `to` key)
// ---------------------------------------------------------------------------

test('section editor: delete-rule shape saved correctly (Layer 2)', async ({
  admin,
  page,
}) => {
  const { fileName, yamlPath } = createSectionFixture();

  try {
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );

    // Add a migration rule row (auto-waits for React to mount).
    await page.getByRole('button', { name: 'Add entry' }).waitFor({ state: 'visible', timeout: 30_000 });
    await page.getByRole('button', { name: 'Add entry' }).click();

    // Fill From.
    await page.getByLabel('From').fill('old_field');

    // Verify "To" picker is visible (delete is off by default).
    const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
    await expect(toTrigger).toBeVisible();

    // Toggle Delete switch on.  The switch renders with a label "Delete".
    const deleteSwitch = page.getByLabel('Delete');
    await deleteSwitch.click();

    // "To" picker must now be hidden (showWhen: delete=false).
    await expect(toTrigger).not.toBeVisible();

    // Save.
    await page.getByRole('button', { name: 'Save Config' }).click();
    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2 ──────────────────────────────────────────────────────────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml).toContain('migrations:');
    expect(yaml).toContain('from: old_field');
    expect(yaml).toMatch(/delete:\s*true/);
    // No `to:` key — delete rule has no destination.
    expect(yaml).not.toMatch(/\bto:/);
    expect(yaml).not.toContain('_id');

    // ── Layer 3: reload and confirm delete-rule shape is preserved in UI ─────
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );
    await page.getByLabel('From').waitFor({ state: 'visible', timeout: 30_000 });
    await expect(page.getByLabel('From')).toHaveValue('old_field');
    // Delete switch should be on; "To" combobox should not be visible.
    await expect(page.getByRole('combobox', { name: 'Migration destination path' })).not.toBeVisible();
  } finally {
    cleanupFixture(yamlPath);
  }
});

// ---------------------------------------------------------------------------
// Scenario 4: Reload round-trip — rules persist across save/reload
// ---------------------------------------------------------------------------

test('section editor: saved migration rules reload correctly into editor', async ({
  admin,
  page,
}) => {
  const { fileName, yamlPath } = createSectionFixture();

  try {
    // First visit: add a rule and save.
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );
    // Wait for React to mount (Add entry = React-rendered repeater button).
    await page.getByRole('button', { name: 'Add entry' }).waitFor({ state: 'visible', timeout: 30_000 });
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByLabel('From').fill('heading');

    const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
    await toTrigger.click();
    const bodyOption = page.getByRole('option', { name: 'body' });
    await bodyOption.waitFor({ state: 'visible', timeout: 10_000 });
    await bodyOption.click();

    await page.getByRole('button', { name: 'Save Config' }).click();
    await expect(page.getByText('Config saved successfully.')).toBeVisible();

    // ── Layer 2: verify disk state ────────────────────────────────────────────
    expect(fs.existsSync(yamlPath)).toBe(true);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    expect(yaml).toContain('migrations:');
    expect(yaml).toContain('from: heading');
    expect(yaml).toContain('to: body');
    expect(yaml).not.toContain('_id');

    // ── Reload and confirm UI reflects saved rule ────────────────────────────
    await admin.visitAdminPage(
      'admin.php',
      `page=sekeditor-config-edit&type=section&path=${fileName}`,
    );
    // Wait for React to re-mount after navigation.
    await page.getByLabel('From').waitFor({ state: 'visible', timeout: 30_000 });

    // The From field should still contain "heading".
    const fromInput = page.getByLabel('From');
    await expect(fromInput).toHaveValue('heading');

    // The To picker should display the saved destination "body".
    const toDisplay = page.getByRole('combobox', { name: 'Migration destination path' });
    await expect(toDisplay).toHaveText('body');
  } finally {
    cleanupFixture(yamlPath);
  }
});
