# Generator Result — skt-6.5-1

## What was implemented

Extended `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`
with the missing "build/decision narration" rule the phase needs before the cluster tasks
(skt-6.5-2 … skt-6.5-6) can rewrite the twelve starter-kit section comments into an end-user
teaching voice. The existing document already defined the three-part header comment and a
terseness discipline, but neither caught a comment that is terse yet still narrates *how the kit
was built* rather than *what a developer copying it needs to know*. The live `callout` comment (in
both themes) is exactly that failure mode, so it became the anti-example the new sections are built
around.

Four changes were made, in this order in the file:

1. **Scrubbed the Hero worked example's `eyebrowIcon` threading line** (both the Blade and classic
   PHP code blocks) — replaced `-> eyebrow accent glyph, raw string (no resolving helper; matches
   ksIcon)` with `-> eyebrow accent glyph; raw symbol name, degrades gracefully when the symbol is
   not in the curated manifest`. This was the one edit to preserved content the prompt explicitly
   authorized: the doc's own canonical exemplar could not keep modeling a design-source
   cross-reference (`matches ksIcon`) that the new rule forbids.

2. **Added `## No build/decision narration`** as a section peer to `## The terseness discipline`.
   States the rule ("the header comment addresses a developer reading and copying the theme, not a
   reader of the praxis build history") and enumerates eight forbidden forms, each with a verbatim
   example quoted from the live `callout` comment: praxis task-id references, iteration/discovery
   narration, source-of-truth build-verification citations, assumption-letter notes,
   praxis-process cross-references, cross-theme/cross-build decision archaeology, design-source
   cross-references, and the classic-twin parity-source paragraph.

3. **Added `## The keep-vs-cut razor`** immediately after. States the operational test verbatim as
   given in the prompt ("does a developer who has never seen how this kit was built need this line
   to understand, render, or safely modify the template?"), then a KEEP list (helper threading,
   compound-shape sub-keys, the `$instance['values'][...]` access trap, `wp_oembed_get()`,
   `$sekAttr` on the section root, intentionally-unrendered icon symbols) and a CUT list (pointing
   back at the enumerated forbidden forms). Closes with the "cutting voice must not cut accuracy"
   guardrail tying back to assumption A6.

4. **Added `## Contrast against an over-narrated comment (the callout block)`**, placed after the
   razor and before the pre-existing `## Contrast against cta-1.blade.php` section (so the document
   now shows both failure modes back to back: over-narrated, then under-commented). Quotes the full
   live Blade `callout` header comment verbatim in a fenced block with file attribution, then a
   teaching-voice rewrite of the same three fields in the convention's tabular form, then a "The
   delta" paragraph naming exactly what was dropped (block-12 rework note, task ids, iteration
   count, `SectionsField.tsx`/kitchen-sink citations, the ConfigLoader post-mortem, the `skt-1-3`
   cross-reference, the `cta-1.blade.php` precedent citation, and the A8-note paragraph) while
   affirming the field/shape/threading facts are unchanged.

Everything else in the document — the three-part header-comment definition, the Hero worked
example's structure and every other field's threading line, the terseness discipline's good/bad
example, and the `cta-1.blade.php` contrast section — is preserved verbatim.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`
  — extended with the two new rule sections and the over-narrated contrast section; scrubbed the
  `matches ksIcon` / design-source clause from the Hero worked example's `eyebrowIcon` line in both
  engine idioms (2 occurrences, `replace_all`).

No other file was touched. The callout templates
(`site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` and
`site/web/app/themes/fieldwork-classic/blocks/callout.php`) were read for their exact verbatim
comment text (used as quoted anti-example material only) but not edited, per the prompt's boundary.

## Exact callout lines quoted (with attribution)

The full header comment block of `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php`
(lines 1–35 at the time of reading) was quoted verbatim inside the new "Contrast against an
over-narrated comment" section, attributed inline as `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php, header comment, verbatim`. This is the Blade twin; the prompt named
both Blade and classic as acceptable sources and Blade was chosen as the single verbatim quote
because it is the primary/canonical idiom the doc's other worked example (Hero) leads with, and
because quoting only one twin keeps the anti-example section a manageable length while the "No
build/decision narration" section's classic-only bullet (the parity-source paragraph) already
draws its example from the classic file's distinct additional archaeology
(`Parity source: … (skt-N-N). Classic PHP twin -- identical …`). The classic file's own file path is
still named directly in the "No build/decision narration" section's classic-twin bullet and in the
section-1 file-attribution sentence, satisfying the prompt's requirement to read and reference both
verbatim comments even though only one is block-quoted in full.

## Deviations

1. **Quoted only the Blade twin's callout comment in full, not both.** The prompt says "Quote the
   live callout header comment (Blade and/or classic)" — the "and/or" explicitly permits quoting
   just one. I chose Blade alone to keep the anti-example section legible (the classic comment
   carries an additional ~15-line parity-source/cross-theme paragraph on top of the Blade content,
   which would roughly double the quoted block's length without adding a new *kind* of forbidden
   form beyond what's already enumerated). The classic-only parity-source paragraph is still
   surfaced verbatim as its own bullet/example in the "No build/decision narration" section, so no
   forbidden form unique to the classic file is left unrepresented.

2. **Placed the new over-narrated contrast section before the pre-existing `cta-1.blade.php`
   contrast section**, rather than after it. The prompt did not specify ordering between the two
   contrast sections. I put "over-narrated" first (immediately after the new razor section) and
   "uncommented" second, so the document's narrative order is: three-part definition → Hero
   worked example → terseness discipline → no-narration rule → keep-vs-cut razor → over-narrated
   failure mode (the rule just stated, demonstrated) → undercommented failure mode (the original
   motivating contrast). This reads as one continuous argument rather than requiring the reader to
   jump back to a rule stated two sections earlier. This is the "expected latitude" the prompt
   names for phrasing the razor sharply — I read it as extending to section placement, since no
   specific position was mandated.

3. **Wording latitude on the razor and rule statements.** The prompt gives near-verbatim text for
   the razor's core question and asks for a "short concrete example of each" forbidden form; I used
   the prompt's own example phrases directly (they are themselves drawn from the live comment) and
   added minimal connective prose around them. No rewording of the substance occurred — the
   forbidden-form list, the KEEP list, and the CUT list all use the prompt's own enumerated items
   with directly-corresponding language.

No other deviations. The document was extended, not rewritten; every pre-existing section other
than the one authorized `eyebrowIcon` edit is untouched.

## Coordination notes

This document is the shared convention that skt-6.5-2 through skt-6.5-6 will apply when rewriting
the twelve section header comments (both themes) into the teaching voice. Downstream tasks should
treat the new "No build/decision narration" section's eight bullets as the exhaustive forbidden-form
checklist and the "keep-vs-cut razor" section's KEEP/CUT lists as the mechanical test to apply per
line. skt-6.5-5 (named in the prompt as owning the actual callout-template edit) should use the
teaching-voice rewrite shown in the new "Contrast against an over-narrated comment" section as its
starting point for both `callout.blade.php` and `callout.php` — the rewrite already carries the
correct field/shape/threading content for the Blade file; the classic file's rewrite will need the
same three-field rewrite adapted to classic PHP comment syntax (`<?php /* ... */ ?>`) plus its own
KEEP-list facts (e.g. any classic-specific access-pattern note that is a teaching fact rather than
archaeology).

## Lessons applied

No lessons were prescribed in this task's prompt (the prompt is a self-contained convention-editing
task with no `lessons:` array cited). I nonetheless cross-checked against `handoff-runtime-read`
(weight 5, index) by reading the live callout templates directly at runtime rather than trusting any
paraphrase, since the prompt's own quoted snippets needed verbatim confirmation before being copied
into a canonical document — the file contents matched the prompt's characterization exactly, so no
correction was needed. `test-failures-never-out-of-scope` and other validation-gate lessons do not
apply: this task explicitly states "you do not run validation gates" and edits only a markdown
convention doc with no build/test surface.
