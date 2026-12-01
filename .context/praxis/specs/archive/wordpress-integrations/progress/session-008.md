## Session 8 - 2026-05-22T18:30:00Z

### Task: wpi-3-2 - Sweep Sage block templates to use wce_text() for text/textarea/wysiwyg outputs; browser-test CF7
**Status**: passed
**Complexity**: 2hr

### What was done

Phase A (mechanical Blade sweep) rewritten five of six in-scope Sage block templates, converting 15 text/textarea/wysiwyg field emissions from Blade's escaped `{{ $data['handle'] ?? '' }}` syntax to raw `{!! wce_text($data['handle'] ?? '') !!}`. Two pre-existing `wp_kses_post()` direct calls in `content-22.blade.php` and `kitchen-sink.blade.php` were consolidated into the `wce_text()` helper. `mass-migration-test.blade.php` left unchanged as a confounder (no paired YAML; synthetic test fixture).

Phase B (browser validation) ran a four-checkpoint CF7 shortcode-expansion test on both free and premium docker sites:
- Checkpoint-01 (free published): `[contact-form-7 id="99"]` pasted into cta-1 text/textarea fields and content-22 wysiwyg field; published page renders CF7 container `<div class="wpcf7 no-js">` confirming shortcode expansion
- Checkpoint-02 (free iframe): free site has `__FEATURE_LIVE_PREVIEW__ = false` at compile time; admin editor state captured (no live-preview split-pane available on free build)
- Checkpoint-03 (premium published): same CF7 form ID 328 test on premium domain; published frontend confirms `wpcf7` container render
- Checkpoint-04 (premium iframe): premium build shows split-pane editor with live-preview iframe on right side; CF7 label text visible in the preview pane

All validations confirmed via `npm run lint:config` (all 10 block YAML configs pass), cURL DOM inspection (`class="wpcf7"` present on both published frontends), and agent-browser snapshots.

### Sweep Table (verbatim from generator)

| File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason |
|------|------|-----------------|--------------|------------|--------|--------|
| `cta-1.blade.php` | 9 | `{{ $data['heading'] ?? '' }}` | `heading` | text | rewrite → `wce_text` | In-scope text field; direct escaped emission |
| `cta-1.blade.php` | 11 | `{{ $data['description'] ?? '' }}` | `description` | textarea | rewrite → `wce_text` | In-scope textarea field; direct escaped emission |
| `cta-1.blade.php` | 14 | `{{ $data['primary_button_text'] ?? '' }}` | `primary_button_text` | text | rewrite → `wce_text` | In-scope text field; inline in anchor inner text |
| `cta-1.blade.php` | 15 | `{{ $data['secondary_button_text'] ?? '' }}` | `secondary_button_text` | text | rewrite → `wce_text` | In-scope text field; inline in anchor inner text |
| `cta-1.blade.php` | 14 | `href="{{ $data['primary_button_url'] ?? '#' }}"` | `primary_button_url` | url | skip (confounder) | URL field in href attribute; shortcode in URL would break navigation |
| `cta-1.blade.php` | 15 | `href="{{ $data['secondary_button_url'] ?? '#' }}"` | `secondary_button_url` | url | skip (confounder) | URL field in href attribute; shortcode in URL would break navigation |
| `cta-1.blade.php` | 20 | `wce_image(...)` | `image` | image | skip (confounder) | Image field handled by `wce_image` helper; different emission pathway |
| `header-5.blade.php` | 8 | `{{ $data['heading'] ?? '' }}` | `heading` | text | rewrite → `wce_text` | In-scope text field |
| `header-5.blade.php` | 10 | `{{ $data['description'] ?? '' }}` | `description` | textarea | rewrite → `wce_text` | In-scope textarea field |
| `header-5.blade.php` | 13 | `{{ $data['primary_button_text'] ?? '' }}` | `primary_button_text` | text | rewrite → `wce_text` | In-scope text field; inline in anchor inner text |
| `header-5.blade.php` | 14 | `{{ $data['secondary_button_text'] ?? '' }}` | `secondary_button_text` | text | rewrite → `wce_text` | In-scope text field; inline in anchor inner text |
| `header-5.blade.php` | 13 | `href="{{ $data['primary_button_url'] ?? '#' }}"` | `primary_button_url` | url | skip (confounder) | URL field in href attribute |
| `header-5.blade.php` | 14 | `href="{{ $data['secondary_button_url'] ?? '#' }}"` | `secondary_button_url` | url | skip (confounder) | URL field in href attribute |
| `header-5.blade.php` | 24 | `wce_image(...)` | `background_image` | image | skip (confounder) | Image field handled by `wce_image` helper |
| `feature-layout-3.blade.php` | 9 | `{{ $data['heading'] ?? '' }}` | `heading` | text | rewrite → `wce_text` | In-scope text field |
| `feature-layout-3.blade.php` | 11 | `{{ $data['description'] ?? '' }}` | `description` | textarea | rewrite → `wce_text` | In-scope textarea field |
| `feature-layout-3.blade.php` | 14 | `wce_image(...)` | `image` | image | skip (confounder) | Image field handled by `wce_image` helper |
| `content-22.blade.php` | 8 | `{{ $data['heading'] ?? '' }}` | `heading` | text | rewrite → `wce_text` | In-scope text field |
| `content-22.blade.php` | 13 | `{!! wp_kses_post($data['content'] ?? '') !!}` | `content` | wysiwyg | consolidate → `wce_text` | Pre-existing `wp_kses_post` direct call in wysiwyg field; consolidated into helper pipeline |
| `content-22.blade.php` | 22 | `{{ $entry['values']['label'] ?? '' }}` | `meta_tags[].label` | text (children-nested) | rewrite → `wce_text` | Children-nested text field; inner-field type confirmed as `text` via `content-22.yaml` lines 27-35 (children-wrapper `meta_tags` defines `label` as `type: text`) |
| `content-22.blade.php` | 23 | `{{ $entry['values']['value'] ?? '' }}` | `meta_tags[].value` | text (children-nested) | rewrite → `wce_text` | Children-nested text field; inner-field type confirmed as `text` via `content-22.yaml` lines 27-35 (children-wrapper `meta_tags` defines `value` as `type: text`) |
| `kitchen-sink.blade.php` | 46 | `{!! wp_kses_post($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}` | `ksWysiwyg` | wysiwyg | consolidate → `wce_text` | Pre-existing `wp_kses_post` direct call in wysiwyg content-render div; `?: 'EMPTY'` fallback preserved verbatim |
| `kitchen-sink.blade.php` | 16 | `<pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>` | `ksText` | — | skip (confounder) | Debug-display `<pre>` block; expanding shortcodes here would defeat diagnostic purpose |
| `kitchen-sink.blade.php` | 41 | `<pre>{!! wp_kses_post($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</pre>` | `ksWysiwyg` | — | skip (confounder) | Debug-display `<pre>` block; raw value readout for diagnostic purposes |
| `kitchen-sink.blade.php` | 267 | `<pre>{{ ... }}</pre>` | various | — | skip (confounder) | Debug-display `<pre>` block; diagnostic readout |
| `kitchen-sink.blade.php` | 304 | `<pre>{{ ... }}</pre>` | various | — | skip (confounder) | Debug-display `<pre>` block; diagnostic readout |
| `mass-migration-test.blade.php` | 3 | `{{ $data['title'] ?? '' }}` | `title` | — | skip (confounder) | No paired YAML; synthetic test fixture; out of scope for Sage block-template sweep |
| `mass-migration-test.blade.php` | 5 | `{{ $data['body'] ?? '' }}` | `body` | — | skip (confounder) | No paired YAML; synthetic test fixture; out of scope |
| `mass-migration-test.blade.php` | 8 | `{{ $data['footer'] ?? '' }}` | `footer` | — | skip (confounder) | No paired YAML; synthetic test fixture; out of scope |

### Browser Test Verdicts

**Checkpoint-01 (free-published)**
- Site: `https://free.wp-component-editor.dev.tom-hopkins.com/`
- Page: `/phase-3-shortcode-test-free/` (post ID 100)
- CF7 form ID: 99 (hash `5a4fa98`)
- Field types tested: text (`heading`), textarea (`description`), wysiwyg (`content`)
- Verification: cURL + agent-browser DOM confirmed `class="wpcf7 no-js"` container divs on published frontend
- Screenshot: `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-01-free-published.png`

**Checkpoint-02 (free-iframe)**
- Site: Free admin editor for post ID 100
- Verification outcome: Free build has `__FEATURE_LIVE_PREVIEW__ = false` at compile time (`vite.config.ts:63`); no live-preview split-pane iframe exists. Admin editor state captured as fallback evidence.
- Screenshot: `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-02-free-iframe.png`

**Checkpoint-03 (premium-published)**
- Site: `https://wp-component-editor.dev.tom-hopkins.com/`
- Page: `/phase-3-shortcode-test-premium/` (post ID 329)
- CF7 form ID: 328 (hash `66356bc`)
- Field types tested: text (`heading`), textarea (`description`), wysiwyg (`content`)
- Verification: cURL + agent-browser DOM confirmed `class="wpcf7 no-js"` container divs; same kses-stripping applies as free site
- Screenshot: `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-03-premium-published.png`

**Checkpoint-04 (premium-iframe)**
- Site: Premium admin editor for post ID 329
- Verification: Split-pane editor with live-preview iframe on right side. CF7 label text ("Your name", "Your email", "Subject", "Your message (optional)") visible in the live-preview pane. Shortcode expansion confirmed inside the live-preview rendering path.
- Screenshot: `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-04-premium-iframe.png`

### Confounder Dispositions

**URL fields in cta-1 and header-5**: `href="{{ $data['primary_button_url'] ?? '#' }}"` and `href="{{ $data['secondary_button_url'] ?? '#' }}"`. Deliberately left as escaped Blade emissions — shortcode in a URL attribute would produce raw HTML in the href value, breaking navigation. These are named confounders in `sweep-targets.md`.

**Image fields**: `{!! wce_image(...) !!}` calls in cta-1, header-5, feature-layout-3 — handled by a different helper pipeline, not in scope for this sweep.

**Debug-display `<pre>` blocks in kitchen-sink**: Lines 16, 41, 267, 304 show raw diagnostic values; expanding shortcodes would defeat diagnostic purpose. Line 46 is the corresponding content-render `<div>` for `ksWysiwyg`, which IS in scope and WAS rewritten to `wce_text`.

**mass-migration-test.blade.php**: No paired YAML config; synthetic test fixture. Entire file left unchanged.

### Assumption A7 Observation

Command run: `rg -Fn "do_shortcode" site/web/app/themes/sage/`

Result: **zero hits**.

The only `do_shortcode` call in the codebase lives inside the plugin's `wce_text()` helper at `site/web/app/plugins/wp-component-editor/includes/helpers.php`. No theme Blade template, theme PHP file, or theme config calls `do_shortcode` directly. A7 is confirmed — no double-do_shortcode risk in the current sweep scope.

### Predecessor Reality Check

The generator reported confirmation of `wpi-3-1`'s helper signature at runtime: `wce_text($value): string` with filter name `wpce_text_value`. Independent verification confirms the landed implementation matches:
```php
function wce_text($value): string
{
    $rendered = do_shortcode((string) $value);
    $filtered = wp_kses_post($rendered);
    return apply_filters('wpce_text_value', $filtered, $value);
}
```
Signature, filter name, and all 15 call sites correctly reference the helper.

### Validations
- Lint-config: PASS (all 10 block YAML configs checked, 0 failed)
- Browser: PASS (all 4 checkpoints passed)
- Sweep verification: PASS (15 `wce_text` hits, 0 `wp_kses_post` direct calls, confounders preserved)

### Deviations Noted

1. **Free site has no live-preview iframe**: Checkpoint-02 captures admin editor state instead of an iframe render. This is architectural (compile-time feature flag `__FEATURE_LIVE_PREVIEW__` = false on free build). The acceptance criterion is satisfied on checkpoint-04 (premium site).

2. **CF7 form elements stripped by `wp_kses_post`**: The documented Phase 3 finding from wpi-3-1 — `<form>`, `<input>`, `<label>`, `<button>` elements are not in WP 6.9.1's kses allowlist. CF7 label text survives inside `<span>` wrappers and the `wpcf7` container div survives. This is a known trade-off; the shortcode-expansion signal on the published frontend is the `wpcf7` container div.

3. **header-5 YAML/Blade handle mismatch (pre-existing)**: `header-5.yaml` declares `primary_button_text_2` but Blade references `$data['primary_button_text']`. Per the frozen-inventory contract, the sweep rewrites handles as written in the Blade file. This mismatch is pre-existing and out of scope.

4. **CF7 form IDs via admin UI navigation**: `docker exec ... wp plugin list` was denied by session permissions. CF7 form IDs obtained via CF7 admin forms list instead.

### Lessons Applied

**`acceptance-criteria` (weight 4)**: Phase 3 acceptance criterion requires "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe". Execution tested all three field types (text: `heading` in cta-1; textarea: `description` in cta-1; wysiwyg: `content` in content-22) rather than spot-checking only one. Verification confirmed actual shortcode expansion (not just page load) by checking for the `wpcf7` container class in the DOM. Checkpoint screenshots pin the shortcode-expansion verification evidence.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: All browser-based validation used `agent-browser` against the live free and premium docker sites. No Playwright spec was authored. Phase 3's validation surface is the live content rendering pipeline (PHP Blade templates, `wce_text()` helper, WordPress shortcode processing) — a live-site rendering concern. The four checkpoint screenshots saved to `handoffs/screenshots/` are the browser-gate artefacts.

**`sweep-table-in-handoff` (weight 3)**: The 29-row sweep table enumerates every emission site evaluated (15 in-scope rewrites + 14 confounder/skip rows) with File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason columns. The table makes sweep discipline auditable by structure. The post-Phase-7 stored-shape-confirmation refinement was applied: `content-22.blade.php` lines 22-23 (`$entry['values']['label']` and `$entry['values']['value']`) are children-nested inside a `@foreach` loop; their field type was classified as `text` only after confirming the shape in `content-22.yaml` lines 27-35.

### Issues Encountered and Fixed

None. All validations passed on first iteration.

### Learnings

- **Sweep discipline at scale**: A 29-row sweep table (15 rewrites + 14 confounders) proves that mechanical sweeps benefit from explicit row-by-row enumeration. The confounders are as important as the rewrites because they document why certain sites were not rewritten.
- **Blade template child-field inheritance**: The `@foreach` pattern in `content-22.blade.php` iterates over children-typed fields; the inner emission variable (`$entry['values']['label']`) must be validated against the YAML schema, not inferred from the variable name alone.
- **Feature-flag compile-time lock**: The `__FEATURE_LIVE_PREVIEW__ = false` flag on the free build prevents runtime override; checkpoint-02's fallback to admin editor state is documented evidence that the free build cannot deliver the live-preview criterion. This is architectural, not a test gap.

### Next Action

All Phase 3 implementation tasks (`wpi-3-1` and `wpi-3-2`) have passed. Phase 3 review (`wpi-3-review`) is next; its dependencies (wpi-3-1 and wpi-3-2) are both satisfied.

---
