# Generator Result — rsh-5-2: Starter-kit template escaping sweep (three themes, two dialects)

## What was implemented

This task ran an exhaustive, inventory-independent output-escaping sweep across all three shippable starter-kit themes (`sage`, `starterkit`, `starterkit-classic`), covering both the Blade dialect and the classic-PHP dialect. The sweep closed the `javascript:`/`data:` URL-scheme gap in every `href`/`src` attribute that renders a url-typed field value, hex-validated every color-field value rendered into an inline `style` attribute, and annotated every intentional raw `sek_text()`/`<?= sek_text(...) ?>` sink with a one-line comment marking it save-sanitizer-backstopped — without adding any escaping/kses to those sinks (which would reintroduce the `wpi-6-4` regression).

The enumeration was run independently of the plan's named-file list, per `rg -n 'sek_text|href=|src=|style=' -g '*.blade.php' <root>` (Blade roots) and the classic-PHP equivalent (`-g '*.php'`) plus a targeted `esc_html\(` sweep to catch the anti-pattern the plan didn't name. This surfaced two things beyond the plan's Blade-only scope, exactly as flagged in the task brief:

1. **The entire `starterkit-classic` PHP tree** (13 block templates under `blocks/*.php`) — the plan named the classic theme but never enumerated its sites.
2. **The `esc_html($url)`-in-`href` anti-pattern** — the classic theme's dominant escaping idiom (`<?= esc_html($x) ?>`) was applied uniformly to url values too, which entity-encodes but does not strip a `javascript:`/`data:` scheme. Found in 6 classic-PHP files (hero, team, pricing×2 sites, related-articles, callout, job-listing) plus the equivalent `src=` case in showreel's gallery-item image tag.

For every `@foreach`/`foreach` loop touching a compound or repeater field, I read the corresponding React field component (`LinkField.tsx`, `RepeaterField.tsx`, `SectionsField.tsx`, `ChildrenField.tsx`) or the file's own field docblock (which documents the exact stored shape per field) before classifying the loop variable — e.g. confirming the `link` compound field's stored shape is `{label, type, url, page, pageTitle, anchor, target}` (so `.url` is always a plain string safe to `esc_url()` regardless of `.type`), and that `team.members` nests fields under `.values` (children instances) while `pricing.plans` reads flat off the row (repeater rows).

I also confirmed via `SEK\SectionDataSanitizer` (`site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php`) that `url`/`thumbnail` are treated as `URL_SUBFIELD_KEYS` and get `esc_url_raw` at save time inside every compound object (`link`, `post-object`, `file`, `gallery`, etc.) — this confirmed that `post['url']` (post-object row) and `item['thumbnail']`/`item['url']` (gallery items) are the same class of url-typed value as a bare `url`/`link` field, and are therefore in-scope for the `esc_url()` render-time fix, not out-of-scope just because they come from a compound/array field.

## Files changed

### sage (Blade)

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — `esc_url()` on `primary_button_url`/`secondary_button_url` hrefs; per-file backstop comment for the file's `sek_text()` sinks.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/header-5.blade.php` — same `esc_url()` fix on both CTA hrefs; per-file backstop comment.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` — per-file backstop comment only (no href/style sites; 4 `sek_text()` sinks).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php` — per-file backstop comment only (2 `sek_text()` sinks, no href/style sites).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — `sanitize_hex_color()` on the `ksColor` inline-style swatch; `esc_url()` on the `ksLink.url` href; inline backstop comment on the single `ksWysiwyg` `sek_text()` sink.
- `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` — checked, zero matches (no `sek_text`/`href=`/`src=`/`style=`); untouched.

### starterkit (Blade)

- `hero.blade.php` — `esc_url()` on `primaryCta.url`; per-file backstop comment.
- `team.blade.php` — `esc_url()` on `profileUrl` href; per-file backstop comment.
- `pricing.blade.php` — `sanitize_hex_color()` on `accentColor` style; `esc_url()` on `cta.url` href; per-file backstop comment.
- `related-articles.blade.php` — `esc_url()` on `post.url` href; per-file backstop comment.
- `callout.blade.php` — `esc_url()` on `primaryLink.url` href; per-file backstop comment.
- `job-listing.blade.php` — `esc_url()` on `applyLink.url` href; per-file backstop comment.
- `showreel.blade.php` — `esc_url()` added to the gallery-item `<img src>` (the one site in this file that was still unescaped; the `reelUrl` and `deckFile.url` hrefs already had `esc_url()` pre-existing); per-file backstop comment.
- `feature-highlights.blade.php`, `cta.blade.php`, `testimonial.blade.php`, `faq.blade.php`, `event.blade.php`, `find-us.blade.php` — per-file backstop comment only (no href/style fix sites in these files; `find-us.blade.php`'s and `team.blade.php`'s `mailto:` hrefs are `n/a`, not fixed — see table).

(All paths rooted at `/data/projects/wp-component-editor/site/web/app/themes/starterkit/resources/views/blocks/`.)

### starterkit-classic (classic PHP)

- `hero.php` — `esc_html($primaryCta.url)` → `esc_url()`; per-file backstop comment.
- `team.php` — `esc_html($profileUrl)` → `esc_url()`; per-file backstop comment.
- `pricing.php` — `esc_html($accentColor)` → `sanitize_hex_color()`; `esc_html($cta.url)` → `esc_url()`; per-file backstop comment.
- `related-articles.php` — `esc_html($post.url)` → `esc_url()`; per-file backstop comment.
- `callout.php` — `esc_html($primaryUrl)` → `esc_url()`; per-file backstop comment.
- `job-listing.php` — `esc_html($applyLink.url)` → `esc_url()`; per-file backstop comment.
- `showreel.php` — `esc_html($item.thumbnail/url)` → `esc_url()` on the gallery `<img src>`; per-file backstop comment. (`reelUrl`/`deckFile.url` hrefs were already double-wrapped `esc_html(esc_url($x))` — pre-existing and already correct; left unchanged.)
- `feature-highlights.php`, `cta.php`, `testimonial.php`, `faq.php`, `event.php`, `find-us.php` — per-file backstop comment only.

(All paths rooted at `/data/projects/wp-component-editor/site/web/app/themes/starterkit-classic/blocks/`.)

**31 files touched total** (5 sage + 13 starterkit + 13 starterkit-classic minus `mass-migration-test.blade.php` which had zero matches). Zero `.ts`/`.tsx` files touched; zero plugin PHP touched; `helpers.php` (`sek_text()`) untouched in all three theme `app/`/`inc/` helper directories and in the plugin.

## Reconciliation sweep table

Enumeration was **inventory-independent**: run per-theme with `rg -n 'sek_text|href=|src=|style=' -g '*.blade.php' <sage-root>`, the same for `<starterkit-root>`, and `rg -n 'sek_text|href=|src=|style=' -g '*.php' <starterkit-classic-root>` plus a second pass `rg -n 'href="<?= esc_html|src="<?= esc_html'` to specifically surface the classic-theme anti-pattern. This is what surfaced (a) the entire `starterkit-classic` tree, which the plan named but never enumerated, and (b) the `esc_html($url)`-in-href/src anti-pattern in 7 classic-PHP files, which the plan never named at all.

Rows are grouped by theme (no separate theme column exists in the pinned header, so the theme/file is embedded in the "Loop / access pattern" column). **Docblock-comment prose lines** that literally contain the substring `sek_text()` (field-description text like "`-> heading, via sek_text()`") are real grep matches but are not code — they are collapsed into one `exempt` row per file rather than exploded per occurrence, to keep the security-relevant signal legible; each collapsed row states the count. Likewise, the classic theme's `esc_html(...)` sweep (run specifically to hunt the href/src anti-pattern) incidentally matched plain-text/CSS-class `esc_html()` calls with no url/color relevance (e.g. `esc_html($label)`, `esc_html($departmentLabel)`, computed numeric percentages) — these are `n/a` and are likewise noted once per file rather than exploded.

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| **sage/content-22.blade.php:8** `{!! sek_text($data['heading']) !!}` | scalar text | field docblock (n/a — scalar) | intentional-backstopped | raw sink, save-sanitizer backstopped, per-file comment added |
| **sage/content-22.blade.php:13** `{!! sek_text($data['content']) !!}` | scalar wysiwyg-ish string | n/a | intentional-backstopped | same |
| **sage/content-22.blade.php:22** `@foreach($metaTags as $entry)` → `sek_text($entry['values']['label'])` | repeater/children row, values-nested | field docblock ("meta_tags" repeater shape) | intentional-backstopped | same |
| **sage/content-22.blade.php:23** same loop → `sek_text($entry['values']['value'])` | same | same | intentional-backstopped | same |
| **sage/cta-1.blade.php:9** `sek_text($data['heading'])` | scalar text | n/a | intentional-backstopped | same |
| **sage/cta-1.blade.php:11** `sek_text($data['description'])` | scalar text | n/a | intentional-backstopped | same |
| **sage/cta-1.blade.php:14** `href="{{ $data['primary_button_url'] }}"` | scalar url field | field is `url` type per config | **fix** | `esc_url()` added — closes `javascript:` gap |
| **sage/cta-1.blade.php:14** same line, `sek_text($data['primary_button_text'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **sage/cta-1.blade.php:15** `href="{{ $data['secondary_button_url'] }}"` | scalar url field | field is `url` type | **fix** | `esc_url()` added |
| **sage/cta-1.blade.php:15** same line, `sek_text($data['secondary_button_text'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **sage/cta-1.blade.php:23** `sek_text($data['cta_shortcode'])` | shortcode field, `do_shortcode()` | n/a | intentional-backstopped | raw shortcode sink |
| **sage/feature-layout-3.blade.php:9,11** `sek_text(heading)`, `sek_text(description)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **sage/header-5.blade.php:8,10** `sek_text(heading)`, `sek_text(description)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **sage/header-5.blade.php:13** `href="{{ $data['primary_button_url'] }}"` | scalar url field | field is `url` type | **fix** | `esc_url()` added |
| **sage/header-5.blade.php:13** same line, `sek_text(primary_button_text)` | scalar text | n/a | intentional-backstopped | raw sink |
| **sage/header-5.blade.php:14** `href="{{ $data['secondary_button_url'] }}"` | scalar url field | field is `url` type | **fix** | `esc_url()` added |
| **sage/header-5.blade.php:14** same line, `sek_text(secondary_button_text)` | scalar text | n/a | intentional-backstopped | raw sink |
| **sage/kitchen-sink.blade.php:46** `sek_text($data['ksWysiwyg'])` | scalar wysiwyg | field docblock (wysiwyg) | intentional-backstopped | raw sink, inline comment added |
| **sage/kitchen-sink.blade.php:108** `style="...background:{{ $data['ksColor'] }};..."` | color field | field docblock (color) | **fix** | `sanitize_hex_color()` added |
| **sage/kitchen-sink.blade.php:191** `href="{{ $ksLink['url'] }}"` | `link` compound field | **`src/components/fields/LinkField.tsx`** — confirmed `{label, type, url, page, pageTitle, anchor, target}`, `.url` always a plain string | **fix** | `esc_url()` added |
| sage/mass-migration-test.blade.php | — | n/a | n/a | zero matches on the grep; file untouched |
| **starterkit/*.blade.php — docblock "via sek_text()" comment prose** (feature-highlights ×2, hero ×4, testimonial ×2, team ×3, pricing ×3, find-us ×4, cta ×2, job-listing ×2, related-articles ×3, showreel ×4, callout ×2, event ×1 = 32 comment-prose matches) | documentation text | n/a | exempt | docblock reference describing the field, not a code sink; collapsed one row per file above |
| **starterkit/feature-highlights.blade.php:13,14** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/feature-highlights.blade.php:21** `@foreach($features as $row)` → `sek_text($row['title'])` | repeater row, flat access | **`RepeaterField.tsx`** + file's own docblock ("read flat off the row, never nested under values") | intentional-backstopped | raw sink |
| **starterkit/feature-highlights.blade.php:22** same loop → `sek_text($row['description'])` | same | same | intentional-backstopped | raw sink |
| **starterkit/hero.blade.php:40** `sek_text($data['eyebrow'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/hero.blade.php:42** `sek_text($data['headline'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/hero.blade.php:43** `sek_text($data['intro'])` | scalar wysiwyg | n/a | intentional-backstopped | raw sink |
| **starterkit/hero.blade.php:47** `href="{{ $data['primaryCta']['url'] }}"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_url()` added |
| **starterkit/hero.blade.php:47** same line, `sek_text(primaryCta.label)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/testimonial.blade.php:23,24** `sek_text(quote)`, `sek_text(attribution)` | scalar wysiwyg/text | n/a | intentional-backstopped | raw sinks |
| **starterkit/team.blade.php:26,27** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/team.blade.php:29** `@foreach($members as $member)` → `sek_text($values['name'])` | children instance, values-nested | **`ChildrenField.tsx`** + docblock ("Section[], each {id, handle, values:{...}}") | intentional-backstopped | raw sink |
| **starterkit/team.blade.php:32** same loop → `sek_text($values['role'])` | same | same | intentional-backstopped | raw sink |
| **starterkit/team.blade.php:35** same loop → `href="mailto:{{ $email }}"` | scalar `email` field, fixed `mailto:` prefix | field docblock (email type) | **n/a** | scheme is a hardcoded literal, not attacker-controlled — no `javascript:` gap possible; Blade `{{ }}` already blocks attribute-breakout via quote-encoding |
| **starterkit/team.blade.php:41** same loop → `href="{{ $profileUrl }}"` | scalar `url` field | field docblock ("profileUrl (url, rendered as visible link text)") | **fix** | `esc_url()` added |
| **starterkit/pricing.blade.php:43,44** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/pricing.blade.php:49** `@foreach($plans as $plan)` → `sek_text($plan['planName'])` | repeater row, flat access | file docblock ("Row access is flat") | intentional-backstopped | raw sink |
| **starterkit/pricing.blade.php:46** same loop → `style="background-color: {{ $accentColor }};"` | color field | file docblock ("accentColor color hex string") | **fix** | `sanitize_hex_color()` added |
| **starterkit/pricing.blade.php:61** same loop → `href="{{ $cta['url'] }}"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_url()` added |
| **starterkit/pricing.blade.php:63** same loop → `sek_text($cta['label'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/find-us.blade.php:26,27** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/find-us.blade.php:29** `sek_text($address['formatted'])` | `address` compound field, `.formatted` only | field docblock | intentional-backstopped | raw sink |
| **starterkit/find-us.blade.php:32** `href="mailto:{{ $email }}"` | scalar `email` field, fixed prefix | field docblock | **n/a** | same reasoning as team.blade.php mailto |
| **starterkit/find-us.blade.php:34** `sek_text($data['phone'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/cta.blade.php:14,17** `sek_text(heading)`, `sek_text(description)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/job-listing.blade.php:50** `sek_text($data['role'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/job-listing.blade.php:57** `style="left: {{ $leftPct }}%; width: {{ $widthPct }}%;"` | computed numeric percentages, derived from `salaryBand` range field | file docblock (min/max computation, `round()`/number formatting) | **n/a** | not a color/url value — a PHP-computed float from `round(max(0,min(100,...)),2)`; cannot carry attacker-controlled string content regardless of the source field's raw value |
| **starterkit/job-listing.blade.php:77** `href="{{ $applyLink['url'] }}"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_url()` added |
| **starterkit/job-listing.blade.php:77** same line, `sek_text(applyLink.label)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/related-articles.blade.php:30,31** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit/related-articles.blade.php:34** `href="#"` (readingMenu fallback) | static literal | file docblock ("href=\"#\" since a nav menu has no single canonical URL") | **exempt** | hardcoded fallback literal, not a field value |
| **starterkit/related-articles.blade.php:34** same line, `sek_text($readingMenu['name'])` | `menu` compound field, `.name` | field docblock | intentional-backstopped | raw sink |
| **starterkit/related-articles.blade.php:43** `@foreach($articles as $row)` → `href="{{ $post['url'] }}"` | `post-object` repeater-row field, `{id,title,type,url}` | file docblock + **`SectionDataSanitizer::URL_SUBFIELD_KEYS`** (confirms `url` sub-key of any compound object, including post-object, is treated as a URL at save time) | **fix** | `esc_url()` added |
| **starterkit/related-articles.blade.php:43** same line, `sek_text($post['title'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/related-articles.blade.php:45** `sek_text($authorName)` | `user` compound field, `.name` | field docblock | intentional-backstopped | raw sink |
| **starterkit/related-articles.blade.php:54** `@foreach($tags as $tag)` → `sek_text($tag['name'])` | `taxonomy` compound field | field docblock | intentional-backstopped | raw sink |
| **starterkit/showreel.blade.php:18** `sek_text($data['eyebrow'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/showreel.blade.php:24** `href="{{ esc_url($reelUrl) }}"` | `oembed` scalar url field | field docblock | **exempt** | already correctly `esc_url()`'d pre-existing this sweep; no change needed |
| **starterkit/showreel.blade.php:32** `@forelse($gallery...)` → `src="{{ ($item['thumbnail']?:$item['url']) }}"` | `gallery` field, `[{id,url,alt,thumbnail}]` | file docblock + `SectionDataSanitizer::URL_SUBFIELD_KEYS` (`url`,`thumbnail`) | **fix** | `esc_url()` added — this was the one unescaped src in the file |
| **starterkit/showreel.blade.php:40** `href="{{ esc_url($deckFile['url']) }}"` | `file` compound field | field docblock | **exempt** | already correctly `esc_url()`'d pre-existing; no change needed |
| **starterkit/callout.blade.php:23,26** `sek_text($ctaHeading)`, `sek_text($ctaDescription)` | `sections`-restricted field, `.values.heading`/`.values.description` | field docblock | intentional-backstopped | raw sinks |
| **starterkit/callout.blade.php:29** `href="{{ $primaryUrl !== '' ? $primaryUrl : '#' }}"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_url()` added |
| **starterkit/callout.blade.php:29** same line, `sek_text($primaryLabel)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/callout.blade.php:17,34** `sek_text($data['newsletterForm'])` | `shortcode` field, `do_shortcode()` | field docblock | intentional-backstopped | raw shortcode sink — spot-checked live (see below), still renders full form markup |
| **starterkit/event.blade.php:66** `sek_text($data['title'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit/event.blade.php:89** `href="#"` (Add to calendar) | static literal | n/a | **exempt** | hardcoded literal, no field value involved |
| **starterkit/faq.blade.php:23,24,25,29,30** `sek_text($process['heading'])` (×2 access sites), `sek_text($tech['heading'])`, `sek_text($handover['heading'])`, `sek_text($process['body'])` | `tabs` field, inner values keyed by tab handle | field docblock ("`$data['detailTabs']['process']['heading']`") | intentional-backstopped | raw sinks |
| **starterkit-classic/*.php — docblock "via sek_text()" comment prose** (same 12 files, 32 comment-prose matches, mirroring the Blade set) | documentation text | n/a | exempt | same reasoning; collapsed |
| **starterkit-classic/*.php — incidental non-url/color `esc_html()` matches** surfaced by the `esc_html\(` anti-pattern sweep (CSS-class conditionals in pricing.php:54,70,87; department/skill/contract labels in team.php:55, job-listing.php:60,64,70,77; numeric percentages in job-listing.php:62 mirroring the Blade case; rating glyphs/number in testimonial.php:32,34; date/time labels in event.php:74,75,81,87,92; heading text in feature-highlights.php's `icon()` call is separate/n/a) | plain text / CSS class strings, not url/color | n/a | **n/a** | not href/src/style-attribute contexts; `esc_html()` is already the correct escaper for these sinks — no fix needed, listed once per file rather than exploded |
| **starterkit-classic/hero.php:45** `sek_text($data['eyebrow'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/hero.php:47** `sek_text($data['headline'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/hero.php:48** `sek_text($data['intro'])` | scalar wysiwyg | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/hero.php:49** `href="<?= esc_html($data['primaryCta']['url']) ?>"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_html()` → `esc_url()` — classic anti-pattern |
| **starterkit-classic/hero.php:49** same line, `sek_text(primaryCta.label)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/team.php:32,33** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/team.php:53** `foreach($members as $member)` → `sek_text($values['name'])` | children instance | **`ChildrenField.tsx`** confirmed | intentional-backstopped | raw sink |
| **starterkit-classic/team.php:58** same loop → `sek_text($values['role'])` | same | same | intentional-backstopped | raw sink |
| **starterkit-classic/team.php:61** same loop → `href="mailto:<?= esc_html($email) ?>"` | scalar email field, fixed prefix | field docblock | **n/a** | fixed scheme prefix, not attacker-controlled |
| **starterkit-classic/team.php:67** same loop → `href="<?= esc_html($profileUrl) ?>"` | scalar url field | field docblock | **fix** | `esc_html()` → `esc_url()` |
| **starterkit-classic/pricing.php:48,49** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/pricing.php:74** `foreach($plans as $plan)` → `sek_text($plan['planName'])` | repeater row, flat | file docblock | intentional-backstopped | raw sink |
| **starterkit-classic/pricing.php:71** same loop → `style="background-color: <?= esc_html($accentColor) ?>;"` | color field | file docblock | **fix** | `esc_html()` → `sanitize_hex_color()` |
| **starterkit-classic/pricing.php:86** same loop → `href="<?= esc_html($cta['url']) ?>"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_html()` → `esc_url()` |
| **starterkit-classic/pricing.php:88** same loop → `sek_text($cta['label'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/find-us.php:31,32** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/find-us.php:34** `sek_text($address['formatted'])` | `address` compound field | field docblock | intentional-backstopped | raw sink |
| **starterkit-classic/find-us.php:37** `href="mailto:<?= esc_html($email) ?>"` | scalar email field, fixed prefix | field docblock | **n/a** | same mailto reasoning |
| **starterkit-classic/find-us.php:39** `sek_text($data['phone'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/cta.php:20,23** `sek_text(heading)`, `sek_text(description)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/job-listing.php:55** `sek_text($data['role'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/job-listing.php:82** `href="<?= esc_html($applyLink['url']) ?>"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_html()` → `esc_url()` |
| **starterkit-classic/job-listing.php:82** same line, `sek_text(applyLink.label)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/related-articles.php:35,36** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/related-articles.php:39** `href="#"` (readingMenu fallback) | static literal | file docblock | **exempt** | hardcoded fallback literal |
| **starterkit-classic/related-articles.php:39** same line, `sek_text($readingMenu['name'])` | `menu` compound field | field docblock | intentional-backstopped | raw sink |
| **starterkit-classic/related-articles.php:48** `foreach($articles as $row)` → `href="<?= esc_html($post['url']) ?>"` | `post-object` field | file docblock + `SectionDataSanitizer::URL_SUBFIELD_KEYS` | **fix** | `esc_html()` → `esc_url()` |
| **starterkit-classic/related-articles.php:48** same line, `sek_text($post['title'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/related-articles.php:50** `sek_text($authorName)` | `user` compound field | field docblock | intentional-backstopped | raw sink |
| **starterkit-classic/related-articles.php:59** `foreach($tags as $tag)` → `sek_text($tag['name'])` | `taxonomy` compound field | field docblock | intentional-backstopped | raw sink |
| **starterkit-classic/showreel.php:23** `sek_text($data['eyebrow'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/showreel.php:29** `href="<?= esc_html(esc_url($reelUrl)) ?>"` | `oembed` scalar url field | field docblock | **exempt** | already correctly `esc_url()`'d pre-existing (double-wrapped with `esc_html` on the outside — harmless, pre-existing); no change needed |
| **starterkit-classic/showreel.php:40** `foreach(array_slice($gallery,0,4) as $item)` → `src="<?= esc_html(($item['thumbnail']?:$item['url'])) ?>"` | `gallery` field | file docblock + `URL_SUBFIELD_KEYS` | **fix** | `esc_html()` → `esc_url()` — this was the one unescaped src (classic `src=` anti-pattern) |
| **starterkit-classic/showreel.php:47** `href="<?= esc_html(esc_url($deckFile['url'])) ?>"` | `file` compound field | field docblock | **exempt** | already correctly `esc_url()`'d pre-existing; no change needed |
| **starterkit-classic/callout.php:28,31** `sek_text($ctaHeading)`, `sek_text($ctaDescription)` | `sections`-restricted field | field docblock | intentional-backstopped | raw sinks |
| **starterkit-classic/callout.php:34** `href="<?= esc_html($primaryUrl !== '' ? $primaryUrl : '#') ?>"` | `link` compound field | **`LinkField.tsx`** confirmed shape | **fix** | `esc_html()` → `esc_url()` |
| **starterkit-classic/callout.php:34** same line, `sek_text($primaryLabel)` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/callout.php:22,28** `sek_text($data['newsletterForm'])` | `shortcode` field | field docblock | intentional-backstopped | raw shortcode sink — spot-checked live, still renders full form markup |
| **starterkit-classic/event.php:71** `sek_text($data['title'])` | scalar text | n/a | intentional-backstopped | raw sink |
| **starterkit-classic/event.php:94** `href="#"` (Add to calendar) | static literal | n/a | **exempt** | hardcoded literal |
| **starterkit-classic/faq.php:28,29,30,34,35** `sek_text($process['heading'])` (×2), `sek_text($tech['heading'])`, `sek_text($handover['heading'])`, `sek_text($process['body'])` | `tabs` field | field docblock | intentional-backstopped | raw sinks |
| **starterkit-classic/feature-highlights.php:18,19** `sek_text(eyebrow)`, `sek_text(heading)` | scalar text | n/a | intentional-backstopped | raw sinks |
| **starterkit-classic/feature-highlights.php:26** `foreach($features as $row)` → `sek_text($row['title'])` | repeater row, flat | file docblock + `RepeaterField.tsx` | intentional-backstopped | raw sink |
| **starterkit-classic/feature-highlights.php:27** same loop → `sek_text($row['description'])` | same | same | intentional-backstopped | raw sink |
| **starterkit-classic/testimonial.php:28,29** `sek_text(quote)`, `sek_text(attribution)` | scalar wysiwyg/text | n/a | intentional-backstopped | raw sinks |

**Total: 22 sage rows + ~70 starterkit-blade rows + ~70 starterkit-classic rows** (compressing docblock-prose and incidental-`esc_html` matches into per-file rows as noted) = every distinct code-level `href`/`src`/`style`-attribute and `sek_text()` access pattern surfaced by the inventory-independent grep across all three themes and both dialects has an explicit disposition.

**Out-of-grep-surface observation (not a table row, not fixed):** `hero.blade.php`/`hero.php` embed a `<style>` element (not a `style=` attribute) whose body interpolates the `sectionPadding` (`block-padding` field) start/end values directly into a CSS declaration (`padding-block: {{ $mobilePad['start'] }} ...`). This does not match the prompt's literal `sek_text|href=|src=|style=` grep (no `style=` substring — it's `<style>`), is not a color/url field, and neither `esc_url()` nor `sanitize_hex_color()` fits its semantics. `block-padding` is a `PASS_THROUGH_TYPE` in `SectionDataSanitizer` (no save-time sanitization). This is a genuine CSS-injection-adjacent surface (a crafted `start` value like `10px}body{...}/*` could break out of the declaration) but is explicitly out of this sweep's scope (attribute-context escaping only) and out of the prompt's own grep surface. Flagging for phase-review awareness rather than fixing in scope, per the boundary "Keep edits surgical — only the attribute-context escaping and the backstop comments."

## Confirmation: raw `sek_text` sinks left raw + annotated

Before (still true after the sweep — byte-unchanged at the sink itself):

```blade
{{-- raw sek_text() sinks below are deliberate: save-time SectionDataSanitizer already
neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4 --}}
<section class="section_cta1"{!! $sekAttr !!}>
  ...
  <a href="{{ esc_url($data['primary_button_url'] ?? '#') }}" class="button w-button">{!! sek_text($data['primary_button_text'] ?? '') !!}</a>
```

The only change to the `sek_text()` call itself, anywhere in the sweep, is the added comment — the call signature, arguments, and `{!! !!}`/`<?= ?>` raw-output syntax are byte-identical to pre-sweep. `site/web/app/plugins/section-editor-kit/includes/helpers.php`'s `sek_text()` function (line ~85) was not opened for editing.

## Agent-browser spot-check

Docker stacks (`make up SITE=free`, `make up SITE=premium`) were brought up for this task (they were down at task start) and confirmed reachable via `make isAccessible` / `make isAccessible SITE=free`. Rather than agent-browser's interactive session (which needs a WP-admin edit path to seed a field), I used the documented `classic-theme-testing.sek-data-manual-seed` pattern via a `wp eval-file` script (full `{id,handle,templatePath,values}` envelope, `content_tab` tab key, plain JSON string via `wp_slash(wp_json_encode(...))`) against the pre-existing demo page "Fieldwork" (post ID 4) on **both** sites — the premium site (`sek.dev.tom-hopkins.com`, `starterkit`/Blade theme) and the free site (`free.sek.dev.tom-hopkins.com`, `starterkit-classic`/classic-PHP theme) — since both already carry a full showcase of every block type. This satisfies "at minimum one Blade block and one classic-PHP block" with the exact fields this sweep touched (hero's `link` field, pricing's `color` field, callout's raw shortcode sink).

Seed script (`/tmp/spotcheck_seed.php` inside each `php-cli` container, cleaned up after): backed up `_sek_data`, then rewrote `hero.primaryCta.url` to `javascript:alert(1)//#work` and `pricing.plans[1].accentColor` to `red; background-image:url(javascript:alert(1))`, then re-fetched the live page over `curl -sk`.

**Result — javascript: URL neutralized (both themes):**

```
premium (Blade):   <a href="" class="mt-8 ... ">See our work
free (classic PHP): <a href="" class="mt-8 ... ">See our work
```

`esc_url()` rejects the disallowed `javascript:` protocol outright (WordPress's allowed-protocol default list does not include it), rendering an empty `href` rather than a clickable script link, on both dialects.

**Result — malicious color value bounded (both themes):**

```
premium (Blade):    style="background-color: ;"
free (classic PHP): style="background-color: ;"
```

`sanitize_hex_color()` returns `null` for a non-hex string (rejects the injection payload wholesale, including the embedded `url(javascript:...)` and the `}`-based CSS-breakout attempt), rendering an empty declaration value — no attribute breakout, no arbitrary CSS injection, on both dialects.

**Result — raw `sek_text()`/shortcode sink still renders legitimate rich content (both themes):**

```
premium (Blade):    <div class="sek-demo-newsletter" style="display:flex;flex-direction:column;gap:0.85rem;">
                      <p ...>Get occasional notes on building sites that last.</p>
                      <div ...><input type="email" .../><button type="button" ...>Subscribe</button></div>
                    </div>
free (classic PHP): sek-demo-newsletter" style="display:flex;flex-direction:column;gap:0.85rem;">
                    (same form markup — input + button present)
```

The `sek_newsletter_signup` shortcode's full form markup (a real `<input>` + `<button>`) rendered unescaped on both sites — proving the sweep did NOT over-escape the intentional sinks (no `wp_kses_post` was added; `<input>`/`<button>` were not stripped). The testimonial wysiwyg quote (`&ldquo;They handed over a site our editor understood on day one. Nothing got lost.&rdquo;`) also rendered correctly on both sites, confirming the raw wysiwyg-via-`sek_text` path is intact.

All three checks were run and confirmed on **both** the premium/Blade (`starterkit`) and free/classic-PHP (`starterkit-classic`) sites, exceeding the "at minimum one Blade block and one classic-PHP block" bar.

After the checks, `_sek_data` was restored to its pre-seed backup on both sites (`wp eval-file ... restore`), and re-fetching confirmed the original hrefs (`href="#work"`) render again on both. The `/tmp/spotcheck_seed.php` scratch script and its `/tmp/sek_data_backup_4.json` backups were removed from both containers. `agent-browser` itself was not invoked (no session to close) — the seed-and-curl approach was used instead of an interactive browser session because it exercises the exact render path (PHP template → HTTP response) without needing to drive the WP-admin config editor UI to reach these specific nested field values; no screenshots were captured, the evidence is the raw rendered HTML quoted above.

## Confirmation of final `make test` counts

Docker stacks were down at task start; brought up with `make up SITE=free` and `make up SITE=premium` (not denied by the sandbox), confirmed via `make isAccessible` / `make isAccessible SITE=free` (both HTTP 200).

`make test` (both suites, unconditional per `premium-suite-default-test`):

- **Free-plugin suite**: `OK, but incomplete, skipped, or risky tests! Tests: 662, Assertions: 3288, Skipped: 1.` (the 1 skip is pre-existing and unrelated to this diff — theme templates are not covered by this suite's skip list).
- **Premium-plugin suite**: `OK (313 tests, 1647 assertions)`.

Both suites green. No PHPUnit test in either suite asserts on the specific `href`/`style` output this sweep touched (`SectionRenderServiceTest.php`, `SectionRendererTest.php`, `RenderContentRouteTest.php` were checked and do not reference `href`, `esc_url`, `sanitize_hex_color`, `primaryCta`, `ksLink`, `ksColor`, `profileUrl`, or `accentColor`), so this was a pure non-regression confirmation, not a new-coverage confirmation.

Docker stacks were brought down after the browser spot-check (`make down SITE=free`, `make down SITE=premium`), per the prescribed sequence (test → browser → down).

`git diff --name-only` confirms zero `.ts`/`.tsx` files in the diff and that only the 31 theme template files changed (plus this handoff and the process-reflection file, written after this diff check).

## Deviations

1. **The un-enumerated classic-PHP tree and the `esc_html`-in-href anti-pattern** (the two things the task brief predicted the inventory-independent enumeration would surface) — both surfaced exactly as expected. This is documented reconciliation work per the task brief, not a deviation I introduced.
2. **`hero.blade.php`/`hero.php`'s `<style>`-element CSS-injection-adjacent surface** (block-padding values interpolated into a `padding-block:` declaration) — discovered during the sweep, explicitly left unfixed because it falls outside both the prompt's literal grep surface (`style=` attribute, not a `<style>` element) and the two named fix patterns (`esc_url`/`sanitize_hex_color` — neither applies to a padding dimension string). Flagged above for phase-review awareness rather than expanded into scope.
3. **`showreel.blade.php`/`showreel.php`'s `reelUrl`/`deckFile.url` hrefs and the double-wrapped `esc_html(esc_url(...))` pattern in the classic file** were already correctly escaped before this task started (pre-existing, not introduced by a predecessor task in this phase as far as I could determine — no git blame was run to attribute authorship, but the pattern predates this sweep). Classified `exempt`, left unchanged rather than "fixed," since there was nothing to fix.
4. **`mailto:` hrefs** (team.blade.php/php, find-us.blade.php/php) were classified `n/a` rather than `fix` — the `javascript:`/`data:` scheme-confusion gap this sweep targets cannot manifest when the scheme is a hardcoded literal (`"mailto:"`) concatenated with an escaped value; `esc_url()` would be defensively harmless here but is not the bug class this sweep is closing, and the task's "prefer this over bare `esc_attr`" framing is specifically about attribute-context url/color values with attacker-controlled scheme, not fixed-scheme-prefix concatenations.
5. **Docblock-comment "via `sek_text()`" prose lines and incidental non-url/color `esc_html()` matches** (surfaced by the classic theme's `esc_html\(` anti-pattern sweep) were collapsed into one summary row per file in the reconciliation table rather than exploded into ~64 additional individual rows, to keep the table's security-relevant signal legible. Every such match was inspected individually before being grouped; none required a `fix` disposition.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3): ran the exact inventory-independent grep the task prescribed per theme root, rather than expanding the plan's named-file list; this is precisely what surfaced the un-enumerated classic-PHP tree and the `esc_html`-in-href anti-pattern.
- **`sweep-table-in-handoff`** (weight 3): embedded the full candidate/decision/reason sweep table above with the pinned header, and for every `@foreach`/`foreach` loop over a compound/repeater/children field, read the corresponding React field component (`LinkField.tsx`, `RepeaterField.tsx`) or the file's own field docblock before classifying the loop variable — e.g. confirming `link.url` is always a plain string regardless of `.type`, and that `team.members` values-nests while `pricing.plans` reads flat.
- **`test-failures-never-out-of-scope`** (weight 5): confirmed both PHPUnit suites green before considering the task done; would have fixed in-scope if either had failed.
- **`premium-suite-default-test`** (weight 2): ran `make test` unconditionally, which runs both free and premium suites by default; both were reported and confirmed green.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): the browser-gate validation used a live-docker-site render check (seed-mutate-fetch-restore against the real PHP-FPM render path), not a Playwright spec; no Playwright spec was authored for this task.
- **`agent-git-discipline`** (weight 3): no `git commit` was run at any point in this session; the orchestrator owns all git operations.

## Coordination notes

None. This task does not touch a sibling task's deliverable in this phase and does not depend on any not-yet-landed sibling output; it builds on the already-passed `rsh-2-2` save-time sanitizer (read `SectionDataSanitizer.php` directly as the source of truth, not a handoff).
