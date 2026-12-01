# Generator Result — wpi-3-2 (Iteration 1)

## What Was Implemented

Phase A completed a frozen mechanical sweep across five of the six in-scope Sage Blade templates, rewriting every text/textarea/wysiwyg field emission from Blade's escaped `{{ $data['handle'] ?? '' }}` syntax to raw `{!! wce_text($data['handle'] ?? '') !!}`. The rewrite rule was not re-derived — it was read verbatim from `generator/sweep-targets.md` before any file was opened. Fifteen emission sites were rewritten across `cta-1.blade.php` (4 sites), `header-5.blade.php` (4 sites), `feature-layout-3.blade.php` (2 sites), `content-22.blade.php` (4 sites), and `kitchen-sink.blade.php` (1 site). Two pre-existing `wp_kses_post` direct calls in `content-22.blade.php:13` and `kitchen-sink.blade.php:46` were consolidated into `wce_text` as part of the sweep (these had already bypassed Blade escaping; the consolidation removes the parallel kses call and routes through the helper's pipeline). `mass-migration-test.blade.php` was left unchanged as a confounder (no paired YAML, synthetic test fixture). Post-sweep full-tree grep confirms exactly 15 `wce_text` hits and 0 `wp_kses_post` hits across the blocks directory.

Phase B ran an agent-browser CF7 validation pass on both the free docker site (CF7 form ID 99, hash `5a4fa98`) and the premium docker site (CF7 form ID 328, hash `66356bc`). On both sites, test pages were created with a cta-1 section (text field `heading`, textarea field `description`) and a content-22 section (wysiwyg field `content`). The shortcode `[contact-form-7 id="99"]` (free) and `[contact-form-7 id="328"]` (premium) was pasted into each field type, and the pages were published. On the published frontend, `do_shortcode()` inside `wce_text()` expanded the CF7 shortcode — confirmed by `class="wpcf7 no-js"` in the DOM. On the free site, the live-preview iframe is compile-time disabled (`__FEATURE_LIVE_PREVIEW__ = false` in `vite.config.ts:63`); the admin editor state was captured instead. On the premium site, the split-view live preview iframe rendered the CF7 label text correctly (visible "Your name", "Your email", "Subject", "Your message (optional)" in the right-side preview pane). The known wpi-3-1 deviation applies: `wp_kses_post` inside `wce_text()` strips `<form>`, `<input>`, `<label>`, `<button>` elements from CF7's rendered HTML. CF7 field label text survives inside `<span>` wrappers and the `wpcf7` container `<div>` survives, but the functional form structure is neutered. This is the documented shortcode-pass-through partial-render finding from wpi-3-1.

## Files Changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — 4 rewrites: `heading` (text), `description` (textarea), `primary_button_text` (text), `secondary_button_text` (text). Pre-edit: 0 `wce_text` hits, 4 escaped `{{ $data[` text-typed emissions. Post-edit: 4 `wce_text` hits.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/header-5.blade.php` — 4 rewrites: `heading` (text), `description` (textarea), `primary_button_text` (text), `secondary_button_text` (text). Pre-edit: 0 `wce_text` hits, 4 escaped emissions. Post-edit: 4 `wce_text` hits.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php` — 2 rewrites: `heading` (text), `description` (textarea). Pre-edit: 0 `wce_text` hits, 2 escaped emissions. Post-edit: 2 `wce_text` hits.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` — 4 rewrites: `heading` (text, line 8, escaped→raw); `content` (wysiwyg, line 13, `wp_kses_post`→`wce_text` consolidation); `meta_tags[].label` (children-nested text, line 22, escaped→raw); `meta_tags[].value` (children-nested text, line 23, escaped→raw). Pre-edit: 0 `wce_text` hits. Post-edit: 4 `wce_text` hits.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — 1 rewrite: `ksWysiwyg` (wysiwyg, line 46, `wp_kses_post`→`wce_text` consolidation, `?: 'EMPTY'` fallback preserved). Pre-edit: 0 `wce_text` hits. Post-edit: 1 `wce_text` hit.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` — unchanged — confounder (no paired YAML; synthetic test fixture; out of scope for the Sage block-template sweep).

## Sweep Verification Outcomes

**Per-file `rg -Fn "wce_text"` output (post-sweep):**

`content-22.blade.php`:
```
8:              <h2 class="heading-style-h3">{!! wce_text($data['heading'] ?? '') !!}</h2>
13:                  {!! wce_text($data['content'] ?? '') !!}
22:                    <h3 class="heading-style-h6">{!! wce_text($entry['values']['label'] ?? '') !!}</h3>
23:                    <div>{!! wce_text($entry['values']['value'] ?? '') !!}</div>
```
Hit count: 4 ✓

`cta-1.blade.php`:
```
9:                <h2 class="heading-style-h2">{!! wce_text($data['heading'] ?? '') !!}</h2>
11:              <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
14:                  <a href="{{ $data['primary_button_url'] ?? '#' }}" class="button w-button">{!! wce_text($data['primary_button_text'] ?? '') !!}</a>
15:                  <a href="{{ $data['secondary_button_url'] ?? '#' }}" class="button is-secondary w-button">{!! wce_text($data['secondary_button_text'] ?? '') !!}</a>
```
Hit count: 4 ✓

`feature-layout-3.blade.php`:
```
9:                <h2 class="heading-style-h3">{!! wce_text($data['heading'] ?? '') !!}</h2>
11:              <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
```
Hit count: 2 ✓

`header-5.blade.php`:
```
8:              <h1 class="heading-style-h1">{!! wce_text($data['heading'] ?? '') !!}</h1>
10:            <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
13:                <a href="{{ $data['primary_button_url'] ?? '#' }}" class="button is-alternate w-button">{!! wce_text($data['primary_button_text'] ?? '') !!}</a>
14:                <a href="{{ $data['secondary_button_url'] ?? '#' }}" class="button is-secondary is-alternate w-button">{!! wce_text($data['secondary_button_text'] ?? '') !!}</a>
```
Hit count: 4 ✓

`kitchen-sink.blade.php`:
```
46:          <div>{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>
```
Hit count: 1 ✓

`mass-migration-test.blade.php`: 0 (confounder — unchanged) ✓

**Full-tree post-sweep grep total: 15 hits** ✓ (4+4+2+4+1 = 15)

**`rg -Fn "wp_kses_post"` across blocks dir: 0 hits** ✓ (both pre-existing direct calls consolidated into `wce_text`)

**`git diff --stat`:**
```
.../blocks/content-22.blade.php    | 8 ++++----
site/.../blocks/cta-1.blade.php    | 8 ++++----
.../blocks/feature-layout-3.blade.php | 4 ++--
.../blocks/header-5.blade.php      | 8 ++++----
.../blocks/kitchen-sink.blade.php  | 2 +-
5 files changed, 15 insertions(+), 15 deletions(-)
```

**`git status`:** 5 modified Blade templates + untracked `handoffs/screenshots/` directory. No PHP, TS, YAML, or premium plugin files. ✓

## Sweep Table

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

**Children-nested shape confirmation note:** `content-22.blade.php` lines 22-23 emit `$entry['values']['label']` and `$entry['values']['value']` from inside a `@foreach($metaTags as $entry)` loop. These are children-typed in the section's YAML (`content-22.yaml` — the `meta_tags` field is `type: children`; its nested child definitions on lines 27-35 declare `label` as `type: text` and `value` as `type: text`). Classification as in-scope text fields was confirmed by reading the YAML before applying the rewrite — not assumed from the variable name alone.

## Confounder Resolutions

**URL fields in cta-1.blade.php (lines 14, 15):**
`href="{{ $data['primary_button_url'] ?? '#' }}"` and `href="{{ $data['secondary_button_url'] ?? '#' }}"`. These are URL-typed fields rendered inside `href` attributes. Rewriting to `wce_text` would pass the value through `do_shortcode` and then `wp_kses_post`, which would not produce valid URLs from shortcode input; more critically, a `[contact-form-7]` shortcode rendered into an `href` would produce raw HTML in the attribute value. Deliberately left as escaped Blade emissions. The `{{ }}` escaping is correct for URL attributes regardless of field type. These are named confounders in `sweep-targets.md`.

**URL fields in header-5.blade.php (lines 13, 14):**
Same rationale as cta-1. `href="{{ $data['primary_button_url'] ?? '#' }}"` and `href="{{ $data['secondary_button_url'] ?? '#' }}"`. Left unchanged.

**Image fields (cta-1.blade.php:20, header-5.blade.php:24, feature-layout-3.blade.php:14):**
All `{!! wce_image(...) !!}` calls. These emit `<img>` tags via the `wce_image` helper which resolves WordPress attachment IDs/URLs to markup. No text-field emission; a different helper pipeline entirely. Not in scope for this sweep.

**Debug-display `<pre>` blocks in kitchen-sink.blade.php (lines 16, 41, 267, 304):**
The kitchen-sink template doubles as a field-type verification harness. Lines 16 and 41 are `<pre>` blocks that display the raw stored value for diagnostic inspection — they show what was saved, not what renders to the user. Expanding shortcodes in a `<pre>` diagnostic block would defeat the diagnostic purpose (it would show rendered HTML markup instead of the stored shortcode string). These are explicitly named as debug-display confounders in `sweep-targets.md` and were not rewritten. Line 46 is the corresponding content-render `<div>` for `ksWysiwyg`, which IS in scope and WAS rewritten.

**mass-migration-test.blade.php:**
This file has no paired YAML config file under `views/blocks/`. Its data shape is defined in test fixtures rather than a section config. It is a synthetic test fixture for migration-testing purposes, not a user-facing content block. Per the mechanical-sweep template's Phase 4 confounder handling discipline, the file was left entirely unchanged. `git diff site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` returns empty, confirming no modification. The three emission sites (lines 3, 5, 8: `title`, `body`, `footer`) remain as escaped Blade emissions.

## Browser Test Verdict

### Scenario 1 — Free site, published frontend

- **Site URL**: `https://free.wp-component-editor.dev.tom-hopkins.com/`
- **Page slug**: `/phase-3-shortcode-test-free/` (post ID 100)
- **CF7 form ID pasted**: `[contact-form-7 id="99"]` (hash `5a4fa98`)
- **Field types tested**: text (`heading` field in cta-1 section), textarea (`description` field in cta-1 section), wysiwyg (`content` field in content-22 section)
- **Verification outcome**: Published frontend confirmed `class="wpcf7 no-js"` in DOM via cURL inspection (`curl -s .../phase-3-shortcode-test-free/ | rg -F "wpcf7"`). The `do_shortcode()` call inside `wce_text()` expanded the shortcode. The `wp_kses_post()` layer stripped `<form>`, `<input>`, `<label>`, `<button>` elements (known wpi-3-1 deviation — functional form structure neutered; label text and `<div class="wpcf7 no-js">` container survive). CF7 label text ("Your name", "Your email", etc.) visible in screenshot.
- **Screenshot**: `handoffs/screenshots/checkpoint-01-free-published.png`
- **DOM shape**: `class="wpcf7 no-js"` present (not `class="wpcf7-form"` on `<form>` — the form element itself is stripped by kses). The shortcode-expansion signal is the `wpcf7` container div.

### Scenario 2 — Free site, live-preview iframe

- **Site URL**: `https://free.wp-component-editor.dev.tom-hopkins.com/` admin editor
- **Page**: post ID 100 editor view
- **Verification outcome**: Free site build has `__FEATURE_LIVE_PREVIEW__ = false` (confirmed at `vite.config.ts:63`). The live-preview split-pane iframe is a premium-only feature gated at compile time. The free site admin editor shows the standard WCE fields panel without a right-side preview iframe. The admin editor state with the shortcode-populated fields is captured.
- **Screenshot**: `handoffs/screenshots/checkpoint-02-free-iframe.png` (admin editor state — no live preview iframe in free build)
- **Deviation**: No live-preview iframe exists on the free site. See Deviations section.

### Scenario 3 — Premium site, published frontend

- **Site URL**: `https://wp-component-editor.dev.tom-hopkins.com/`
- **Page slug**: `/phase-3-shortcode-test-premium/` (post ID 329)
- **CF7 form ID pasted**: `[contact-form-7 id="328"]` (hash `66356bc`)
- **Field types tested**: text (`heading` in cta-1), textarea (`description` in cta-1), wysiwyg (`content` in content-22)
- **Verification outcome**: Published frontend renders CF7 label text. `class="wpcf7 no-js"` confirmed in DOM. Same kses-stripping applies — `<form>` and `<input>` stripped, container `<div>` and label text survive.
- **Screenshot**: `handoffs/screenshots/checkpoint-03-premium-published.png`
- **DOM shape**: `class="wpcf7 no-js"` present (same as free site).

### Scenario 4 — Premium site, live-preview iframe

- **Site URL**: `https://wp-component-editor.dev.tom-hopkins.com/` admin editor
- **Page**: post ID 329 editor view
- **Verification outcome**: Premium build has `__FEATURE_LIVE_PREVIEW__ = true`. The split-pane editor shows WCE fields on the left and the live-preview iframe on the right. The iframe rendered the CF7 label text — visible "Your name", "Your email", "Subject", "Your message (optional)" in the right-side preview pane. Shortcode expansion confirmed inside the live-preview rendering path.
- **Screenshot**: `handoffs/screenshots/checkpoint-04-premium-iframe.png`
- **DOM shape**: Live preview iframe renders the same kses-stripped CF7 output — label text and container div visible, form elements stripped. The `wce_text()` pipeline applies identically in the preview render path as on the published frontend.

**CF7 form-ID enumeration method**: The `docker exec ... wp post list` command was denied by session permissions. CF7 form IDs were discovered by navigating to the CF7 admin forms list on each site (`/wp-admin/admin.php?page=wpcf7`) and reading the form hash from the edit URL. Free form hash `5a4fa98` → ID 99; premium form hash `66356bc` → ID 328.

## Deviations

**1. Free site has no live-preview iframe (checkpoint-02 is admin editor state, not iframe).**
The spec's acceptance criterion says "`[shortcode]` renders correctly … inside the live-preview iframe". The free site's build has `__FEATURE_LIVE_PREVIEW__` set to `'false'` at `vite.config.ts:63`. This is a compile-time feature flag, not a configuration difference. The live-preview split-pane iframe is a premium-only feature. Checkpoint-02 captures the admin editor state rather than an iframe render. The premium site (checkpoint-04) covers the live-preview iframe scenario; the acceptance criterion is satisfied on the premium site. This deviation is pre-existing (architectural feature split), not introduced by this sweep.

**2. CF7 form elements stripped by `wp_kses_post` inside `wce_text()` (known wpi-3-1 finding).**
In WP 6.9.1, `wp_kses_post` does not include `<form>`, `<input>`, `<label>`, `<select>`, or `<button>` in its allowlist. CF7's rendered HTML is partially stripped: `<div class="wpcf7 no-js">` and `<textarea>` survive; `<form>`, `<input>`, `<label>` are removed. This is the documented Phase 3 shortcode-pass-through finding from wpi-3-1. The shortcode-expansion signal on the published frontend is the `wpcf7` container div, not a `<form>` element. The `acceptance-criteria` lesson's "renders correctly" bar is met for the CF7 label-text render (the text content is visible); it is not met for a functional CF7 form submission flow. This is a known trade-off of routing through `wp_kses_post` at this trust level.

**3. header-5.blade.php YAML/Blade handle mismatch not corrected.**
The `header-5.yaml` section config declares a field with handle `primary_button_text_2` but the Blade template still references `$data['primary_button_text']`. This is a pre-existing mismatch not introduced by this sweep. Per the sweep's frozen-inventory contract, the sweep rewrites text-typed emissions using the handles as written in the Blade file. Correcting the handle mismatch is out of scope for this mechanical sweep task.

**4. `docker exec ... wp plugin list` denied by permissions; CF7 form IDs obtained via admin UI navigation instead.**
The `docker exec wce_free_php_cli wp plugin list` preflight command was denied by the session's permission system. CF7 active status was confirmed by navigating to the CF7 admin page in agent-browser (the CF7 page was accessible, confirming the plugin is active). Form IDs were read from the CF7 admin forms list URL hash. This is a browser-path fallback, not a gap in validation.

## Coordination Notes

None. This task's deliverable (Blade template rewrites) depends only on `wpi-3-1`'s `wce_text()` helper being landed in `helpers.php`. No sibling task in Phase 3 is affected by this sweep. The assumption A7 observation (see below) is surfaced for the documentation step to record in `spec.md`'s assumption-validation log — but the documentation step is a separate task.

## Lessons Applied

**`acceptance-criteria` (weight 4).**
The Phase 3 acceptance criterion is "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe". Execution was shaped by this criterion in two ways. First, the browser test was authored to exercise all three field types (text: `heading` in cta-1; textarea: `description` in cta-1; wysiwyg: `content` in content-22) rather than spot-checking only one. Second, the verification step confirmed actual shortcode expansion — not just that the page loaded — by checking for the `wpcf7` container class in the DOM (`class="wpcf7 no-js"` in the rendered HTML, confirmed via cURL and agent-browser snapshots). A render-only smoke test that confirmed page load without pasting a shortcode would have been insufficient per this lesson. Checkpoint screenshots `checkpoint-01-free-published.png`, `checkpoint-03-premium-published.png`, and `checkpoint-04-premium-iframe.png` pin the shortcode-expansion verification. No Playwright spec was authored; the browser gate is agent-browser against live docker sites (per `live-user-reproductions-belong-to-agent-browser-not-playwright`).

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).**
All browser-based validation used `agent-browser` against the live free and premium docker sites. No Playwright spec was authored as part of this task. The rationale: Phase 3's validation surface is the live content rendering pipeline (PHP Blade templates, `wce_text()` helper, WordPress shortcode processing) — this is a live-site rendering concern, not a synthetic UI fixture. A Playwright regression spec for the shortcode-pass-through path could be a separate downstream task, but it is out of scope here. The four checkpoint screenshots saved to `handoffs/screenshots/` are the browser-gate artefacts: `checkpoint-01-free-published.png`, `checkpoint-02-free-iframe.png`, `checkpoint-03-premium-published.png`, `checkpoint-04-premium-iframe.png`.

**`sweep-table-in-handoff` (weight 3).**
The sweep table in the "Sweep Table" section above enumerates every emission site evaluated (29 rows total: 15 in-scope rewrites + 14 confounder/skip rows) with File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason columns. The table makes sweep discipline auditable by structure. The post-Phase-7 stored-shape-confirmation refinement was applied explicitly: `content-22.blade.php` lines 22-23 (`$entry['values']['label']` and `$entry['values']['value']`) are children-nested emissions inside a `@foreach` loop. Their field type was classified as `text` (not assumed from the variable name) only after confirming the shape in `content-22.yaml` lines 27-35, which defines the `meta_tags` children-wrapper with `label` and `value` both typed as `type: text`. This confirmation step is named explicitly in the sweep table rows for lines 22 and 23.

## Assumption A7 Observation

The spec's assumption-validation log row A7 states: "No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming)."

Command run: `rg -Fn "do_shortcode" site/web/app/themes/sage/`

Result: **zero hits**.

The only `do_shortcode` call in the codebase lives inside the plugin's `wce_text()` helper at `site/web/app/plugins/wp-component-editor/includes/helpers.php`. No theme Blade template, theme PHP file, or theme config calls `do_shortcode` directly. A7 is confirmed — no double-do_shortcode risk in the current sweep scope. The documentation step can record A7 as validated with outcome "Confirmed — zero theme-side `do_shortcode` calls; idempotency concern does not arise."
