# Generator — wpi-6-4: Fix wce_text() render-time security model + add shortcode.yaml

You are a generator implementing two paired deliverables:

1. **A bug fix**: remove the `wp_kses_post()` call from the free plugin's `wce_text()` helper. The current implementation applies a SAVE-time sanitiser at RENDER time, which strips CF7's `<form>` output and breaks the spec's Phase 3 acceptance criterion ("shortcodes render correctly on the published frontend").
2. **A YAML config**: author `shortcode.yaml` in the premium plugin's `configs/field-types/` directory (the directory was created by wpi-6-3's loader infrastructure).

Working directory: `/data/projects/wp-component-editor/`

## Root Cause Analysis (Read Before Editing)

WordPress core's default `the_content` filter chain (defined in `wp-includes/default-filters.php`) does NOT include any kses-style sanitiser. The chain is:

```
priority 8:  apply_block_hooks_to_content_from_post_object
priority 9:  do_blocks
priority 10: wptexturize
priority 10: convert_smilies (priority 20)
priority 10: wpautop
priority 10: shortcode_unautop
priority 10: prepend_attachment
priority 10: wp_replace_insecure_home_url
priority 11: do_shortcode          ← CF7 expands here, <form> survives
priority 12: wp_filter_content_tags
```

`wp_kses_post()` is a SAVE-time sanitiser — applied via the `content_save_pre` filter (`wp_filter_post_kses`), and ONLY for users without the `unfiltered_html` capability. Administrators have `unfiltered_html`; editors do not in multisite installs but do in single-site installs (the standard configuration).

wpi-3-1 applied `wp_kses_post()` at render time inside `wce_text()`, which is the opposite of WP core's contract. The wpi-3-2 evidence (`handoffs/generator-result-1.md` scenarios 1 and 3) confirms the bug shipped: CF7 forms on the Phase 3 fixture pages render as `<div class="wpcf7">` with labels but no `<form>` element — the form is functionally broken (no submit, no input names, no actual form). This task remediates.

**Cross-phase remediation pre-approval**: this task's framing as a Phase 6 fix for a Phase 3 latent bug was explicitly approved by the user during wpi-6-4 task creation. The bug was surfaced when the user asked "if this is a normal part of WordPress and CF7 forms are still working using shortcodes what is happening?" — the investigation that followed identified the wp_kses_post misplacement and the user directed "lets fix this issue as part of phase 6." The cross-phase scope is a deliberate, pre-approved design choice, NOT a runtime scope expansion you need to litigate. Document the remediation as `pre_approved: true, budget_counted: true` in your handoff's deviation entry (per the canonical deviation shape in `templates/documentation/deviation.md`), with the rationale citing this user pre-approval. The `pre_approved: true` flag tells downstream reviewers the cross-phase framing was settled in advance; the `budget_counted: true` flag records the runtime impact in the deviation meta-counter (per `meta.deviation_tracking.expected_per_10_tasks: 3` budget).

## What to Build

### 1. Fix `site/web/app/plugins/wp-component-editor/includes/helpers.php`

Read the current file (37 lines total). Modify the `wce_text()` function (lines 13-36) to remove the `wp_kses_post()` call.

Current shape:

```php
function wce_text($value): string
{
    $rendered = do_shortcode((string) $value);
    $filtered = wp_kses_post($rendered);
    return apply_filters('wpce_text_value', $filtered, $value);
}
```

Target shape:

```php
function wce_text($value): string
{
    $rendered = do_shortcode((string) $value);
    return apply_filters('wpce_text_value', $rendered, $value);
}
```

Update the docblock above the function (lines 14-29) to reflect the corrected pipeline:

```
Pipeline:
  1. do_shortcode()  — expand any registered shortcodes embedded in the value.
  2. apply_filters('wpce_text_value', $rendered, $original) — theme/plugin override hook.

This matches WordPress core's the_content filter chain, which runs do_shortcode
at priority 11 with NO kses sanitisation at render time. Save-time sanitisation
is handled separately by content_save_pre → wp_filter_post_kses (only for users
without unfiltered_html capability); render time is pure pass-through.

If a theme requires stricter sanitisation, hook the wpce_text_value filter and
apply wp_kses (with a permissive allowlist if needed) inside the callback.
```

### 2. Update `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php`

Three test methods need attention. Read the file (~160 lines) first.

**Update A — flip `test_wce_text_strips_form_elements_in_kses_context` (lines 69-75) to `test_wce_text_preserves_form_elements`:**

```php
/**
 * Render-time pass-through: <form> and <input> elements survive wce_text().
 *
 * The Phase 6 wpi-6-4 fix removed wp_kses_post from wce_text's pipeline so
 * render-time behaviour mirrors WP core's the_content filter chain (which has
 * no kses_post call). CF7 shortcode output — which renders to <form>...</form>
 * — must now reach the page intact for forms to actually be submittable.
 *
 * If this test ever regresses (starts failing because form elements get stripped),
 * it means wp_kses_post was reintroduced to wce_text — undoing the wpi-6-4 fix
 * and re-breaking the Phase 3 acceptance criterion.
 */
public function test_wce_text_preserves_form_elements(): void
{
    $result = wce_text('<form action="/x"><input type="text" name="foo"/></form>');
    $this->assertStringContainsString('<form', $result);
    $this->assertStringContainsString('<input', $result);
    $this->assertStringContainsString('name="foo"', $result);
}
```

**Update B — flip `test_wce_text_strips_disallowed_tags` (lines 43-48) to `test_wce_text_preserves_script_tags`:**

This is a deliberate trust-model decision. The field is trusted-editor-content (the editor has `edit_posts` capability; matches WP's `the_content` trust model where admins with `unfiltered_html` can author scripts in post content). Removing kses_post means `<script>` survives.

```php
/**
 * Render-time pass-through: <script> tags survive wce_text().
 *
 * Trust model: wce_text trusts the saved field value. Save-time sanitisation
 * (content_save_pre → wp_filter_post_kses, for users without unfiltered_html)
 * is the canonical gate; render-time pass-through mirrors WP core's the_content.
 *
 * Editors saving HTML containing <script> have already had their input filtered
 * by WP's save-time kses unless they have unfiltered_html. By the time wce_text
 * receives the value, it is whatever WP decided to store. wce_text is not the
 * security boundary.
 *
 * Themes requiring stricter render-time sanitisation should hook wpce_text_value
 * and apply wp_kses with their preferred allowlist there.
 */
public function test_wce_text_preserves_script_tags(): void
{
    $result = wce_text('<script>alert(1)</script>');
    $this->assertStringContainsString('<script', $result);
    $this->assertStringContainsString('alert(1)', $result);
}
```

**Update C — repurpose `test_wce_text_preserves_allowed_inline_elements` (lines 92-99) to `test_wce_text_preserves_html_unchanged`:**

The premise (kses_post preserves inline elements) is no longer the contract. Repurpose to test that arbitrary HTML passes through unchanged when no shortcodes are present.

```php
/**
 * Render-time pass-through: arbitrary HTML passes through unchanged when no
 * shortcodes are present in the input.
 */
public function test_wce_text_preserves_html_unchanged(): void
{
    $html   = '<p><strong>Hello</strong> <em>world</em></p>';
    $result = wce_text($html);
    $this->assertSame($html, $result);
}
```

The other test methods (shortcode expansion, filter hook, non-string inputs, empty input, filter receives raw) are unaffected — they don't assert kses behaviour. Leave them as-is.

### 3. Author `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml`

The directory was created by wpi-6-3 with a `.gitkeep`. Add `shortcode.yaml` alongside (the `.gitkeep` can remain or be removed — either is fine).

Follow the canonical structure observed in `site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml` (read it first). Required structure:

```yaml
label: Shortcode
handle: shortcode
icon: square-code  # confirm via src/lib/iconRegistry.ts that this icon exists; alternatives: code, terminal-square
description: Embed a WordPress shortcode with a tag picker and freeform attribute editor.
category: WordPress Content
fields:
  # ── Base properties ───────────────────────────────────────────────
  - label: Label
    handle: label
    type: text
    validation:
      - type: required
        message: Label is required

  - label: Handle
    handle: handle
    type: text
    validation:
      - type: required
        message: Handle is required

  - label: Description
    handle: description
    type: textarea

  # ── Conditional visibility ────────────────────────────────────────
  - label: Show When Field
    handle: showWhenField
    type: text

  - label: Show When Value
    handle: showWhenValue
    type: text

  # ── Validation rules ──────────────────────────────────────────────
  - label: Validation
    handle: validation
    type: repeater
    fields:
      - label: Rule Type
        handle: type
        type: select
        options:
          display: dropdown
          options:
            - label: Required
              value: required

      - label: Message
        handle: message
        type: text

  # ── Adornment ─────────────────────────────────────────────────────
  - label: Adornment
    handle: adornment
    type: tabs
    fields:
      - label: Pre
        handle: pre
        type: tab
        fields:
          - label: Icon
            handle: adornmentPreIcon
            type: text
          - label: Text
            handle: adornmentPreText
            type: text
      - label: Post
        handle: post
        type: tab
        fields:
          - label: Icon
            handle: adornmentPostIcon
            type: text
          - label: Text
            handle: adornmentPostText
            type: text

  # ── Misc ──────────────────────────────────────────────────────────
  - label: Triggers Preview Refresh
    handle: triggersPreviewRefresh
    type: switch

  # ── Type-specific options ─────────────────────────────────────────
  - label: Placeholder
    handle: placeholder
    type: text
```

**Icon name**: confirm via `cat src/lib/iconRegistry.ts | rg -i 'square-code|terminal|code'` that the chosen icon is in the registry. If `square-code` is not present, fall back to `code` (lucide's `Code` icon is the most basic option). Document the icon choice in the handoff.

**Validation rule types**: simpler than menu.yaml's (no minLength/maxLength). The shortcode field's value is the compound `{tag, atts, content?}` shape; required-vs-not is the only validation that makes sense at v1.

### 4. Browser-test the wce_text fix

Per the validations array (`browser`), agent-browser the fix end-to-end against the existing Phase 3 fixture page on the premium site.

**Fixture details** (from wpi-3-2 handoff scenarios):

- Premium site URL: `https://wp-component-editor.dev.tom-hopkins.com/`
- Fixture page slug: `/phase-3-shortcode-test-premium/`
- Post ID: 329
- CF7 form ID embedded in the page: 328
- Field types tested: text (cta-1 `heading`), textarea (cta-1 `description`), wysiwyg (content-22 `content`)

**Required browser scenarios** (after the wce_text fix is applied and `npm run build:premium` has run, though this task has no JS changes so the build isn't strictly needed for the fix — but ensure the dist is fresh for safety):

1. **Confirm CF7 form is now functional on published frontend.**
   - Navigate to `https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/`.
   - Snapshot via `agent-browser snapshot -i`.
   - Assert the snapshot contains `<form` (not just `<div class="wpcf7">`).
   - Assert `<input` is present with CF7 standard field names (`your-name`, `your-email`, `your-subject`, `your-message`).
   - Screenshot: `handoffs/screenshots/checkpoint-01-cf7-form-renders.png`.

2. **Functional form submission.**
   - Fill the name field with `Test User`.
   - Fill the email field with `test@example.com`.
   - Fill the subject field with `wpi-6-4 browser test`.
   - Fill the message field with `Verifying CF7 form submission works after wce_text fix.`
   - Click the submit button.
   - Wait for CF7's response (typically 2-5s for the AJAX submission).
   - Assert one of: success message (CF7's default "Thank you for your message"), validation failure message (if CF7 has anti-spam configured and rejected the submission — still proves the form is functional), OR a network response to `wp-json/contact-form-7/v1/contact-forms/.../feedback`.
   - Screenshot: `handoffs/screenshots/checkpoint-02-cf7-submitted.png`.

3. **Free site regression check** (if fixture is still alive).
   - Navigate to `https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/`.
   - Confirm `<form` is now present (was absent in wpi-3-2 evidence).
   - Screenshot: `handoffs/screenshots/checkpoint-03-cf7-form-renders-free.png`.

Save screenshots to `handoffs/screenshots/` per the canonical browser-test directory pattern. Per memory: `/run/user/1000/agent-browser/tmp/screenshots/` is the default agent-browser path; copy or save explicitly to the task folder.

**If the Phase 3 fixture pages no longer exist** (e.g., they were cleaned up), create a minimal fixture: use WP-CLI to create a post with a section containing a wysiwyg field, populate the wysiwyg with `[contact-form-7 id="328"]` via the editor, save, and view. Document the fixture-recreation step in the handoff.

### 5. Update Assumption Validation Log in spec.md

Read `.context/praxis/specs/wordpress-integrations/spec.md`. Find the Assumption Validation Log table (around line 58-67). Row A7 currently reads:

```
| A7 | No theme's existing Blade calls do_shortcode() already (idempotent but worth confirming) | Assumed (medium confidence) | Confirmed | Phase 3 (wpi-3-2) | Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it. | Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot. |
```

The Confirmed status stands (no theme calls do_shortcode directly — that's still true). But append a new sentence to the Outcome cell acknowledging the wce_text kses regression and the wpi-6-4 remediation:

```
... idempotence concern moot. Post-Phase-3 audit (2026-05-25, during wpi-6-3 task creation) discovered that wce_text's wp_kses_post call stripped CF7's <form> output at render time, contradicting WP core's the_content filter chain (which has no render-time kses sanitisation). The wce_text() helper was corrected in wpi-6-4 to remove the kses_post call; render-time behaviour now mirrors WP core. The original A7 confirmation (no theme calls do_shortcode directly) is unaffected by this remediation.
```

This is a one-line Edit on the spec.md file. Date the addition `2026-05-25` (current date).

## Boundaries (What This Task Does NOT Do)

- **No React-side ShortcodeField component.** wpi-6-6 ships the component that consumes shortcode.yaml.
- **No useRegisteredShortcodes hook.** wpi-6-5 ships the TanStack Query hook.
- **No premium-plugin PHP modifications** beyond the new shortcode.yaml file. The free plugin's helpers.php is the only PHP code modified.
- **No new helper functions.** Per user direction during task creation, we are NOT adding a separate `wce_shortcode()` helper. Themes use `wce_text()` for all field-content rendering including shortcode fields; the helper's render-time pass-through handles the shortcode field's value naturally (CF7's do_shortcode expansion produces the form HTML which now survives unchanged).
- **No save-time sanitisation changes.** Save-time kses (via `content_save_pre`) is WordPress core's responsibility; we don't touch it. The fix is render-time-only.

## How `wce_text()` handles the shortcode field's compound value

The shortcode field stores `{tag: string, atts: Record<string, string>, content?: string}` (compound object). When the theme calls `wce_text($data['my_shortcode_field'])`, the helper receives an array. Per the current implementation, non-string inputs are cast to string via `(string) $value`. PHP's array-to-string cast produces "Array" — that is NOT useful output.

**This is a real gap in the v1 design.** Options:

- **(a)** Document that themes must hand-compose the shortcode string before passing to `wce_text` (`{!! wce_text('[' . $value['tag'] . ' id="' . $value['atts']['id'] . '"]') !!}`). Ugly, error-prone, doesn't escape attrs.
- **(b)** Extend `wce_text` to detect array shape and compose the shortcode string internally (`if (is_array($value) && isset($value['tag']))`). Cleaner; the helper does the right thing for both string and shortcode-field values.

**Recommendation: choose (b) — extend wce_text to handle the compound shape.**

Add a compose-shortcode helper inside or above `wce_text`:

```php
/**
 * Compose a shortcode string from the ShortcodeFieldValue shape.
 * Returns the input unchanged if it doesn't look like a shortcode-field value.
 */
function wce_compose_shortcode_value($value): string
{
    if (!is_array($value) || !isset($value['tag'])) {
        return (string) $value;
    }

    $tag = (string) $value['tag'];
    $atts = $value['atts'] ?? [];
    $content = $value['content'] ?? null;

    $attrParts = [];
    foreach ($atts as $key => $val) {
        $attrParts[] = sanitize_key($key) . '="' . esc_attr((string) $val) . '"';
    }
    $attrString = empty($attrParts) ? '' : ' ' . implode(' ', $attrParts);

    if ($content !== null && $content !== '') {
        return '[' . $tag . $attrString . ']' . $content . '[/' . $tag . ']';
    }

    return '[' . $tag . $attrString . ']';
}

function wce_text($value): string
{
    $composed = wce_compose_shortcode_value($value);
    $rendered = do_shortcode($composed);
    return apply_filters('wpce_text_value', $rendered, $value);
}
```

`wce_compose_shortcode_value` is a defensive composer: takes anything, returns a string. For string inputs it casts and returns; for shortcode-field array inputs it composes the shortcode tag with `sanitize_key` on attribute keys and `esc_attr` on attribute values. The composed string then flows through `do_shortcode` as if the theme had hand-authored the tag.

**`content` field handling (enclosing shortcodes)**: per the spec's `ShortcodeFieldValue` shape (`{tag: string, atts: Record<string, string>, content?: string}`), the optional `content` key supports enclosing shortcodes like `[contact-form-7 id="123"]inner content[/contact-form-7]`. The composer detects `content` presence/absence:

- When `content` is omitted, null, or empty string: emit a self-closing shortcode (`[tag attr="val"]`).
- When `content` is a non-empty string: emit an enclosing shortcode (`[tag attr="val"]content[/tag]`).

The composer treats `content` as a trusted string — it is NOT escaped via `esc_html` or similar because shortcode inner content commonly contains HTML markup (e.g., a `[columns]<p>nested</p>[/columns]` pattern). Themes wanting render-time content sanitisation hook the `wpce_text_value` filter post-do_shortcode and apply their own pass. This matches WP core's `the_content` trust model (no render-time kses on shortcode inner content).

The implementation above (lines 81-97 in this prompt) already handles this correctly:

```php
if ($content !== null && $content !== '') {
    return '[' . $tag . $attrString . ']' . $content . '[/' . $tag . ']';
}
return '[' . $tag . $attrString . ']';
```

Verify with PHPUnit: the third compose-test (`test_wce_text_composes_enclosing_shortcode_when_content_present` in section 2 below) exercises this branch. Add a sibling test if needed:

```php
public function test_wce_text_omits_close_tag_when_content_absent(): void
{
    $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'WORLD']];
    // No 'content' key — composer emits self-closing shortcode
    $result = wce_text($value);
    // Self-closing form expanded; HELLO WORLD rendered without [/tag] artefact in output
    $this->assertStringContainsString('<span class="wpi3-sc">HELLO WORLD</span>', $result);
    $this->assertStringNotContainsString('[/wpi3_test_sc]', $result);
}
```

Add PHPUnit coverage for the compose helper:

```php
public function test_wce_text_composes_shortcode_from_array_value(): void
{
    $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'TOM']];
    $result = wce_text($value);
    $this->assertStringContainsString('<span class="wpi3-sc">HELLO TOM</span>', $result);
}

public function test_wce_text_composes_enclosing_shortcode_when_content_present(): void
{
    $value = ['tag' => 'wpi3_test_sc', 'atts' => ['who' => 'WORLD'], 'content' => 'inner'];
    $result = wce_text($value);
    // wpi3_test_sc test fixture doesn't consume content but the test confirms the open/close tags both rendered
    $this->assertStringContainsString('<span class="wpi3-sc">HELLO WORLD</span>', $result);
}

public function test_wce_text_array_without_tag_key_falls_through(): void
{
    // Arrays without a 'tag' key are not shortcode-field values; cast to string ('Array') per PHP semantics
    $result = wce_text(['foo' => 'bar']);
    $this->assertSame('Array', $result);  // documents the PHP cast behaviour
}
```

The third test pins existing array-cast behaviour for arrays that aren't shortcode-shaped — preserves the existing non-string-input contract.

## Predecessor Output

- **wpi-3-1** (passed, iter-2): `wce_text()` helper at `site/web/app/plugins/wp-component-editor/includes/helpers.php:30-35`, included via `wp-component-editor.php:19`. Filter hook `wpce_text_value` registered. **The kses_post call this task removes was introduced in wpi-3-1 iter-2.**
- **wpi-3-2** (passed): Sage block templates updated to use `wce_text()` for text/textarea/wysiwyg outputs. The Phase 3 fixture pages exist at `/phase-3-shortcode-test-free/` (post 100) and `/phase-3-shortcode-test-premium/` (post 329). wpi-3-2's evidence documents the CF7 form-stripping bug as expected behaviour — this task remediates that.
- **wpi-6-3** (will pass before this task runs per dependencies): empty premium directory `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` exists with `.gitkeep`. AdminPages loader extension merges premium YAMLs into the field-type discovery results. This task's `shortcode.yaml` is the first consumer.

## Lessons

The task's `lessons` array lists `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, test-failures-never-out-of-scope]`. Apply per:

- **`acceptance-criteria` (weight 4)**: the spec's Phase 3 acceptance criterion is "shortcodes render correctly on the published frontend." The current shipped state does NOT meet this (CF7 form is stripped). This task's browser test verifies the criterion is now met end-to-end via functional form submission, not just visual rendering.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: the browser test uses agent-browser against the live docker premium site, not Playwright. The existing Phase 3 fixture page (post 329) with named CF7 shortcode (form 328) is the live reproduction.
- **`test-failures-never-out-of-scope` (weight 5)**: this task IS the in-scope fix for a test-coverage gap that shipped in Phase 3. The original `test_wce_text_strips_form_elements_in_kses_context` test pinned the broken behaviour as a contract — this task flips the test to pin the correct behaviour.

Universal lessons load-bearing here:

- **`acceptance-criteria-supersedes-test-pinning`** (implicit) — when a test pins behaviour that contradicts the spec's acceptance criterion, the test is wrong, not the criterion. The fix is to update the test, not to defer the acceptance criterion.
- **`handoff-runtime-read`** — read helpers.php and HelpersTest.php at runtime; don't trust line numbers from this prompt as authoritative.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md`:

1. **What was implemented** — the helper fix, the test class updates, the compose-helper addition, the shortcode.yaml authoring, the spec.md A7 update, the browser-test evidence
2. **Files changed** — helpers.php, HelpersTest.php, shortcode.yaml (new), spec.md
3. **Deviations** — explicit acknowledgement that this task remediates a wpi-3-1 latent bug; the trust-model decision on script-tag survival
4. **Lessons applied** — enumerate all three prescribed lessons + universals

Browser-test evidence (screenshots + DOM snapshots + form-submission outcome) goes in the handoff per the canonical browser-test result format.

After all work, write `handoffs/process-reflection-generator.md`. Focus on tool-call friction.
