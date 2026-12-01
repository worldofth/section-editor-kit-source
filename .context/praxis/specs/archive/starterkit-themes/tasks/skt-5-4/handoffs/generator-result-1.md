# Generator Result — skt-5-4

## What was implemented

Authored three section templates of the Fieldwork showcase in
`site/web/app/themes/fieldwork/resources/views/blocks/` (the theme skt-5-1 scaffolded and
skt-5-2/skt-5-3 have been building out section-by-section): **team**, **pricing**, and
**job-listing**. Each is a `<handle>.yaml` config + `<handle>.blade.php` template pair, mirroring
the three-part header-comment convention established by `hero.blade.php` (skt-5-2) and reinforced
by `feature-highlights.blade.php`/`showreel.blade.php`/`testimonial.blade.php` (skt-5-3).

All three field-group handles (`team`, `pricing`, `job-listing`) were already pre-declared in
`config/post-types/main.yaml`'s `sections:` allowlist by skt-5-1, so no post-type config edit was
needed or made. The theme-wide `--sek-*` token/font infrastructure (skt-5-2's Deviation #1) was
reused as-is — no per-section token/font re-addition.

**team** (`blocks.team`) — eyebrow + heading above a 3-column grid of `children` (`team-member`
instances): headshot (image), name/role (text), email (mailto link), profileUrl (url, rendered as
visible link text matching the pinned `Team.astro`), department (select single → mirrored display
label). This is the cluster's highest-risk field — see the Sweep Table below for the
`values`-nesting confirmation.

**pricing** (`blocks.pricing`) — eyebrow + heading + a `periodToggle` two-pill display above a
`repeater` of plan columns (`planName`, `price`, `popular` switch, `included` checkbox array,
`accentColor`, `cta` link). `price` empty → static "Custom" label. `popular` is read with a strict
equality check, not a naive truthy check (see Deviations #1 — this is the cluster's second
highest-risk finding). `accentColor` fills the card background only on the `popular` plan,
matching the pinned `Pricing.astro`'s visual hierarchy exactly.

**job-listing** (`blocks.job-listing`) — role heading, `salaryBand` dual-range formatted as a
band ("£40k–£55k") with a proportionally-filled bar (computed against the field's own configured
0–100000 scale), `contractType` radio (filled/hollow dot marker), `skills` multi-select tag row,
and an `applyLink` CTA. The pinned `JobListing.astro` is an inner-content component with no band
of its own (the composing showcase page supplies it) — since this Blade template is a standalone,
independently-registered CMS section with no WP-side "composing page" concept, it supplies its own
band + padding + max-width, matching the pinned design's own **isolation page**
(`starterkit/sections/job-listing.astro`: tan band, `max-w-2xl` → `max-w-[42rem]` under this
theme's Relume-overridden Tailwind scale, `py-24 px-8`) rather than rendering full-bleed. See
Deviations #2.

## Files changed

- `site/web/app/themes/fieldwork/resources/views/blocks/team.yaml` — new. `label`, `handle: team`, `templatePath: blocks.team`, `category: content`, `icon: users`, three fields (`eyebrow` text, `heading` text w/ required validation, `members` children/multiple w/ an inline `team-member` section config carrying `headshot`/`name`/`role`/`email`/`profileUrl`/`department` sub-fields).
- `site/web/app/themes/fieldwork/resources/views/blocks/team.blade.php` — new. Three-part header comment + markup ported from `playground/src/components/sections/starterkit/Team.astro`: eyebrow/heading band, 3-column grid, per-member headshot tile (image or `[ headshot ]` placeholder), name + department badge, role, email/profileUrl contact line. `{!! $sekAttr !!}` on the top-level `<section>`.
- `site/web/app/themes/fieldwork/resources/views/blocks/pricing.yaml` — new. `label`, `handle: pricing`, `templatePath: blocks.pricing`, `category: content`, `icon: tag`, four fields (`eyebrow`, `heading`, `periodToggle` button-group single w/ two curated options, `plans` repeater w/ six sub-fields including a curated `included` checkbox option list mirrored into the Blade lookup — see Deviations #3).
- `site/web/app/themes/fieldwork/resources/views/blocks/pricing.blade.php` — new. Three-part header comment + markup ported from `Pricing.astro`: eyebrow/heading + period-toggle pill row, 3-up plan grid, per-plan name/price/included-list/CTA, `popular`-gated badge + accent fill + solid-pill CTA styling. `{!! $sekAttr !!}` on the top-level `<section>`.
- `site/web/app/themes/fieldwork/resources/views/blocks/job-listing.yaml` — new. `label`, `handle: job-listing`, `templatePath: blocks.job-listing`, `category: content`, `icon: briefcase`, five fields (`role`, `salaryBand` range/dual w/ `min:0/max:100000/step:1000`, `contractType` radio w/ two options, `skills` select/multiple w/ six curated options, `applyLink` link).
- `site/web/app/themes/fieldwork/resources/views/blocks/job-listing.blade.php` — new. Three-part header comment + markup ported from `JobListing.astro`, wrapped in its own band/padding (see "What was implemented" above): role heading, salary band w/ proportional fill bar, contract-type dot markers, skills tag row, apply CTA pill. `{!! $sekAttr !!}` on the top-level `<section>` (the wrapping element the design itself doesn't own, but this standalone Blade section must).

No other files were touched. `public/build/assets/*` was regenerated via `npm run build` (gitignored, not committed — confirmed via `git status`, only the six files above are untracked).

## Sweep Table

| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
|---|---|---|---|---|
| `team.blade.php` `$members` (children, `team-member` instances) | Considered `$member['name']` (flat, matching repeater's shape) | `ChildrenField.tsx` (`SingleChildrenField`/`MultipleChildrenField` render `Section` objects; `createEmptyValues` builds `{id, handle, values: {...}}`) + vocabulary legend line ~49 (`children` → `Section[]`, each `{handle, values: {...}}`) | **`$member['values']['name']`, never `$member['name']`** | `ChildrenField` always operates on real `Section` objects (`{id, handle, values}`), unlike `RepeaterField`'s flat row entries. Confirmed directly against the component, not inferred from the Blade convention doc alone — this is the cluster's headline highest-risk access pattern per the task prompt, and getting it wrong renders every card blank. |
| `pricing.blade.php` `$plans` (repeater) | Considered `$row['values']['planName']` (children-style nesting, by pattern-matching the adjacent `team` field) | `RepeaterField.tsx`'s `toExternalEntries()` (`entries.map(({ _id, ...rest }) => rest)` — strips only `_id`, never introduces a `values` wrapper) | **Flat access: `$plan['planName']`, `$plan['popular']`, etc.** | Repeater rows are flat objects with each sub-field's handle as a direct key — confirmed against the same helper `feature-highlights.blade.php` (skt-5-3) already cited for this exact shape. No `values` nesting; that's exclusive to `children`/`sections`. |
| `pricing.blade.php` `$plan['popular']` (switch, inside the repeater row) | Considered a naive truthy check: `$plan['popular'] ? ... : ...` (the pattern `kitchen-sink.blade.php`'s `ksSwitch` field already uses) | `SwitchField.tsx` (`onCheckedChange={(checked) => onChange(checked ? 'true' : 'false')}` — stores the **string** `'true'`/`'false'`, never a native bool) + `PostMeta.php` (`update_post_meta($postId, '_sek_data', wp_slash($value))` — the raw client JSON string round-trips verbatim, no server-side type coercion) | **Strict check: `($plan['popular'] ?? false) === true \|\| ($plan['popular'] ?? '') === 'true'`** | A naive PHP truthy check on `$plan['popular']` is unsound here: the *string* `"false"` is itself PHP-truthy (non-empty string), so a bare `$plan['popular'] ? 'popular' : 'not'` would render the "Most popular" badge and accent fill on every plan whose switch had ever been touched, including ones explicitly set to off. Verified no PHP-side boolean cast exists anywhere in the save path (`RestController.php`, `PostMeta.php`) that would convert the string to a real bool before it reaches the Blade template. This is the cluster's second highest-risk finding — `kitchen-sink.blade.php`'s own `ksSwitch` field uses the naive truthy form, which is latent-fragile for the same reason; not fixed here (out of this task's boundary, a different file), but not copied either. |
| `pricing.blade.php` `$plan['included']` (checkbox, inside the repeater row) | — | `CheckboxField.tsx` (`selected` built from `Array.isArray(value) ? value : ...` — array of option-value strings; the sub-field goes through the same generic `FieldRenderer` dispatch as any other repeater sub-field) | **`is_array($plan['included'] ?? null) ? $plan['included'] : []`, then `@foreach`** | Array-of-strings shape confirmed directly; defensive `is_array()` guard follows the same pattern already used for `$features`/`$gallery` in skt-5-3's templates for any loop variable per the `sweep-table-in-handoff` lesson. |
| `job-listing.blade.php` `$data['salaryBand']` (range, dual) | Considered a single-value render (matching `testimonial.blade.php`'s `rating` range-single precedent) | `RangeField.tsx`'s dual branch (`options?.dual === true` → `parseDualValue(value, min, max)` splits on `,`, `Number(parts[0])`/`Number(parts[1])`) + vocabulary legend (`range (dual)` → `"min,max"` string, distinct from `range (single)` → plain number string) | **`explode(',', $data['salaryBand'] ?? '')`, format both halves as a band** | Explicitly the gotcha named in the task prompt — confirmed this field's `options.dual: true` (declared in `job-listing.yaml`) matches the dual-storage branch, not `testimonial.blade.php`'s single-range precedent which has no `dual` option set. |
| `job-listing.blade.php` `$data['skills']` (select, multiple) | — | `SelectField.tsx`'s `isMultiple` branch (`Array.isArray(value) ? value : ...` — array of option-value strings) | **`is_array($data['skills'] ?? null) ? $data['skills'] : []`, then `@foreach`** | Array-of-strings shape confirmed directly; scalar `select`/`radio`/`button-group` fields (`contractType`, `periodToggle`) are rendered as plain strings, never looped, per the vocabulary legend and confirmed against `RadioField.tsx`/`ButtonGroupField.tsx`. |

## Deviations

1. **`popular` (switch) read with a strict equality check, not a naive truthy check.** Not
   prescribed literally in the task prompt (which only said "`popular` is a **bool**" per the
   field-type category), but required by the actual client-stored representation — see the Sweep
   Table row above for the full reasoning. This is a correctness fix relative to what a
   pattern-match against `kitchen-sink.blade.php`'s `ksSwitch` field would have produced (that
   field's own naive truthy check is out of this task's boundary to touch, so it was left as-is,
   just not copied into new code).
2. **`job-listing.blade.php` supplies its own band/padding/max-width**, deviating from the pinned
   `JobListing.astro`'s literal "inner-content, no band" shape. Necessary because the pinned
   design's own comment explicitly delegates the band to "the composing page and the isolation
   page" — a concept (a page composing multiple named sections by reference) that has no WP-side
   equivalent for an independently-registered CMS section. Followed the pinned design's own
   **isolation page** (`starterkit/sections/job-listing.astro`) as the more directly applicable
   precedent instead, since that page is itself the "how do you render this standalone" answer the
   design system already worked out. `max-w-2xl` (that isolation page's own Tailwind class) was
   translated to `max-w-[42rem]` — this theme's Relume-preset `maxWidth` override does not include
   a `2xl` key either (confirmed against the compiled CSS, see Validation), so the arbitrary-value
   form reproducing Tailwind's stock `2xl` (42rem) was used, per skt-5-3's established `max-w-6xl`
   → `max-w-[72rem]` / `max-w-3xl` → `max-w-[48rem]` precedent.
3. **Option-value → display-label lookups are hardcoded in each Blade template**, for
   `department` (team), `periodToggle`/`included` (pricing), and `contractType`/`skills`
   (job-listing). Not a literal prompt requirement, but necessary: confirmed directly against
   `SectionRenderService::callView` (`(static function (string $__file, array $data, string
   $sekAttr): void { ... })($file, ...)`) that a Blade block template's scope receives **only**
   `$data` and `$sekAttr` — never the field config object, so a stored option **value** (e.g.
   `"care-3-month"`, `"per-project"`) has no in-template path to its configured **label** (e.g.
   `"3-month care"`, `"Per project"`) other than a lookup mirroring the same YAML file's own
   declared options. Each lookup falls back to a generic `ucwords(str_replace('-', ' ', $value))`
   humanize for any value outside the mirrored set — the same graceful-degradation shape as the
   theme's existing `icon()` helper (skt-5-2's eyebrowIcon precedent), applied here to text labels
   instead of SVG glyphs.
4. **`accentColor` fills the card background only on the `popular` plan.** The vocabulary's own
   gotcha note ("thread it as the design allows without introducing saturated accents") is
   satisfied literally (the demo hex values are neutral off-whites), but the pinned `Pricing.astro`
   only visually fills *one* plan (Studio, the popular one) even though the demo JSON gives distinct
   `accentColor` values to all three plans. Matched the pinned design's exact visual hierarchy
   rather than filling every card, since a plain reading of "thread the field" without this
   constraint would visually diverge from the pin (all three cards tinted, none of them looking
   plain/bordered as the design intends).

No other deviations. All three sections render correctly whether their fields are empty
(placeholder/empty-array states) or populated with the vocabulary's demo content — verified via
static code-path review of every `?? ''` / `is_array(...) ? ... : []` / `@if` guard (no attachment
ids or compound-field content exist yet in this environment for a live browser check per the
prompt's Phase 5 boundary; that is the evaluator's job).

## Coordination notes

- No theme-wide infrastructure (tokens/fonts/icon manifest) was touched — reused as-is per
  skt-5-2's Deviation #1 and skt-5-3's coordination notes.
- The `max-w-[<Nrem>]` arbitrary-value convention (never Tailwind-default `3xl`/`6xl`/`2xl` keys)
  was followed from the start in all three new templates, per skt-5-3's forward-flag.
- **`ksSwitch`'s naive truthy check in `kitchen-sink.blade.php` remains unfixed** (out of this
  task's boundary — a different theme's fixture file). Flagging for any future task or review pass
  that touches that file: the same fix applied here (`=== true || === 'true'`) would apply there
  too.
- If a future Phase-5/6 section needs an option-value → label lookup for a field whose option set
  grows large or is reused across multiple sections, consider whether the repeated
  hardcoded-lookup pattern (this task's Deviation #3, also used by skt-5-2's eyebrowIcon and
  skt-5-3's icon reconciliation) has crossed the `shared-helper-vs-inline-decision-rationale`
  threshold (N≥3 callsites) — at 4 lookups across 2 files in this task alone, plus prior
  precedent in skt-5-2/5-3, a shared PHP helper (e.g. `sek_label_lookup($value, $map)`) may be
  worth factoring in a later section if the pattern keeps recurring. Not extracted here: each
  lookup array is small (2–6 entries), trivially inline, and the "shared helper" would only save a
  few characters (`array_key_exists` vs `??`) — the decision rationale is recorded here per the
  lesson's own discipline rather than pre-emptively factored.

## Validation performed

Per the prompt's boundaries ("You do not run validations — the evaluator does"), full validation
(live render, browser smoke test) is the evaluator's job. The following generator-level checks
were run for confidence, per the `bundle-rebuild-precondition-for-typescript-regressions` lesson's
Sage-theme extension and skt-5-3's iter-2 corrected practice (the iter-1 → iter-2 lesson: always
run and verify the asset build, don't defer it entirely):

- **`node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks`** — `✓ feature-highlights.yaml`, `✓ hero.yaml`, `✓ job-listing.yaml`, `✓ pricing.yaml`, `✓ showreel.yaml`, `✓ team.yaml`, `✓ testimonial.yaml` — 7/7 passed (4 pre-existing + 3 new).
- **YAML parse** (`yaml.safe_load`) — `team.yaml`, `pricing.yaml`, `job-listing.yaml` all parse cleanly.
- **Blade structural balance** — `@if`/`@endif`, `@foreach`/`@endforeach`, `@php`/`@endphp` counts confirmed balanced in all three templates by direct line-number grep (raw substring counts over the whole file over-count `@foreach`/`@endforeach` by 1 each in `pricing.blade.php`/`job-listing.blade.php` because the header comment's own prose contains the literal word `@foreach` while describing the loop — discounted after confirming by line number that every real `@foreach` in the code has a matching `@endforeach`).
- **`npm run build`** (Vite, `site/web/app/themes/fieldwork/`) — succeeded (`✓ built in 275ms`), producing `public/build/assets/app-Cw2B27jg.css` (gitignored, not committed). The same two pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings skt-5-3 already documented appeared, unrelated to this task's changes.
- **Compiled CSS grep** — confirmed present with correct declarations: `.max-w-\[42rem\]{max-width:42rem}` (job-listing), `.max-w-\[72rem\]{max-width:72rem}` (team, pricing), `.max-w-\[48rem\]{max-width:48rem}` (testimonial, carried), `.max-w-\[40rem\]{max-width:40rem}` (hero's intro column, carried); zero occurrences of `max-w-6xl`/`max-w-3xl`/`max-w-2xl` anywhere in the bundle. Also confirmed `md:grid-cols-3`, `grid-cols-2`, `rounded-full`, `bg-on-surface`, `bg-surface`, `text-surface`, `.rounded-\[2px\]{border-radius:2px}`, `.rounded-\[4px\]{border-radius:4px}`, and both `--sek-color-outline-variant`/`--sek-color-surface-variant` token references present in the fresh bundle.
- **`git status`** — confirmed only the six new source files are untracked; `public/build/`, `vendor/`, `node_modules/` remain correctly gitignored.

Live browser/HTTP smoke testing (activating the theme, populating the vocabulary's demo JSON via
`wp eval`, curling the rendered page) was **not** performed — that is explicitly the evaluator's
job per this task's boundary, and skt-5-3's own generator (the more directly comparable
precedent, since it also authored multiple new sections in one task) likewise did not run one.

## Lessons applied

- **`sweep-table-in-handoff`** (weight 3, prescribed) — applied directly, all five loop/access
  patterns in the Sweep Table above confirmed against their source-of-truth React field component
  before being written, not inferred from the vocabulary doc's shape legend alone. The `children`
  `values`-nesting confirmation (`$member['values']['name']`, never `$member['name']`) is the
  headline row per the task prompt's own framing of it as "the highest-risk access pattern in the
  phase."
- **`handoff-runtime-read`** (weight 5, not formally prescribed but honoured per its own
  discipline) — read skt-5-2's and skt-5-3's (specifically iteration-2, the latest **passing**
  iteration per `cross-source-schema-parity`/`cross-category-schema-parity-via-predecessor-read`'s
  "read the latest passing iteration" sub-clause) generator-result and evaluator-result handoffs
  at runtime, which is what surfaced the `max-w-[<Nrem>]` arbitrary-value requirement (would
  otherwise have written `max-w-6xl`/`max-w-2xl` and silently shipped a full-bleed regression
  identical to skt-5-3's iter-1 defect) and the asset-build-must-be-run-and-verified correction.
- **`test-failures-never-out-of-scope`** (project-level, weight 5, from `MEMORY.md`) — applied
  proactively rather than reactively: ran and verified the asset build myself in iteration 1
  rather than waiting for an evaluator to flag its omission (as happened to skt-5-3's iter-1).
