# Browser Procedure — cef-7-3: Render-Fidelity Validation

This procedure drives a browser-based mutation (page authoring → save → render) and produces a single named deliverable: `tasks/cef-7-3/handoffs/render-fidelity-findings.md`. It is derived from the canonical `audit-procedure-template.md` snapshot → mutate → diff → categorise → restore shape, but tuned for the WordPress block authoring + render path rather than file diff.

## Repository-specific paths and config (verify at runtime)

- **WordPress site config**: `.claude/config/commands.json` keys: `wordpress.domain`, `wordpress.login-url`, `wordpress.admin-url`, `wordpress.new-page-url`, `wordpress.credentials`, `browser-testing.wp-login-flow`
- **Kitchen-sink section YAML**: `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` (372 lines; the canonical source for field handles, types, and `options:` declarations)
- **Kitchen-sink Blade**: `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (renders each field in `<div class="ks-field" data-handle="HANDLE">` and the section container `<div>` carries `data-section-id="{{ $data['sectionId'] ?? '' }}"`)
- **Predecessor handoff**: `tasks/cef-7-2/handoffs/generator-result-1.md` — read at runtime per `handoff-runtime-read` (especially the storage-shape notes for compound fields and tabs)
- **Test values dictionary**: `generator/test-values.md` (in this task folder) — deterministic value per field handle
- **Docker preflight**: `make ps` / `make up` / `make isAccessible` per `commands.json` `wordpress.docker-status` / `docker-start` / `site-check`

## Step 0 — Prerequisites and URL Verification

1. `git status` shows a clean working tree. If uncommitted changes exist, surface to the human — you do not want to contaminate the validation with unrelated edits.
2. Run `make ps` (`wordpress.docker-status`). If containers are not running, run `make up` (`wordpress.docker-start`) and wait. Run `make isAccessible` (`site-check`) to confirm the site responds.
3. **Verify URLs before authoring scenarios** (per the `spec-assumed-URL-verification` lesson — a URL that silently resolves to a fallback handler can mask test failures invisibly):
   - `wordpress.login-url` resolves to a login page (look for the WP login form)
   - `wordpress.new-page-url` resolves to the page editor (look for the WP editor toolbar / Gutenberg)
   - The kitchen-sink section appears in the wce-config picker AT main.yaml's `content` sections list — confirm by navigating to the new-page-url and inspecting the section picker (or by reading the latest committed `main.yaml` to confirm `kitchen-sink` is in the `sections:` list)
4. The deliverable file path is `tasks/cef-7-3/handoffs/render-fidelity-findings.md` and does not yet exist.

Record the working-tree-cleanliness assertion AND the URL-verification results in the deliverable's Method section.

## Step 1 — Browser Session Setup

1. `agent-browser --help` — refresh CLI knowledge.
2. `agent-browser set viewport 1280 900` — avoid overlay clipping.
3. `agent-browser open <wordpress.login-url>` — open the WP login page.
4. `agent-browser snapshot -i` — capture form refs.
5. Fill credentials using `@ref` values from the snapshot (`wordpress.credentials.username`, `wordpress.credentials.password`). Submit.
6. Confirm login by snapshotting the post-login page (should be the wp-admin dashboard).

## Step 2 — Create Test Page

1. Navigate directly to the new-page-url: `agent-browser navigate <wordpress.new-page-url>`. Do NOT click through admin menus.
2. Wait for the page editor to load. `snapshot -i` to confirm Gutenberg / the page editor is present.
3. Set the page title to `Phase 7 Kitchen-Sink Test`. Use `@ref` for the title input.
4. Find the section picker (the kitchen-sink section is declared inside `main.yaml`'s `content` sections field). Locate `kitchen-sink` and add it to the page.
5. Take a checkpoint screenshot to `tasks/cef-7-3/handoffs/screenshots/01-page-created.png` (create the directory first via `mkdir -p`).

## Step 3 — Populate Fields

Read `generator/test-values.md` for the deterministic per-field values. For each user-editable field in `kitchen-sink.yaml`, populate the corresponding input in the WP editor with the dictionary value.

**Order matters less than completeness.** Populate scalar fields first, then selection fields, then dates, then media, then compound fields, then containers (tabs, repeater, children).

**Per-field interaction patterns:**

- **Scalars**: `agent-browser fill @ref "<value>"`.
- **Select / radio / button-group / Radix dropdowns**: `click @comboboxRef` → `snapshot -i` → `click @optionRef` (the React combobox three-step pattern from CLAUDE.md / the evaluator template).
- **Checkbox / multi-select**: tick each checkbox individually, snapshot between if needed.
- **Switch**: click the toggle, snapshot to confirm state.
- **Color picker**: depending on the picker UI, may accept a hex input directly or require swatch selection.
- **Date / time pickers**: each has its own UI; type into the input if accepted, otherwise click through the picker calendar.
- **Range slider**: drag or fill the underlying input — record the actual final value.
- **Icon picker**: click → snapshot → click option ref.
- **Image / file / gallery**: click "Add Media" or equivalent → pick from library → confirm. Record attachment IDs.
- **Compound fields (link / address / map / location / block-padding)**:
  - `link`: switch to `url` type, fill URL and label.
  - `address` / `location`: requires Google Maps API. Type the search query, wait for autocomplete, click the first suggestion. If Maps isn't configured, mark these as `blocked` and record reason in the deliverable.
  - `map`: click the map at any visible point, or accept the default centre. Capture the lat/lng.
  - `block-padding`: should already have defaults from the YAML's `defaults:` declaration; verify via snapshot.
- **Repeater**: add 2 rows by clicking "Add" twice, then fill each row's sub-fields.
- **Tabs**: click each tab in turn (`Tab One`, `Tab Two`), populate the inner fields, snapshot between tab switches because refs invalidate after layout shift.
- **Sections**: pick `cta-1` from the section picker.
- **Children**: add 2 child instances (each is a `child-item` inline section); for each, fill `itemTitle`, `itemDescription`, `itemImage`.

**Re-snapshot discipline**: after any scroll, tab switch, or expand-collapse sequence, re-snapshot before clicking or filling. Refs invalidate after layout shift.

Take a checkpoint screenshot after field population is complete: `tasks/cef-7-3/handoffs/screenshots/02-fields-populated.png`.

## Step 4 — Save the Page

1. Locate the `Update` (or `Publish`) button via `@ref` from the latest snapshot. Do NOT use label text.
2. Click the save button.
3. Wait for the success notice. `snapshot -i` and confirm the notice is present.
4. If the notice indicates an error, STOP. Take an error screenshot. Capture the error message verbatim. Record as a `fail-save` for the entire validation — do not proceed to render verification because the save did not complete.
5. Take a checkpoint screenshot: `tasks/cef-7-3/handoffs/screenshots/03-save-success.png`.
6. Capture the page's permalink/URL from the post-save UI — this is the public-facing URL needed for Step 5.

## Step 5 — Render Verification

1. `agent-browser navigate <permalink-from-step-4>` — open the public-facing page (no login required, but if the page is in draft you may need to use the preview URL).
2. Wait for the page to render. `snapshot -i` to capture the rendered DOM.
3. Take a full-page screenshot: `tasks/cef-7-3/handoffs/screenshots/04-rendered-page.png`.
4. **Headline test**: locate the section container `<div class="section_kitchen_sink">` and read its `data-section-id` attribute. Expected: `kitchen-sink-section-id`. Compare and record the verdict for the `sectionId` (hidden) field.
5. **Per-field verification**: for each populated field, locate `[data-handle="HANDLE"]` in the rendered DOM and extract the value (typically inside a `<pre>` element for scalars, an iterated structure for compound fields). Compare to the test-values dictionary value.

**Per-field verdict rubric**:
- `pass` — rendered value matches authored value (modulo expected formatting differences like number-to-string coercion, or compound-field unpacking)
- `fail-render` — field has authored value but rendered value is empty, missing, or wrong shape (e.g., `[object Object]`)
- `fail-save` — the save round-trip lost the value entirely (no value reaches the rendered output)
- `partial` — some sub-keys render correctly, others don't (compound fields with mixed unpacking)
- `blocked` — could not validate (e.g., Maps API not configured for `address`/`location`/`map`)
- `not-tested` — deliberately excluded (the four WP relational types)

For each finding, capture: handle, type, authored value, rendered value (or "EMPTY"), verdict, suspected source location if not pass (cite by file or stable marker — avoid speculative line numbers).

## Step 6 — Cleanup

1. Navigate to the WordPress page list and move the test page to Trash. Do NOT permanently delete — leave in Trash for the human to inspect and re-run if needed.
2. Take a confirmation screenshot: `tasks/cef-7-3/handoffs/screenshots/05-page-trashed.png`.
3. `agent-browser close`.
4. Run `git status`. The only modified or new files reported should be the deliverable, the screenshots directory, and task-folder bookkeeping (handoff results, process reflections). NO source file, fixture, template, or config should appear. If anything else does, STOP and surface to the human — do not silently `git checkout`.

## Step 7 — Compose the Deliverable

Write `tasks/cef-7-3/handoffs/render-fidelity-findings.md` with this structure:

```markdown
# Render-Fidelity Findings — cef-7-3

**Validation date**: [YYYY-MM-DD]
**Validator**: cef-7-3 generator
**Working tree at start**: clean (recorded from Step 0)
**URL verification**: <login-url>, <new-page-url>, <kitchen-sink registered in main.yaml> — all confirmed
**Test page**: title `Phase 7 Kitchen-Sink Test`, ID [N], permalink [URL], moved to Trash
**Method**: WordPress browser scenario via agent-browser. Authored a new page, inserted the kitchen-sink section, populated every user-editable field with deterministic test values from `generator/test-values.md`, saved via Update, navigated to the rendered page, captured the rendered DOM, compared per-field values against authored values. No source file mutated. Kitchen-sink fixture untouched (only the test-page content changed; page now in Trash).

## Summary

- **N** field types validated end-to-end
- **M** pass
- **K** fail-render
- **L** fail-save
- **J** partial
- **I** blocked
- **F** not-tested (deliberate exclusion: post-object, taxonomy, user, menu)
- **Headline test**: `sectionId` (hidden) → [PASS | FAIL] — rendered `data-section-id` was `[actual]` vs expected `kitchen-sink-section-id`

## Per-Field Findings

| Handle | Type | Authored | Rendered | Verdict | Suspected source location | Notes |
|---|---|---|---|---|---|---|
| sectionId | hidden | kitchen-sink-section-id (config-set) | [actual] | [verdict] | ConfigTransformer.php case 'hidden': | HEADLINE TEST |
| ksText | text | Phase Seven Text Value | [actual] | [verdict] | — | |
| ... | | | | | | |

(One row per authored field. Sort by category: hidden first, then by appearance order in kitchen-sink.yaml.)

## Hidden Field — Result Detail

[1–3 paragraphs documenting the hidden-field test specifically. Include the actual `data-section-id` attribute value, the actual `<pre>` content under `[data-handle="sectionId"]`, and any DOM-level evidence. If the test passed, this confirms the cef-4-3 implementation closes end-to-end. If it failed, cite the suspected source location (ConfigTransformer.php's hidden-field load/save paths, or the Blade's accessor) and note that a downstream cef-7-fix-N task should target the gap.]

## Recommendations for cef-7-fix-N (if any failures)

[For each non-pass row above, recommend a fix task shape: scope (which file), suspected root cause (load path / save path / Blade accessor / reconciliation), and complexity (15min / 30min / 1hr / 2hr). One recommended task per root-cause cluster, NOT one per failed field — group by cause. If all fields passed, this section says "No fix tasks required. All field types round-trip end-to-end."]

## Out-of-scope observations

[Anything noticed during the validation that is NOT within scope but a human should know about. Examples: an unexpected JS error in the editor that didn't block authoring; a Blade rendering choice that surprised you (e.g., wysiwyg HTML stripped a tag); a sub-section render path discovered. Do NOT fix any of these. Document them.]
```

## Step 8 — Self-check before handoff

Before writing your generator-result handoff:

- The deliverable file exists at `tasks/cef-7-3/handoffs/render-fidelity-findings.md` and is non-empty.
- Per-field findings table has one row per authored field (≥35 rows, modulo the four deliberate exclusions and `section-picker` internal-only).
- Hidden Field result detail section is present.
- Summary counts match per-field row verdicts.
- Test page was moved to Trash (recorded in Method section).
- `git status` reports only the deliverable, screenshots, and task-folder bookkeeping — no source files modified.

If any check fails, fix only the deliverable. Never edit source code to make a check pass — `out-of-scope-validation` and the no-fix discipline apply throughout.

## Out of scope (do NOT do)

- Fixing any field type that fails round-trip — log as a finding, NOT a fix. Fixes belong to cef-7-fix-N tasks downstream.
- Fixing any pre-existing drift you notice (cef-7-1 already documented out-of-scope observations like cta.yaml/hero.yaml field-template drift, showcase.yaml's missing Blade, sections.yaml's common-options gap). Log under "Out-of-scope observations" if relevant.
- Modifying the kitchen-sink fixture (`kitchen-sink.yaml`, `kitchen-sink.blade.php`, `main.yaml`) — these are committed artefacts; mutating them is a fixture-isolation violation. The page being authored (`Phase 7 Kitchen-Sink Test`) is the test bed.
- Permanently deleting the test page — leave in Trash so the human can re-run for debugging.
