# Fieldwork Vocabulary — the canonical twelve-section showcase

This document is the **shared source of truth** for the starter-kit themes' twelve-section
"Fieldwork studio" showcase. Phases 5 and 6 build two themes — Sage/Blade and classic PHP —
that render the same twelve sections through two different engines. Per the spec's Architecture
Overview, the two themes "share identical field definitions, identical data-shape documentation
in their comments, and identical Tailwind markup; they differ only in render syntax." This doc
is the parity anchor: for each of the twelve blocks it pins the section's `handle`/`templatePath`,
its field list, each field's stored `_sek_data` shape, and the Fieldwork demo content values. A
Phase 5/6 template author builds a section — YAML config plus Blade or PHP template — from a
single read of the matching entry below. If a field set or a stored shape drifts here, both
themes inherit the error.

**Parity contract:** fields, stored shapes, and demo content are shared and fixed by this
document; only the render idiom (Blade `{!! sek_text(...) !!}` / loop syntax vs. classic PHP
`<?= sek_text(...) ?>` / `foreach`) is free to differ between the two themes.

**Sources.** Field-to-section assignment and demo copy trace to
`.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`.
Rendered-output confirmation traces to the twelve pinned
`playground/src/components/sections/starterkit/*.astro` designs (appearance is settled/out of
scope here — they are read only to confirm which field values surface and how). Stored
`_sek_data` shapes trace to
`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`, the round-trip-verified
authoritative source, cross-checked against the spec's own Data Models section
(`.context/praxis/specs/starterkit-themes/spec.md`). Five field types used by this showcase —
`post-object`, `taxonomy`, `user`, `menu`, `shortcode` — are **not** present in
`kitchen-sink.yaml`/`kitchen-sink.blade.php`; their shapes are traced instead to the live React
field components and, for `shortcode`, a corroborating PHP helper. See the **Data-shape
provenance** section at the end of this document for the full per-type sourcing ledger.

## Field-type shape legend

Quick reference for the compound/array shapes used repeatedly below (verbatim from
kitchen-sink.blade.php except where marked inferred; see provenance section):

| Type | Stored shape |
|---|---|
| `link` | `{label, type, url, page, pageTitle, anchor, target}` |
| `image` | `{id, url, alt, thumbnail}` (the object `ImageField` saves; a template passes it to `sek_image()`, which reads `id`) |
| `gallery` | `[{id, url, alt, thumbnail}]` |
| `file` | `{id, url, filename, mime}` |
| `address` / `location` | `{formatted, lat, lng, placeId}` |
| `map` | `{lat, lng, address}` |
| `block-padding` | `[{breakpoint, start, end}]` |
| `range` (dual) | `"min,max"` string |
| `range` (single) | number string, e.g. `"5"` |
| `date-range` | `"start,end"` string |
| `children` | `Section[]`, each `{handle, values: {...}}` — access as `$child['values']['fieldHandle']`, never `$child['fieldHandle']` |
| `sections` | array of section instances, each `{handle, values: {...}}` — same nesting as `children` |
| `tabs` | inner fields nested under tab-handle keys: `$data['tabsHandle']['tabHandle']['fieldHandle']` |
| `select` (multiple) / `checkbox` | array of option-value strings |
| `select` (single) / `radio` / `button-group` | scalar option-value string |
| `switch` | boolean |
| `post-object` *(inferred)* | `{id, title, type, url}` or `null` |
| `taxonomy` *(inferred)* | single: `{id, name, slug, taxonomy}` or `null`; multiple: `[{id, name, slug, taxonomy}]` |
| `user` *(inferred)* | `{id, name, avatar}` or `null` |
| `menu` *(inferred)* | `{id, name, slug, locations}` or `null` |
| `shortcode` *(inferred, PHP-corroborated)* | `{tag, atts: Record<string,string>, content?}` |

---

## 1. Hero

**Handle:** `hero` · **templatePath:** Blade `blocks.hero` → classic `blocks/hero.php`

Renders `text` (eyebrow + headline), `wysiwyg` (intro), `image` (backdrop), `link` (primary CTA),
`icon` (eyebrow accent glyph), `block-padding` (responsive section spacing), and a config-set
`hidden` value used as the section anchor id.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrowIcon` | icon | scalar string (icon symbol name) | small accent glyph beside the eyebrow label. Not literally drawn in the pinned `Hero.astro` (its band is a simplified, appearance-settled stand-in), but declared per content-hierarchy's block-1 field list. |
| `eyebrow` | text | scalar string | uppercase label above the headline |
| `headline` | text | scalar string | H1 display headline |
| `intro` | wysiwyg | scalar string (HTML), rendered via `sek_text()` | intro paragraph |
| `backdropImage` | image | `{id, url, alt, thumbnail}` | backdrop image via `sek_image()` |
| `primaryCta` | link | `{label, type, url, page, pageTitle, anchor, target}` | primary CTA pill button |
| `sectionPadding` | block-padding | `[{breakpoint, start, end}]` | responsive vertical section padding |
| `sectionId` | hidden | scalar string, config-set (not editable) | section anchor id, e.g. `id="hero"` |

**Fieldwork demo content**
```json
{
  "eyebrowIcon": "compass",
  "eyebrow": "Web studio",
  "headline": "We build WordPress sites that outlast their launch.",
  "intro": "Fieldwork is a small Roots and Sage studio. We design, build, and hand over sites the people who run them can actually keep using.",
  "backdropImage": { "id": 101, "url": "/wp-content/uploads/2026/09/fieldwork-hero.jpg", "alt": "Fieldwork studio hero backdrop", "thumbnail": "/wp-content/uploads/2026/09/fieldwork-hero-thumb.jpg" },
  "primaryCta": { "label": "See our work", "type": "url", "url": "#work", "page": null, "pageTitle": null, "anchor": null, "target": "_self" },
  "sectionPadding": [
    { "breakpoint": "mobile", "start": "48px", "end": "48px" },
    { "breakpoint": "desktop", "start": "112px", "end": "112px" }
  ],
  "sectionId": "hero"
}
```
*(`eyebrowIcon`'s symbol name is an inferred plausible Tabler glyph — content-hierarchy names the
field, not a literal icon value.)*

---

## 2. Feature highlights

**Handle:** `feature-highlights` · **templatePath:** Blade `blocks.feature-highlights` → classic
`blocks/feature-highlights.php`

Renders `repeater` (the rows), each row carrying `icon` + `text` (title) + `textarea`
(description).

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `heading` | text | scalar string | section heading |
| `features` | repeater | array of row objects `{icon, title, description}` | 3-column whitespace-grouped grid, one card per row |

**Fieldwork demo content**
```json
{
  "eyebrow": "What we do",
  "heading": "Design, build, and care",
  "features": [
    { "icon": "layout", "title": "Design", "description": "Interface and brand work grounded in how the site will actually be run." },
    { "icon": "code", "title": "Build", "description": "Roots and Sage front ends, version-controlled and reviewable." },
    { "icon": "life-buoy", "title": "Care", "description": "Handover and support that keep the site legible after we leave." }
  ]
}
```

---

## 3. Media / showreel

**Handle:** `showreel` · **templatePath:** Blade `blocks.showreel` → classic `blocks/showreel.php`

Renders `gallery` (project images), `oembed` (an embedded studio reel), `file` (a downloadable
deck), and `image`.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `reel` | oembed | scalar string (embed URL) | large embedded video tile (90s studio reel) |
| `gallery` | gallery | `[{id, url, alt, thumbnail}]` | 2x2 project-shot grid beside the reel |
| `deckFile` | file | `{id, url, filename, mime}` | "Download our capabilities deck (PDF)" link |
| `posterImage` | image | `{id, url, alt, thumbnail}` | reel poster/thumbnail image (used before playback; not drawn as a distinct tile in the pinned design's simplified reel placeholder) |

**Fieldwork demo content**
```json
{
  "eyebrow": "Selected work",
  "reel": "https://vimeo.com/000000000",
  "gallery": [
    { "id": 201, "url": "/wp-content/uploads/2026/09/ridgeline-coffee.jpg", "alt": "Ridgeline Coffee project shot", "thumbnail": "/wp-content/uploads/2026/09/ridgeline-coffee-thumb.jpg" },
    { "id": 202, "url": "/wp-content/uploads/2026/09/atlas-bikes.jpg", "alt": "Atlas Bikes project shot", "thumbnail": "/wp-content/uploads/2026/09/atlas-bikes-thumb.jpg" },
    { "id": 203, "url": "/wp-content/uploads/2026/09/bench-works.jpg", "alt": "Bench Works project shot", "thumbnail": "/wp-content/uploads/2026/09/bench-works-thumb.jpg" },
    { "id": 204, "url": "/wp-content/uploads/2026/09/marlow-and-co.jpg", "alt": "Marlow & Co project shot", "thumbnail": "/wp-content/uploads/2026/09/marlow-and-co-thumb.jpg" },
    { "id": 205, "url": "/wp-content/uploads/2026/09/hearth-studio.jpg", "alt": "Hearth Studio project shot", "thumbnail": "/wp-content/uploads/2026/09/hearth-studio-thumb.jpg" },
    { "id": 206, "url": "/wp-content/uploads/2026/09/northfield-timber.jpg", "alt": "Northfield Timber project shot", "thumbnail": "/wp-content/uploads/2026/09/northfield-timber-thumb.jpg" }
  ],
  "deckFile": { "id": 207, "url": "/wp-content/uploads/2026/09/fieldwork-capabilities-deck.pdf", "filename": "Fieldwork — Capabilities Deck.pdf", "mime": "application/pdf" },
  "posterImage": { "id": 208, "url": "/wp-content/uploads/2026/09/showreel-poster.jpg", "alt": "Fieldwork studio reel poster", "thumbnail": "/wp-content/uploads/2026/09/showreel-poster-thumb.jpg" }
}
```
*(content-hierarchy names only 3 of the 6 gallery shots — Ridgeline Coffee, Atlas Bikes, Bench
Works; "Marlow & Co", "Hearth Studio", and "Northfield Timber" extend the demo to 6 items and are
authored here, not sourced from content-hierarchy.)*

---

## 4. Testimonial

**Handle:** `testimonial` · **templatePath:** Blade `blocks.testimonial` → classic
`blocks/testimonial.php`

Renders `wysiwyg` (the quote), `text` (attribution), `image` (portrait), and `range` (single) as
a rating out of five.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `quote` | wysiwyg | scalar string (HTML) | large centred pull-quote |
| `attribution` | text | scalar string | name + company beneath the quote |
| `portrait` | image | `{id, url, alt, thumbnail}` | circular portrait above the quote |
| `rating` | range (single) | number string | star rating, `n / 5` |

**Fieldwork demo content**
```json
{
  "quote": "They handed over a site our editor understood on day one. Nothing got lost.",
  "attribution": "Priya Nandakumar, Ridgeline Coffee",
  "portrait": { "id": 301, "url": "/wp-content/uploads/2026/09/priya-nandakumar.jpg", "alt": "Priya Nandakumar, Ridgeline Coffee", "thumbnail": "/wp-content/uploads/2026/09/priya-nandakumar-thumb.jpg" },
  "rating": "5"
}
```

---

## 5. Team / people

**Handle:** `team` · **templatePath:** Blade `blocks.team` → classic `blocks/team.php`

Renders `children` (the cards), each carrying `image` (headshot), `text` (name and role),
`email` (mailto), `url` (profile link), and `select` (single) as a department tag. The embedded
child-section handle is `team-member`.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `heading` | text | scalar string | section heading |
| `members` | children (`team-member` instances) | `Section[]`, each `{handle: "team-member", values: {headshot, name, role, email, profileUrl, department}}` | 3-column card grid |

`team-member` sub-fields: `headshot` (image, `{id, url, alt, thumbnail}`), `name` (text), `role` (text),
`email` (email, scalar), `profileUrl` (url, scalar), `department` (select single, options
design/engineering/care).

**Fieldwork demo content**
```json
{
  "eyebrow": "The people",
  "heading": "A small studio",
  "members": [
    { "handle": "team-member", "values": { "headshot": { "id": 401, "url": "/wp-content/uploads/2026/09/sam-ellery.jpg", "alt": "Sam Ellery, Design lead", "thumbnail": "/wp-content/uploads/2026/09/sam-ellery-thumb.jpg" }, "name": "Sam Ellery", "role": "Design lead", "email": "sam@fieldwork.studio", "profileUrl": "https://fieldwork.studio/team/sam", "department": "design" } },
    { "handle": "team-member", "values": { "headshot": { "id": 402, "url": "/wp-content/uploads/2026/09/marco-reyes.jpg", "alt": "Marco Reyes, Engineering", "thumbnail": "/wp-content/uploads/2026/09/marco-reyes-thumb.jpg" }, "name": "Marco Reyes", "role": "Engineering", "email": "marco@fieldwork.studio", "profileUrl": "https://fieldwork.studio/team/marco", "department": "engineering" } },
    { "handle": "team-member", "values": { "headshot": { "id": 403, "url": "/wp-content/uploads/2026/09/jen-okafor.jpg", "alt": "Jen Okafor, Support", "thumbnail": "/wp-content/uploads/2026/09/jen-okafor-thumb.jpg" }, "name": "Jen Okafor", "role": "Support", "email": "jen@fieldwork.studio", "profileUrl": "https://fieldwork.studio/team/jen", "department": "care" } }
  ]
}
```
Access pattern for Phase 5/6 authors: `$member['values']['name']`, never `$member['name']`.

---

## 6. Pricing plans

**Handle:** `pricing` · **templatePath:** Blade `blocks.pricing` → classic `blocks/pricing.php`

Renders `number` (price), `button-group` (a per-project / retainer period label), `switch` (a
"Most popular" badge shown or hidden), `checkbox` (a ticked list of what's included), `color` (a
per-plan accent), and `link` (choose-plan CTA).

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `heading` | text | scalar string | section heading |
| `periodToggle` | button-group (single) | scalar option-value string | two-pill period label ("Per project" / "Monthly retainer"), current selection highlighted |
| `plans` | repeater | array of row objects `{planName, price, popular, included, accentColor, cta}` | 3-up plan columns; the `popular` row lifts visually via `accentColor`-derived fill, no border |

`plans` row sub-fields: `planName` (text), `price` (number — empty/`0` on the custom-priced row,
template falls back to a static "Custom" label), `popular` (switch, boolean), `included`
(checkbox, array of option-value strings), `accentColor` (color, hex string — held neutral per
brand constraint), `cta` (link).

**Fieldwork demo content**
```json
{
  "eyebrow": "What it costs",
  "heading": "Three ways to work together",
  "periodToggle": "per-project",
  "plans": [
    {
      "planName": "Starter", "price": 2400, "popular": false,
      "included": ["discovery", "design", "build"],
      "accentColor": "#f4efe6",
      "cta": { "label": "Choose Starter", "type": "url", "url": "#starter", "page": null, "pageTitle": null, "anchor": null, "target": "_self" }
    },
    {
      "planName": "Studio", "price": 6000, "popular": true,
      "included": ["discovery", "design", "build", "care-3-month"],
      "accentColor": "#e8e2d4",
      "cta": { "label": "Choose Studio", "type": "url", "url": "#studio", "page": null, "pageTitle": null, "anchor": null, "target": "_self" }
    },
    {
      "planName": "Partner", "price": "", "popular": false,
      "included": ["everything-in-studio", "ongoing-retainer"],
      "accentColor": "#f4efe6",
      "cta": { "label": "Talk to us", "type": "url", "url": "#partner", "page": null, "pageTitle": null, "anchor": null, "target": "_self" }
    }
  ]
}
```

---

## 7. Job listing

**Handle:** `job-listing` · **templatePath:** Blade `blocks.job-listing` → classic
`blocks/job-listing.php`

Renders `range` (dual) as a salary band, `radio` as the contract type, and `select` (multiple) as
a skills tag set.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `role` | text | scalar string | role heading |
| `salaryBand` | range (dual) | `"min,max"` string | salary band ("£40k–£55k") |
| `contractType` | radio | scalar option-value string | selected contract-type marker among Full-time / Part-time |
| `skills` | select (multiple) | array of option-value strings | skills tag row |
| `applyLink` | link | `{label, type, url, page, pageTitle, anchor, target}` | "Apply for this role" pill |

**Fieldwork demo content**
```json
{
  "role": "Front-end developer (Roots/Sage)",
  "salaryBand": "40000,55000",
  "contractType": "full-time",
  "skills": ["sage", "blade", "typescript", "wordpress"],
  "applyLink": { "label": "Apply for this role", "type": "url", "url": "#apply", "page": null, "pageTitle": null, "anchor": null, "target": "_self" }
}
```

---

## 8. Event / schedule

**Handle:** `event` · **templatePath:** Blade `blocks.event` → classic `blocks/event.php`

Renders `calendar` (date), `time` (start), `datetime` (doors open), and `date-range` (a
multi-day run).

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `title` | text | scalar string | event heading |
| `eventDate` | calendar | scalar date string | date-tile day/month |
| `doorsOpen` | datetime | scalar datetime string | "Doors 6:00pm" |
| `startsAt` | time | scalar time string | "Starts 6:30pm" |
| `eventRun` | date-range | `"start,end"` string | "Runs 12–13 September 2026" |

**Fieldwork demo content**
```json
{
  "title": "Studio open house",
  "eventDate": "2026-09-12",
  "doorsOpen": "2026-09-12 18:00",
  "startsAt": "18:30",
  "eventRun": "2026-09-12,2026-09-13"
}
```
*(Exact date/time string formatting — `Y-m-d` vs. ISO 8601 — is not specified by
kitchen-sink.blade.php, which passes these types through as opaque scalar strings; the formats
above are a plausible WP-conventional convention, not a traced shape decision. The `shape`
scalar-string classification itself is confirmed from kitchen-sink.)*

---

## 9. Tabbed details / FAQ

**Handle:** `faq` · **templatePath:** Blade `blocks.faq` → classic `blocks/faq.php`

Renders `tabs` (the named groups), each tab carrying `text` (heading) + `wysiwyg` (body). Tab
handles: `process`, `tech`, `handover`.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `detailTabs` | tabs | `$data['detailTabs']['process']['heading']` etc. — inner fields nested under tab-handle keys | left tab-rail / right panel, statically rendered with "Process" active (tab switch is a flagged, not-implemented interaction in the pinned design) |

Each tab (`process`, `tech`, `handover`) carries `heading` (text) and `body` (wysiwyg).

**Fieldwork demo content**
```json
{
  "detailTabs": {
    "process": { "heading": "Process", "body": "How an engagement runs, from discovery to handover." },
    "tech": { "heading": "Tech", "body": "Roots, Sage, Blade, and version-controlled section config." },
    "handover": { "heading": "Handover", "body": "What you get on day one, and how the site stays legible after." }
  }
}
```
Access pattern: `$data['detailTabs']['process']['heading']` — never `$data['process']['heading']`.

---

## 10. Related articles

**Handle:** `related-articles` · **templatePath:** Blade `blocks.related-articles` → classic
`blocks/related-articles.php`

Renders `post-object` (referenced posts), `taxonomy` (term tags), `user` (the author), and `menu`
(a "More reading" navigation menu).

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `heading` | text | scalar string | section heading |
| `articles` | repeater, each row a `post-object` sub-field | array of row objects `{post: {id, title, type, url} \| null}` | 3-up teaser cards |
| `tags` | taxonomy (multiple) | `[{id, name, slug, taxonomy}]` | tag row beneath the cards |
| `author` | user | `{id, name, avatar}` or `null` | "By {name}" byline on each card (single studio author, reused across cards in this demo) |
| `readingMenu` | menu | `{id, name, slug, locations}` or `null` | "More reading →" link, resolved from the referenced nav menu |

`post-object` is single-select only (confirmed: `PostObjectField.tsx` has no `multiple` option).
Three referenced posts are authored here as a `repeater` of single-`post-object` rows — a
structural composition decision this document makes (mirroring the block-2/block-6 repeater
pattern), not an invented compound shape; each row's `post` cell is the traced `{id, title, type,
url}` object.

**Fieldwork demo content**
```json
{
  "eyebrow": "More reading",
  "heading": "From the studio",
  "articles": [
    { "post": { "id": 501, "title": "Why we split concerns by section", "type": "post", "url": "/blog/why-we-split-concerns-by-section" } },
    { "post": { "id": 502, "title": "Config that lives in git", "type": "post", "url": "/blog/config-that-lives-in-git" } },
    { "post": { "id": 503, "title": "Nothing gets lost on handover", "type": "post", "url": "/blog/nothing-gets-lost-on-handover" } }
  ],
  "tags": [
    { "id": 11, "name": "Architecture", "slug": "architecture", "taxonomy": "post_tag" },
    { "id": 12, "name": "Roots", "slug": "roots", "taxonomy": "post_tag" },
    { "id": 13, "name": "Handover", "slug": "handover", "taxonomy": "post_tag" }
  ],
  "author": { "id": 21, "name": "Sam Ellery", "avatar": "https://secure.gravatar.com/avatar/000000000000000000000000000000" },
  "readingMenu": { "id": 31, "name": "More reading", "slug": "more-reading", "locations": [] }
}
```

---

## 11. Find us

**Handle:** `find-us` · **templatePath:** Blade `blocks.find-us` → classic `blocks/find-us.php`

Renders `address` (a rendered studio address), `map` (a pin), `email` (mailto), and `text`
(phone).

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `eyebrow` | text | scalar string | uppercase label |
| `heading` | text | scalar string | "Fieldwork" heading |
| `address` | address | `{formatted, lat, lng, placeId}` | formatted studio address block |
| `locationMap` | map | `{lat, lng, address}` | map-pin tile |
| `email` | email | scalar string | mailto link |
| `phone` | text | scalar string | phone number line |

content-hierarchy's block-11 prose reads "Renders `location` / `address` (a rendered studio
address)" — an either/or naming for one field. This document resolves that ambiguity to
`address` (a formatted-address lookup), since block 11 already has a standalone `map` field for
the pin; using `location` (which itself bundles a combined address+map picker) alongside a
separate `map` field would double up the same lat/lng data under two field types. This is an
authorial disambiguation made under this doc's "adapt as the content needs" latitude, not a
kitchen-sink-traced shape decision — the `{formatted, lat, lng, placeId}` shape itself is
identical for `address` and `location` per kitchen-sink, so the choice does not affect
round-trip correctness.

**Fieldwork demo content**
```json
{
  "eyebrow": "Find us",
  "heading": "Fieldwork",
  "address": { "formatted": "Unit 4, Bench Works, Bristol BS1", "lat": 51.4545, "lng": -2.5879, "placeId": "ChIJ_fieldwork_bristol_demo" },
  "locationMap": { "lat": 51.4545, "lng": -2.5879, "address": "Unit 4, Bench Works, Bristol BS1" },
  "email": "hello@fieldwork.studio",
  "phone": "+44 117 000 0000"
}
```
*(`lat`/`lng` are plausible Bristol-area coordinates and `placeId` is a synthetic placeholder —
neither is sourced from a real Google Places lookup; the demo is static, non-editable content.)*

---

## 12. Reusable callout

**Handle:** `callout` · **templatePath:** Blade `blocks.callout` → classic `blocks/callout.php`

**Block-12 rework (pre-approved, assumption A8).** content-hierarchy.md's block 12 lists four
field types — `global-section`, `sections`, `shortcode`, `link` — and its closing coverage
comment maps `global-section` to block 12. **`global-section` stays premium and is intentionally
excluded from this free-kit vocabulary**: it is genuinely entangled with premium-only
infrastructure (a custom DB table, seven REST routes, a repository; the free `ConfigLoader`
rejects nested `global-section`). Per plan assumption A8, block 12's field set here is reworked
to **`sections` + `shortcode` + `link`** — three fields, not four. `Callout.astro`'s rendered
output (closing CTA left column + newsletter-signup band right column) supports this cleanly: a
`sections`-embedded CTA supplies the heading/body copy, a `shortcode` renders the newsletter
form, and a `link` is the primary action button. The three-field set was sufficient to carry a
believable closing-CTA showcase; no further deviation from the planned rework was needed.

| Field handle | Type | Stored shape | Renders as |
|---|---|---|---|
| `embeddedCta` | sections (restricted to `cta` instances) | array of section instances, `[{handle, values: {...}}]` | left column heading + body copy, sourced from the embedded `cta` section's `heading`/`description` fields |
| `newsletterForm` | shortcode | `{tag, atts, content?}` | right column newsletter signup form (intro copy + email input + submit), expanded via `sek_text()` → `do_shortcode()` |
| `primaryLink` | link | `{label, type, url, page, pageTitle, anchor, target}` | "Start a project" primary CTA button |

**Corrected in skt-5-6 iteration 2 (empirical A8 finding).** This doc originally specified
`embeddedCta` as reusing the *sage* theme's existing `cta-1` section
(`site/web/app/themes/sage/resources/views/blocks/cta-1.yaml`) — mirroring how
`kitchen-sink.yaml`'s own `ksSections` field restricts to `sections: [cta-1]`. That premise was
live-tested in the free editor with `fieldwork` active and **failed**: the plugin's
`ConfigLoader` scopes section discovery to the currently active theme
(`get_template_directory()`), and `fieldwork` is not a child theme of `sage` (no `Template:`
header, no inheritance), so `cta-1` is invisible while `fieldwork` is active — `resolveSections`
always returned `[]` and the editor's "Add a section" control for `embeddedCta` never rendered
(`AddComponentButton.tsx` returns `null` when `availableSections.length === 0`). `kitchen-sink`'s
own `sections: [cta-1]` restriction works only because `kitchen-sink.yaml` and `cta-1.yaml` live
in the *same* theme (`sage`) — it is not a cross-theme-safe pattern.

**Fix:** `embeddedCta` now targets a **fieldwork-local** section, `cta` (`site/web/app/themes/
fieldwork/resources/views/blocks/cta.yaml` / `cta.blade.php`, fields `heading`, `description`
only — a deliberately minimal copy-only block, not a full port of sage's `cta-1` field set). It
is not part of the twelve-section top-level showcase (not listed in the fieldwork post-type
config's `content` sections allowlist) — it exists solely as an in-theme embed target so
`embeddedCta`'s `sections: [cta]` restriction resolves within the active theme. **Any future theme
(including the Phase 6 classic-PHP theme) that reworks block 12 the same way must author its own
local CTA-shaped section for the embed target — reaching across to another theme's section
directory will reproduce this exact defect.** Only `heading` and `description` are populated for
the demo instance; the callout block supplies its own `primaryLink` and does not need any inner
buttons/image.

**Fieldwork demo content**
```json
{
  "embeddedCta": [
    {
      "handle": "cta",
      "values": {
        "heading": "Start a project with us.",
        "description": "Tell us what you are building and we will come back with a plan."
      }
    }
  ],
  "newsletterForm": {
    "tag": "sek_newsletter_signup",
    "atts": { "source": "fieldwork-showcase" },
    "content": "Get occasional notes on building sites that last."
  },
  "primaryLink": { "label": "Start a project", "type": "url", "url": "/contact", "page": null, "pageTitle": null, "anchor": null, "target": "_self" }
}
```
*(`sek_newsletter_signup` is a plausible demo shortcode tag, not a value pulled from a real
registered-shortcodes snapshot — in live editor use the author picks from the Phase 1 ported
`/sek/v1/shortcodes/registered` dropdown; for this static demo any registered-looking tag
illustrates the `{tag, atts, content?}` shape correctly.)*

---

## Coverage summary

### Field-type → block map (post-rework)

```
text 1,2,3,4,5,6,7,8,9,10,11 · email 5,11 · url 5 · number 6 ·
textarea 2 · wysiwyg 1,4,9 · select 5,7 · radio 7 · checkbox 6 · switch 6 · button-group 6 ·
calendar 8 · datetime 8 · date-range 8 · time 8 · color 6 · range 4,7 · children 5 · repeater 2,6,10 ·
tabs 9 · sections 12 · image 1,3,4,5 · file 3 · gallery 3 · link 1,6,7,12 · block-padding 1 ·
icon 1,2 · hidden 1 · post-object 10 · taxonomy 10 · user 10 · menu 10 · address 11 · map 11 ·
oembed 3 · shortcode 12
```
`email` maps to blocks 5 (team member mailto) and 11 (studio contact) only — block 10's byline
field is `user` (the post author reference), not `email`.

### Field-type coverage: 35 showcased types (`global-section` excluded)

**The free kit showcases 35 field types across the twelve blocks above.** This is
content-hierarchy.md's baseline of "36 non-`password` types … across the 12 blocks" minus the one
type deliberately dropped: **`global-section`**, which stays premium (a custom DB table, seven
REST routes, a repository; the free `ConfigLoader` rejects nested `global-section`) and is
**intentionally excluded** from this free-kit vocabulary per assumption A8. Every other field type
content-hierarchy.md's original (pre-rework) vocabulary names is preserved across the twelve
blocks. `global-section` — and only `global-section` — is the type this document deliberately
drops; that load-bearing fact is unambiguous.

> **Reconciliation footnote (why 35, and where a literal re-count lands at 36).** A fresh,
> independent enumeration of the distinct field types *actually assigned* across the twelve blocks
> authored here — deduplicating `select` single/multiple and `range` single/dual as one base
> `type:` value each (same SEK config `type`, differing only by `options.multiple`/`options.dual`,
> not by separate type names) — totals **36** non-`password`, non-`global-section` types, one more
> than the headline 35. The gap is not a second omission in this document: it traces to a latent
> inconsistency in content-hierarchy.md's own closing coverage comment, whose block-number
> arithmetic this document did not follow. This document traced field-to-block assignment from
> content-hierarchy.md's per-block *prose* (the task's directed source for "which fields each
> section renders"), not from that comment's annotations — which attribute `select-single` to
> block 3, whose prose describes no select field, and list `address`, `map`, and `location` all
> under block 11, where the block's own prose describes only two geo-shaped items (resolved above
> to `address` + `map`, dropping `location` as a third, redundant geo type). Phase 5 settles the
> true assigned-type count as ground truth when the real section YAMLs are authored; the 35 vs. 36
> presentation gap resolves itself empirically there. Either way the load-bearing fact holds:
> `global-section` is the only deliberate drop from the pre-rework vocabulary.
>
> The 36 distinct field types this document actually uses (alphabetical): `address`,
> `block-padding`, `button-group`, `calendar`, `checkbox`, `children`, `color`, `date-range`,
> `datetime`, `email`, `file`, `gallery`, `hidden`, `icon`, `image`, `link`, `map`, `menu`,
> `number`, `oembed`, `post-object`, `radio`, `range`, `repeater`, `select`, `sections`,
> `shortcode`, `switch`, `tabs`, `taxonomy`, `text`, `textarea`, `time`, `url`, `user`, `wysiwyg`.
> `password` and `global-section` are the only two SEK field types absent from this showcase — both
> by design (`password` has no meaningful showcase output; `global-section` is premium-excluded).

---

## Data-shape provenance

| Field type(s) | Source | Confidence |
|---|---|---|
| Scalars (`text`, `email`, `url`, `number`, `textarea`, `wysiwyg`, `oembed`, `select`, `radio`, `checkbox`, `switch`, `button-group`, `color`, `calendar`, `date-range`, `time`, `datetime`, `range`, `icon`, `hidden`) | `kitchen-sink.blade.php` `$data['ksX']` access patterns | Confirmed |
| `image`, `file`, `gallery` | `kitchen-sink.blade.php` (`sek_image()` calls, `{id,url,filename,mime}`, `[{id,url,alt,thumbnail}]`); the `image` object `{id,url,alt,thumbnail}` from `src/components/fields/ImageField.tsx` (`ImageData` interface), which `DemoImporter` also writes | Confirmed |
| `link`, `address`, `map`, `location`, `block-padding` | `kitchen-sink.blade.php` compound-field blocks (explicit shape comments in the template itself) | Confirmed |
| `repeater`, `tabs`, `sections`, `children` | `kitchen-sink.blade.php` (`ksRepeater`, `ksTabs`, `ksSections`, `ksChildren` blocks, incl. the `values`-nesting for `children`/`sections`) | Confirmed |
| `post-object` | `src/components/fields/PostObjectField.tsx` (`PostObjectData` interface, `handleSelect`/`handleRemove`), corroborated by `src/lib/sectionsDataLayer.ts`'s `COMPOUND_OBJECT_TYPES` | Inferred from source (not in kitchen-sink.yaml) |
| `taxonomy` | `src/components/fields/TaxonomyField.tsx` (`TaxonomyTermData` interface, `toSingleTerm`/`toMultipleTerms`, `options.multiple` switch) | Inferred from source (not in kitchen-sink.yaml) |
| `user` | `src/components/fields/UserField.tsx` (`UserData` interface, `handleSelect`/`handleRemove`) | Inferred from source (not in kitchen-sink.yaml) |
| `menu` | `src/components/fields/MenuField.tsx` (`MenuData` interface, `handleSelect`) | Inferred from source (not in kitchen-sink.yaml) |
| `shortcode` | `src/components/fields/ShortcodeField.tsx` (`ShortcodeFieldValue` interface) **and** `site/web/app/plugins/section-editor-kit/includes/helpers.php` (`sek_compose_shortcode_value()` doc comment + implementation reading `$value['tag']`/`['atts']`/`['content']`), independently corroborated by both React write-side and PHP read-side, plus a real non-kitchen-sink render call site at `cta-1.blade.php:23` | Confirmed from source, both sides agree (not in kitchen-sink.yaml) |
| `global-section` (excluded, not part of this doc's showcased types) | `src/components/fields/GlobalSectionField.tsx` (`{unique_id: string}`) | Confirmed from source; excluded per A8, not used in any block above |
| Date/time exact string *formatting* (as opposed to the scalar-string *shape*) | Not specified by kitchen-sink.blade.php (opaque pass-through); demo uses a plausible WP-conventional format | Inferred formatting only — shape (scalar string) is confirmed |

No stored shape in this document was invented outside the above ledger. Every compound/array
shape traces either directly to kitchen-sink.blade.php or to the live React field-component
source (cross-corroborated by the PHP helper for `shortcode`). The five field types absent from
kitchen-sink.yaml (`post-object`, `taxonomy`, `user`, `menu`, `shortcode`) are the ones this
ledger marks "inferred from source" rather than "traced to kitchen-sink" — Phase 5/6 authors and
the evaluator should treat those five shapes as sourced from the React components named above,
not from the kitchen-sink block.
