# Verification Procedure — cef-8-4

Runbook for verifying the Arc-B config-editor-authored fixture (kitchen-sink-arc-b) round-trips cleanly through content-edit → save → render. Mirrors cef-7-7's procedure in shape, adapted to Arc B.

## Repository-specific paths

- **Arc-B fixture** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` (READ-ONLY; do NOT modify)
- **Arc-A fixture** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` (READ-ONLY; comparison reference)
- **Blade consumer** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (READ-ONLY)
- **New-page URL** — `https://<domain>/wp/wp-admin/post-new.php?post_type=page` (from `.claude/config/commands.json`)
- **Admin Pages list** — `https://<domain>/wp/wp-admin/edit.php?post_type=page`
- **Login flow** — `.claude/config/commands.json` → `browser-testing.wp-login-flow`
- **WP-CLI host command** — `docker compose exec php-cli wp --allow-root post meta get <id> _wce_data` (from WordPress container; confirm Docker up first)

## Step 0 — Prerequisites

1. `git status` shows a clean working tree.
2. Docker running — `make ps`; if not, `make up` then `make isAccessible`.
3. `kitchen-sink-arc-b.yaml` exists on disk — confirm with `ls site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`. If missing, STOP and surface — cef-8-3 did not complete.
4. `kitchen-sink.yaml` matches HEAD — `git diff kitchen-sink.yaml` is empty.
5. Read cef-8-3's `arc-b-authoring-notes.md`. Note which fields were blocked (absent from the Arc-B fixture) and which bugs were surfaced. These inform your per-field verdicts.
6. Read cef-7-7's `verification-pass.md`. Its Per-field render results table is your comparison baseline.
7. Confirm the `kitchen-sink-arc-b` section is reachable (either auto-discovered or via main.yaml registration per cef-8-3's decision). If not reachable in the Gutenberg section picker, STOP and surface — the registration path is broken.
8. Record assertions in the deliverable's Method section (clean working tree, Docker up, fixture exists, baseline read).

## Step 1 — URL verification

Per `spec-assumed-URL-verification`:

- Navigate to `wordpress.login-url` in `agent-browser open` — confirm WP login form renders
- Navigate to `wordpress.new-page-url` after login — confirm Gutenberg editor with WCE integration active

If either fails to resolve as expected, STOP and record the URL failure before doing anything else.

## Step 2 — Author a content page

1. `agent-browser set viewport 1280 900`.
2. Login via `wp-login-flow` using `wordpress.credentials`.
3. Navigate to `wordpress.new-page-url`.
4. Gutenberg opens. Set the page title to `cef-8-4 Arc-B Verification`.
5. Insert the kitchen-sink-arc-b section via the WCE section picker / block inserter. `snapshot -i` to capture the inserted section's form.
6. Screenshot: `handoffs/screenshots/01-page-created.png`.

Record the post ID after creation (you will need it for `wp post meta get`). You can extract from the URL after the first save draft, or use the admin Pages list.

## Step 3 — Populate every field with deterministic test values

Derive the field list from `kitchen-sink-arc-b.yaml`. For each field:

- Use a deterministic test value distinct from Arc-A's test values where possible (e.g., Arc A used "Phase Seven Text Value"; Arc B uses "Phase Eight Text Value"). This lets the diff between cef-7-7 and cef-8-4 stored shapes be visually obvious.
- Recommended test values (inspired by cef-7-7's `test-values.md`):
  - Text variants: short deterministic strings with Arc-B distinguisher
  - Select/radio/button-group: a distinct choice from Arc A's if applicable
  - Multi-value: 2+ selected (array shape exercise)
  - Media (image, file, gallery): reuse any attachments already in the Media Library (read from the attachment ID)
  - Date/time/datetime/range: deterministic values with explicit choices
  - Compound (link, address, block-padding, tabs, repeater, children, sections): populate enough sub-keys to exercise the compound storage
  - Maps-dependent (address, map, location): note as Untestable if Maps API is not configured; document in verdicts

For the `hidden` field (`sectionId`): the stored value should be `kitchen-sink-arc-b-section-id` (or whatever cef-8-3's authoring set as the `value:` key). This is the Arc-B equivalent of cef-7-7's HEADLINE — the `value:` key must propagate from YAML to storage.

Screenshot after all fields populated: `handoffs/screenshots/02-fields-populated.png`.

## Step 4 — Save via Gutenberg Publish

1. `snapshot -i` to confirm form state.
2. Click Publish / Save via `@ref` (not label text).
3. Wait for the success notice. `snapshot -i` again to confirm.
4. Screenshot: `handoffs/screenshots/03-save-success.png`.

If save fails, record as a Blocker finding immediately, screenshot the error, and proceed to storage verification (WP-CLI) to understand partial state. Arc-B may have a save-path defect Arc A did not.

## Step 5 — Verify stored shape (WP-CLI)

Per cef-7-7 precedent, run:

```bash
docker compose exec php-cli wp --allow-root post meta get <post-id> _wce_data
```

Capture the full JSON. For each field handle, extract the stored value. This is the authoritative storage-layer evidence.

Compare field-by-field against cef-7-7's stored shape (cef-7-7's verification-pass.md contains the full Arc-A stored JSON in its Stored Data section). Note:
- Same shape → consistent
- Different shape (e.g., Arc A stored `[...]` and Arc B stored `"..."`) → Regression or Arc-B quirk
- Missing in Arc B → Authoring blocked / save-path dropped

## Step 6 — Render the public page and verify DOM

1. Navigate to the published page's public URL (visible in the Publish success notice or from the Pages list).
2. `snapshot -i` to capture DOM state.
3. For each field, verify the Blade consumer rendered the expected value. Since cef-8-3 reused `kitchen-sink.blade.php`, the DOM structure should match what cef-7-7 observed for Arc A.
4. Screenshot: `handoffs/screenshots/04-rendered-page.png`.

If the page 500s, apply the `browser-crash-fallback-via-analysis` lesson:
- Record the crash as a Blocker finding (file:line from the error page if available)
- Fall back to storage-layer verification (Step 5) as authoritative evidence
- Per-field verdicts classified as storage-layer-pass or storage-layer-fail with DOM-blocked notation
- Take the error-page screenshot: `handoffs/screenshots/04-rendered-page-error.png`

## Step 7 — Per-field verdict table

For each field in kitchen-sink-arc-b.yaml, record:

| Handle | Type | cef-7-7 verdict | cef-8-4 verdict | Change? | Notes |
|---|---|---|---|---|---|

Verdicts follow cef-7-7's convention:
- **pass** — stored shape correct + DOM render correct (or storage-only if DOM-blocked)
- **fail-save** — stored shape incorrect
- **fail-render** — stored shape correct, DOM render incorrect
- **partial** — works with caveats (e.g., timezone artifact, input-method artifact)
- **blocked** — not verifiable (e.g., Maps API missing)
- **not-tested** — deliberately excluded

**Change?** column:
- `no change` — same verdict as cef-7-7
- `FIXED` — cef-7-7 failed, cef-8-4 passes (unusual — Arc B should not improve over Arc A mechanically; if observed, note as curious)
- `REGRESSED` — cef-7-7 passed, cef-8-4 failed (most important finding class — config-editor-specific)
- `NEW FINDING` — cef-8-4 failed, cef-7-7 did not test this handle (happens if cef-8-3 populated a new common-options scenario)

## Step 8 — Group findings by severity in the deliverable

- **Blocker** — renders 500, save fails, must-pass field broken
- **Regression** — cef-7-7 passed, cef-8-4 failed
- **New bug** — failure on an Arc-B-specific scenario
- **Arc-B-specific quirk** — minor artifact, non-blocking

Each finding gets a numbered entry (F-1, F-2, …) with symptom, suspected source, screenshot, suspected fix shape, complexity estimate.

## Step 9 — Trash the test page

Per cef-7-7 precedent:
1. Navigate to the admin Pages list.
2. Move the test page to Trash (not permanent delete). Audit trail preserved.
3. Screenshot: `handoffs/screenshots/05-page-trashed.png` (showing the page in the Trash view).

## Step 10 — Close browser

`agent-browser close`.

## Step 11 — Verify scope containment

```bash
git status
git diff site/web/app/themes/sage/resources/views/blocks/
git diff site/web/app/plugins/wp-component-editor/
git diff src/
```

Only allowed modifications:
- `handoffs/arc-b-verification.md` (NEW)
- `handoffs/screenshots/*.png` (NEW)
- `handoffs/generator-result.md`, `handoffs/process-reflection-generator.md`

If anything else modified, STOP and investigate.

## Step 12 — Write the deliverable

Follow `generator/deliverable-structure.md`. Method section must assert:
- Clean working tree at start
- Docker up
- cef-8-3 authoring-notes and cef-7-7 baseline read at start
- Login URL + new-page URL verified
- Test page moved to Trash at end
- kitchen-sink-arc-b.yaml unchanged (git diff empty)
- kitchen-sink.yaml + kitchen-sink.blade.php unchanged

## Step 13 — Self-check before handoff

- Deliverable exists, has every required section
- Per-field verdict table has exactly as many rows as fields in kitchen-sink-arc-b.yaml
- Every Blocker / Regression / New-bug has a finding entry with suspected source + complexity estimate
- Recommendations-for-cef-8-5+ section aggregates complexity + gives spec-closure verdict
- Arc-B vs Arc-A parity assessment is stated explicitly
- `git status` clean except allowed files
