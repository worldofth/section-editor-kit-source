# Evaluator Result: wpi-6-4

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

# Browser Checkpoints
browser_checkpoints:
  - description: "CF7 form renders on premium fixture page — <form> present, named inputs confirmed"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/screenshots/eval-checkpoint-01-cf7-form-renders.png"

  - description: "Functional CF7 form submission — AJAX handler invoked, CF7 mail-delivery error response returned"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/screenshots/eval-checkpoint-02-cf7-submitted.png"

  - description: "Free site regression check — CF7 form renders on free fixture page"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/screenshots/eval-checkpoint-03-cf7-form-renders-free.png"

# Verdict
verdict: pass
iteration: 1
```

---

## Phase 1 Detail: Mechanical Checks

### Docker Preflight

Both sites started cleanly (`make up SITE=free`, `make up SITE=premium`). Both returned HTTP 200 on `make isAccessible`.

### make test

```
Free plugin suite:  452 tests, 1421 assertions, 1 skipped (pre-existing skip)
Premium plugin suite: 243 tests, 1321 assertions
All tests: PASS
```

### --testdox (HelpersTest.php)

```
Helpers (WCE\Tests\Helpers)
 ✔ Wce text expands registered shortcode
 ✔ Wce text preserves script tags
 ✔ Wce text preserves form elements
 ✔ Wce text preserves html unchanged
 ✔ Wce text applies wpce text value filter
 ✔ Wce text handles non string inputs
 ✔ Wce text returns empty string for empty input
 ✔ Wce text filter receives raw original value
 ✔ Wce text composes shortcode from array value
 ✔ Wce text composes enclosing shortcode when content present
 ✔ Wce text omits close tag when content absent
 ✔ Wce text array without tag key falls through

OK (12 tests, 19 assertions)
```

Note: 12 methods vs the prompt's expected 11. The generator added one extra method (`test_wce_text_omits_close_tag_when_content_absent`) beyond the specified 6 new methods. This is a coverage surplus, not a gap — the extra test exercises a useful branch (self-closing shortcode emits no `[/tag]` artefact). All 6 expected NEW methods from the prompt are present, and all 5 expected pre-existing methods remain.

---

## Phase 2 Detail: Browser Testing

### Scenario 1 — CF7 form renders on premium fixture page

- URL: `https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/`
- Snapshot refs: `textbox "Your name"` (e3), `textbox "Your email"` (e4), `textbox "Subject"` (e5), `textbox "Your message (optional)"` (e6), `button "Submit"` (e7)
- DOM eval: `agent-browser eval "document.querySelectorAll('form').length + ..."` returned `"2 form(s), inputs with name: your-name, your-email, your-subject, ..."`
- `<form` is present in DOM (2 forms — two CF7 form blocks on page)
- `<input` tags with names `your-name`, `your-email`, `your-subject` confirmed
- **PASS**

### Scenario 2 — Functional form submission

- Filled all four fields: name "Test User", email "test@example.com", subject "wpi-6-4 evaluator browser test", message "Verifying CF7 form submission works after wce_text fix."
- Clicked Submit (ref e7)
- Waited 5 seconds
- CF7 response retrieved via `agent-browser get text "div.wpcf7-response-output"`: `"There was an error trying to send your message. Please try again later."`
- This is CF7's standard mail-delivery error from a Docker site with no outbound SMTP — it confirms the `<form>` was present, the submit button was functional, and CF7's AJAX endpoint (`/wp-json/contact-form-7/v1/contact-forms/*/feedback`) received and processed the request
- **PASS**

### Scenario 3 — Free site regression check

- URL: `https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/`
- Snapshot refs: `textbox "Your name"` (e5), `textbox "Your email"` (e6), `textbox "Subject"` (e7), `textbox "Your message (optional)"` (e8), `button "Submit"` (e9)
- DOM eval: `"2 form(s), inputs with name: your-name, your-email, your-subject, your-name, your-email, your-subject"` — `<form` confirmed
- **PASS**

---

## Phase 3 Detail: Qualitative Code Review

### 3a — wce_text fix correctness

- `rg -F 'wp_kses_post' helpers.php` → 0 matches (exit 1). No surviving kses_post call.
- `rg -F 'do_shortcode' helpers.php` → 1 functional call site (`$rendered = do_shortcode($composed)`), plus docblock references.
- `rg -F 'apply_filters' helpers.php` → filter hook present.
- **PASS**

### 3b — Compose helper presence

- `rg -F 'wce_compose_shortcode_value' helpers.php` → 4 matches: function guard, definition, docblock reference, and call site in `wce_text`.
- **PASS**

### 3c — Compose helper escaping discipline

- Attribute keys: `sanitize_key($key)` — present.
- Attribute values: `esc_attr((string) $val)` wrapped in double-quotes — present.
- Shortcode tag: `(string) $value['tag']` — explicit string cast.
- No raw interpolation of user-controlled attribute values.
- **PASS — no injection path**

### 3d — Test class updates

- `test_wce_text_strips_form_elements_in_kses_context` — GONE (renamed).
- `test_wce_text_preserves_form_elements` — asserts `<form`, `<input`, `name="foo"` all survive. PRESENT.
- `test_wce_text_strips_disallowed_tags` — GONE (renamed).
- `test_wce_text_preserves_script_tags` — asserts `<script` survives; docblock names the trust-model decision (save-time kses is the canonical gate, render-time is pass-through). PRESENT.
- Three compose-helper tests present: `test_wce_text_composes_shortcode_from_array_value`, `test_wce_text_composes_enclosing_shortcode_when_content_present`, `test_wce_text_array_without_tag_key_falls_through`. PRESENT.
- Extra method `test_wce_text_omits_close_tag_when_content_absent` also present — not in spec but exercises a valid branch.
- **PASS**

### 3e — shortcode.yaml structural correctness

Compared against `menu.yaml` canonical pattern:

| Structural element | Expected | Found |
|---|---|---|
| `label` | ✓ | Shortcode |
| `handle: shortcode` | ✓ | shortcode |
| `icon` | ✓ | code |
| `description` | ✓ | present |
| `category: WordPress Content` | ✓ | WordPress Content |
| `fields:` array | ✓ | present |
| Label field (required) | ✓ | present |
| Handle field (required) | ✓ | present |
| Description field | ✓ | textarea |
| showWhenField | ✓ | present |
| showWhenValue | ✓ | present |
| Validation repeater (type select + message) | ✓ | present, required option only |
| Adornment tabs (Pre + Post with Icon + Text) | ✓ | present |
| triggersPreviewRefresh switch | ✓ | present |
| Placeholder text field | ✓ | present |

- **PASS**

### 3f — Icon registry validation

- `icon: code` from shortcode.yaml.
- `rg -F 'code' src/lib/iconRegistry.ts` → `code: Code,` — registered.
- **PASS**

### 3g — spec.md A7 update

A7 Outcome cell now contains the wpi-6-4 remediation note dated 2026-05-25, documenting the post-Phase-3 audit discovery and corrective action. Original A7 confirmation (no theme calls `do_shortcode` directly) preserved and noted as unaffected.

- **PASS**

### 3h — Browser-test evidence completeness

Generator result documents:
- Screenshots saved to `handoffs/screenshots/` (3 checkpoints).
- DOM evidence: input names `your-name`, `your-email`, `your-subject`, `your-message`.
- Functional submission attempted: CF7 AJAX returned mail-delivery error, confirming round-trip to `/wp-json/contact-form-7/v1/contact-forms/328/feedback`.

Evaluator independently re-ran all three scenarios and confirmed the same results.

- **PASS**

### 3i — Scope containment

`git status` shows modified:
- `site/web/app/plugins/wp-component-editor/includes/helpers.php` — in scope
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` — in scope
- `.context/praxis/specs/wordpress-integrations/spec.md` — in scope
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/index.yaml` — pipeline infrastructure (generator registered handoff), not source code drift

Untracked:
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` — in scope (new file)
- `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`, `handoffs/screenshots/` — pipeline artifacts, expected

No files outside the expected 4 source deliverables were modified. No React components, no FieldRenderer.tsx, no src/types/index.ts, no wpi-6-6 pre-emption.

- **PASS**

---

## Deviation Assessment

### D1 — Cross-phase remediation of wpi-3-1 latent bug
- `pre_approved: true` per generator. Confirmed valid — the user directed the fix during wpi-6-3 task creation.

### D2 — Trust model: `<script>` tags survive render-time
- `pre_approved: true` per generator. Confirmed valid — this is the correct WP core contract. The `test_wce_text_preserves_script_tags` docblock documents the decision clearly.

### D3 — PHP 8.2 array-cast deviation
- `pre_approved: false` per generator. The deviation is an improvement (avoids PHP fatal) and is documented in the test docblock. The change is strictly better than the prompt's expected behaviour (`assertSame('Array', ...)` which would require a suppressable E_NOTICE and the old PHP 5.x cast semantics). Evaluator classifies this as an acceptable runtime adaptation, not a defect requiring iteration.
