## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with
one blocking finding and one non-blocking observation, both against
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. iter-1
deliverable preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Blocking finding — `description` field mislabeled as type `text`

The evaluator spot-checked the `cta-1.blade.php` contrast block (iter-1 line 187) against the live
`site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` and found the doc listed `description`
as type `text` while the real config declares `type: textarea` (`cta-1.yaml:16-17`). Re-read
`cta-1.yaml` directly to confirm: line 17 is `type: textarea`. Also confirmed `textarea` is a
distinct, separately-registered SEK field type —
`site/web/app/plugins/section-editor-kit/configs/field-types/textarea.yaml` exists as its own
definition (multi-line text input; stores the same plain `string` shape as `text`, differing only in
UI affordance). Fixed the doc's contrast block: `description` now reads type `textarea` instead of
`text`. While in that block, re-aligned the whole eight-row table's columns (field-name / type /
shape widths recomputed) so the new, longer `textarea` label doesn't visually break the tabular
format the doc itself prescribes as the terseness discipline.

### Non-blocking observation — unverified `icon()` helper

The evaluator found that both the general inline-threading definition (iter-1 lines 63-64) and the
Hero worked example's `eyebrowIcon` row (iter-1 lines 86 and 108) cited a theme `icon()` helper that
does not exist anywhere in the codebase (`rg -n "function icon" site/` returns no hits across the
theme or plugin; also confirmed with a broader `rg -n "function icon|helper.*icon" site/ --type php
-i` — no hits). The codebase's only existing icon-field precedent, kitchen-sink.blade.php's `ksIcon`
field, prints the raw string with no helper at all
(`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php:146` —
`{{ $data['ksIcon'] ?? 'EMPTY' }}`). Fixed both citations to match this precedent instead of
asserting an unbuilt helper as settled fact:

- General inline-threading definition (now lines 63-67): the "conditional or non-literal" example is
  now "an icon symbol name printed as a raw string with no resolving helper, exactly as kitchen-sink's
  `ksIcon` field does today — `{{ $data['ksIcon'] ?? 'EMPTY' }}` — since no theme-side icon-resolution
  helper exists in the codebase yet; if one is introduced later, the comment updates to name it."
- Hero worked example, both the Blade and classic-PHP comment blocks (`replace_all`, so both engine
  idioms stayed in parity): the `eyebrowIcon` row's threading note changed from `-> eyebrow accent
  glyph, via icon()` to `-> eyebrow accent glyph, raw string (no resolving helper; matches ksIcon)`.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` | Fixed `description` field type `text` → `textarea` in the cta-1 contrast block (re-aligned that block's table columns); replaced the unverified `icon()` helper citation with an accurate raw-string/`ksIcon`-precedent description in the general inline-threading definition and in both engine idioms of the Hero worked example |

No other file was created or touched; this remains a single-file markdown deliverable.

## No Changes to Other Files

Nothing else changed. The three-part header-comment definition's structure, the dual-engine Hero
worked example's field list and markup (apart from the one `eyebrowIcon` threading note above), the
terseness-discipline section, and the rest of the cta-1 contrast section are unchanged from
`generator-result-1.md` lines 9-41 (summary) / the file itself.

## Re-verification performed this iteration

Beyond the two named findings, re-checked every field type cited anywhere in the doc against real
source to make sure no further drift was hiding:

- All eight `cta-1.yaml` fields (`heading`, `description`, `primary_button_text`,
  `primary_button_url`, `secondary_button_text`, `secondary_button_url`, `image`, `cta_shortcode`)
  re-read directly from `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` — now match the
  doc line-for-line (type, and for `cta_shortcode`, the stored shape `{tag, atts, content?}`).
- `cta_shortcode`'s threading note ("expanded inline, via `sek_text()` -> `do_shortcode()`") verified
  against `site/web/app/plugins/section-editor-kit/includes/helpers.php:65-88` (`sek_text()`
  internally calls `sek_compose_shortcode_value()` then `do_shortcode()` — confirmed this is not a
  restatement error; `sek_text()` really does compose-then-expand shortcodes) and against the live
  `cta-1.blade.php:23` (`{!! sek_text($data['cta_shortcode'] ?? '') !!}` — confirms `sek_text()` is
  in fact what's called on that field in the real block).
- `sek_text($value): string` re-confirmed at
  `site/web/app/plugins/section-editor-kit/includes/helpers.php:85`; `sek_image($attachmentId, $size
  = 'full', $attr = [])` re-confirmed at `site/web/app/themes/sage/app/helpers.php:25` — both
  signatures unchanged from iter-1.
- All eleven SEK field types the doc names anywhere (`text`, `textarea`, `link`, `gallery`, `tabs`,
  `icon`, `wysiwyg`, `image`, `block-padding`, `hidden`, `url`, `shortcode`) confirmed as real,
  separately-registered types by listing
  `site/web/app/plugins/section-editor-kit/configs/field-types/` — every one has its own `.yaml`
  definition file.
- Hero worked example's eight fields re-checked against
  `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` lines 63-99 — still a
  byte-for-byte match on handles, types, stored shapes, and the demo-content JSON (no drift
  introduced by this iteration's edits, since only the `eyebrowIcon` threading-note column changed,
  not the type or stored-shape columns).

No further inaccuracies surfaced.

## Lessons applied

Carry-forward unchanged from `generator-result-1.md` — the task's `lessons` array is empty. This
iteration's fixes were driven directly by the evaluator's two findings rather than a prescribed
lesson, in the spirit of `spec-assumption-verification` (verify field-type/helper claims against real
source rather than restating a prior draft) even though that lesson isn't formally prescribed on this
task.

## Parity note (re-confirmed)

The Blade and classic-PHP Hero worked examples still carry byte-identical field/shape/threading
content after this iteration's edit — the `eyebrowIcon` threading-note fix was applied via
`replace_all` across both comment blocks simultaneously, so both read `-> eyebrow accent glyph, raw
string (no resolving helper; matches ksIcon)` verbatim. All other seven fields (`eyebrow`, `headline`,
`intro`, `backdropImage`, `primaryCta`, `sectionPadding`, `sectionId`) are unchanged and remain
identical across both engine idioms, differing only in comment delimiter syntax and echo idiom, per
the doc's own "Parity" callout.
