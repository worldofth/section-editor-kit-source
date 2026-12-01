# Evaluator — wpi-6-4: wce_text() fix + shortcode.yaml

You are an evaluator. PHPUnit mechanical checks → agent-browser end-to-end verification → qualitative review. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/`
- Validations array: `[php-test, browser]`
- Read `.context/praxis/config/commands.json` for canonical command strings.

Three deliverables: (a) wce_text() helper fix (remove wp_kses_post), (b) HelpersTest.php updates (flip form-strip → form-preserve, document trust-model choices), (c) shortcode.yaml authoring + spec.md A7 update + agent-browser verification on the Phase 3 fixture page.

## Search-Tool Discipline

> **`grep` is aliased to `rp`** — always use the Grep tool or `rg`.

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory)

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

### Check 1 — php-test (make test)

```bash
cd /data/projects/wp-component-editor/ && make test
```

If fails → skip Phase 2 + Phase 3, verdict `iterate` / `fail` at iter 3.

### Check 1a — PHPUnit --testdox

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/HelpersTest.php"
```

Expected method-name changes from pre-task state:

- `Wce text preserves form elements` (NEW — replaces `Wce text strips form elements in kses context`)
- `Wce text preserves script tags` (NEW — replaces `Wce text strips disallowed tags`)
- `Wce text preserves html unchanged` (NEW — replaces `Wce text preserves allowed inline elements`)
- `Wce text composes shortcode from array value` (NEW)
- `Wce text composes enclosing shortcode when content present` (NEW)
- `Wce text array without tag key falls through` (NEW)

Pre-existing methods that should remain (unchanged):

- `Wce text expands registered shortcode`
- `Wce text applies wpce text value filter`
- `Wce text handles non string inputs`
- `Wce text returns empty string for empty input`
- `Wce text filter receives raw original value`

Total expected: 11 methods. Pre-task was 8. If --testdox shows fewer than 11, that's a coverage gap finding for Phase 3.

## Phase 2: Browser Testing

Runs if Phase 1 passed.

### Docker pre-check + agent-browser CLI ref

Standard preflight per `templates/evaluator/prompt.md`:

```bash
cd /data/projects/wp-component-editor/ && agent-browser --help
```

Confirm WordPress sites accessible (Docker preflight already done).

Create screenshot directory:

```bash
cd /data/projects/wp-component-editor/ && mkdir -p .context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/screenshots/
```

### Browser Scenario 1 — CF7 form is now rendered on the premium fixture page

```
agent-browser set viewport 1280 900
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/
agent-browser snapshot -i
```

From the snapshot, assert:

- `<form` is present in the rendered HTML (not just `<div class="wpcf7">`).
- `<input` tags with names matching CF7 standard (`your-name`, `your-email`, `your-subject`, `your-message`) are present.

Screenshot to `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-4/handoffs/screenshots/checkpoint-01-cf7-form-renders.png`.

If `<form` is absent, this is a Critical finding — the wce_text fix did not work end-to-end. STOP browser testing, capture the snapshot evidence, verdict `iterate` / `fail`.

### Browser Scenario 2 — Functional form submission

From the open page (or re-snapshot if needed):

- Fill name field with `Test User` (use `@ref` from snapshot for the `your-name` input).
- Fill email with `test@example.com`.
- Fill subject with `wpi-6-4 evaluator browser test`.
- Fill message with `Verifying CF7 form submission works after wce_text fix.`
- Click submit button.
- Wait 5 seconds for CF7's AJAX response.
- Re-snapshot.

Assert one of:

- CF7 success message (e.g., "Thank you for your message"). PASS.
- CF7 validation failure (e.g., reCAPTCHA / Akismet rejection). PASS — proves form is functionally submitting.
- Network-tab evidence of POST to `/wp-json/contact-form-7/v1/contact-forms/.../feedback`. PASS.

If submit button is non-responsive OR no form-handling response occurs, this is a Critical finding — the form is not functional even though the markup is present. Capture screenshot to `checkpoint-02-cf7-submitted.png`.

### Browser Scenario 3 — Free site regression check

```
agent-browser open https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/
agent-browser snapshot -i
```

Assert `<form` is present. Screenshot to `checkpoint-03-cf7-form-renders-free.png`.

If the free fixture page no longer exists, document as "fixture absent — skipping" and proceed; the premium scenario carries the load.

### Close browser session

```
agent-browser close
```

## Phase 3: Qualitative Code Review

Runs if Phase 1 and Phase 2 passed.

`git diff` to see all changes. Four files expected:

- `site/web/app/plugins/wp-component-editor/includes/helpers.php` (wce_text fix + compose helper)
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` (test updates + new compose tests)
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (new)
- `.context/praxis/specs/wordpress-integrations/spec.md` (A7 outcome update)

### 3a — wce_text fix correctness

`rg -F 'wp_kses_post' site/web/app/plugins/wp-component-editor/includes/helpers.php` — MUST return zero matches. Any surviving call is a finding (the fix is incomplete).

`rg -F 'do_shortcode' site/web/app/plugins/wp-component-editor/includes/helpers.php` — MUST return one match. The do_shortcode call must be preserved.

`rg -F 'apply_filters' site/web/app/plugins/wp-component-editor/includes/helpers.php` — MUST return at least one match. The `wpce_text_value` filter hook must survive.

### 3b — Compose helper presence

`rg -F 'wce_compose_shortcode_value' site/web/app/plugins/wp-component-editor/includes/helpers.php` should return at least 2 matches (function definition + call site inside `wce_text`). The compose helper is what makes `wce_text($shortcodeFieldValue)` work — without it, themes have to hand-compose the shortcode string, which is the v1 design gap the user wanted to avoid.

### 3c — Compose helper escaping discipline

Read the body of `wce_compose_shortcode_value`. Confirm:

- Attribute keys go through `sanitize_key()`.
- Attribute values go through `esc_attr()` and are wrapped in double-quotes.
- The shortcode tag is wrapped in `(string)` cast for type safety.

A compose helper that interpolates `$atts` into the shortcode string without escaping is a Critical security finding — editor-authored attribute values reach the rendered shortcode raw, opening an injection path.

### 3d — Test class updates

Read HelpersTest.php. Confirm:

- `test_wce_text_strips_form_elements_in_kses_context` is GONE (renamed to `test_wce_text_preserves_form_elements`).
- The new `test_wce_text_preserves_form_elements` asserts `<form` AND `<input` AND `name="foo"` ALL survive in the output.
- `test_wce_text_strips_disallowed_tags` is GONE (renamed to `test_wce_text_preserves_script_tags`).
- The new `test_wce_text_preserves_script_tags` asserts `<script` survives — with a docblock naming the trust-model decision (the field is trusted-editor-content; save-time kses is the canonical gate; render time is pass-through).
- Three new compose-helper tests are present (`test_wce_text_composes_shortcode_from_array_value`, `test_wce_text_composes_enclosing_shortcode_when_content_present`, `test_wce_text_array_without_tag_key_falls_through`).

### 3e — shortcode.yaml structural correctness

Read `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml`. Compare against `site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml`'s structure (canonical pattern). Confirm presence of:

- Top-level: `label`, `handle: shortcode`, `icon`, `description`, `category: WordPress Content`, `fields:` array.
- Base properties: Label, Handle (both `required: true`), Description.
- Conditional visibility: showWhenField, showWhenValue.
- Validation repeater (at minimum: type select with `required` option, message text).
- Adornment tabs (Pre + Post each with Icon + Text).
- Misc: triggersPreviewRefresh switch.
- Type-specific options: Placeholder text field.

### 3f — Icon registry validation

`rg -F '<icon-name-from-shortcode-yaml>' src/lib/iconRegistry.ts` — read the `icon:` value from shortcode.yaml, search the registry. If the icon is not registered, this is a finding — the field-type picker will fall back to a default icon.

### 3g — Assumption Validation Log A7 update

Read `.context/praxis/specs/wordpress-integrations/spec.md` row A7. Confirm the Outcome cell has a new sentence appended (dated 2026-05-25) acknowledging the kses regression and wpi-6-4 remediation. Without the update, the audit trail is incomplete.

### 3h — Browser-test evidence completeness

Read `handoffs/generator-result-{latest-iter}.md` browser-test scenarios section. Confirm:

- Screenshots are saved to `handoffs/screenshots/`.
- DOM evidence cited: `<form` presence, `<input` names, response messages.
- Functional submission attempted (not just markup-presence check).

A render-only browser test (snapshot showing the markup but no submission attempt) is a Phase 3 qualitative finding — `acceptance-criteria` (weight 4) requires the round-trip, not just render.

### 3i — Scope containment

`git status`. Expected modified/added files (only):

- `site/web/app/plugins/wp-component-editor/includes/helpers.php`
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php`
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (new)
- `.context/praxis/specs/wordpress-integrations/spec.md`

Any other file modified is a Boundaries violation. Common drift: a generator pre-empting wpi-6-6's React work (touching FieldRenderer.tsx, src/types/index.ts, or creating ShortcodeField.tsx). Flag immediately.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + Phase 2 + Phase 3 all pass | `pass` |
| Phase 1 fails, iter < 3 | `iterate` |
| Phase 1 fails, iter = 3 | `fail` |
| Phase 2 critical finding (no form rendered, or no submission response), iter < 3 | `iterate` |
| Phase 2 critical finding, iter = 3 | `fail` |
| Phase 3 qualitative findings, iter < 3 | `iterate` |
| Phase 3 qualitative findings, iter = 3 | `fail` |

No baseline-pass exception.

## Process Reflection

Write `handoffs/process-reflection-evaluator.md` after the evaluator result.

## What You Do NOT Do

- Do NOT modify source code.
- Do NOT skip the browser scenarios — they're the load-bearing evidence that the wce_text fix actually works end-to-end.
- Do NOT run validations outside the array (`type-check`, `lint`, `test`, `build:*`).
- Do NOT run git state-changing commands.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`. Include browser-test scenarios + screenshots + verdict-per-scenario in the result.
