# Generator Result — skt-6-5

## What was implemented

Authored the final four classic PHP block templates + section YAML configs in the `fieldwork-classic`
theme (`site/web/app/themes/fieldwork-classic/blocks/`), completing vocabulary doc sections 10-12 plus
the `cta` embed target as the plain-PHP parity mirror of the Sage/Blade twins authored in skt-5-5
(related-articles) and skt-5-6 (find-us, callout, cta):

- `blocks/related-articles.yaml` + `blocks/related-articles.php` — `eyebrow`/`heading` (text),
  `articles` (repeater of single-`post-object` rows, 3-up teaser cards), `tags` (taxonomy multiple, tag
  row), `author` (user, "By {name}" byline reused across cards), `readingMenu` (menu, "More reading →"
  link). The four relational field types (`post-object`, `taxonomy`, `user`, `menu`) — absent from
  kitchen-sink — were each verified against their own React field component's stored-value shape, not
  against the Blade twin alone.
- `blocks/find-us.yaml` + `blocks/find-us.php` — `eyebrow`/`heading` (text), `address` (address,
  `.formatted` rendered as a single line, no hardcoded `<br/>`), `locationMap` (map,
  `{lat,lng,address}`, rendered via the theme's own `sek_static_map()` helper — zero Google Maps JS,
  zero API key), `email` (email, guarded mailto), `phone` (text).
- `blocks/callout.yaml` + `blocks/callout.php` — the A8-reworked three-field block: `embeddedCta`
  (`sections` restricted to `cta`, first instance's `values.heading`/`values.description` read),
  `newsletterForm` (shortcode, expanded via `sek_text()` → `do_shortcode()`), `primaryLink` (link,
  "Start a project" button). Confirmed zero `global-section` field usage.
- `blocks/cta.yaml` + `blocks/cta.php` — the theme-local embed target (`heading` + `description` only),
  NOT added to the top-level `content` allowlist in `config/post-types/main.yaml` (untouched, per
  boundary). Authored theme-local from the start (not copied/pointed at `fieldwork`'s or `sage`'s own
  `cta`/`cta-1`) — `ConfigLoader` scopes section discovery to the *active* theme
  (`get_template_directory()`), so a cross-theme `sections: [cta]` restriction always resolves to `[]`
  and the editor's "Add a section" control never renders (`AddComponentButton.tsx` returns `null` when
  `availableSections.length === 0`). This was the exact defect the Sage kit hit in skt-5-6 iteration 1
  and fixed in iteration 2; authoring `cta.yaml`/`cta.php` theme-local here from the outset avoided
  reproducing it (confirmed live — see "Live crucible" below).

This completes the **twelve-section classic PHP kit** (+`cta` embed target). `config/post-types/main.yaml`
was NOT edited (skt-6-1 owns the allowlist, which already carries all twelve handles).

## Files changed

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/related-articles.yaml` | New — dialect-agnostic field-schema copy of the Sage twin's `related-articles.yaml` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/related-articles.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/related-articles.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/find-us.yaml` | New — dialect-agnostic field-schema copy of the Sage twin's `find-us.yaml` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/find-us.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/find-us.blade.php`, using the theme's own `sek_static_map()` (skt-6-1, `inc/helpers.php`) |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/callout.yaml` | New — dialect-agnostic field-schema copy of the Sage twin's `callout.yaml` (A8 rework: `sections`+`shortcode`+`link`, no `global-section`) |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/callout.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/callout.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/cta.yaml` | New — theme-local embed target, authored fresh (not copied cross-theme) to avoid the skt-5-6 iteration-1 cross-theme-discovery defect |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/cta.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/cta.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/public/css/app.css` | Rebuilt via `npm run build:css` (carry-forward from skt-6-2…skt-6-4) so the new templates' Tailwind classes compile into the shipped, committed stylesheet |

No plugin file, no `site/web/app/themes/sage/` file, no `site/web/app/themes/fieldwork/` file, no
`config/post-types/main.yaml` was touched.

## Parity table

Per section/field — all four relational fields on their own rows, plus the callout `embeddedCta`
nesting and the find-us map, per the prompt's explicit requirement.

| Section | Field | Sage Blade line mirrored | React component verified | Confirmed shape | PHP access pattern |
|---|---|---|---|---|---|
| related-articles | `eyebrow`/`heading` | `related-articles.blade.php` eyebrow/heading lines | n/a (text) | scalar string | `sek_text($data['eyebrow'] ?? '')` / `sek_text($data['heading'] ?? '')` |
| related-articles | `articles` (repeater, single `post-object` row) | `related-articles.blade.php` `@foreach($articles as $row) ... $row['post']` | `PostObjectField.tsx:14-19,28-33` `PostObjectData { id, title, type, url }`; `toPostData()` merges onto `DEFAULT_POST` | array of row objects `{post: {id,title,type,url}|null}` — row's `post` cell accessed FLAT as `$row['post']` (repeater rows are flat, never `$row['values']['post']` — that nesting is children/sections only, confirmed against this theme's own `feature-highlights.php` precedent) | `is_array($row['post'] ?? null) ? $row['post'] : null`, guarded `if ($post)` before rendering |
| related-articles | `tags` (taxonomy multiple, **relational row 1 of 4**) | `related-articles.blade.php` `@foreach($tags as $tag)` | `TaxonomyField.tsx:37-40,125-126` `toMultipleTerms()` returns `value as TaxonomyTermData[]` (plain array, no null case); `TaxonomyTermData { id, name, slug, taxonomy }` | `[{id,name,slug,taxonomy}]` | `is_array($data['tags'] ?? null) ? $data['tags'] : []`, then `foreach`, `sek_text($tag['name'] ?? '')` |
| related-articles | `author` (user, **relational row 2 of 4**) | `related-articles.blade.php` `$authorName = $author['name'] ?? ''` | `UserField.tsx:15-19,27-32` `UserData { id, name, avatar }`; `toUserData()` merges onto `DEFAULT_USER` (`{id:0,name:'',avatar:''}`) | `{id,name,avatar}` — no explicit `null` branch in the field but an unset value collapses to the all-empty `DEFAULT_USER`, so the Blade/PHP guard on `$author = is_array(...) ? ... : null` correctly treats a never-populated field as absent | `is_array($data['author'] ?? null) ? $data['author'] : null`, `$authorName = $author['name'] ?? ''`, rendered only `if ($authorName !== '')` |
| related-articles | `readingMenu` (menu, **relational row 3 of 4**) | `related-articles.blade.php` `@if($readingMenu) ... {{ $readingMenu['name'] }}` href="#" | `MenuField.tsx:19-24,33-38` `MenuData { id, name, slug, locations }`; `toMenuData()` merges onto `DEFAULT_MENU`; no `.url` key exists on the shape (menus have no single canonical URL) | `{id,name,slug,locations}` | `is_array($data['readingMenu'] ?? null) ? $data['readingMenu'] : null`, `<?php if ($readingMenu): ?>`, `href="#"` (never a `.url` read), `sek_text($readingMenu['name'] ?? '')` |
| related-articles | `post-object` itself (**relational row 4 of 4**, the repeater's inner field type) | see `articles` row above | `PostObjectField.tsx:12` `type PostObjectConfig = ... { type: 'post-object' }` — confirmed single-select only, no `multiple` option exists in `PostObjectFieldOptions`, matching the vocabulary doc's "post-object is single-select only" note | `{id,title,type,url}` | same as `articles` row — `$row['post']` |
| find-us | `address` | `find-us.blade.php` `{{ $address['formatted'] }}` | n/a (address field; stored shape per vocabulary doc, not one of the four relational fields) | `{formatted,lat,lng,placeId}`, only `.formatted` read | `is_array($data['address'] ?? null) ? $data['address'] : null`, `sek_text($address['formatted'] ?? '')`, single line (no hardcoded `<br/>`) |
| find-us | `locationMap` (map) | `find-us.blade.php` `$mapMarkup = $locationMap ? sek_static_map($locationMap) : ''` | n/a (map field; the theme's own `sek_static_map()` helper, `inc/helpers.php`, skt-6-1, consumes it directly) | `{lat,lng,address}` | `is_array($data['locationMap'] ?? null) ? $data['locationMap'] : null`, `$locationMap ? sek_static_map($locationMap) : ''` — zero Google Maps JS/API key, `''` fallback renders `[ map pin ]` placeholder |
| find-us | `email`/`phone` | `find-us.blade.php` guarded mailto + phone line | n/a (scalar) | scalar string | `$email = $data['email'] ?? ''`, guarded `if ($email !== '')`; `sek_text($data['phone'] ?? '')` |
| callout | `embeddedCta` (sections, restricted to `cta`) | `callout.blade.php` `$ctaInstance = $embeddedCta[0]; $ctaValues = $ctaInstance['values']` | `SectionsField.tsx:29-30` `value: Section[]`; `src/types/index.ts:1395-1416` `Section { id, handle, templatePath?, order?, values?: Record<string, Field>, lostValues? }` — confirms the nesting is `$instance['values']['heading']`, NEVER `$instance['heading']` (same `values`-wrapping as children/tabs) | array of section instances `[{id, handle, values: {heading, description}}]` | `is_array($data['embeddedCta'] ?? null) ? $data['embeddedCta'] : []`, `$ctaInstance = is_array($embeddedCta[0] ?? null) ? $embeddedCta[0] : null`, `$ctaValues = is_array($ctaInstance['values'] ?? null) ? $ctaInstance['values'] : []`, `$ctaValues['heading'] ?? ''` / `$ctaValues['description'] ?? ''` |
| callout | `newsletterForm` (shortcode) | `callout.blade.php` `sek_text($data['newsletterForm'] ?? '')` → `do_shortcode()` | n/a (shortcode field; `{tag,atts,content?}` per vocabulary doc, expanded entirely inside `sek_text()`/`sek_compose_shortcode_value()`, no template-side field access into the object) | `{tag, atts, content?}` | `trim(sek_text($data['newsletterForm'] ?? ''))`; unregistered tag falls back to raw `[tag]...[/tag]` text per skt-1-3's documented fallback — verified live below |
| callout | `primaryLink` (link) | `callout.blade.php` `$primaryLink['url']` / `['label']` | n/a (link field; same `.url`/`.label`-only read pattern as `hero.php`'s `primaryCta` and `job-listing.php`'s `applyLink`) | `{label,type,url,page,pageTitle,anchor,target}`, only `.url`/`.label` read | `is_array($data['primaryLink'] ?? null) ? $data['primaryLink'] : []`, `$primaryUrl = $primaryLink['url'] ?? ''`, `$primaryLabel = $primaryLink['label'] ?? ''` |
| cta (embed target) | `heading`/`description` | `cta.blade.php` guarded heading + description | n/a (text/textarea) | scalar strings | `($data['heading'] ?? '') !== ''` guard, `sek_text($data['heading'] ?? '')`; same for `description` |

## Dialect translation notes

- `{!! sek_text($x) !!}` → `<?= sek_text($x) ?>` — used for `eyebrow`/`heading`/post titles/tag
  names/author name/reading-menu name (related-articles); `eyebrow`/`heading`/address `.formatted`
  (find-us); `embeddedCta` heading/description, `newsletterForm`, `primaryLink` label (callout);
  `heading`/`description` (cta).
- `{{ $x }}` (plain scalars, including `href="{{ ... }}"` attribute values — matching this cluster's
  established precedent from skt-6-4's `applyLink['url']`) → `<?= esc_html($x) ?>`. Used for
  `$post['url']` (related-articles article card href), `$email` (find-us mailto href + display text),
  `$primaryUrl` (callout button href).
- `@foreach`/`@if` → `<?php foreach/if (...): ?>` … `<?php endforeach/endif; ?>` — used throughout
  (articles loop, tags loop, readingMenu conditional, address/email conditionals, mapMarkup
  conditional, embeddedCta heading/description conditionals, primaryLink conditional, cta
  heading/description conditionals).
- `@php ... @endphp` → a single leading `<?php ... ?>` block for pre-render array guards (`$articles`,
  `$tags`, `$author`/`$authorName`, `$readingMenu`; `$address`, `$locationMap`, `$email`, `$mapMarkup`;
  `$embeddedCta`/`$ctaInstance`/`$ctaValues`/`$ctaHeading`/`$ctaDescription`,
  `$primaryLink`/`$primaryUrl`/`$primaryLabel`, `$formMarkup`), matching `pricing.php`'s/
  `testimonial.php`'s established precedent.
- `<section ...>{!! $sekAttr !!}` → `<section ...><?= $sekAttr ?>` on the top-level element in all four
  templates — no `esc_attr()`, no added space (pre-escaped, self-spacing contract).
- Each block included with only `$data`/`$sekAttr` in scope (per `fieldwork_include_block()`'s closure
  contract) — no other variable referenced. `cta.php` (rendered only through the same section-render
  path, never directly invoked by `callout.php`) follows the identical contract.
- `@relume` max-width classes mirrored as converted arbitrary-rem forms exactly as the Sage side
  converted them: find-us `max-w-[72rem]`, callout `max-w-[64rem]`.

## Icon reconciliation

None of `related-articles`, `find-us`, `callout`, or `cta` call `icon()` directly in their template
body — confirmed by reading all four Sage Blade twins in full before authoring. `find-us.php` DOES
reach `icon()` transitively via `sek_static_map()` (the `map-pin` glyph), but `sek_static_map()` is the
theme's own already-authored helper (skt-6-1) — no new icon-name reconciliation was needed here, and
`map-pin` is confirmed present in the curated 12-icon manifest (per skt-6-4's standing note listing:
`arrow-right`, `arrow-up`, `arrow-up-right`, `check`, `chevron-down`, `code`, `download`,
`heart-handshake`, `map-pin`, `palette`, `player-play`, `sparkles`). The YAML front-matter `icon:` keys
(`file-text` for related-articles, `map-pin` for find-us, `megaphone` for callout and cta) are the
section-picker's own display icon — a separate mechanism from the curated sprite manifest, dialect-
agnostic schema carried verbatim from the Sage twins' YAMLs, same as skt-6-2/6-3/6-4's precedent.

## Live crucible (the callout→cta embed reachability + A4/A8 verification)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright`, agent-browser was the sole
browser-gate; no Playwright spec was authored.

1. **PHP lint** (`docker exec sek_free_php_cli php -l`): all four new `.php` files — clean, zero syntax
   errors.
2. **Config lint** (`npm run lint:config`): 37/37 section YAMLs pass (up from 33 pre-task — the four
   new pairs), 5/5 post-type YAMLs pass.
3. **CSS rebuild + coverage check**: ran `npm run build:css` inside `fieldwork-classic/`; build
   succeeded (same two pre-existing cosmetic `@media (width >= 100%)` Lightning-CSS optimizer warnings
   as every prior task in this theme, not new). Independently verified coverage: extracted all 63
   unique literal `class="..."` tokens across the four new `.php` files and confirmed every one
   resolves to a real selector in the rebuilt `public/css/app.css` via a CSS-escape-aware Python
   matcher (same method as skt-6-4). **63/63 tokens present, 0 missing.**
4. **Live `_sek_data` render** — activated `fieldwork-classic`, set post 5's `_sek_data` to the
   vocabulary's exact demo content for `related-articles`, `find-us`, and `callout` (with `callout`'s
   `embeddedCta` carrying an inline `cta` instance `{id, handle: "cta", values: {heading,
   description}}`) in the `{page_tabs: {content_tab: {content: [{id, handle, templatePath, values},
   ...]}}}` envelope shape (JSON passed as a plain string to `wp post meta update`, not `--format=json`,
   per the carry-forward note).
   - `curl`'d the live page: HTTP 200, zero fatal/warning/deprecated/notice lines. Verified every
     demo-content value renders: "From the studio" heading with all three teaser cards (titles, "By Sam
     Ellery" byline on each, "More reading →" link), the Architecture/Roots/Handover tag row; "Unit 4,
     Bench Works, Bristol BS1" address line, `hello@fieldwork.studio` mailto, `+44 117 000 0000` phone,
     and the static-map card (`sek-static-map` class present, `51.4545, -2.5879` coordinates shown, zero
     `google.maps`/`maps.googleapis.com` references anywhere in the response — confirmed via grep, count
     0); "Start a project with us." heading + "Tell us what you are building and we will come back with
     a plan." description (sourced correctly from `embeddedCta[0].values`, NOT a top-level
     `$data['heading']`), the "Start a project" button linking to `/contact`, and the unregistered
     `sek_newsletter_signup` shortcode's raw-text fallback (`[sek_newsletter_signup
     source="fieldwork-showcase"]Get occasional notes on building sites that last.[/sek_newsletter_signup]`)
     — confirming skt-1-3's documented unregistered-shortcode fallback behaviour held identically in the
     classic theme.
   - **Sage-twin text A/B**: switched the active theme to `fieldwork` (Sage) with the identical
     `_sek_data`, re-`curl`'d the same URL, and diffed the extracted (tag-stripped) text content for
     all three sections between classic and Sage — **byte-identical text for related-articles and
     find-us** (both `MATCH` via an automated diff script); the callout section's raw HTML was inspected
     directly for both renders and is line-for-line identical (`<h2>Start a project with us.</h2>`,
     the description `<p>`, the `<a href="/contact">Start a project</a>` button, and the identical raw
     shortcode fallback text) — the initial diff script reported a false `DIFF` for callout only because
     its end-marker string (`site-footer`) didn't match Sage's differently-formatted footer markup, not
     because of any content difference; direct inspection confirmed the match.
5. **Editor preview iframe + embed-reachability check** — logged in via the `wp-login-flow`, navigated
   to `post.php?post=5&action=edit` on the active `fieldwork-classic` theme.
   - `checkpoint-01-editor.png`: Content tab lists Related Articles, Find Us, and Callout; the preview
     iframe correctly renders "MORE READING / From the studio / More reading →" from the seeded data.
   - Expanded the Callout accordion (`checkpoint-02-callout-preview.png`): the `embeddedCta` field
     correctly shows the pre-seeded "Call to Action" instance as an editable nested accordion, AND an
     **"Add Call to Action" button is present and enabled** — direct confirmation that
     `resolveSections(config.sections, sectionLists)` returned a non-empty `availableSections` array for
     the `sections: [cta]` restriction, i.e. `AddComponentButton.tsx` did NOT return `null`. This is the
     live test of the callout→cta embed-target reachability the prompt flagged as a plausible bug
     surface (the Sage side hit exactly this defect in skt-5-6 iteration 1). **No fix was needed**:
     authoring `cta.yaml`/`cta.php` theme-local from the start (rather than pointing at `fieldwork`'s or
     `sage`'s own `cta`/`cta-1`) avoided the cross-theme `ConfigLoader` discovery gap entirely.
   - Direct `contentDocument` inspection via `agent-browser eval` (returned via `--json`) confirmed:
     `hasFatal: false`, `hasWarning: false` (against the iframe's own body text — the two pre-existing
     `Deprecated: strpos()`/`str_replace()` WordPress-core notices visible in the outer wp-admin chrome,
     documented by every prior task in this cluster, are unrelated), `sectionsWrapper: true`
     (`data-sek-sections` present), `bodyClass` containing `wp-theme-fieldwork-classic` (confirming the
     correct theme rendered the preview), `hasCalloutText: true` ("Start a project with us." present),
     `hasNewsletterFallback: true` (the raw shortcode fallback text present in the rendered preview,
     matching the full-page curl result).
6. **Cleanup**: deleted post 5's `_sek_data` meta, switched the active theme back to `sage` (confirmed
   via `wp theme list` — matches the documented pre-task state), closed the agent-browser session,
   brought the free-site Docker containers down (`make down SITE=free`). Final `git status --porcelain`
   shows only the eight new `blocks/*.yaml`/`*.php` files (untracked) and `public/css/app.css`
   (modified) — no plugin file, no `sage/` file, no `fieldwork/` file, no `config/post-types/main.yaml`
   change.

**Result: clean pass, zero latent plugin/theme-bootstrap bugs found.** No in-scope preview fix was
needed for this cluster — including the callout→cta embed reachability, the one plausible bug surface
the prompt named, which held clean because the theme-local `cta` target sidestepped the cross-theme
discovery gap from the outset rather than requiring a mid-task correction.

## A4/A8 closure note (for skt-6-review)

This task completes the **twelve classic PHP templates** (`hero`, `feature-highlights`, `showreel`,
`testimonial`, `team`, `pricing`, `job-listing`, `event`, `faq`, `related-articles`, `find-us`,
`callout`) **plus the `cta` embed target**, across skt-6-2 through skt-6-5. The classic-side mirrors of
two assumptions that the Sage kit (Phase 5) established are now both closed on the classic side too:

- **A4 (static map, no Google Maps JS/API key)**: `find-us.php` renders `locationMap` via the theme's
  own `sek_static_map()` helper (authored in skt-6-1, consumed here) — zero `<script>` tag, zero
  `maps.googleapis.com` fetch, zero API-key lookup at render time. Verified live (see above): the full
  page response and the editor preview both contain zero `google.maps`/`maps.googleapis.com`
  occurrences.
- **A8 (callout reworked to `sections`+`shortcode`+`link`, no `global-section`)**: `callout.yaml`/
  `callout.php` carry exactly the three reworked fields, zero `global-section` field usage (confirmed
  by grep — the only "global-section" string occurrences across the four new files are documentation
  prose noting its intentional exclusion, not a `type: global-section` field declaration). The
  `embeddedCta` sections restriction resolves to a theme-local `cta` section, and the "Add a section"
  picker is live-confirmed reachable (no repeat of the Sage kit's iteration-1 cross-theme-discovery
  defect).

Both A3 (theme-agnostic live preview, Phase 3) and A6 (twelve-section vocabulary + demo content,
Phase 4) are also implicitly re-exercised end-to-end by this task's live crucible (full-page render +
editor-preview iframe render, both through the classic render path). skt-6-review's phase-review can
close A3/A4/A6/A8 against this and the three predecessor classic-authoring tasks (skt-6-2, skt-6-3,
skt-6-4) as the combined evidence set.

## Deviations

None. No stored-shape corrections were needed (all fields' access matched the Sage Blade twins exactly
on first read, cross-checked against `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`,
`MenuField.tsx`, and `SectionsField.tsx`/`src/types/index.ts`'s `Section` interface directly rather than
trusting Blade static analysis alone); no icon reconciliation was needed beyond the already-authored
`sek_static_map()`/`map-pin` path; the callout→cta embed reachability — the one plausible in-scope-fix
surface the prompt named — held clean with zero fix required, because the theme-local `cta.yaml`/
`cta.php` were authored fresh from the start rather than reproducing the Sage kit's iteration-1
cross-theme mistake.

## Coordination notes

None beyond what's captured in the "A4/A8 closure note" above (which is written explicitly for
`skt-6-review` to consume). This task does not touch any sibling task's deliverable and does not
surface a cross-task prerequisite.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5, prescribed) — the parity table above names, per field
  (all four relational fields — `post-object` via the `articles` repeater, `tags`/taxonomy, `author`/
  user, `readingMenu`/menu — on their own explicit rows), the Sage Blade line mirrored, the React field
  component verified against, the confirmed stored shape, and the PHP access pattern.
  `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`, and `SectionsField.tsx`
  (plus `src/types/index.ts`'s `Section` interface for the `embeddedCta` nesting) were all read directly
  at `src/components/fields/` (not `site/web/app/plugins/`) — Blade static analysis alone was not
  treated as sufficient, per the prompt's explicit instruction. The `menu` field's lack of a `.url` key
  (confirmed against `MenuData`) was cross-checked explicitly against the Blade twin's own `href="#"`
  choice, not assumed.
- **`handoff-runtime-read`** (weight 5) — re-read `skt-6-4/handoffs/generator-result-1.md` in full
  before starting (its CSS-rebuild-and-commit carry-forward note, its class-coverage double-verification
  method, and its icon-manifest reconciliation list were all applied directly here), and re-read
  `skt-6-1/handoffs/generator-result-1.md` for the theme's render-loop/helper contract
  (`fieldwork_include_block()`'s closure-scope contract, `sek_static_map()`'s exact signature) rather
  than re-deriving it from the task prompt's summary. Also runtime-read the vocabulary doc's block 10-12
  sections and the skt-5-5/skt-5-6 Sage-side Blade twins as the canonical parity sources.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5, by analogy — the theme's own
  build-optional CSS pipeline, not the plugin's TS bundle) — not triggered for a TS rebuild (no
  `.ts`/`.tsx` file was touched, no plugin bug found), but the underlying discipline (compiled build
  artefact must be regenerated before any browser check can trust it) was applied to the theme's
  Tailwind CSS build, with an independent, CSS-escape-aware coverage verification (63/63 literal class
  tokens matched against the rebuilt `public/css/app.css`) rather than trusting the build's exit code
  alone.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — agent-browser was
  the sole browser-gate throughout (login flow, editor-preview navigation, accordion expansion for the
  embed-reachability check, iframe `contentDocument` inspection). No Playwright spec was authored.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3) — the live crucible was
  run to completion (PHP lint → config lint → CSS rebuild+coverage → live `_sek_data` render → Sage A/B
  text diff → editor-preview iframe inspection + embed-reachability check → cleanup), including the
  specific plausible-bug surface the prompt flagged (callout→cta embed reachability). No bug surfaced
  needing an in-scope fix — the honest outcome of actually finishing the sequence and finding the
  theme-local-from-the-start authoring choice already sidestepped the Sage kit's iteration-1 defect.
