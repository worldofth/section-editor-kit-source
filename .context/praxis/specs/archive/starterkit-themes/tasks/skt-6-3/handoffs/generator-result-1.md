# Generator Result — skt-6-3

## What was implemented

Authored three classic PHP block templates + section YAML configs in the `fieldwork-classic`
theme (`site/web/app/themes/fieldwork-classic/blocks/`), completing vocabulary doc sections 4-6
as the plain-PHP parity mirror of the Sage/Blade twins authored in skt-5-4 (team, pricing) and
skt-5-3 (testimonial):

- `blocks/testimonial.yaml` + `blocks/testimonial.php` — `quote` (wysiwyg), `attribution` (text),
  `portrait` (image), `rating` (range single, rendered `n / 5` with 5 filled/empty glyphs).
- `blocks/team.yaml` + `blocks/team.php` — `eyebrow`/`heading` (text), `members` (children field
  of `team-member` instances), each accessed via `$member['values']['<handle>']`.
- `blocks/pricing.yaml` + `blocks/pricing.php` — `eyebrow`/`heading` (text), `periodToggle`
  (button-group single), `plans` (repeater, flat row objects, each with a nested `included`
  checkbox list and a `cta` link sub-object).

`blocks/.gitkeep` is now moot for these three handles (skt-6-1's placeholder; not removed, no
action needed per skt-6-1's note). `config/post-types/main.yaml` was NOT edited — the allowlist
already carries all twelve handles (skt-6-1 owns it).

## Files changed

| File | Change |
|------|--------|
| `site/web/app/themes/fieldwork-classic/blocks/testimonial.yaml` | New — verbatim field-schema copy of the Sage twin's `testimonial.yaml` (schema is dialect-agnostic; only `templatePath: blocks.testimonial` stays a Blade-style dotted path per skt-6-1/skt-6-2 precedent) |
| `site/web/app/themes/fieldwork-classic/blocks/testimonial.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/testimonial.blade.php` |
| `site/web/app/themes/fieldwork-classic/blocks/team.yaml` | New — verbatim field-schema copy of the Sage twin's `team.yaml` (including the nested `sections: [{handle: team-member, fields: [...]}]` children-field declaration) |
| `site/web/app/themes/fieldwork-classic/blocks/team.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/team.blade.php` |
| `site/web/app/themes/fieldwork-classic/blocks/pricing.yaml` | New — verbatim field-schema copy of the Sage twin's `pricing.yaml` |
| `site/web/app/themes/fieldwork-classic/blocks/pricing.php` | New — classic PHP twin of `fieldwork/resources/views/blocks/pricing.blade.php` |
| `site/web/app/themes/fieldwork-classic/public/css/app.css` | Rebuilt via `npm run build:css` (carry-forward from skt-6-2) so the new templates' Tailwind classes actually compile into the shipped, committed stylesheet |

No plugin file, no `site/web/app/themes/sage/` file, no `site/web/app/themes/fieldwork/` file, no
`config/post-types/main.yaml` was touched.

## Parity table

Per-section, per-loop: the Sage Blade line mirrored, the React field component verified against,
the confirmed stored shape, and the PHP access pattern used.

| Section | Field/loop | Sage Blade line mirrored | React component verified | Confirmed shape | PHP access |
|---|---|---|---|---|---|
| testimonial | `quote` | `testimonial.blade.php:23` `{!! sek_text($data['quote'] ?? '') !!}` | n/a (wysiwyg, TinyMCE-stored HTML string) | scalar string (HTML) | `sek_text($data['quote'] ?? '')` |
| testimonial | `attribution` | `testimonial.blade.php:24` | n/a (text) | scalar string | `sek_text($data['attribution'] ?? '')` |
| testimonial | `portrait` | `testimonial.blade.php:18` `{!! sek_image($portrait, 'thumbnail', [...]) !!}` | n/a (image field stores attachment id) | attachment id (int) | `sek_image($portrait, 'thumbnail', ['class' => ...])` |
| testimonial | `rating` (single range, **explicitly called out**) | `testimonial.blade.php:9-11` `$rating = (int) ($data['rating'] ?? 0); max(0, min(5, $rating));` | `RangeField.tsx:66-97` non-dual branch — `onChange(String(v))` (line 82), stores `String(value)`, never a `"min,max"` pair; the dual branch (`isDual` gated on `options.dual === true`, lines 29-64, `arr.join(',')`) is a SEPARATE code path this field's `range.yaml` options (`min:0, max:5, step:1`, no `dual: true`) never enters | number string (e.g. `"5"`), clamped 0-5 | `(int) ($data['rating'] ?? 0)` then `max(0, min(5, $rating))`; rendered as `n / 5` with a `for` loop of filled/empty glyphs — never parsed as a dual band |
| team | `eyebrow`/`heading` | `team.blade.php:28-29` | n/a (text) | scalar string | `sek_text(...)` |
| team | `members` (children, **explicitly called out**) | `team.blade.php:19,31-33` `@foreach ($members as $member)` ... `$values = $member['values'] ?? [];` | `src/types/index.ts:1395-1403` `Section` interface — `{id, handle, values}`, confirmed `values` is a nested object, never flattened onto the member; `ChildrenField.tsx` mounts one `Section` per child instance via this exact interface | `Section[]`, each `{id, handle: "team-member", values: {headshot, name, role, email, profileUrl, department}}` | `foreach ($members as $member): $values = $member['values'] ?? [];` then `$values['headshot']`/`$values['name']`/etc. — **never** `$member['name']` |
| team | `department` (nested select, humanize fallback) | `team.blade.php:20-24,36` `$departmentLabels[...] ?? ($department ? ucwords(...) : '')` | n/a (select field stores option-value string) | scalar option-value string | identical lookup array + `ucwords(str_replace('-', ' ', $department))` fallback |
| pricing | `eyebrow`/`heading`/`periodToggle` | `pricing.blade.php:47-48,50-56` | n/a (text/button-group scalars) | scalar strings | `sek_text(...)` / string-keyed lookup array |
| pricing | `plans` (repeater, **explicitly called out**) | `pricing.blade.php:59` `@foreach ($plans as $plan)` — flat row access `$plan['planName']` etc. | `RepeaterField.tsx:21,31-33` `toExternalEntries()` — `entries.map(({ _id, ...rest }) => rest)`, strips only the internal `_id` key; rows land **flat**, never nested under `values` (that nesting is children/sections-only, confirmed distinct from `members` above) | `array of row objects {planName, price, popular, included, accentColor, cta}` | `foreach ($plans as $plan): $plan['planName']` etc. — flat, no `['values']` indirection |
| pricing | `included` (nested checkbox list inside each plan row) | `pricing.blade.php:64,80-82` `@foreach ($included as $item)` | n/a (checkbox stores array of option-value strings) | `string[]` | `foreach ($included as $item): $includedLabels[$item] ?? ucwords(...)` |
| pricing | `popular` (switch, boolean-as-string gotcha) | `pricing.blade.php:61` `($plan['popular'] ?? false) === true \|\| ($plan['popular'] ?? '') === 'true'` | `SwitchField.tsx:27-30` `onCheckedChange={(checked) => onChange(checked ? 'true' : 'false')}` — confirmed the stored value is the literal string `"true"`/`"false"`, not a native bool; PHP's `"false"` is truthy, so a naive `$plan['popular'] ?` check is wrong | scalar string `"true"`/`"false"` | identical strict-equality check, byte-for-byte |
| pricing | `cta` (link sub-object) | `pricing.blade.php:66,85,87` `$cta = $plan['cta'] ?? []; href="{{ $cta['url'] ?? '#' }}"` ... `{!! sek_text($cta['label'] ?? '') !!}` | n/a (link field object) | `{label, type, url, page, pageTitle, anchor, target}`, only `.url`/`.label` read | `$cta['url'] ?? '#'` / `sek_text($cta['label'] ?? '')` |

## Dialect translation notes

- `{!! sek_text($x) !!}` / `{!! sek_image(...) !!}` → `<?= sek_text($x) ?>` / `<?= sek_image(...) ?>`
  (already-escaped HTML, no additional escaping).
- `{{ $x }}` (plain scalars — glyph loop chars, rating count, department label, email, profile
  URL, plan CTA href, included-item label, period-toggle label/highlight class, popular-flag
  ternary classes/style) → `<?= esc_html($x) ?>`, matching this cluster's established precedent
  (`hero.php` uses `esc_html()` uniformly for `{{ }}`-sourced scalars even inside `href`/`class`/
  `id` attribute values — followed identically here, including inside the `class="..."` ternary
  expressions and the `style="background-color: ..."` conditional attribute in `pricing.php`).
- `{!! $priceDisplay !!}` (contains the `&pound;` HTML entity, deliberately unescaped in the Sage
  source) → `<?= $priceDisplay ?>`, no escaping — mirrors Blade's raw-echo choice exactly, not
  "improved" with `esc_html()`.
- `@foreach`/`@if`/`@for` → `<?php foreach/if/for (...): ?>` ... `<?php endforeach/endif/endfor; ?>`.
- `<section ...>{!! $sekAttr !!}` → `<section ...><?= $sekAttr ?>` on the top-level element in all
  three templates — no `esc_attr()`, no added space (matches the pre-escaped, self-spacing
  contract).
- Each block included with only `$data`/`$sekAttr` in scope (per `fieldwork_include_block()`'s
  closure contract) — no other variable referenced.

## Icon reconciliation

None of testimonial, team, or pricing call `icon()` — the Sage twins don't either (confirmed by
reading all three `.blade.php` files in full; no `icon()`/`Icon.astro` reference in any of the
three). No icon reconciliation work was needed for this cluster (unlike the Phase 5/skt-6-2
clusters that touch icon fields).

## Live verification (the crucible)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright`, agent-browser was the sole
browser-gate; no Playwright spec was authored.

1. **PHP lint** (via `docker compose exec php-cli php -l`): all three new `.php` files — clean,
   zero syntax errors.
2. **Config lint** (`npm run lint:config`): 30/30 section YAMLs pass (13 fieldwork + 11 sage + 6
   fieldwork-classic, up from 3 pre-task), 5/5 post-type YAMLs pass.
3. **CSS rebuild + coverage check** (carry-forward from skt-6-2's standing note): ran
   `npm run build:css` inside `fieldwork-classic/`; build succeeded (same two pre-existing
   cosmetic `@media (width >= 100%)` Lightning-CSS optimizer warnings as every prior task in this
   theme, not new). Independently verified coverage two ways:
   - **Literal `class="..."` tokens** across the three new `.php` files (PHP-interpolated segments
     stripped before extraction): 61 unique tokens, 0 missing from the rebuilt `public/css/app.css`.
   - **PHP-string-literal-embedded tokens** (the ternary branches in `pricing.php` — e.g.
     `'rounded-[4px] p-7'`, `'bg-on-surface text-surface'` — which Tailwind's raw-text scanner
     picks up even though they're not literal HTML `class="..."` text): spot-checked 12 such
     tokens (`rounded-[4px]`, `p-7`, `bg-on-surface`, `text-surface`, `rounded-full`, `px-5`,
     `py-2.5`, `font-semibold`, `bg-[var(--sek-color-on-surface-variant)]`,
     `text-[color:var(--sek-color-on-surface-variant)]`, `border`,
     `border-[var(--sek-color-outline)]`) — all present.
4. **Live `_sek_data` render** — set post 5's `_sek_data` to the vocabulary's exact demo content
   for all three sections in the `{page_tabs: {content_tab: {content: [{id, handle, templatePath,
   values}, ...]}}}` envelope shape (per skt-6-2's carry-forward note on the section-instance
   shape; JSON passed as a plain string to `wp post meta update`, not `--format=json`).
   - Activated `fieldwork-classic`, `curl`'d the live page: HTTP 200, zero fatal/warning/deprecated
     lines in the response body, all three section background markers present
     (`bg-surface`/`bg-[var(--sek-color-surface-variant)]`/`bg-surface`), and the demo content
     rendered correctly: `Priya Nandakumar, Ridgeline Coffee`, 5 filled rating glyphs (■×5, 0
     empty — correct for `rating: "5"`), all three team member names + `Most popular` badge on
     Studio + `Custom` price on Partner (empty `price`).
   - **Sage-twin visual + text A/B**: switched to `fieldwork` (Sage), re-`curl`'d the identical
     URL/data — byte-identical text-content extraction (same names, same rating glyphs, same
     `Custom`/`Most popular` markers). Screenshotted both renders
     (`checkpoint-01-classic-frontend.png`, `checkpoint-02-sage-reference.png`) — visually
     identical layout/typography/spacing/accent-fill; only difference is Sage's WP-core sidebar
     widget block at the page foot (theme chrome, unrelated to these three templates — same
     carve-out as skt-6-2's precedent).
5. **Editor preview iframe** — logged in via the `wp-login-flow`, navigated to
   `post.php?post=5&action=edit` on the active `fieldwork-classic` theme. Screenshot
   (`checkpoint-03-editor-preview.png`) confirms: the Content tab lists all three new sections
   (Testimonial, Team, Pricing) alongside the existing three; the preview iframe correctly renders
   the testimonial section (portrait placeholder circle, quote, attribution, `5/5` rating); the two
   `Deprecated: strpos()`/`str_replace()` notices visible at the top are pre-existing WordPress-core
   deprecations on the wp-admin chrome itself (`wp-includes/functions.php`), unrelated to this
   theme — same class of noise skt-6-1 already documented. No fatal error, no plugin-originated
   PHP warning.
6. **Cleanup**: deleted post 5's `_sek_data` meta, switched the active theme back to `sage`
   (confirmed via `wp theme list`), closed the agent-browser session, brought the free-site Docker
   containers down (`make down SITE=free`). Final `git status --porcelain` shows only the six new
   `blocks/*.yaml`/`*.php` files (untracked) and `public/css/app.css` (modified) — no plugin file,
   no `sage/` file, no `fieldwork/` file, no `config/post-types/main.yaml` change.

**Result: clean pass, zero latent plugin/theme-bootstrap bugs found.** No in-scope preview fix was
needed for this cluster.

## Deviations

None. No stored-shape corrections were needed (all three sections' field access matched the Sage
Blade twins exactly on first read); no icon reconciliation was needed (neither the Sage twins nor
these classic templates reference `icon()`); no in-scope preview bug was found requiring a fix.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5, prescribed) — the parity table above names, per
  loop, the Sage Blade line mirrored, the React field component verified against, the confirmed
  shape, and the PHP access pattern, with the `members` `values`-nesting and the `rating`
  single-range explicitly called out as their own rows. `RangeField.tsx`, `ChildrenField.tsx`
  (via `src/types/index.ts`'s `Section` interface), `RepeaterField.tsx`, and `SwitchField.tsx`
  were all read directly — Blade static analysis alone was not treated as sufficient, per the
  lesson's operational shape.
- **`handoff-runtime-read`** (weight 5) — re-read `skt-6-2/handoffs/generator-result-2.md` in full
  before starting (its CSS-rebuild carry-forward note, its `_sek_data` envelope-shape correction,
  and its "pass the JSON as a plain string, not `--format=json`" gotcha were all applied directly
  here, saving a repeat of skt-6-2's iter-1 → iter-2 cycle), and re-read `skt-6-1/handoffs/
  generator-result-1.md` for the theme's render-loop/helper contract rather than re-deriving it
  from the task prompt's summary.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5, by analogy — the theme's
  own build-optional CSS pipeline, not the plugin's TS bundle) — not triggered for a TS rebuild
  (no `.ts`/`.tsx` file was touched, no plugin bug found), but the underlying discipline (compiled
  build artefact must be regenerated before any browser check can trust it) was applied to the
  theme's Tailwind CSS build per skt-6-2's standing note, with an independent two-part coverage
  verification (literal class tokens + PHP-string-literal-embedded tokens) rather than trusting
  the build's exit code alone.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — agent-browser
  was the sole browser-gate throughout (login flow, editor-preview navigation, iframe screenshot,
  frontend screenshots for both themes). No Playwright spec was authored.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3) — the live crucible
  was run to completion (PHP lint → config lint → CSS rebuild+coverage → live `_sek_data` render →
  Sage A/B → editor-preview iframe → cleanup) rather than stopping once the templates looked
  plausible. No bug surfaced needing an in-scope fix — the honest outcome of actually finishing the
  sequence, not a shortcut.

## Standing note for skt-6-4/skt-6-5

Continue the CSS-rebuild-and-commit discipline (`npm run build:css` + independent class-coverage
check) as part of each remaining classic-theme section-authoring task — this is the third
consecutive task in this cluster to apply it (skt-6-2's iter-2 fix, skt-6-3 here). No icon fields
were touched in this cluster; skt-6-4/skt-6-5 should re-check the icon-manifest reconciliation gap
skt-6-1 flagged if their sections declare icon fields.
