# Generator — wpi-6-7: Browser-test CF7 round-trip on premium site

You are a generator running an agent-browser end-to-end validation pass against the live premium docker site. No source code changes. The deliverable is a browser-test-evidence document plus screenshots.

Working directory: `/data/projects/wp-component-editor/`

## What This Task Validates

The Phase 6 acceptance criterion (spec.md line ~252):

> "Premium build only: the `shortcode` field type is registered, the registered-shortcodes REST route returns the expected payload, and the rendered output matches what a hand-authored shortcode of the same shape would produce."

The round-trip exercised: editor authors `shortcode` field → field renders tag picker + attribute editor → user selects `contact-form-7`, fills `id="328"` → save → published frontend renders CF7 form → form is functionally submittable.

This is the closing gate on Phase 6. If it passes, Phase 6 is complete; if it fails, the wpi-6-1 through wpi-6-6 work either has a missing integration (e.g., the field-type picker doesn't list "shortcode" — wpi-6-3 loader regression) or a save-path bug (e.g., the compound `{tag, atts, content?}` value gets serialized wrong — wpi-6-6 component bug) or a render-path bug (e.g., wce_text isn't expanding the shortcode correctly — wpi-6-4 regression).

## Pre-Flight (Before Running Browser Scenarios)

### 1. Build dist:premium

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

The WordPress plugin serves compiled assets from `dist/assets/`. Stale dist is indistinguishable from broken source in browser tests. Per the universal `build-step-before-browser-validation` discipline.

### 2. Docker preflight

```bash
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

### 3. agent-browser CLI reference

```bash
agent-browser --help
```

Get current command syntax.

### 4. Set viewport

```bash
agent-browser set viewport 1280 900
```

Modal/overlay-friendly viewport per `evaluator/prompt.md` Phase 2 patterns.

### 5. Screenshots directory

```bash
mkdir -p /data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/
```

All screenshots saved with explicit absolute paths to this directory.

## Fixture Provisioning

### Confirm CF7 form 328 still exists on premium

```bash
docker exec wce_premium_php_cli wp post list --post_type=wpcf7_contact_form --fields=ID,post_title --url=https://wp-component-editor.dev.tom-hopkins.com
```

Expected: CF7 form ID 328 is in the list (created during wpi-3-2). If it's not present, create a fresh CF7 form via the admin or via WP-CLI and document the new ID in the handoff.

### Locate or create a section with a shortcode field

The shortcode field type exists in the section editor after wpi-6-6 but no Sage block template uses it yet. **Default to Option A.** Option B is documented as an exotic fallback only.

#### Option A (default — use this) — Add the shortcode field to an existing Sage block

Pick `cta-1` (the simplest Sage block — exercised by Phase 3's fixtures already) and edit its YAML config to add a `shortcode`-typed field alongside the existing text fields. Then save the config, which propagates the new field to existing sections + makes it author-able on new sections.

```bash
ls /data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.yaml
```

Read the file. Add a new entry to the `fields:` array (mirror the existing text field entries' shape):

```yaml
  - label: CTA Shortcode
    handle: cta_shortcode
    type: shortcode
    description: Optional shortcode to render alongside the CTA (e.g., a CF7 contact form).
```

**Do NOT touch the paired `cta-1.blade.php` for this task.** Rendering goes through wpi-6-4's wce_text path which already handles compound values via `wce_compose_shortcode_value`. The Sage template author would add `{!! wce_text($data['cta_shortcode']) !!}` to display the rendered shortcode, but that template-side rendering is OUT of scope for this browser-test task — confirming the saved value reaches the published frontend's `_wce_data` post meta is sufficient; the actual frontend rendering is verified by navigating to the page and inspecting the rendered HTML (the wce_text path runs automatically because the Blade template emits `wce_text(...)` for all text-type fields after wpi-3-2).

If `cta-1.blade.php` does NOT already emit the new `cta_shortcode` field's value (it won't — the template wasn't updated for it), add a single line to render it:

```php
{!! wce_text($data['cta_shortcode'] ?? '') !!}
```

This is a one-line Blade addition specifically for the test fixture. Document both edits (cta-1.yaml + cta-1.blade.php) as a pre-approved deviation in the handoff.

**The YAML + Blade modifications ARE source changes.** Document them as pre-approved deviations (this prompt approves them). Without them, the shortcode field has no place to live + no template to render through, and the round-trip cannot be exercised end-to-end. The deviation framing is necessary precisely because the test fixture requires fixture infrastructure that doesn't exist pre-task.

#### Option B (do NOT use this unless Option A is genuinely blocked) — WP-CLI direct meta-write

ONLY use Option B if you discover Option A is blocked (e.g., `cta-1.yaml` is missing on the docker site, OR the Sage theme is not active on premium). Document the Option A blocker in the handoff before falling back.

If forced to Option B: use WP-CLI to write directly to post meta `_wce_data` with a hand-composed JSON shape including the shortcode field's compound value. This bypasses the editor entirely and tests only the render path (the editor-save round-trip is uncovered). Complexity high; coverage lower than Option A.

**Decision summary**: assume Option A and proceed. Only re-evaluate if you hit a concrete blocker.

### Create the fixture post

```bash
docker exec wce_premium_php_cli wp post create \
  --post_type=page \
  --post_title="WPI-6-7 Fixture: ShortcodeField CF7 Round-Trip" \
  --post_status=publish \
  --url=https://wp-component-editor.dev.tom-hopkins.com
```

Capture the returned post ID. Use it in the browser scenarios below.

The "WPI-6-7 Fixture:" title prefix is the canonical fixture-isolation marker — easy to locate later for cleanup, easy to distinguish from production posts.

## Browser Scenarios

Session lifecycle: `open` → `snapshot -i` → interact via `@ref` → re-snapshot → `screenshot` → `close`.

NEVER pass label text directly to `click` or `fill`. Always use `@ref` values from a fresh snapshot.

### Scenario 1 — ShortcodeField appears in section editor + field-type picker

Login to premium admin:

```
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp-login.php
```

Use credentials from `.context/praxis/config/commands.json` (`wordpress.credentials`). Follow the `wp-login-flow` if defined.

After login, navigate to the section config editor:

```
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp-admin/admin.php?page=wce-config
```

Locate the section you modified (Option A: `cta-1`) or content-type containing the shortcode field. Click into the edit view.

Snapshot the field list. Confirm a field of type "Shortcode" is present (this verifies wpi-6-3's loader picked up wpi-6-4's `shortcode.yaml`).

Open the field-type picker (typically by clicking "Add Field" or similar):

```
agent-browser click @addFieldButtonRef
agent-browser snapshot -i
```

Confirm "Shortcode" appears as an entry in the field-type picker. Screenshot:

```
agent-browser screenshot --path=/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-01-field-type-picker.png
```

**If "Shortcode" is absent from the picker**: this is a Critical finding. Either wpi-6-3 loader didn't merge the premium directory, or wpi-6-4's shortcode.yaml is malformed, or the cached results are stale. Capture the snapshot evidence, STOP browser testing, and report as iteration finding.

### Scenario 2 — Author shortcode field on the fixture post

Navigate to the fixture post's edit screen:

```
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp-admin/post.php?post={FIXTURE_POST_ID}&action=edit
```

Locate the WCE section editor on the page. Add a section of the type containing the shortcode field (e.g., `cta-1` if you used Option A).

Snapshot. Locate the ShortcodeField in the section's field rendering. Take a screenshot showing the field's render in initial-empty state:

```
agent-browser screenshot --path=.../handoffs/screenshots/checkpoint-02-shortcode-field-empty.png
```

Interact with the tag picker. Per the agent-browser memory: React combobox/select widgets do NOT respond to `select @ref value`. Use the three-step pattern:

```
agent-browser click @tagPickerRef    # opens dropdown
agent-browser snapshot -i             # refreshes ref snapshot now that options are visible
agent-browser click @contactForm7OptionRef  # selects 'contact-form-7'
```

Then add an attribute:

```
agent-browser click @addAttributeButtonRef
agent-browser snapshot -i
agent-browser fill @attributeKeyInputRef id
agent-browser fill @attributeValueInputRef 328
```

Screenshot the populated field:

```
agent-browser screenshot --path=.../handoffs/screenshots/checkpoint-02-shortcode-field-populated.png
```

### Scenario 3 — Save the post + verify post-save state

Click the WordPress "Update" / "Publish" button to save.

```
agent-browser click @updateButtonRef
```

Wait for the save to complete (look for the "Post updated" notice).

Re-snapshot. Confirm the shortcode field still shows tag=contact-form-7 and id=328 after save (proves the compound value serialised + reconciled correctly).

Inspect the saved meta via WP-CLI to verify the on-disk shape:

```bash
docker exec wce_premium_php_cli wp post meta get {FIXTURE_POST_ID} _wce_data --url=https://wp-component-editor.dev.tom-hopkins.com
```

Confirm the JSON includes the shortcode field's `{tag: "contact-form-7", atts: {id: "328"}}` shape (the `content` key omitted because it's empty).

### Scenario 4 — Published frontend renders functional CF7 form

Navigate to the fixture post's permalink (look up via WP-CLI):

```bash
docker exec wce_premium_php_cli wp post url {FIXTURE_POST_ID} --url=https://wp-component-editor.dev.tom-hopkins.com
```

Open in agent-browser:

```
agent-browser open {PERMALINK}
agent-browser snapshot -i
```

Assert from the snapshot:

- `<form` element is present (NOT just `<div class="wpcf7">`). The wce_text fix from wpi-6-4 + the wce_compose_shortcode_value composition from wpi-6-4 + the do_shortcode expansion from CF7 → all three combined should produce the real form.
- `<input>` elements with CF7's standard names: `your-name`, `your-email`, `your-subject`, `your-message`.

Screenshot:

```
agent-browser screenshot --path=.../handoffs/screenshots/checkpoint-03-published-frontend.png
```

**If `<form` is absent**: Critical finding. The integration chain (wpi-6-6 component → wpi-6-4 helper → CF7 do_shortcode) has a break. Capture evidence, STOP.

### Scenario 5 — Form submission

From the published page (or re-snapshot if needed):

```
agent-browser fill @yourNameInputRef "Test User"
agent-browser fill @yourEmailInputRef "test@example.com"
agent-browser fill @yourSubjectInputRef "WPI-6-7 Round-Trip Test"
agent-browser fill @yourMessageInputRef "Verifying CF7 form submission via the shortcode field end-to-end."
agent-browser click @submitButtonRef
```

Wait 5s for CF7's AJAX submission to resolve.

```
agent-browser snapshot -i
```

Assert one of:

- CF7 success notice (e.g., "Thank you for your message"). PASS.
- CF7 validation failure (e.g., reCAPTCHA / Akismet rejection). PASS — proves the form is functionally submitting.
- A network POST to `/wp-json/contact-form-7/v1/contact-forms/.../feedback` resolved with a 200 + JSON body. PASS.

Screenshot:

```
agent-browser screenshot --path=.../handoffs/screenshots/checkpoint-04-cf7-submitted.png
```

**If the submit button is non-responsive OR no form-handling response occurs**: Critical finding — the form is markup-present but functionally broken. Could indicate CSP issues, JS errors, or CF7's AJAX endpoint not being reachable from the rendered form. Capture screenshot + browser console errors if visible in the snapshot.

### Close the browser

```
agent-browser close
```

## A6 Assessment

Per spec assumption A6 (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`), assess the live UX during the test:

- Was the freeform attribute editor intuitive? (Did you understand how to add an attribute without re-reading documentation?)
- Did the add/remove flow feel natural?
- Were the input fields large enough to fit typical attribute names + values?
- Did the editor reasonably handle the v1 use case (CF7 with a single `id` attribute)?

Document the answer in the handoff. The wpi-6-review will use this to decide whether A6 should be marked Confirmed (sufficient v1) or Refined (needs follow-up enhancements like attribute autocomplete from shortcode introspection).

## Boundaries

- **No source code changes** EXCEPT the optional Sage YAML edit (Option A fixture setup). If you make that edit, document it as a deviation.
- **No PHP changes.**
- **No new tests.**
- **No diagram updates.** The documentation step handles diagrams if needed.

## Predecessor Output

- **wpi-6-1** through **wpi-6-6** all passed.
- Fixture page from wpi-3-2 (post 329, CF7 form 328 on premium) — referenced for CF7 form ID; new fixture for THIS task is `WPI-6-7 Fixture:` post.

## Lessons

The task's `lessons` array lists `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright]`. Apply per:

- **`acceptance-criteria` (weight 4)**: form submission is the load-bearing acceptance evidence. Render-only verification (markup is present but submit doesn't work) is INSUFFICIENT. The test passes only when an actual submission attempt reaches CF7's handler.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: agent-browser against the live docker premium site, NOT Playwright. The fixture post is on the live site; the CF7 form is the live CF7 plugin's handler; the submission goes through the real AJAX endpoint.

Universal lessons load-bearing:

- **`build-step-before-browser-validation`** — `npm run build:premium` BEFORE the scenarios run.
- **`browser-crash-fallback-via-analysis`** — if the browser session errors, fall back to code analysis + WP-CLI meta inspection + static template analysis. Document the fallback explicitly per the lesson.
- **`agent-browser` memory**: snapshot -i first, then use @ref; React combobox/select needs the three-step pattern; never pass label text to click/fill.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md` per `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — the browser-test scenarios + their outcomes
2. **Files changed** — typically just screenshots (optional Sage YAML edit if Option A taken)
3. **Deviations** — fixture provisioning approach (Option A vs B), any source-code edit for fixture setup, any browser session issues
4. **Lessons applied** — enumerate prescribed + universals
5. **Browser-test results table** — one row per scenario (scenario name, expected outcome, actual outcome, screenshot path)
6. **A6 assessment paragraph** — sufficient v1 verdict OR refinement recommendations
7. **Cleanup** — fixture post ID (for future reference), note any state left behind that wpi-6-review or cleanup task should remove

After all work, write `handoffs/process-reflection-generator.md`. Focus on browser session friction (agent-browser CLI surprises, snapshot ref staleness after scroll, login flow oddities, etc.).
