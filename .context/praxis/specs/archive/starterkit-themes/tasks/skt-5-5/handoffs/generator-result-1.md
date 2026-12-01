# Generator Result — skt-5-5

## What was implemented

Authored three section templates of the Fieldwork showcase in
`site/web/app/themes/fieldwork/resources/views/blocks/`: **event**, **faq**, and
**related-articles** — sections 8-10 of the twelve-section vocabulary. Each is a `<handle>.yaml`
config + `<handle>.blade.php` template pair, mirroring the three-part header-comment convention
established by `hero.blade.php` (skt-5-2) and reinforced by `skt-5-3`/`skt-5-4`.

All three handles (`event`, `faq`, `related-articles`) were already pre-declared in
`config/post-types/main.yaml`'s `sections:` allowlist by skt-5-1, so no post-type config edit was
needed or made. The theme-wide `--sek-*` token/font infrastructure (skt-5-2's Deviation #1) was
reused as-is — no per-section token/font re-addition.

**event** (`blocks.event`) — title heading above a date-tile (day/month) + doors/starts time line
+ multi-day run line + a static "Add to calendar" link. All four date/time fields (`eventDate`,
`doorsOpen`, `startsAt`, `eventRun`) are opaque scalar strings per kitchen-sink; formatting
(`g:ia` time, day/month tile, same-month-collapsed date-range) is a theme-side choice, guarded so
an unparsable/empty string degrades to an empty line rather than a PHP warning. `Event.astro` is
an inner-content component with no band of its own — this standalone Blade section supplies its
own band/padding/max-width from the pinned isolation page, the same pattern skt-5-4 established
for `job-listing`.

**faq** (`blocks.faq`) — `detailTabs` (tabs) rendered as a static left tab-rail (all three tab
headings shown) / right panel (only the `process` tab's heading + body shown), matching the
pinned design's explicit "tab switch not implemented" comment. This is the cluster's highest-risk
access pattern (nested tab-handle keys) — see the Sweep Table below.

**related-articles** (`blocks.related-articles`) — eyebrow + heading above a 3-up teaser grid of
`articles` (a repeater of single-`post-object` rows), a `tags` row (taxonomy, multiple), an
`author` byline (user, single, reused across every card per the demo), and a "More reading" link
sourced from `readingMenu` (menu, single). This cluster carries all four relational field types
this codebase supports, none of which are traced to kitchen-sink — see the Sweep Table below.

## Files changed

- `site/web/app/themes/fieldwork/resources/views/blocks/event.yaml` — new. `label`, `handle: event`,
  `templatePath: blocks.event`, `category: content`, `icon: calendar` (verified present in
  `src/lib/iconRegistry.ts`), five fields (`title` text w/ required validation, `eventDate`
  calendar, `doorsOpen` datetime, `startsAt` time, `eventRun` date-range).
- `site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php` — new. Three-part header
  comment + markup ported from `playground/src/components/sections/starterkit/Event.astro`,
  wrapped in its own band/padding (see "What was implemented" above): date-tile, doors/starts
  line, run line, static CTA. `{!! $sekAttr !!}` on the top-level `<section>`.
- `site/web/app/themes/fieldwork/resources/views/blocks/faq.yaml` — new. `label`, `handle: faq`,
  `templatePath: blocks.faq`, `category: content`, `icon: message-square`, one field (`detailTabs`
  tabs, three `type: tab` sub-configs — `process`/`tech`/`handover`, each with `heading` text +
  `body` wysiwyg sub-fields).
- `site/web/app/themes/fieldwork/resources/views/blocks/faq.blade.php` — new. Three-part header
  comment + markup ported from `Faq.astro`: tab rail (all three headings) + static process panel
  (heading + wysiwyg body wrapped in a `<div>`, never a `<p>`, per lesson #1). `{!! $sekAttr !!}`
  on the top-level `<section>`.
- `site/web/app/themes/fieldwork/resources/views/blocks/related-articles.yaml` — new. `label`,
  `handle: related-articles`, `templatePath: blocks.related-articles`, `category: content`,
  `icon: file-text`, six fields (`eyebrow`, `heading` w/ required validation, `articles` repeater
  of a single `post-object` sub-field, `tags` taxonomy w/ `multiple: true`, `author` user,
  `readingMenu` menu).
- `site/web/app/themes/fieldwork/resources/views/blocks/related-articles.blade.php` — new.
  Three-part header comment + markup ported from `RelatedArticles.astro`: eyebrow/heading + menu
  link, 3-up card grid (guarding the `|null` `post` cell per row), author byline, tag row.
  `{!! $sekAttr !!}` on the top-level `<section>`.

No other files were touched. `public/build/assets/*` was regenerated via `npm run build`
(gitignored, not committed — confirmed via `git status`, only the six files above are untracked).

## Sweep Table

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| `faq.blade.php` `$data['detailTabs']` (tabs) | Considered `$data['process']['heading']` (flat, pattern-matching a scalar field) | `TabsField.tsx` (`tabsValue[tab.handle]?.[fieldConfig.handle]`) + `src/types/index.ts`'s `TaggedTabsValue`/`TabsValue` (`Record<tabHandle, Record<fieldHandle, Field>>`, tagged `__kind: 'tabs'` at runtime) + vocabulary legend (`$data['detailTabs']['process']['heading']`) | **`$data['detailTabs']['process']['heading']`, `$data['detailTabs']['tech']['heading']`, etc. — never `$data['process']['heading']`** | Confirmed directly against the React field component and the type definition, not inferred from the Blade convention doc's Hero-only precedent (this is the cluster's headline highest-risk pattern per the task prompt). The `__kind: 'tabs'` discriminator key that co-exists alongside `process`/`tech`/`handover` at the same object level is noted but does not affect this template — it never iterates `detailTabs`'s keys (`Object.keys`/`@foreach`), only accesses three named keys directly, so the discriminator is never mistaken for a fourth tab. |
| `related-articles.blade.php` `$articles` (repeater of single-`post-object` rows) | Considered `$row['values']['post']` (children-style nesting, pattern-matching skt-5-4's `team`/`children` precedent) | `RepeaterField.tsx`'s `toExternalEntries()` (`entries.map(({ _id, ...rest }) => rest)` — strips only `_id`, never introduces a `values` wrapper) — same helper skt-5-4 already cited for `pricing.plans` | **Flat access: `$row['post']`, never `$row['values']['post']`** | Repeater rows are flat objects keyed by the row's sub-field handles (`post` here), regardless of whether the sub-field itself is a compound type (`post-object`). The `values`-nesting the task prompt calls out as the parallel to verify is exclusive to `children`/`sections`, confirmed identically to skt-5-4's `pricing.plans` finding. |
| `related-articles.blade.php` `$row['post']` (`post-object`, single sub-field) | — | `PostObjectField.tsx` (`PostObjectData` interface `{id, title, type, url}`; `handleRemove` calls `onChange(null)`, so an unset row's `post` cell is `null`, not an empty object) | **`is_array($row['post'] ?? null) ? $row['post'] : null`, then guard with `@if($post)`** | Shape confirmed directly against the component (this type is not in kitchen-sink.yaml, per the vocabulary's provenance ledger). The `|null` case is real and reachable — a repeater row can exist with no post picked yet — so the guard is load-bearing, not defensive boilerplate. |
| `related-articles.blade.php` `$data['tags']` (taxonomy, multiple) | — | `TaxonomyField.tsx`'s `toMultipleTerms()` (`Array.isArray(value) ? value : []` — plain array, each item `{id, name, slug, taxonomy}` per `TaxonomyTermData`) | **`is_array($data['tags'] ?? null) ? $data['tags'] : []`, then `@foreach`** | Confirmed directly against the component; array-of-objects shape, no `|null` case at the field level (an empty selection is `[]`, not `null`, per `toMultipleTerms`'s fallback). |
| `related-articles.blade.php` `$data['author']` (user, single) | — | `UserField.tsx`'s `UserData` interface `{id, name, avatar}`; `handleRemove` calls `onChange(null)` | **`is_array($data['author'] ?? null) ? $data['author'] : null`, then `$author['name'] ?? ''` and guard the byline render on a non-empty name** | Confirmed directly against the component; single object or `null`, matching the vocabulary. The `|null` case is real (no author selected). |
| `related-articles.blade.php` `$data['readingMenu']` (menu, single) | Considered rendering `readingMenu['id']` into a `?menu=` URL as a synthetic destination | `MenuField.tsx`'s `MenuData` interface `{id, name, slug, locations}`; `handleSelect` calls `onChange(null)` for the `__none__` option | **`is_array($data['readingMenu'] ?? null) ? $data['readingMenu'] : null`, then `@if($readingMenu)` guards the link, `href="#"` (not a synthesized URL)** | Confirmed directly against the component; single object or `null`. The stored shape has no `url` key (unlike `post-object`/`link`) — a WordPress nav menu has no single canonical URL, so synthesizing one (`/?menu=slug`) would be inventing behavior no helper in this theme backs. `href="#"` mirrors the pinned `RelatedArticles.astro`'s own literal `href="#"` — the field genuinely only supplies the link's label, not its destination. See Deviations #2. |

## Deviations

1. **Date/time display formatting in `event.blade.php` is a theme-side choice**, not a traced
   shape — named explicitly in the task prompt as expected. `eventDate`/`doorsOpen`/`startsAt`/
   `eventRun` are opaque scalar strings (kitchen-sink passes them through unformatted); the
   template formats them via PHP's `strtotime()`/`date()`, guarding every conversion so an
   unparsable or empty string renders an empty line (em-dash `—` for the date-tile day/month)
   rather than a PHP warning, "1 Jan 1970", or a broken date. The `eventRun` same-month/year
   collapse ("Runs 12–13 September 2026" vs. a cross-month "Runs 12 September 2026 – 3 October
   2026" fallback) is a plausible WP-conventional choice, not pinned by the design (which only
   shows the same-month case in its demo copy).
2. **`readingMenu`'s "More reading" link renders `href="#"`, not a synthesized menu URL.** See the
   Sweep Table row above for the full reasoning — the `menu` field's traced shape
   (`{id, name, slug, locations}`) has no `url` key, and no theme-side helper resolves a menu
   handle to a URL (a WordPress nav menu is a list of items, not a single linkable destination).
   Matches the pinned `RelatedArticles.astro`'s own literal `href="#"` exactly; only the link
   *label* is field-driven (`readingMenu.name`), the destination is not.
3. **`event.blade.php` and `related-articles.blade.php` supply their own band/padding/max-width**,
   deviating from `Event.astro`'s literal "inner-content, no band" shape (`Faq.astro` and
   `RelatedArticles.astro` already own their band at the top level, matching this theme's Blade
   sections one-for-one — no deviation needed there). Same reasoning and precedent as skt-5-4's
   Deviation #2 for `job-listing`: no WP-side "composing page" concept exists for a standalone,
   independently-registered CMS section, so `event.blade.php` follows its pinned isolation page
   (`starterkit/sections/event.astro`: tan band, `max-w-2xl` → `max-w-[42rem]` under this theme's
   Relume-overridden Tailwind scale, `py-24 px-8`).
4. **A repeater row with a null `post` renders nothing (no placeholder card)**, rather than an
   empty "[ select a post ]" tile. Not prescribed either way by the prompt; chosen because an
   unpicked repeater row producing a visible empty card in a 3-up grid would look like a rendering
   bug rather than an intentional empty state, and the pinned design's demo content always has all
   three rows populated (no empty-row case to match against).

No other deviations. All three sections render correctly whether their fields are empty
(placeholder/empty-array/`|null` states) or populated with the vocabulary's demo content —
verified via static code-path review of every `?? ''` / `is_array(...) ? ... : []` / `@if` guard
(no attachment ids or real relational entities exist yet in this environment for a live browser
check, per the prompt's Phase 5 boundary; that is the evaluator's job).

## Coordination notes

- No theme-wide infrastructure (tokens/fonts/icon manifest) was touched — reused as-is per
  skt-5-2's Deviation #1 and skt-5-3/skt-5-4's coordination notes.
- The `max-w-[<Nrem>]` arbitrary-value convention (never Tailwind-default `2xl`/`5xl`/`6xl` keys)
  was followed throughout: `max-w-[42rem]` (event, mirroring job-listing's `max-w-2xl` translation),
  `max-w-[64rem]` (faq, translating `Faq.astro`'s `max-w-5xl`), `max-w-[72rem]` (related-articles,
  mirroring team/pricing's `max-w-6xl` translation). Verified against the compiled CSS (see
  Validation) — `max-w-2xl`/`max-w-5xl`/`max-w-6xl` class selectors are absent from the bundle,
  the arbitrary-value selectors are present with the correct `max-width` declarations.
- This closes Phase 5's ten of twelve sections (`hero`, `feature-highlights`, `showreel`,
  `testimonial`, `team`, `pricing`, `job-listing`, `event`, `faq`, `related-articles`). Only
  `find-us` (block 11) and `callout` (block 12) remain for a successor task — `find-us` will be
  the first consumer of the `sek_static_map()` helper already built in `app/helpers.php` (see that
  helper's own doc comment: "skt-5-6 (find-us) is the consumer; this task only builds the helper").
- The `TaggedTabsValue`'s `__kind: 'tabs'` runtime discriminator (see Sweep Table) is worth
  flagging forward: it was irrelevant here because `faq.blade.php` only ever accesses named tab
  keys directly, never iterates `detailTabs`'s own keys. A future section that *does* need to
  iterate a `tabs` field's tab handles (none of the remaining two blocks use `tabs`) would need to
  filter out `__kind` from that iteration, per `src/types/index.ts`'s own inline warning.

## Validation performed

Per the prompt's boundaries ("You do not run validations — the evaluator does"), full validation
(live render, browser smoke test) is the evaluator's job. The following generator-level checks
were run for confidence, per `bundle-rebuild-precondition-for-typescript-regressions`'s Sage-theme
extension and skt-5-3/skt-5-4's corrected practice (always run and verify the asset build):

- **`node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks`** —
  `✓ event.yaml`, `✓ faq.yaml`, `✓ feature-highlights.yaml`, `✓ hero.yaml`, `✓ job-listing.yaml`,
  `✓ pricing.yaml`, `✓ related-articles.yaml`, `✓ showreel.yaml`, `✓ team.yaml`,
  `✓ testimonial.yaml` — 10/10 passed (7 pre-existing + 3 new).
- **YAML parse** (`yaml.safe_load`) — `event.yaml`, `faq.yaml`, `related-articles.yaml` all parse
  cleanly.
- **Blade structural balance** — `@if`/`@endif` (event 5/5, related-articles 4/4, faq 0/0),
  `@foreach`/`@endforeach` (related-articles: raw grep counted 3 `@foreach` vs. 2 `@endforeach`;
  confirmed by line number that the third occurrence is the literal word `@foreach` inside the
  header comment's `tags` field description prose, not real code — the same false-positive shape
  skt-5-4 already documented for `pricing.blade.php`/`job-listing.blade.php`; the two real
  `@foreach`/`@endforeach` pairs at lines 44/55 and 59/61 are balanced), `@php`/`@endphp` (event
  1/1, faq 1/1, related-articles 2/2) — all balanced.
- **`npm run build`** (Vite, `site/web/app/themes/fieldwork/`) — succeeded (`✓ built in 275ms`),
  producing `public/build/assets/app-CsEEL2Oj.css` (gitignored, not committed). The same two
  pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings skt-5-3/skt-5-4 already
  documented appeared, unrelated to this task's changes.
- **Compiled CSS grep** — confirmed present with correct declarations:
  `.max-w-\[42rem\]{max-width:42rem}` (event), `.max-w-\[64rem\]{max-width:64rem}` (faq),
  `.max-w-\[72rem\]{max-width:72rem}` (related-articles, carried from team/pricing),
  `.grid-cols-\[14rem_1fr\]{...}` (faq's tab-rail grid), `.rounded-\[4px\]{border-radius:4px}` /
  `.rounded-\[2px\]{border-radius:2px}` (carried), `.bg-\[var\(--sek-color-surface-variant\)\]
  {background-color:var(--sek-color-surface-variant)}` and
  `.border-\[var\(--sek-color-outline\)\]{border-color:var(--sek-color-outline)}` both present
  with correct declarations (initial literal-bracket grep attempts false-negatived on Lightning
  CSS's backslash-escaped selector syntax — re-verified via direct Python substring search against
  the escaped selector form and via the unescaped property-value declaration). Zero occurrences of
  `max-w-2xl`/`max-w-5xl`/`max-w-6xl` class selectors anywhere in the bundle.
- **`git status`** — confirmed only the six new source files are untracked; `public/build/`,
  `public/icons/`, `vendor/`, `node_modules/` remain correctly gitignored (verified via
  `git check-ignore -v` and `git status --ignored=matching`).

Live browser/HTTP smoke testing (activating the theme, populating the vocabulary's demo JSON via
`wp eval`, curling the rendered page) was **not** performed — that is explicitly the evaluator's
job per this task's boundary, matching skt-5-3/skt-5-4's own generators.

## Lessons applied

- **`sweep-table-in-handoff`** (weight 3, prescribed) — applied directly; all six loop/access
  patterns in the Sweep Table above (tabs-nesting + the four relational shapes: `post-object`
  inside a repeater row, `taxonomy` multiple, `user`, `menu`) confirmed against their
  source-of-truth React field component (`TabsField.tsx`, `RepeaterField.tsx`,
  `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`) and, for `tabs`,
  the `src/types/index.ts` type definitions, not inferred from the vocabulary doc's shape legend
  alone. The `detailTabs` nesting confirmation is the headline row per the task prompt's own
  framing; the `articles` repeater-flat-vs-children-nested distinction directly parallels
  skt-5-4's `pricing.plans` finding (same discipline, same conclusion, independently re-verified
  here rather than assumed from precedent).
- **`handoff-runtime-read`** (weight 5, not formally prescribed but honoured per its own
  discipline) — read skt-5-2's and skt-5-4's generator-result handoffs at runtime, which is what
  surfaced the `max-w-[<Nrem>]` arbitrary-value requirement (would otherwise have written
  `max-w-5xl`/`max-w-6xl`/`max-w-2xl` and silently shipped a full-bleed regression) and the
  standalone-section-supplies-its-own-band precedent for `event.blade.php` (directly reused from
  skt-5-4's `job-listing.blade.php` reasoning for the same "inner-content Astro component, no
  WP-side composing page" situation).
- **`test-failures-never-out-of-scope`** (project-level, weight 5, from `MEMORY.md`) — applied
  proactively: ran and verified the full validation suite (lint-config, YAML parse, Blade balance,
  asset build, compiled-CSS grep) myself in iteration 1 rather than deferring any of it, and when
  the first compiled-CSS grep attempt for `bg-[var(--sek-color-surface-variant)]` came back empty,
  treated that as a signal to re-verify (the selector-escaping false negative) rather than passing
  it through as an unexplained gap.
