# Generator Result — skt-6.5-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with
two findings: a High misattribution in the "Design-source cross-references" bullet, and a Medium gap
in the forbidden-forms list (missing cross-template precedent citations). iter-1 deliverable
preserved at `generator-result-1.md`; this handoff documents only the delta — both findings are fixed
in the same file (`commented-template-convention.md`), no other file touched.

## What Was Fixed

### Finding 1 (High) — Misattribution in the "Design-source cross-references" bullet

The iter-1 doc's lead-in sentence for the "No build/decision narration" bullet list claimed "Every
forbidden form below is quoted verbatim from the live `callout` header comment," and the
design-source-cross-references bullet itself claimed the phrase `matches Hero.astro, which does not
literally draw this glyph` was "exactly the clause the convention's own Hero worked example carried
until this revision." Both claims are false, as the evaluator demonstrated:

- `rg -n -i '\.astro' callout.blade.php callout.php` never matches `Hero.astro` — the phrase is not
  in either live callout comment. I re-verified this directly: `rg -F "Hero.astro"` against both
  callout files returns no hits.
- The phrase is verbatim in the live, already-built
  `site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php` (line 4) and
  `site/web/app/themes/fieldwork-classic/blocks/hero.php` (line 5) — I confirmed this by reading both
  files directly (`rg -F "matches Hero.astro, which does not literally"` hits both).
- I checked `git show HEAD:.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`
  (the pre-iter-1 committed version) and confirmed the doc's own pre-edit Hero worked example carried
  `no resolving helper; matches ksIcon` — a reference to the kitchen-sink `ksIcon` field, never
  `Hero.astro`. The claimed history never existed in the document.

Fix applied in `commented-template-convention.md`:

1. Reworded the section's lead-in sentence (was: "Every forbidden form below is quoted verbatim from
   the live `callout` header comment ... so the rule is greppable and unambiguous:") to state that
   most bullets are drawn from the live `callout` comment but the design-source-cross-references
   bullet is the one exception, attributed to its own real source in place.
2. Rewrote the design-source-cross-references bullet to correctly attribute the quoted phrase to the
   live `hero.blade.php` (line 4) / `hero.php` (line 5), and to correct the false history claim by
   stating what the convention doc's own prior Hero example actually carried (`matches ksIcon`,
   referencing the kitchen-sink `ksIcon` field) rather than asserting it once carried the
   `Hero.astro` phrase.

### Finding 2 (Medium) — Forbidden-forms list gap: cross-template precedent citations

The evaluator identified a recurring pattern in the live callout comments — citing another live
template's rendering as justification/precedent — that none of the eight iter-1 bullets' example
phrasing would catch on a mechanical grep (distinct from bullet 3, which is scoped narrowly to
`Field.tsx`/type-file shape-verification citations). Verbatim instances named by the evaluator, all
re-verified directly against the live files in this iteration:

- Blade `callout.blade.php`: `` Matches cta-1.blade.php's own `cta_shortcode` precedent ({!!
  sek_text($data['cta_shortcode'] ?? '') !!}) exactly. `` (confirmed via `rg -F`, single line).
- Blade `callout.blade.php`: `matching hero.blade.php's primaryCta precedent` (confirmed via direct
  Read — the phrase wraps across the comment's lines 27–28: `"...only .url/.label read, matching" /
  "hero.blade.php's primaryCta precedent"`).
- Classic `callout.php`: `Matches the Sage twin's cta-1.blade.php precedent exactly.` (confirmed via
  direct Read — wraps across lines 36–37).
- Classic `callout.php`: `matching hero.php's primaryCta precedent` (confirmed via `rg -n`, single
  line 40).
- Classic `callout.php`: `this theme's own render.php precedent (...)` (confirmed via `rg -F
  "render.php precedent"`, line 14).

Fix applied: added a new bullet, **"Cross-template precedent citations,"** to the forbidden-forms
list in `## No build/decision narration`, placed immediately after the existing "Source-of-truth
build-verification citations" bullet (its closest conceptual neighbor — both cite another artefact as
evidence, but this new bullet cites a *template's rendering* rather than a *type/Field.tsx file*).
The bullet quotes all five verbatim instances above and states the distinguishing test: "Naming what
a field is and how it renders stands on its own; citing another template as the reason to believe it
is a build-time cross-check, not a teaching fact." Also added "cross-template precedent citations" by
name to the **CUT** list in `## The keep-vs-cut razor`, so the two enumerations stay in lockstep (the
CUT list already said "every form enumerated ... above," which structurally covers the new bullet,
but the existing CUT list names every other form explicitly, so leaving the new one unnamed would
have been an inconsistency, not an omission of substance).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` | Finding 1: reworded the "No build/decision narration" lead-in sentence and corrected the design-source-cross-references bullet's attribution. Finding 2: added the "Cross-template precedent citations" bullet to the forbidden-forms list and named it in the keep-vs-cut razor's CUT list. |

## No Changes to Other Files

Every other section is unchanged from iter-1: the three-part header-comment definition, the Hero
worked example (both engine idioms, including the iter-1 `eyebrowIcon` scrub), the terseness
discipline, the KEEP list and "cutting voice must not cut accuracy" paragraph in the keep-vs-cut
razor, the full "Contrast against an over-narrated comment" section (live callout quote,
teaching-voice rewrite, and delta paragraph), and the `cta-1.blade.php` contrast section — see
`generator-result-1.md` lines 14–63 for the full iter-1 description of that content, all still
accurate. No theme file, vocabulary doc, or config was touched in either iteration.

`git diff --stat` against HEAD for the convention doc now shows 157 insertions / 2 deletions in a
single file (up from iter-1's 142/2, reflecting this iteration's additions); `git status` confirms no
other tracked file changed besides this task's own handoff bookkeeping.

## Deviations

1. **Bullet placement for "Cross-template precedent citations."** The evaluator's suggested fix said
   "Add a ninth bullet" without specifying position. I placed it immediately after "Source-of-truth
   build-verification citations" (rather than appending it at the end of the list) because the two
   forms are the closest conceptual pair — both are citations of an external artefact as evidence —
   and placing them adjacent makes the bullet-3-vs-bullet-4 distinction (Field.tsx/type file vs.
   another live template) legible by proximity rather than requiring the reader to jump across the
   list. This is the same "expected latitude" the original prompt named for phrasing the razor
   sharply, applied to ordering.
2. **Lead-in sentence rewrite scope.** The evaluator's suggestion focused on the single bullet's
   attribution, but fixing only the bullet would have left the section's lead-in sentence ("Every
   forbidden form below is quoted verbatim from the live callout header comment") still falsely
   blanket-claiming full callout provenance for a bullet the fix itself carves out an exception for. I
   widened the fix to the lead-in sentence so the section's own opening claim stays true given the
   correction — this is a mechanical consequence of fixing Finding 1 correctly, not a substantive
   deviation from the evaluator's ask.

No other deviations.

## Lessons Applied

Carry-forward unchanged from `generator-result-1.md` lines 126–135 (no lessons were prescribed in
this task's prompt; `handoff-runtime-read` was cross-checked in iter-1 by reading the live callout
templates directly). This iteration re-applied the same discipline more strictly: rather than trusting
the evaluator's characterization of where the misattributed phrase actually lives, I independently
re-read `hero.blade.php`, `hero.php`, both callout files, and `git show HEAD:<doc-path>` before
writing the fix, confirming each of the evaluator's four sub-claims (phrase absent from callout,
phrase present in both hero files, phrase absent from the doc's pre-edit history, doc's pre-edit
history said `matches ksIcon`) independently rather than accepting them at face value. All four
verified true; no correction to the evaluator's findings was needed.
