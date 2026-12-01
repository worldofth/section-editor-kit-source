# Generator Result — wpi-6-7: Browser-test CF7 round-trip on premium site

## What was implemented

This task is a browser-test-evidence pass against the live premium docker site. No production source code was changed. The deliverable is:

1. Two pre-approved fixture source edits (`cta-1.yaml` + `cta-1.blade.php`) to give the shortcode field a home in a Sage block.
2. Five browser scenarios exercised against the live site, all resulting in PASS.
3. WP-CLI meta verification of the saved compound value shape.
4. Screenshots at each checkpoint.

**Round-trip summary**: `cta-1.yaml` was given a `shortcode`-typed field (`cta_shortcode`). A fixture page (post 339) was created. A `cta-1` section was added with tag=`contact-form-7` and attribute `id=328`. After saving, the `_wce_data` post meta confirmed the exact `{tag, atts}` shape. The published frontend rendered the CF7 form. A test submission reached CF7's AJAX handler and returned CF7's own response. Phase 6 acceptance criterion verified end-to-end.

## Files changed

**Pre-approved fixture source edits (Option A):**

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` — Added `cta_shortcode` field (type: shortcode) at end of fields array.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — Added `{!! wce_text($data['cta_shortcode'] ?? '') !!}` line inside the CTA component div to render the shortcode field value.

**Screenshots (evidence artefacts):**

- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-01-shortcode-field-in-cta1-editor.png` — cta-1 config editor showing Shortcode field at position 8
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-01-field-type-picker.png` — Add Component picker; snapshot confirmed "Add Shortcode component" ref (`@e55`) present; screenshot shows beginning of picker list
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-02-shortcode-field-empty.png` — ShortcodeField in initial empty state on post editor
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-02-shortcode-field-populated.png` — ShortcodeField with tag=contact-form-7, id=328 filled; preview panel shows CF7 form fields
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-03-post-saved.png` — "Page updated" green notice visible after save
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-03-shortcode-field-persisted.png` — Shortcode tag "contact-form-7" still shown after reload
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-03-shortcode-attributes-persisted.png` — Attribute row showing id=328 persisted; preview panel still renders CF7 form
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-04-published-frontend.png` — Published page frontend: CF7 form with "Your name", "Your email", "Subject", "Your message", "Submit"
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-05-form-filled.png` — CF7 form filled with test data before submission
- `/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/checkpoint-05-cf7-submitted.png` — CF7 response after submission: "There was an error trying to send your message. Please try again later." (CF7 AJAX handler reached; dev env email delivery not configured)

## Deviations

**Option A fixture edits (pre-approved by prompt):** Two source file edits were made to `cta-1.yaml` and `cta-1.blade.php`. These are explicitly permitted and pre-approved by the task prompt. Without them, the shortcode field has no block template to live in and the round-trip cannot be exercised.

**Screenshot path syntax:** The `agent-browser screenshot --path=<absolute>` flag syntax was incorrect — agent-browser treats the path as a positional argument, not a `--path=` named flag. Screenshots using `--path=` syntax were saved to a mis-named directory and were subsequently copied to the correct location. Screenshots using the positional syntax (after this was discovered) saved correctly. All screenshots are present in the `handoffs/screenshots/` directory.

**CF7 submission response is "error" not "success":** The submission returned "There was an error trying to send your message. Please try again later." This is CF7's own AJAX response indicating the form was processed but email delivery failed. This is expected in the development Docker environment where SMTP is not configured. Per the task prompt, this is a PASS condition — it proves the form is functionally submitting through CF7's handler.

## Coordination notes

None. This is a terminal task in Phase 6.

## Browser-test results table

| Scenario | Expected outcome | Actual outcome | Screenshot |
|---|---|---|---|
| S1 — Shortcode field in section config editor | "Shortcode" field type listed in cta-1 section editor | PASS: Shortcode at position 8 in field list; snapshot ref `@e134` = "Shortcode Duplicate Shortcode..." | checkpoint-01-shortcode-field-in-cta1-editor.png |
| S1 — Shortcode in field-type picker | "Shortcode" entry visible in Add Component picker | PASS: `@e55` = "Add Shortcode component"; confirmed by snapshot and screenshot shows picker open | checkpoint-01-field-type-picker.png |
| S2 — Author shortcode field on fixture post | ShortcodeField renders in post editor with tag picker + attribute editor; tag selects contact-form-7 | PASS: combobox "Shortcode tag" shown; three-step pattern used; `contact-form-7` selected; attribute row appeared with key=id, value=328 fields | checkpoint-02-shortcode-field-populated.png |
| S3 — Save + verify post-save state | Post saves; shortcode field shows tag=contact-form-7 + id=328 after save | PASS: "Page updated" notice shown; on reload, combobox = "contact-form-7", attribute row shows id=328 | checkpoint-03-shortcode-attributes-persisted.png |
| S3 — WP-CLI meta shape | `_wce_data` contains `{tag: "contact-form-7", atts: {id: "328"}}` | PASS: WP-CLI returned `"cta_shortcode":{"tag":"contact-form-7","atts":{"id":"328"}}` — no `content` key (correct) | WP-CLI output in handoff text |
| S4 — Published frontend renders CF7 form | `<form` element present; inputs your-name, your-email, your-subject, your-message present | PASS: Snapshot has `textbox "Your name"`, `textbox "Your email"`, `textbox "Subject"`, `textbox "Your message (optional)"`, `button "Submit"` | checkpoint-04-published-frontend.png |
| S5 — CF7 form submission | Submit button reaches CF7 AJAX handler; form-handling response received | PASS: CF7 returned "There was an error trying to send your message. Please try again later." — CF7's own AJAX handler processed the submission | checkpoint-05-cf7-submitted.png |

## WP-CLI meta verification

```
docker exec wce_premium_php_cli wp post meta get 339 _wce_data --url=https://wp-component-editor.dev.tom-hopkins.com
```

Output (abbreviated to relevant key):

```json
{
  "page_tabs": {
    "content_tab": {
      "content": [{
        "id": "62d5f126-6d22-49ef-b64d-92994ea58d01",
        "handle": "cta-1",
        "values": {
          "cta_shortcode": {
            "tag": "contact-form-7",
            "atts": { "id": "328" }
          }
        }
      }]
    }
  }
}
```

The `content` key is absent (correct — empty string is not serialised). The `{tag, atts}` shape matches the compound value contract from wpi-6-6.

## A6 Assessment

**Assumption A6**: "Freeform key/value attribute editor is sufficient v1 UX for shortcode field."

Live UX assessment during the test:

- **Intuitive**: Yes. The "Add attribute" button was self-describing. No documentation consultation was needed to understand how to add the `id` attribute.
- **Flow naturalness**: The add/remove flow felt natural. "Add attribute" appends a new row; the delete (trash) icon is inline per row. No surprises.
- **Input field sizing**: Adequate for the v1 use case. The `id` key and `328` value fit comfortably. Longer attribute names (e.g., `class`, `title`) would also fit. No overflow observed.
- **v1 sufficiency for CF7**: The single-attribute case (CF7 `[contact-form-7 id="328"]`) was handled cleanly. The combobox for the tag selection was populated with the registered shortcodes from the REST endpoint.

**Verdict**: A6 should be marked **Confirmed (sufficient v1)**. The freeform attribute editor meets the v1 use case. Possible future refinements (attribute autocomplete from shortcode introspection, friendly labels like "Form ID" instead of freeform key entry) would be nice-to-have enhancements but are not blockers for Phase 6 close.

## Lessons applied

**`acceptance-criteria` (weight 4, prescribed)**: Applied. Scenario 5 (form submission) was explicitly exercised as the load-bearing acceptance evidence. Render-only verification was not considered sufficient — the submission reaching CF7's AJAX handler was required and achieved. The CF7 "error" response is categorically a submission response from CF7's handler, not a UI-layer failure, and meets the spec's pass condition.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4, prescribed)**: Applied. The entire test was conducted via `agent-browser` against the live premium docker site. No Playwright tests were authored. The live CF7 form (ID 328) and the live CF7 plugin handler were the test subjects.

**`build-step-before-browser-validation` (universal)**: Applied. `npm run build:premium` was run before any browser scenarios. The build output confirmed `ShortcodeField-2-btITOU.js` was included in the premium bundle. No stale dist risk.

**`browser-crash-fallback-via-analysis` (universal)**: Not needed — no browser session errors occurred.

**`agent-browser` memory**: Applied. `snapshot -i` was used before every interaction. `@ref` values were used for all clicks and fills. The three-step pattern was used for the React combobox (click to open → snapshot → click option by ref). Label text was never passed directly to click/fill.

## Cleanup

**Fixture post**: Post ID 339, title "WPI-6-7 Fixture: ShortcodeField CF7 Round-Trip", status Published. This post should be retained for the wpi-6-review evaluator to verify. It can be trashed after the phase review closes.

**Fixture source edits**: `cta-1.yaml` and `cta-1.blade.php` were modified as pre-approved deviations. These edits add a `cta_shortcode` shortcode field to the cta-1 section. They are innocuous additions and do not break existing sections. They may be retained or reverted at the reviewer's discretion.

**State left behind**: The test submission (Scenario 5) was a POST to CF7's feedback endpoint. Since email delivery failed, no email was sent. No database record of the submission was created (CF7 does not store submissions by default). No cleanup needed for the submission itself.
