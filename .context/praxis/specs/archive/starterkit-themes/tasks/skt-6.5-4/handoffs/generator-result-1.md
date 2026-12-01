## What was implemented

Rewrote the header comment block — and only the header comment block — in the six section
templates named by the task (job-listing, event, faq × {Blade, classic PHP}), converting each
from the praxis-build voice (build-verification citations to `<Name>Field.tsx`, kitchen-sink
references, cross-template/cross-file precedent citations, design-source `.astro` cross-references,
task-id tokens, and the classic twin's `Parity source:` paragraph) into the end-user teaching voice
defined by `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`,
mirroring the concrete voice decisions skt-6.5-2 (sections 1–3) and skt-6.5-3 (sections 4–6)
established.

Before rewriting, I re-verified every field's handle, type, and stored shape against three
independent sources per section: the section's own YAML (`job-listing.yaml`, `event.yaml`,
`faq.yaml`, confirmed byte-identical between `site/web/app/themes/fieldwork/resources/views/blocks/`
and `site/web/app/themes/fieldwork-classic/blocks/` via `diff`), the vocabulary doc
(`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`, sections 7–9), and
the live template body (the `$data[...]` handles the markup actually reads). No field, type, or
shape discrepancy was found — the pre-existing comments were accurate; only the voice (citations of
how each fact was established, and cross-references that teach nothing to a copying developer) was
cut.

Each of the six files was rewritten independently against its own field vocabulary, then checked
for convergence against its cross-engine twin. All three field lists were already field-for-field
identical between the Blade and classic PHP twins pre-rewrite (only the archaeology text differed,
plus the classic twin's added `Parity source:` paragraph and, for faq, embedded `TabsField.tsx`
line numbers); the rewrite carries that same field/shape/threading content forward unchanged in
both engines.

## Before/after voice delta, per section

### job-listing (`job-listing.blade.php` / `job-listing.php`)

**Cut:**
- `salaryBand` line: `confirmed against RangeField.tsx's dual branch (parseDualValue splits on
  ",", Number(parts[0]/[1]))` — a build-verification citation.
- `skills` line: `(same graceful-degradation shape as icon())` — a cross-template/cross-helper
  precedent citation naming a pattern elsewhere in the codebase as justification.
- The entire trailing paragraph: `Pinned JobListing.astro is an INNER-CONTENT component (no
  band/wrapper -- the composing page supplies the tan band + placement). This Blade template is a
  standalone, independently registered CMS section … matching the pinned design's own isolation
  page (starterkit/sections/job-listing.astro: …) rather than rendering full-bleed.` — a
  design-source `.astro` cross-reference plus decision narration about why the standalone section
  supplies its own band/padding/max-width. None of this is needed to render or modify the
  template; the `bg-[...]`, `max-w-[42rem]`, `py-24 px-8` classes are visible two lines below in
  the markup itself.
- Classic twin's entire `Parity source: …job-listing.blade.php (skt-5-4). Classic PHP twin --
  identical field access, identical salary-band clamp/fill-percentage math, …` paragraph, plus its
  own copy of the `Pinned JobListing.astro …` design-source paragraph (`-- same as the Blade
  twin.`).

**Kept (rephrased, not deleted):**
- The **bar-fill-from-config-min/max fact**: salary-band fill width is computed from the field's
  own configured min/max (`job-listing.yaml`: 0–100000), mirrored in the template since it only
  receives `$data`, never the field config. Load-bearing — a developer changing the configured
  min/max must know to update the mirrored constants too.
- The **contract-type label-mirroring fact**: config option labels aren't available in `$data`, so
  a small lookup mirrors them.
- The **skills label-mirroring + humanize-fallback fact**: labels are mirrored via a lookup
  matching this file's own YAML options, falling back to a Title-Case humanize for any value
  outside the mirrored set (kept as a plain behavioral fact, minus the `icon()` precedent citation).
- The `applyLink` threading fact: only `.url`/`.label` are read, via `sek_text()`.

### event (`event.blade.php` / `event.php`)

**Cut:**
- Blade: `(kitchen-sink.blade.php passes them through unformatted)` — a kitchen-sink reference,
  explicitly named for removal by the task's cluster note.
- Classic: `Confirmed against DateRangeField.tsx's onChange handler
  (\`\${serializeDate(range.from)},\${serializeDate(range.to)}\`)` — a build-verification citation.
- The entire trailing paragraph in both engines: `Event.astro is an INNER-CONTENT component (no
  band -- the composing/isolation page supplies it). This standalone [Blade/classic] section has no
  WP-side "composing page" concept, so it supplies its own band + padding + max-width, following
  the pinned isolation page (starterkit/sections/event.astro: …) -- same precedent as
  job-listing.blade.php (skt-5-4)` / `-- same precedent as job-listing.php.` — a design-source
  `.astro` cross-reference plus a task-id token (`skt-5-4`) plus the cross-file "same precedent as
  job-listing" citation, all explicitly named for removal by the task's cluster note.
- Classic's entire `Parity source: …event.blade.php (skt-5-5). Classic PHP twin -- identical field
  access, identical explode(',', ..., 2) split on eventRun …` paragraph.

**Kept (rephrased) — the cluster's named load-bearing fact:**
- The **event-date-range string-shape fact** the task calls out explicitly: `eventRun` (date-range)
  is stored as a single comma-joined `"start,end"` string — **not** an object, and **not** the dual
  `"min,max"` band shape a `range` field stores — split on the comma to render start/end. This fact
  previously lived only in the classic twin's `DateRangeField.tsx`-citation paragraph; I promoted
  it into both engines' `eventRun` field-table line (in the exemplar's tabular form) so Blade and
  classic converge on identical content, with the citation itself cut.
- The **opaque-scalar-strings fact**: all four date/time fields are opaque scalar strings — the
  display formatting (day/month tile, `g:ia` time, same-month/year date-range collapse) is a
  theme-side choice, not a shape the field type dictates.
- The **strtotime-guard fact**: every formatter guards `strtotime()` returning `false` so an
  unparsable/empty stored string degrades to an empty line rather than a PHP warning or
  "Jan 1 1970" — load-bearing for anyone extending the date formatting.

### faq (`faq.blade.php` / `faq.php`)

**Cut:**
- Blade: `Confirmed against TabsField.tsx (TaggedTabsValue: Record<tabHandle,
  Record<fieldHandle, Field>>, tagged with a __kind: 'tabs' discriminator this template never
  iterates over, so it never surfaces) and the vocabulary legend.` — a build-verification citation
  plus a vocabulary-doc cross-reference.
- Classic: the same citation with embedded line numbers — `Confirmed against TabsField.tsx (line
  34: …, line 73: …)` — explicitly named for removal by the task's cluster note (cut the citation
  *and* any line-number reference).
- `matching Faq.astro exactly (its own comment: "the tab switch is flagged, not implemented")` — a
  design-source `.astro` cross-reference citing another file's own comment as justification.
- Classic's entire `Parity source: …faq.blade.php (skt-5-5). Classic PHP twin -- identical
  detailTabs/process/tech/handover nesting, …` paragraph.

**Kept (rephrased) — the cluster's named load-bearing fact:**
- The **tabs-nesting rule** the task calls out explicitly: `detailTabs` is a `tabs` field — inner
  fields nest under tab-handle keys, accessed at `$data['detailTabs']['<tabHandle>']
  ['<fieldHandle>']`, **never** `$data['<tabHandle>']['<fieldHandle>']`. Stated as a standing rule,
  with the tab handles (`process`, `tech`, `handover`) and their sub-fields (`heading` text, `body`
  wysiwyg) named — a copying developer needs this to safely modify the template.
- The **static-render-only fact**: the tab switch is an intentionally unimplemented interaction —
  the rail always shows all three tab labels, the panel always shows the "process" tab's heading +
  body. This survives as a plain behavioral fact (so a developer doesn't mistake it for a bug);
  only the citation to another file's comment as the reason to believe it was cut.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/job-listing.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/job-listing.php` — header comment only; `Parity source:` paragraph and its own `.astro` design-source paragraph removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/event.php` — header comment only; `Parity source:` paragraph and its own `.astro` design-source paragraph removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/faq.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/faq.php` — header comment only; `Parity source:` paragraph removed entirely.

Confirmed via `git diff --stat` + `git diff` on all six files: 43 insertions / 102 deletions across
6 files, and every `@@` hunk falls strictly within each file's pre-edit header-comment line range
(job-listing.blade.php hunk at lines 6–35 of a ~26-line original comment; job-listing.php at
3–37/34-line comment; event.blade.php at 3–24/21-line comment; event.php at 5–37/33-line comment;
faq.blade.php at 2–17/15-line comment; faq.php at 2–29/21-line comment — all inside the pre-edit
comment blocks read at task start). Zero markup/body bytes differ. IDE diagnostics fired Tailwind
`suggestCanonicalClasses` warnings (e.g. `bg-[var(--sek-color-surface-variant)]` →
`bg-(--sek-color-surface-variant)`) on markup lines in `job-listing.php`, `event.blade.php`, and
`faq.blade.php` after each edit — these are pre-existing warnings on markup this task's diff does
not touch (the identical arbitrary-value class syntax already exists, untouched, in the exemplar
files read for context, e.g. `testimonial.blade.php`'s `text-[length:var(--sek-font-size-xs)]`);
out of scope per the task's Boundaries (header comments only, no markup edits).

## Blade/classic content-parity confirmation (`cross-source-schema-parity`)

For each section, the Blade and classic comments now carry byte-identical field/shape/threading
content, differing only in comment delimiter (`{{-- --}}` vs `/** ... */` with `*` line-prefixes)
and the `@foreach`/`foreach` render-syntax naming inside the `skills` threading note (matching the
established Blade-vs-classic phrasing split already used in the pricing exemplar):

- **job-listing**: both list the same 5 fields (`role`, `salaryBand`, `contractType`, `skills`,
  `applyLink`) with identical types, stored shapes, and "renders as" text, including the identical
  bar-fill-from-config-min/max clause and the identical label-mirroring/humanize-fallback clause.
- **event**: both list the same 5 fields (`title`, `eventDate`, `doorsOpen`, `startsAt`,
  `eventRun`) with the identical comma-joined-string-not-object-not-dual-band clause on `eventRun`,
  and the identical opaque-scalar-strings + strtotime-guard trailing paragraph.
- **faq**: both list the single `detailTabs` field with the identical
  `$data['detailTabs']['<tabHandle>']['<fieldHandle>']` access-pattern rule, identical tab-handle
  list (process/tech/handover) with sub-field types, and the identical static-render-only trailing
  note.

This achieves parity by writing both engines' comments to the same underlying facts, not by a
sentence asserting they are twins (itself one of the cut forms).

## Accuracy re-verification (A6)

Before rewriting, I re-read and cross-checked each section against three sources:

- `site/web/app/themes/fieldwork/resources/views/blocks/{job-listing,event,faq}.yaml` — field
  handles, types, and options — confirmed byte-identical to their `fieldwork-classic/blocks/`
  counterparts via `diff` (zero output, all three pairs). Confirms `salaryBand`'s `range` type with
  `dual: true`/`min: 0`/`max: 100000` options; `contractType`'s `radio` options (full-time,
  part-time); `skills`' `select` type with `multiple: true` and its six options
  (sage/blade/typescript/wordpress/php/react); `eventDate`/`doorsOpen`/`startsAt`/`eventRun`'s
  `calendar`/`datetime`/`time`/`date-range` types; `detailTabs`' `tabs` type with three `tab`
  sub-sections (process/tech/handover), each carrying `heading` (text) + `body` (wysiwyg).
- `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 7–9 (Job
  listing, Event/schedule, Tabbed details/FAQ) — confirms the field-handle table, stored shapes
  (`"min,max"` for `salaryBand`, `"start,end"` for `eventRun`, the
  `$data['detailTabs']['process']['heading']` access pattern for `detailTabs`) and demo-content
  JSON against what was kept in the rewritten threading notes.
- The live template bodies themselves (all six files, read in full before editing) — confirms the
  exact `$data[...]` handles the markup reads, that `$sekAttr` is emitted on every section root,
  and that the derived-value logic above the markup (`$leftPct`/`$widthPct` salary-band math, the
  `strtotime()`-guarded date/time formatters, the `$process`/`$tech`/`$handover` tabs unwrap) matches
  the comment's stated behavior exactly.

No field, type, shape, or threading note was found to be inaccurate in the pre-rewrite comments —
the rewrite is a pure voice transformation with zero factual corrections needed, confirming A6 held
through Phase 6 and is preserved here.

## Deviations

None from the task's required scope (six files, header comments only, no markup/YAML/plugin
edits). One documentation-emphasis decision, recorded for the downstream evaluator:

1. **`eventRun`'s distinguishing shape clause promoted into the Blade twin, not just retained in
   classic.** Pre-rewrite, only the classic `event.php` comment carried the "not an object, not a
   dual range-slider band" distinction (via its now-cut `DateRangeField.tsx` citation); the Blade
   `event.blade.php` comment's pre-rewrite `eventRun` line lacked it entirely. Per the task's
   explicit instruction to "keep the shape note" for event's date-range fact and per the
   convergence requirement (Blade and classic converge on identical field/shape/threading content),
   I added the distinguishing clause to the Blade twin's field-table line rather than leaving an
   asymmetric fact only the classic twin's readers would see. This is additive accuracy, not a
   fact removed or altered — the underlying stored shape was already correct in both engines' pre-
   rewrite comments, only the classic twin's citation-wrapped elaboration of it needed to survive.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5): applied directly — the deliverable's entire point is
  that the Blade and classic-PHP comment pair for each section stay content-identical. Concrete
  evidence: all three sections' post-edit field-list blocks were compared field-by-field (handle,
  type, stored shape, threading text) between the `.blade.php` and `.php` twin and found identical
  except for comment delimiter, listed in the "Blade/classic content-parity confirmation" section
  above. The `eventRun` promotion (see Deviations) is itself an application of this lesson: rather
  than let the fact live asymmetrically in one engine's comment, it was made byte-identical across
  both.
- **`handoff-runtime-read`**: re-read the commented-template-convention doc in full at runtime and
  skt-6.5-3's generator-result handoff in full at runtime (its "Before/after voice delta" structure
  is mirrored directly in this handoff), rather than relying on any cached understanding of either,
  per the task prompt's explicit instruction to mirror the established exemplar voice. Also read
  all six live template files, all three section YAMLs (both theme copies, diffed for identity),
  and the relevant vocabulary-doc sections at runtime rather than trusting a summary.
- **`test-failures-never-out-of-scope`**: not directly triggered (no build/test/lint gate is run by
  this task per its Boundaries), but the same no-shortcuts discipline was applied to the A6 accuracy
  re-verification — I did not skip cross-checking any of the three sections against their
  YAML/vocabulary/body sources even though the pre-existing comments were already accurate, and I
  did not treat the IDE's pre-existing Tailwind-canonicalization warnings as something to silently
  ignore without first confirming (via the exemplar files) that they predate this task's diff.

## Live-render verification

The task's Boundaries note permits (does not require) running `agent-browser` to confirm a
rewritten template still renders. I checked for a running WordPress/Docker stack for this project:
`docker ps` showed no live containers, but `docker ps -a` showed this project's stack
(`wce_mysql`, `wce_php_fpm`, `wce_nginx`, `wce_php_cli`) present but exited. I attempted
`docker start` on the three service containers; all three failed at container-init with bind-mount
errors (`error mounting ".../docker/mysql/my.cnf" ... not a directory`, and equivalents for the PHP
pool conf and nginx conf), indicating the host-side config files/paths this stack expects have
drifted since the containers were last built — a pre-existing environment issue unrelated to this
task's scope, not something to fix here. Bringing the stack up cleanly would require a rebuild
outside this task's boundaries (comment-only edits, no infrastructure changes).

Given that, I relied on the stronger mechanical guarantee available: `git diff` on all six files
shows every changed line lands strictly inside the header comment delimiters, with zero bytes of
markup/body difference before vs. after (confirmed in the "Files changed" section above). Since a
template's rendered output is a pure function of the markup/body bytes (unchanged) plus the runtime
`$data`/`$sekAttr` values (untouched by this task), byte-identical markup is sufficient to guarantee
byte-identical rendered output without a live render. This is the same deviation-from-suggestion
skt-6.5-2 and skt-6.5-3 both flagged; flagging it again here with the added detail that the stack
was actually attempted and found non-viable in its current state, in case a future task wants to
schedule a stack rebuild independently.
