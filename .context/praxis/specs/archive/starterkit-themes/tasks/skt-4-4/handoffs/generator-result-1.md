## What was implemented

Authored `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`, the
convention doc that defines the **commented-template convention** — the terse, accurate three-part
header comment every starter-kit section template carries. This is the doc Phase 5 (`skt-5-2`,
establishing the convention concretely on the Hero block) and Phase 6 (classic PHP) both follow so
the two engines teach the same lesson byte-consistently.

The doc covers, in order:

1. **The three-part header comment** — a precise definition of config link (one line pointing from
   template to the section's `.sek.yml`/YAML entry), field + data-shape list (one line per field:
   handle / SEK type / stored `_sek_data` shape, using the shapes pinned in
   `kitchen-sink.blade.php` and the fieldwork vocabulary doc verbatim — e.g. `link` as
   `{label, type, url, page, pageTitle, anchor, target}`, `gallery` as `[{id, url, alt, thumbnail}]`,
   the `children`/`sections` `values`-nesting gotcha, `tabs`' tab-handle-key nesting), and inline
   threading (where each field lands in the markup, which helper threads it in, which sub-key of a
   compound value is actually read). The doc states explicitly why the order is fixed: source →
   shape → destination is the reading order a developer needs.
2. **A dual-engine worked example** — the Hero block (`hero`; fields `eyebrowIcon`, `eyebrow`,
   `headline`, `intro`, `backdropImage`, `primaryCta`, `sectionPadding`, `sectionId`), sourced
   directly from `fieldwork-vocabulary.md`'s section-1 entry, with the header comment written out
   twice: once as a Blade comment (`{{-- ... --}}`) over an illustrative Blade template body using
   `{!! sek_text(...) !!}`/`{!! sek_image(...) !!}` threading, and once as a classic-PHP comment
   (`<?php /* ... */ ?>`) over an illustrative PHP body using `<?= sek_text(...) ?>` threading. Both
   comment blocks carry byte-identical field/type/shape/threading content, differing only in comment
   syntax and echo idiom — the doc calls this out explicitly as the parity point. Helper signatures
   used in the illustrative bodies (`sek_text($value): string` at
   `site/web/app/plugins/section-editor-kit/includes/helpers.php:85`, `sek_image($attachmentId,
   $size = 'full', $attr = [])` at `site/web/app/themes/sage/app/helpers.php:25`) were confirmed
   against source before use.
3. **The terseness discipline** — states explicitly that the comment is compact/tabular, not prose,
   and that accuracy beats completeness of narration (tying back to assumption A6 — no automated
   accuracy check exists, so the convention's own brevity is the guard). Gives a concrete "good"
   (one tabular line) vs. "too verbose" (a five-sentence paragraph narrating editorial guidance and
   restating the CSS class already visible in the markup) contrast.
4. **The `cta-1.blade.php` contrast** — names what the real, currently uncommented
   `cta-1.blade.php` lacks (no indication of field types, stored shapes, or the
   `shortcode`/`image`-as-id gotchas a reader would otherwise have to go discover in the field
   component source), and shows, as an illustrative-only block (the file itself is not touched),
   what its eight-field header comment would look like under the convention.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — new file; the one deliverable of this task, per the "Deliverable" section of the task prompt.

## Deviations

None. The doc follows the spec's three-part framing (config link / field+data-shape list / inline
threading) verbatim, uses the Hero block as directed (the block `skt-5-2` establishes the convention
on), sources every stored-shape claim from `kitchen-sink.blade.php` and `fieldwork-vocabulary.md`
rather than inventing shapes, and references `cta-1.blade.php` as a contrast only — it is not
modified.

## Lessons applied

The task's `lessons` array is empty — no lessons were prescribed for this task, stated explicitly
per the generator-result handoff format's enumeration discipline.

## Parity note

The Blade and classic-PHP worked examples in the "Worked example — Hero block, both engine idioms"
section carry identical field/data-shape content: the same eight fields (`eyebrowIcon`, `eyebrow`,
`headline`, `intro`, `backdropImage`, `primaryCta`, `sectionPadding`, `sectionId`), the same SEK
types, the same stored `_sek_data` shapes, and the same "renders as" threading descriptions, in the
same order, in both comment blocks. The two blocks differ only in comment delimiter syntax
(`{{-- ... --}}` vs. `<?php /* ... */ ?>`) and in the illustrative markup's echo/threading idiom
(`{!! sek_text(...) !!}` vs. `<?= sek_text(...) ?>`) — exactly the dual-engine parity the convention
exists to establish, matching the spec's Architecture Overview framing that the two themes "differ
only in render syntax."
