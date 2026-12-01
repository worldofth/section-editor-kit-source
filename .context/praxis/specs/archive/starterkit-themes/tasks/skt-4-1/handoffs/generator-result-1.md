## What was implemented

Authored the canonical section vocabulary for the starter-kit themes' twelve-section "Fieldwork
studio" showcase at `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`.
For each of the twelve blocks (Hero, Feature highlights, Media/showreel, Testimonial, Team,
Pricing, Job listing, Event, Tabbed details/FAQ, Related articles, Find us, Reusable callout) the
doc pins: the section label, `handle`, and `templatePath` (Blade dotted form plus the classic
`.php` mapping); a fields table (field handle / type / stored `_sek_data` shape / rendered
output); and the concrete Fieldwork demo content, structured to each field's shape. A closing
Coverage summary gives the field-type → block map, the 35-type count with the `global-section`
exclusion explicitly recorded, and an honesty note reconciling a residual 1-type gap discovered
during authoring (see Deviations). A Data-shape provenance ledger closes the doc, naming the
exact source (kitchen-sink.blade.php vs. live React field-component source) for every field
type's stored shape.

Field-to-section assignment and demo copy trace to content-hierarchy.md's per-block prose.
Rendered-output confirmation traces to all twelve pinned `*.astro` designs under
`playground/src/components/sections/starterkit/`, which I read in full. Stored `_sek_data` shapes
trace to kitchen-sink.blade.php for the 30 field types it covers; five types it does not cover
(`post-object`, `taxonomy`, `user`, `menu`, `shortcode`) are sourced instead from the live React
field components (`PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`,
`ShortcodeField.tsx`), with `shortcode` additionally corroborated by the PHP helper
`sek_compose_shortcode_value()` in `site/web/app/plugins/section-editor-kit/includes/helpers.php`
and a real (non-kitchen-sink) render call site at `cta-1.blade.php:23`.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` — new file, the canonical twelve-section field vocabulary (created the `vocabulary/` directory as part of this write).

No other file was created, edited, or touched. `git status` confirms only this new file (plus this
task's own handoff bookkeeping) changed.

## Deviations

**1. Block-12 `global-section` removal — pre-approved (assumption A8).**
`pre_approved: true`, `budget_counted: false`. content-hierarchy.md's block 12 lists
`global-section`, `sections`, `shortcode`, `link`; this document reworks block 12's field set to
`sections` + `shortcode` + `link` only, per the task's explicit instruction and plan assumption
A8 — `global-section` remains premium (custom DB table, seven REST routes, a repository; the free
`ConfigLoader` rejects nested `global-section`) and is out of scope for the free starter kit. The
three-field set (a `sections`-embedded CTA reusing the theme's existing `cta-1` section, a
`shortcode` newsletter form, and a `link` primary action) was sufficient to carry a believable
closing-CTA showcase against `Callout.astro`'s rendered output — no further departure from the
planned rework was needed.

**2. A residual field-type-count discrepancy (36 vs. 35), reported not silently resolved —
informational, not a scope deviation.**
The task instructs recording the free kit as showcasing 35 non-`password` types after the
`global-section` removal (down from content-hierarchy.md's stated 36-type baseline). Authoring
the twelve blocks strictly from content-hierarchy.md's per-block prose (the task's directed
source for "which fields each section renders") and deduplicating `select`
single/multiple and `range` single/dual as one base type each (they share one `type:` value in
SEK's config schema), this document's own fresh enumeration totals **36** distinct
non-`password`, non-`global-section` types — one more than the task's stated 35. I traced this to
small internal inconsistencies in content-hierarchy.md's own closing coverage comment (it
attributes `select-single` to block 3, whose prose describes no select field; it lists `address`,
`map`, and `location` all under block 11, where the prose names only two geo-shaped items — this
document resolves that block-11 ambiguity to `address` + `map`, documented inline with rationale).
I did not force either number to match the other; both are stated transparently in the vocabulary
doc's Coverage summary "Honesty note on the exact count" subsection, with the load-bearing fact —
`global-section` is the one and only type this document deliberately drops — stated unambiguously
either way. This is a discovered inconsistency in a predecessor input, not a scope expansion or a
design decision I made; flagging per `out-of-scope-validation`/honest-reporting discipline rather
than quietly picking whichever number looked cleaner.

No other deviations. All twelve blocks, their field sets, and their `templatePath` conventions
follow the task's suggested document shape directly.

## Lessons applied

The task's `lessons` array is empty — no lessons were prescribed for this task. (I nonetheless
applied general good-practice disciplines already established in this codebase's lessons index —
e.g. re-verifying a research subagent's report against direct source reads before trusting
load-bearing shape claims, in the spirit of `spec-assumption-verification` — but no lesson was
formally prescribed to this task, so none is claimed as "applied" against a specific ID.)

## Data-shape provenance note

Every compound/array stored shape in the vocabulary doc traces to one of two sources, both named
per-field-type in the doc's closing "Data-shape provenance" table:

- **Traced directly to kitchen-sink.blade.php** (confirmed, round-trip-verified per the task's
  own framing): all scalars (`text`, `email`, `url`, `number`, `textarea`, `wysiwyg`, `oembed`,
  `select`, `radio`, `checkbox`, `switch`, `button-group`, `color`, `calendar`, `date-range`,
  `time`, `datetime`, `range`, `icon`, `hidden`), plus `image`, `file`, `gallery`, `link`,
  `address`, `map`, `location`, `block-padding`, `repeater`, `tabs`, `sections`, `children`.
- **Traced to live React field-component source, not present in kitchen-sink.yaml/.blade.php**
  (explicitly flagged "inferred from source" in the doc, per the task's requirement to name any
  shape kitchen-sink did not cover): `post-object` (`PostObjectField.tsx`), `taxonomy`
  (`TaxonomyField.tsx`), `user` (`UserField.tsx`), `menu` (`MenuField.tsx`), and `shortcode`
  (`ShortcodeField.tsx`, corroborated independently by the PHP-side `sek_compose_shortcode_value()`
  helper and its one real non-kitchen-sink render call site). I verified all five directly by
  reading the named `.tsx` files myself (not solely trusting a research subagent's report), and
  cross-checked the `shortcode` shape a second time against the PHP helper's doc comment and
  implementation, which reads `$value['tag']`/`['atts']`/`['content']` — matching the React
  `ShortcodeFieldValue` interface exactly.

`global-section`'s `{unique_id: string}` shape (`GlobalSectionField.tsx`) was also confirmed from
source for completeness, though it is not used by any block in this document (excluded per the
Deviations section above).

Two minor non-shape inferences are also flagged inline in the doc (not shape-provenance gaps,
since the *shape* — scalar string — is confirmed by kitchen-sink either way): the exact date/time
string *formatting* convention (kitchen-sink documents these types as opaque pass-through scalar
strings without specifying `Y-m-d` vs. ISO 8601), and several pieces of extended demo content
(3 additional gallery project names beyond content-hierarchy's named 3; a plausible newsletter
shortcode tag; synthetic Google-Place-ish coordinates/placeId for the Find Us block) — all called
out explicitly at their point of use in the document as authored/inferred content, not sourced
literally from content-hierarchy.md.
