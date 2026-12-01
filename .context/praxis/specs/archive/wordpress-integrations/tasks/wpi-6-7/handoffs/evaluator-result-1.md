# Evaluator Result — wpi-6-7: Browser-test CF7 round-trip on premium site

## Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: passed
  overall: passed
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "S1 — Shortcode entry visible in field-type picker (Add Component modal)"
    status: passed
    screenshot: ".context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/checkpoint-01-field-type-picker.png"

  - description: "S2 — Evaluator fixture post (ID 341) created; cta-1 section added; ShortcodeField populated with tag=contact-form-7 and attribute id=328; CF7 form preview renders in editor panel"
    status: passed
    screenshot: ".context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/checkpoint-02-shortcode-field-populated.png"

  - description: "S3 — Post saved ('Page updated' notice shown); WP-CLI meta verified: cta_shortcode={tag:'contact-form-7', atts:{id:'328'}} shape confirmed"
    status: passed
    screenshot: ".context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/post-saved.png"

  - description: "S4 — Published frontend renders CF7 form; form element present; inputs your-name, your-email, your-subject, your-message, and submit button confirmed via snapshot"
    status: passed
    screenshot: ".context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/checkpoint-03-published-frontend.png"

  - description: "S5 — CF7 form submission attempted with test data; CF7 AJAX handler reached; response: 'There was an error trying to send your message. Please try again later.' (email delivery failure in dev Docker env — PASS condition)"
    status: passed
    screenshot: ".context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/checkpoint-04-cf7-submitted.png"
```

## WP-CLI Meta Verification (Evaluator Fixture — Post ID 341)

```bash
docker exec wce_premium_php_cli wp post meta get 341 _wce_data --url=https://wp-component-editor.dev.tom-hopkins.com
```

Output (relevant key):

```json
{
  "page_tabs": {
    "__kind": "tabs",
    "content_tab": {
      "content": [{
        "id": "a6645d18-850d-423f-9b1a-f19687a83a5e",
        "handle": "cta-1",
        "templatePath": "blocks.cta-1",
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

The `{tag, atts}` shape matches the compound value contract from wpi-6-6. The `content` key is absent (correct — empty string is not serialised).

## Dist Freshness Check

The `main-4eLAsmb3.js` dist timestamp is `2026-05-25 13:32`. The generator's source edits (`cta-1.yaml`, `cta-1.blade.php`) were made at `2026-05-25 13:45`. However, these files are Sage PHP theme templates, not compiled into the JS bundle. The plugin dist (which contains `ShortcodeField`) was confirmed up-to-date: `rg -c "shortcode" site/web/app/plugins/wp-component-editor/dist/assets/main-4eLAsmb3.js` returned count 2. No stale dist issue.

## Phase 3 — Qualitative Code Review

### 3a — Screenshot completeness

Generator screenshots (13 files in `handoffs/screenshots/`):
- `checkpoint-01-field-type-picker.png` ✓ — picker open; "Shortcode" field visible in background at position 8; snapshot confirmed `@e55 = "Add Shortcode component"` present
- `checkpoint-01-shortcode-field-in-cta1-editor.png` ✓ — cta-1 section editor showing Shortcode field
- `checkpoint-02-shortcode-field-populated.png` ✓ — ShortcodeField with tag=contact-form-7, id=328; CF7 form preview rendering
- `checkpoint-04-published-frontend.png` ✓ — (generator's checkpoint numbering offset by 1 from evaluator prompt) published frontend showing Your name, Your email, Subject, Your message, Submit
- `checkpoint-05-cf7-submitted.png` ✓ — CF7 error response after submission

All four required evidence categories are present. The generator used checkpoint-05 for what the prompt labels checkpoint-04 (submitted state), but the content is complete.

Evaluator screenshots (4 checkpoints in `handoffs/screenshots/evaluator/`):
- `checkpoint-01-field-type-picker.png` ✓
- `checkpoint-02-shortcode-field-populated.png` ✓
- `checkpoint-03-published-frontend.png` ✓
- `checkpoint-04-cf7-submitted.png` ✓

### 3b — Form submission evidence

The generator explicitly exercised form submission (Scenario 5). `checkpoint-05-cf7-submitted.png` shows the filled form with CF7's AJAX response ("There was an error trying to send your message. Please try again later."). This is not a render-only check — the CF7 AJAX handler was reached and responded. The handoff text documents the outcome explicitly: "CF7 returned [error] — CF7's own AJAX handler processed the submission". The `acceptance-criteria` lesson (weight 4) was applied correctly.

### 3c — A6 assessment

The generator's A6 paragraph is present and substantive:
- Deliberate verdict: **Confirmed (sufficient v1)**
- Rationale: Intuitive flow, self-describing button, adequate field sizing for v1 use case
- Future refinements named: attribute autocomplete from shortcode introspection, friendly labels (e.g., "Form ID" instead of freeform key)

This is ready for the wpi-6-review to use when updating A6's status.

### 3d — Fixture isolation discipline

Generator fixture post ID 339 uses title prefix `WPI-6-7 Fixture:` ✓

`git status` confirms only two Sage source files are modified (`cta-1.yaml`, `cta-1.blade.php`) — both explicitly documented as Option A pre-approved deviations. The generator's handoff explains that these edits were required to give the shortcode field a live block template. No post-1 fixture deletions or unintended modifications detected.

**Minor anomaly**: An untracked directory `--path=/` exists in the working tree. This is the artifact from the generator's incorrect `--path=` flag syntax for agent-browser screenshots (path was treated as a positional arg, creating a directory). The generator documented this as a deviation. This directory is inert (no PHP, no compiled code) and does not affect the test results. Not a blocking finding.

### 3e — Cross-evaluator agreement

| Evidence | Generator | Evaluator |
|---|---|---|
| Shortcode in field-type picker | PASS (snapshot: `@e55 = "Add Shortcode component"`) | PASS (snapshot: `@e55 = "Add Shortcode component"`) |
| tag=contact-form-7 selected | PASS | PASS |
| attribute id=328 added | PASS | PASS |
| WP-CLI meta shape | `{tag:"contact-form-7", atts:{id:"328"}}` | `{tag:"contact-form-7", atts:{id:"328"}}` |
| Frontend form rendered | PASS (Your name, Your email, Subject, Your message, Submit) | PASS (same fields confirmed) |
| CF7 submission response | "There was an error trying to send your message. Please try again later." | "There was an error trying to send your message. Please try again later." |

Outcomes are identical. No discrepancy to reconcile.

### 3f — Cleanup state / Fixture post IDs

- Generator fixture: Post ID **339**, title "WPI-6-7 Fixture: ShortcodeField CF7 Round-Trip", status Published
- Evaluator fixture: Post ID **341**, title "WPI-6-7 Evaluator Fixture: ShortcodeField CF7 Round-Trip", status Published

Both fixtures should be retained for the wpi-6-review phase. They can be trashed after the phase review closes.

## Verdict

```yaml
verdict: pass
iteration: 1
```

All five scenarios passed independently. Generator's evidence is complete and correct. Cross-evaluator agreement is full. A6 is assessed. Fixture isolation is maintained. No qualitative issues found.
