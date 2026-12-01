## What was implemented

Rewrote the header comment block — and only the header comment block — in the six section
templates named by the task (testimonial, team, pricing × {Blade, classic PHP}), converting each
from the praxis-build voice (task-id references, `<Name>Field.tsx`/`PostMeta.php`
build-verification citations, design-source `.astro` cross-references, kitchen-sink and
vocabulary-doc cross-references, and the classic twin's `Parity source:` paragraph) into the
end-user teaching voice defined by
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`, mirroring
the concrete voice decisions skt-6.5-2 established as the worked-exemplar cluster (sections 1–3).

Before rewriting, I re-verified every field's handle, type, and stored shape against three
independent sources per section: the section's own YAML (`testimonial.yaml`, `team.yaml`,
`pricing.yaml` under `site/web/app/themes/fieldwork/resources/views/blocks/`), the vocabulary doc
(`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`, sections 4–6), and
the live template body (the `$data[...]`/`$member[...]`/`$plan[...]` handles the markup actually
reads). No field, type, or shape discrepancy was found — the pre-existing comments were accurate;
only the voice (citations of how each fact was established, and cross-references that teach
nothing to a copying developer) was cut.

Each of the six files was rewritten independently against its own field vocabulary, then checked
for convergence against its cross-engine twin. All three field lists were already field-for-field
identical between the Blade and classic PHP twins pre-rewrite (only the archaeology text differed,
plus the classic twin's added `Parity source:` paragraph); the rewrite carries that same
field/shape/threading content forward unchanged in both engines.

## Before/after voice delta, per section

### testimonial (`testimonial.blade.php` / `testimonial.php`)

**Cut:**
- `quote` line: the `(matches kitchen-sink.blade.php's ksWysiwyg + this theme's own hero.blade.php
  intro field, both <div>-wrapped)` clause — a kitchen-sink reference (explicitly named as a
  forbidden form in the task's cluster note) plus a cross-template precedent citation to
  `hero.blade.php`/`hero.php`.
- `rating` line: `confirmed against RangeField.tsx's non-dual branch (`onChange(String(v))`)` — a
  build-verification citation.
- The classic twin's entire `Parity source: …testimonial.blade.php (skt-5-3). Classic PHP twin --
  identical field access, identical 0-5 clamp, identical filled/empty glyph loop. Escaping
  mirrors Blade's own per-field decision exactly: …` paragraph — task-id and escaping-decision
  archaeology, the forbidden classic-twin parity-source form.

**Kept (rephrased, not deleted):**
- The `<div>`-not-`<p>` load-bearing fact for `quote`: TinyMCE already wraps wysiwyg HTML in its
  own `<p>`, and a literal `<p>` wrapper around that output would be illegal HTML nesting — stated
  as a plain rule, no citation of which other file also does this.
- The **rating-is-a-string cluster note** the task calls out explicitly: `rating` (range, single)
  stores a plain number string (e.g. `"5"`), **not** the dual `"min,max"` band shape a range field
  can also produce. This is the load-bearing fact kept per the task's instruction; only the
  `RangeField.tsx` citation was cut.
- `attribution`/`portrait` lines were already citation-free and needed no cuts, only carried
  forward verbatim.

### team (`team.blade.php` / `team.php`)

**Cut:**
- `confirmed against ChildrenField.tsx (Section shape is {id, handle, values: {...}}, never flat)
  and the vocabulary legend` (Blade) / `confirmed against ChildrenField.tsx/the Section interface
  (src/types/index.ts: {id, handle, values}, never flat) and the vocabulary legend` (classic) —
  build-verification citations plus a vocabulary-doc cross-reference.
- `profileUrl (url, rendered as visible link text matching the pinned Team.astro)` — a
  design-source `.astro` cross-reference.
- The classic twin's entire `Parity source: …team.blade.php (skt-5-4). Classic PHP twin --
  identical field access, identical $member['values'][...] nesting, identical department-label
  lookup + humanize fallback, identical email/profileUrl middot separator logic.` paragraph.

**Kept (rephrased) — the cluster's named load-bearing fact:**
- The **values-nesting rule** the task calls out explicitly: `members` is a `children` field —
  each member instance is accessed at `$member['values']['<handle>']`, **never**
  `$member['<handle>']` — stated as a standing rule ("children instances always nest their fields
  under 'values'"), matching the convention's own KEEP example structure verbatim ("state it as a
  rule, not as 'confirmed against SectionsField.tsx'"), not as a citation.
- The department select→display-label lookup and its Title-Case-humanize fallback for any
  value outside the mirrored set — kept as a plain behavioral fact (why the `$departmentLabels`
  array exists), since a developer modifying the template needs to know the template only
  receives the raw option value, never the field config's option labels.
- All sub-field threading facts (`headshot` via `sek_image()` with the `[ headshot ]` placeholder,
  `email` as a `mailto:` link, `profileUrl` rendered as visible link text).
- **Shape convergence decision**: the Blade twin's pre-rewrite shape omitted `id`
  (`Section[], each {handle: "team-member", values: {...}}`) while the classic twin's included it
  (`{id, handle, values: {...}}`). I converged both on the more complete/accurate shape
  (`{id, handle: "team-member", values: {...}}`) rather than dropping `id` — per A6, cutting voice
  must not cut accuracy, and the `id` key is a real part of the stored Section shape even though
  the template itself never reads it.

### pricing (`pricing.blade.php` / `pricing.php`)

This is the cluster's heaviest cut, as the task predicted ("pricing carries the most build-history
in this cluster").

**Cut:**
- `periodToggle` line: `(Blade only receives $data, never the field config's option labels)` /
  `($data only, never the field config's option labels)` — tightened to a single flowing clause,
  no wording change to the underlying fact.
- `plans` line: `confirmed against RepeaterField.tsx's toExternalEntries (strips only the internal
  _id key, never nests under 'values' -- that nesting is children/sections only)` — a
  build-verification citation. The load-bearing fact (flat row access, never nested under
  `'values'`) is kept as a standing rule.
- `popular` line: `confirmed against SwitchField.tsx's onCheckedChange (checked ? 'true' : 'false')
  and PostMeta.php (no server-side boolean cast on save, the raw JSON string round-trips
  verbatim)` — two build-verification citations (`SwitchField.tsx` and `PostMeta.php`), exactly
  the pair the task's cluster note names for removal.
- `accentColor` line: `(matching the pinned Pricing.astro, where only the featured plan lifts via
  a fill and the others stay plain/bordered)` — a design-source `.astro` cross-reference; and
  `demo values are neutral off-whites per the brand constraint, never a saturated color` — demo-
  content trivia not needed to render or modify the template (same class of cut skt-6.5-2 applied
  to feature-highlights' "demo values are not curated" aside).
- The classic twin's entire `Parity source: …pricing.blade.php (skt-5-4). Classic PHP twin --
  identical field access, identical popular strict-equality check, identical Custom-price
  fallback, identical accent-fill-only-on-popular gate.` paragraph.

**Kept (rephrased) — the cluster's named load-bearing fact:**
- The **boolean-read rule** the task calls out explicitly: `popular` (switch) is stored as the
  scalar string `"true"`/`"false"`, **not** a native bool. A naive PHP truthy check
  (`$row['popular'] ? ... : ...`) is **wrong** here because the string `"false"` is itself
  PHP-truthy; the comment states the correct pattern verbatim:
  `` $row['popular'] === true || $row['popular'] === 'true' ``. This is kept as a teaching fact —
  exactly the trap a copying developer hits — with both build-verification citations removed.
- `price` may be empty (`""`), falling back to a static "Custom" label rather than an empty/zero
  price render.
- `accentColor` is threaded as the card's background fill only on the `popular=true` plan; other
  plans stay plain/bordered — the render-conditional fact survives, only the `.astro` citation and
  brand-constraint trivia were cut.
- `cta` only `.url`/`.label` are read, via `sek_text()`.
- The repeater row-shape rule: `plans` rows are read flat (`$row['planName']` etc.), never nested
  under `'values'` — that nesting is `children`/`sections` only.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/testimonial.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/testimonial.php` — header comment only; `Parity source:` paragraph removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/team.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/team.php` — header comment only; `Parity source:` paragraph removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/pricing.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/pricing.php` — header comment only; `Parity source:` paragraph removed entirely.

Confirmed via `git diff` on all six files: every `@@` hunk falls strictly within each file's
header-comment line range (testimonial hunks at lines 1–10/2–17, team at 3–17/6–21, pricing at
3–25/4–31 — all inside the pre-edit comment blocks read at task start), and every added line is
prefixed with `{{--`/`--}}`-block content, `*`, or a continuation of a `Fields:`/`plans row
sub-fields:` block. Zero markup/body bytes differ. IDE diagnostics fired on these files during the
edits (Tailwind `suggestCanonicalClasses` warnings on `max-w-[...]`, `text-[length:...]`, etc.) —
these are pre-existing warnings on markup lines the diffs do not touch (same classes existed
before this task); out of scope per the task's Boundaries (header comments only, no markup edits).

## Blade/classic content-parity confirmation (`cross-source-schema-parity`)

For each section, the Blade and classic comments now carry byte-identical field/shape/threading
content, differing only in comment delimiter (`{{-- --}}` vs `/** ... */` with `*` line-prefixes):

- **testimonial**: both list the same 4 fields (`quote`, `attribution`, `portrait`, `rating`) with
  identical types, stored shapes, and "renders as" text, including the identical rating-is-a-string
  clause, verified via direct comparison of the post-edit field-list block in both files.
- **team**: both list the same 3 fields (`eyebrow`, `heading`, `members`) with the identical
  `{id, handle: "team-member", values: {...}}` shape, the identical never-`$member['name']` rule
  text, and identical sub-field threading notes.
- **pricing**: both list the same 4 top-level fields (`eyebrow`, `heading`, `periodToggle`,
  `plans`) plus the identical 6-row `plans row sub-fields` block, with identical popular
  strict-equality snippet, identical Custom-price fallback note, and identical
  accent-fill-only-on-popular note.

This achieves parity by writing both engines' comments to the same underlying facts, not by a
sentence asserting they are twins (itself one of the cut forms).

## Accuracy re-verification (A6)

Before rewriting, I re-read and cross-checked each section against three sources:

- `site/web/app/themes/fieldwork/resources/views/blocks/{testimonial,team,pricing}.yaml` — field
  handles, types, and options (confirms `rating`'s `range` type with `min:0/max:5/step:1` options;
  `members`' `children` type with the `team-member` nested-section schema and its `select`
  sub-field's `design`/`engineering`/`care` options; `periodToggle`'s `button-group` options,
  `plans`' `repeater` type with `maxEntries: 4` and its `planName`/`price`/`popular`
  (`switch`)/`included` (`checkbox`)/`accentColor` (`color`)/`cta` (`link`) sub-fields).
- `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 4–6
  (Testimonial, Team/people, Pricing plans) — confirms the field-handle table, stored shapes
  (`Section[], each {handle: "team-member", values: {...}}` for `members`, the `plans` row-object
  shape, the demo-content JSON for `popular: true/false` and `price: ""` on the custom row) against
  what was kept in the rewritten threading notes.
- The live template bodies themselves (all six files, read in full before editing) — confirms the
  exact `$data[...]`/`$member[...]`/`$values[...]`/`$plan[...]` handles the markup reads, that
  `$sekAttr` is emitted on every section root, that the `$rating`/`$isPopular`/`$priceDisplay`
  derivations in the `@php`/PHP block above the markup match the comment's stated behavior exactly
  (the `min(5, max(0, ...))` clamp, the `=== true || === 'true'` strict check, the `''`/`null`
  Custom-price branch).

No field, type, shape, or threading note was found to be inaccurate in the pre-rewrite comments —
the rewrite is a pure voice transformation with zero factual corrections needed, confirming A6
held through Phase 6 and is preserved here.

## Deviations

None from the task's required scope (six files, header comments only, no markup/YAML/plugin
edits). One shape-convergence decision, recorded for the downstream evaluator and for
skt-6.5-4/5/6 consistency:

1. **`team`'s `members` Section shape converged on the classic twin's more complete form**
   (`{id, handle: "team-member", values: {...}}`), not the Blade twin's pre-rewrite form (which
   omitted `id`). Rationale: A6 forbids regressing accuracy while cutting voice; `id` is a real key
   on the stored `Section` shape (confirmed against the vocabulary doc's Section shape convention
   used elsewhere in the doc), so keeping it is strictly more accurate than dropping it, even
   though the template itself never reads `$member['id']`. This mirrors skt-6.5-2's own precedent
   of preferring the more complete/accurate shape when Blade/classic pre-rewrite comments
   diverged only in completeness, not in correctness.
2. **`pricing`'s `accentColor` brand-constraint trivia cut, not kept**: the pre-rewrite comment's
   "demo values are neutral off-whites per the brand constraint, never a saturated color" clause is
   demo-content guidance, not a fact a developer needs to render or safely modify the template (the
   template renders whatever hex string is stored, full stop). Cut per the same class of trivia
   skt-6.5-2 removed from feature-highlights' "demo values are not curated" aside.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5): applied directly — the deliverable's entire point is
  that the Blade and classic-PHP comment pair for each section stay content-identical. Concrete
  evidence: all three sections' post-edit field-list blocks were compared field-by-field (handle,
  type, stored shape, threading text) between the `.blade.php` and `.php` twin and found identical
  except for comment delimiter, listed in the "Blade/classic content-parity confirmation" section
  above.
- **`handoff-runtime-read`**: re-read the commented-template-convention doc in full at runtime
  (including skt-6.5-1's no-narration/razor additions) and skt-6.5-2's generator-result handoff in
  full at runtime, rather than relying on any cached understanding of either, per the task
  prompt's explicit instruction to mirror the exemplar's concrete voice decisions; also read all
  six live template files, all three section YAMLs, and the relevant vocabulary-doc sections at
  runtime rather than trusting a summary.
- **`test-failures-never-out-of-scope`**: not directly triggered (no build/test/lint gate is run
  by this task per its Boundaries — "you do not run the validation gates"), but the same
  no-shortcuts discipline was applied to the A6 accuracy re-verification: I did not skip
  cross-checking any of the three sections against their YAML/vocabulary/body sources even though
  the pre-existing comments were already accurate.

## Live-render verification

The task's Boundaries note permits (does not require) running `agent-browser` to confirm a
rewritten template still renders. I checked for a running WordPress/Docker stack for this project
and found none of this project's WP/Docker services currently up. As in skt-6.5-2, I relied on the
stronger mechanical guarantee available here: `git diff` on all six files shows every changed line
lands strictly inside the header comment delimiters, with zero bytes of markup/body difference
before vs. after (confirmed in the "Files changed" section above). Since a template's rendered
output is a pure function of the markup/body bytes (unchanged) plus the runtime `$data`/`$sekAttr`
values (untouched by this task), byte-identical markup is sufficient to guarantee byte-identical
rendered output without a live render. Flagging this as the same deviation-from-suggestion
skt-6.5-2 flagged, in case the evaluator wants to independently spin up the stack and confirm.
