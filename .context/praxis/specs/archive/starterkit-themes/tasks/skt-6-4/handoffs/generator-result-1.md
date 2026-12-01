# Generator Result — skt-6-4

## What was implemented

Authored three classic PHP block templates + section YAML configs in the `fieldwork-classic`
theme (`site/web/app/themes/fieldwork-classic/blocks/`), completing vocabulary doc sections 7-9 as
the plain-PHP parity mirror of the Sage/Blade twins authored in skt-5-4 (job-listing) and skt-5-5
(event, faq):

- `blocks/job-listing.yaml` + `blocks/job-listing.php` — `role` (text), `salaryBand` (range dual,
  `"min,max"` string, rendered as a fill-bar salary range), `contractType` (radio, filled/hollow
  dot marker), `skills` (select multiple, tag row), `applyLink` (link, "Apply for this role" pill).
- `blocks/event.yaml` + `blocks/event.php` — `title` (text), `eventDate` (calendar, day/month
  tile), `doorsOpen` (datetime), `startsAt` (time, joined with doorsOpen by middot), `eventRun`
  (**date-range**, `"start,end"` string — split via `explode(',', $x, 2)`, never treated as an
  object or a dual range-slider band).
- `blocks/faq.yaml` + `blocks/faq.php` — `detailTabs` (**tabs**, three named tabs `process`/`tech`/
  `handover`, each carrying `heading` + `body`; inner fields accessed at
  `$data['detailTabs']['<tab-handle>']['<field-handle>']`, statically rendered with "Process"
  active per the pinned design's flagged-not-implemented tab-switch interaction).

`config/post-types/main.yaml` was NOT edited — the allowlist already carries all twelve handles
(skt-6-1 owns it). `blocks/.gitkeep` remains moot for these three handles.

No icon reconciliation was needed: none of the three Sage Blade twins call `icon()` (confirmed by
reading all three `.blade.php` files in full before authoring) — the `icon:` keys in the YAML
front-matter (`briefcase`, `calendar`, `message-square`) are the section-picker's own icon, a
static asset the plugin resolves independently of the curated sprite manifest, not a template-body
`icon()` call.

## Files changed

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/job-listing.yaml` | New — verbatim field-schema copy of the Sage twin's `job-listing.yaml` (schema is dialect-agnostic; `templatePath: blocks.job-listing` stays a Blade-style dotted path per skt-6-1/skt-6-2 precedent) |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/job-listing.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/job-listing.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/event.yaml` | New — verbatim field-schema copy of the Sage twin's `event.yaml` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/event.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/event.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/faq.yaml` | New — verbatim field-schema copy of the Sage twin's `faq.yaml` (including the nested `type: tabs` → `type: tab` field declarations for process/tech/handover) |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/faq.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/faq.blade.php` |
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/public/css/app.css` | Rebuilt via `npm run build:css` (carry-forward from skt-6-2/skt-6-3) so the new templates' Tailwind classes compile into the shipped, committed stylesheet |

No plugin file, no `site/web/app/themes/sage/` file, no `site/web/app/themes/fieldwork/` file, no
`config/post-types/main.yaml` was touched.

## Parity table

Per-section, per-loop/tab: the Sage Blade line mirrored, the React field component verified
against, the confirmed stored shape, and the PHP access pattern used.

| Section | Field/loop | Sage Blade line mirrored | React component verified | Confirmed shape | PHP access |
|---|---|---|---|---|---|
| job-listing | `role` | `job-listing.blade.php:59` `{!! sek_text($data['role'] ?? '') !!}` | n/a (text) | scalar string | `sek_text($data['role'] ?? '')` |
| job-listing | `salaryBand` (range dual, **explicitly called out**) | `job-listing.blade.php:28-36` `explode(',', $data['salaryBand'] ?? '')`, clamp against a hand-mirrored 0-100000 min/max (the field's own config, not available to `$data`) | `RangeField.tsx:8-13,29-30,48` `parseDualValue()` splits on `,`; `isDual` branch's `onValueChange={(arr) => onChange(arr.join(','))}` (line 48) — confirmed the dual branch, NOT the single-range branch (`onChange(String(v))`, line 82) that testimonial's `rating` used in skt-6-3 | `"min,max"` string (e.g. `"40000,55000"`) | `explode(',', $data['salaryBand'] ?? '')`, `is_numeric()` guards, then the identical `$toK`/`$leftPct`/`$widthPct` fill-bar math as the Blade twin — never a single scalar number |
| job-listing | `contractType` | `job-listing.blade.php:73-75` `@foreach ($contractLabels as $value => $label)` | n/a (radio stores a scalar option-value string) | scalar option-value string | identical lookup-array + `===` marker loop |
| job-listing | `skills` | `job-listing.blade.php:80-82` `@foreach ($skills as $skill)` | n/a (select `multiple: true` stores array of option-value strings) | `string[]` | `is_array($data['skills'] ?? null) ? $data['skills'] : []`, then `foreach`, label lookup + `ucwords(str_replace('-', ' ', $skill))` humanize fallback |
| job-listing | `applyLink` | `job-listing.blade.php:54,86` `$applyLink = $data['applyLink'] ?? []; href="{{ $applyLink['url'] ?? '#' }}"` | n/a (link field object) | `{label, type, url, page, pageTitle, anchor, target}`, only `.url`/`.label` read | `$applyLink['url'] ?? '#'` / `sek_text($applyLink['label'] ?? '')` |
| event | `title` | `event.blade.php:71` | n/a (text) | scalar string | `sek_text($data['title'] ?? '')` |
| event | `eventDate` | `event.blade.php:23-32` `strtotime($eventDate)` guarded against `false` | n/a (calendar stores a scalar date string) | opaque scalar date string | identical `trim()` + `strtotime()` guard + `date('j'/'M', ...)` tile split |
| event | `doorsOpen` / `startsAt` | `event.blade.php:34-50` | n/a (datetime/time store scalar strings) | opaque scalar strings | identical `strtotime()` guard + `date('g:ia', ...)` + middot join logic |
| event | `eventRun` (date-range, **explicitly called out**) | `event.blade.php:52-66` `explode(',', $eventRun, 2)` | `DateRangeField.tsx:12-24,38` `parseRange()` splits on `,` expecting exactly 2 parts; `handleSelect()`'s `onChange(\`${serializeDate(range.from)},${serializeDate(range.to)}\`)` (line 38) confirms the producer side emits a single comma-joined string, never an object and never a dual `"min,max"` range-slider band (a structurally different field type, `range` with `dual: true`, used by job-listing's `salaryBand` above) | `"start,end"` string (e.g. `"2026-09-12,2026-09-13"`) | `array_pad(array_map('trim', explode(',', $eventRun, 2)), 2, '')`, then per-part `strtotime()` guards + same-month/year collapse — never parsed as an object, never treated as a dual band |
| faq | `detailTabs` (tabs, **explicitly called out — the load-bearing nesting**) | `faq.blade.php:17-20` `$detailTabs = is_array($data['detailTabs'] ?? null) ? $data['detailTabs'] : []; $process = ... $detailTabs['process'] ...` | `TabsField.tsx:34,73` `const tabsValue = (value as TaggedTabsValue \| undefined) ?? ({} as TaggedTabsValue)`; `const fieldValue = tabsValue[tab.handle]?.[fieldConfig.handle]` — confirms `Record<tabHandle, Record<fieldHandle, Field>>`, i.e. inner fields nested under the tab-handle key, never `$data['process']['heading']` (no `detailTabs` indirection) and never flattened | `{process: {heading, body}, tech: {heading, body}, handover: {heading, body}}` — nested under `detailTabs` then tab-handle | `$data['detailTabs']['process']['heading']` / `['tech']['heading']` / `['handover']['heading']` / `['process']['body']` — never `$data['process']['heading']` |
| faq | tab-switch interaction | `faq.blade.php:11-14` (comment: "tab switch is a flagged, not-implemented interaction") | n/a (static design decision, not a field-shape question) | n/a | Static render only — rail always lists all three headings, panel always shows `process`'s heading+body, matching `Faq.astro`'s own documented limitation |

## Dialect translation notes

- `{!! sek_text($x) !!}` → `<?= sek_text($x) ?>` (already-escaped HTML, no additional escaping) —
  used for `role`, `applyLink.label`, `title`, and all three `detailTabs.*.heading`/`.body` reads.
- `{{ $x }}` (plain scalars — `$toK($low)`/`$toK($high)`, the `leftPct`/`widthPct` inline-style
  values, the contract-type marker glyph + label, the skill tag label, `$applyLink['url']` is
  actually `{{ }}`-sourced too in the Blade original via the `href="{{ ... }}"` attribute, the
  event month/day tile text, the doors/starts/run labels) → `<?= esc_html($x) ?>`, matching this
  cluster's established precedent (identical to skt-6-3's uniform `esc_html()`-for-`{{ }}` rule,
  including inside `style="left: ...%; width: ...%;"` and `href="..."` attribute values).
- `@foreach`/`@if` → `<?php foreach/if (...): ?>` … `<?php endforeach/endif; ?>` — used for the
  contract-type marker loop, the skills tag loop, the doors/starts conditional join, the
  event-run conditional line.
- `@php ... @endphp` → `<?php ... ?>` (a single leading block, matching `pricing.php`'s /
  `testimonial.php`'s precedent) for all pre-render computation (salary-band math, date/time
  formatting, `detailTabs`/`process`/`tech`/`handover` array guards).
- `<section ...>{!! $sekAttr !!}` → `<section ...><?= $sekAttr ?>` on the top-level element in all
  three templates — no `esc_attr()`, no added space (matches the pre-escaped, self-spacing
  contract).
- Each block included with only `$data`/`$sekAttr` in scope (per `fieldwork_include_block()`'s
  closure contract) — no other variable referenced.

## Icon reconciliation

None of job-listing, event, or faq call `icon()` in their template body — confirmed by reading all
three Sage Blade twins in full before authoring (`job-listing.blade.php`, `event.blade.php`,
`faq.blade.php`); no `icon()`/`Icon.astro` reference in any of the three. The YAML front-matter's
`icon:` key (`briefcase` for job-listing, `calendar` for event, `message-square` for faq) is the
section-picker's own display icon — a separate mechanism from the curated 12-icon sprite manifest
(`resources/icons/manifest.json`) that `icon()` degrades against — and is dialect-agnostic schema
carried verbatim from the Sage twin's YAML, same as skt-6-2/skt-6-3's precedent. No icon
reconciliation work was needed for this cluster, matching skt-6-3's finding for testimonial/team/
pricing.

## Live verification (the crucible)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright`, agent-browser was the sole
browser-gate; no Playwright spec was authored.

1. **PHP lint** (via `docker exec sek_free_php_cli php -l`, the free-site's PHP-CLI container):
   all three new `.php` files — clean, zero syntax errors.
2. **Config lint** (`npm run lint:config`): 33/33 section YAMLs pass (13 fieldwork + 11 sage + 9
   fieldwork-classic, up from 6 pre-task), 5/5 post-type YAMLs pass.
3. **CSS rebuild + coverage check** (carry-forward from skt-6-2/skt-6-3's standing note): ran
   `npm run build:css` inside `fieldwork-classic/`; build succeeded (same two pre-existing
   cosmetic `@media (width >= 100%)` Lightning-CSS optimizer warnings as every prior task in this
   theme, not new). Independently verified coverage: extracted all 63 unique literal `class="..."`
   tokens across the three new `.php` files and confirmed every one resolves to a real selector in
   the rebuilt `public/css/app.css` via a Python script that CSS-escapes each token
   (`.`, `[`, `]`, `(`, `)`, `:`, `,`, `/`, space → backslash-escaped) before matching — this
   correctly handled Tailwind's arbitrary-value escaping (e.g. `bg-[var(--sek-color-outline)]` →
   `.bg-\[var\(--sek-color-outline\)\]{...}` in the compiled output, `font-[family-name:var(...)]`
   → `.font-\[family-name\:var\(...\)\]{...}`, `tracking-[0.18em]` → `.tracking-\[0\.18em\]{...}`).
   63/63 tokens present, 0 missing.
4. **Live `_sek_data` render** — set post 5's `_sek_data` to the vocabulary's exact demo content
   for all three sections in the `{page_tabs: {content_tab: {content: [{id, handle, templatePath,
   values}, ...]}}}` envelope shape (per skt-6-2/skt-6-3's carry-forward note on the
   section-instance shape; JSON passed as a plain string to `wp post meta update`, not
   `--format=json`).
   - Activated `fieldwork-classic`, `curl`'d the live page: HTTP 200, zero fatal/warning/deprecated
     lines in the response body. Verified every demo-content value renders correctly: role heading
     "Front-end developer (Roots/Sage)"; salary band "£40k"–"£55k" (confirmed the exact `&pound;40k`
     / `&pound;55k` entity+text pair in the raw response, i.e. the dual-range fill-bar math is
     correct); "● Full-time" contract marker; all four skill tags (Sage/Blade/TypeScript/
     WordPress); "Studio open house" event title with "SEP"/"12" date tile; "Doors 6:00pm" ·
     "Starts 6:30pm" joined line; "Runs 12–13 September 2026" same-month collapse; all three FAQ
     rail headings (Process/Tech/Handover) plus the Process panel's full heading+body.
   - **Sage-twin visual + text A/B**: switched to `fieldwork` (Sage), re-`curl`'d the identical
     URL/data, stripped scripts/styles/tags from both responses, and diffed the extracted text
     between the `We're hiring`…`Apply for this role` / `What's on`…`Add to calendar` /
     `The detail`…`What you get on day one` slices for classic vs. Sage — **byte-identical
     text-content for all three sections**.
5. **Editor preview iframe** — logged in via the `wp-login-flow`, navigated to
   `post.php?post=5&action=edit` on the active `fieldwork-classic` theme.
   `checkpoint-01-editor-content-tab.png` confirms: the Content tab lists Job Listing and Event
   sections (plus the six existing sections); the preview iframe correctly renders the Job Listing
   section (eyebrow "WE'RE HIRING", role heading, salary band with £40k/£55k labels and a visible
   fill bar). Scrolled the iframe's own `contentWindow` (not the outer wp-admin page — the preview
   is a `srcdoc` iframe, unrelated to the admin page's own scroll) via `agent-browser eval`;
   `checkpoint-03-editor-preview-event.png` confirms the Event section's "Add to calendar" button
   and the FAQ section's "THE DETAIL" rail (Process/Tech visible, Process highlighted) both render
   correctly in the same preview pass. A direct `contentDocument` inspection via `agent-browser
   eval` confirmed: `hasFatal: false`, `hasWarning: false` (against the iframe's own body text, not
   the outer admin page — the two `Deprecated: strpos()`/`str_replace()` notices visible in the
   outer wp-admin chrome are the same pre-existing WordPress-core deprecations on
   `wp-includes/functions.php` every prior task in this cluster has documented, unrelated to this
   theme or these templates), `sectionsWrapper: true` (`data-sek-sections` present), and
   `bodyClass` containing `wp-theme-fieldwork-classic` (confirming the correct theme rendered the
   preview).
6. **Cleanup**: deleted post 5's `_sek_data` meta, switched the active theme back to `sage`
   (confirmed via `wp theme list` — matches skt-6-1/skt-6-3's documented pre-task state), closed
   the agent-browser session, brought the free-site Docker containers down (`make down SITE=free`).
   Final `git status --porcelain` shows only the six new `blocks/*.yaml`/`*.php` files (untracked),
   the new `handoffs/screenshots/` directory (untracked), and `public/css/app.css` (modified) —
   plus a pre-existing, task-unrelated modification to
   `.context/praxis/specs/starterkit-themes/tasks/index.yaml` (`next_task: skt-6-3` →
   `skt-6-4`, present before this generator session began, part of the orchestrator's own
   dispatch bookkeeping, not touched by this task). No plugin file, no `sage/` file, no
   `fieldwork/` file, no `config/post-types/main.yaml` change.

**Result: clean pass, zero latent plugin/theme-bootstrap bugs found.** No in-scope preview fix was
needed for this cluster.

## Deviations

None. No stored-shape corrections were needed (all three sections' field access matched the Sage
Blade twins exactly on first read, cross-checked against `RangeField.tsx` (dual branch),
`DateRangeField.tsx`, and `TabsField.tsx` directly rather than trusting Blade static analysis
alone); no icon reconciliation was needed (neither the Sage twins nor these classic templates
reference `icon()`); no in-scope preview bug was found requiring a fix.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5, prescribed) — the parity table above names, per
  loop/tab, the Sage Blade line mirrored, the React field component verified against, the
  confirmed shape, and the PHP access pattern, with `salaryBand` (range dual), `eventRun`
  (date-range string), and `detailTabs` (tabs nesting) explicitly called out as their own rows.
  `RangeField.tsx`, `DateRangeField.tsx`, and `TabsField.tsx` were all read directly at
  `src/components/fields/` (not `site/web/app/plugins/`) — Blade static analysis alone was not
  treated as sufficient. The date-range vs. dual-range-band distinction was explicitly
  cross-checked and confirmed as two structurally different field types (`date-range` field
  producing a single comma-joined date string via `DateRangeField.tsx`'s `handleSelect`, vs.
  `range` field with `options.dual: true` producing a comma-joined numeric string via
  `RangeField.tsx`'s dual branch) — the prompt's warning against conflating them was verified
  against source, not assumed.
- **`handoff-runtime-read`** (weight 5) — re-read `skt-6-3/handoffs/generator-result-1.md` in full
  before starting (its CSS-rebuild-and-commit carry-forward note, its class-coverage
  double-verification method, and its icon-reconciliation-recheck instruction were all applied
  directly here), and re-read `skt-6-1/handoffs/generator-result-1.md` for the theme's render-loop/
  helper contract (`inc/render.php`'s `fieldwork_include_block()` closure-scope contract) rather
  than re-deriving it from the task prompt's summary.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5, by analogy — the theme's
  own build-optional CSS pipeline, not the plugin's TS bundle) — not triggered for a TS rebuild (no
  `.ts`/`.tsx` file was touched, no plugin bug found), but the underlying discipline (compiled
  build artefact must be regenerated before any browser check can trust it) was applied to the
  theme's Tailwind CSS build, with an independent, CSS-escape-aware coverage verification (63/63
  literal class tokens matched against the rebuilt `public/css/app.css`) rather than trusting the
  build's exit code alone.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — agent-browser
  was the sole browser-gate throughout (login flow, editor-preview navigation, iframe
  `contentWindow`/`contentDocument` inspection, frontend screenshots not needed this cluster since
  text-diff A/B sufficed). No Playwright spec was authored.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3) — the live crucible
  was run to completion (PHP lint → config lint → CSS rebuild+coverage → live `_sek_data` render →
  Sage A/B text diff → editor-preview iframe inspection → cleanup) rather than stopping once the
  templates looked plausible. No bug surfaced needing an in-scope fix — the honest outcome of
  actually finishing the sequence, not a shortcut.

## Standing note for skt-6-5

Continue the CSS-rebuild-and-commit discipline (`npm run build:css` + independent, CSS-escape-aware
class-coverage check) as part of the remaining classic-theme section-authoring task — this is the
fourth consecutive task in this cluster to apply it (skt-6-2's iter-2 fix, skt-6-3, skt-6-4 here).
No icon fields were touched in this cluster; skt-6-5 should re-check the icon-manifest
reconciliation gap skt-6-1 flagged if its sections declare icon fields (the curated 12-icon
manifest is `arrow-right`, `arrow-up`, `arrow-up-right`, `check`, `chevron-down`, `code`,
`download`, `heart-handshake`, `map-pin`, `palette`, `player-play`, `sparkles` — cross-check any new
`icon()` call's name against this list before assuming it resolves).
