# Review — skt-6.5-review: Phase 6.5 (teaching-voice header comments)

You are conducting the single-phase code review for Phase 6.5 of the `starterkit-themes` spec. Follow
`.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract —
read it in full and produce the report exactly to its structure. This prompt supplies the placeholder
substitutions and the Phase-6.5-specific focus areas; it does NOT restate the base template's
methodology or output format.

**Phase 6.5 is a routine phase-boundary review, NOT a spec-designated trigger.** The spec's Review
Triggers name "after Phase 3" and "after Phase 6"; Phase 6.5 was inserted after the Phase 6 review as
a voice-quality follow-on (the Phase 6 review confirmed the comments were *accurate* but they were
written in a praxis-build voice). Review it as a phase-boundary gate. The next spec-designated trigger
is the full-spec review at close (`skt-review-full`).

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `6.5`
- `{{phase_title}}` = `Teaching-voice header comments`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-6.5-review.md` (or
  `phase-6.5-re-review.md` if a prior Phase 6.5 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and
the sub-headers inside Sections 2 and 3. The Phase-6.5 focus areas below are NOT spine peers — each
folds into Section 1 as a finding (or subsection) if it produces a deliverable-level finding, or
routes to Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 6.5 warrants ONE phase-specific analysis rendered as a
`## Phase 6.5-Specific Analyses` appendix AFTER Section 3 and before the Recommendation: a
**Teaching-Voice + Accuracy + Parity table**. Rows are the twelve sections plus the embed-only `cta`
(thirteen); columns are: teaching voice clean (no residual narration) in Blade / in classic;
field-shape-threading accuracy preserved (A6) in each engine; Blade/classic comment content parity;
load-bearing notes preserved. Add a short second block beneath it for the non-section surfaces
(render loop, helpers, functions, envelope) with the same clean/accurate/parity columns, and a
one-line note that the CLEAN config-YAML surfaces stayed comment-free. The table makes the phase's
voice-and-accuracy audit legible at a glance; the per-item findings still live in Section 1. Do not let
the appendix absorb spine content. (Phase 4's appendix is the worked-example pattern.)

## Tasks in scope

- **skt-6.5-1** — tightened `commented-template-convention.md` with the no-build/decision-narration
  rule + keep-vs-cut razor + the callout over-narrated anti-example (before/after). `validations: []`.
- **skt-6.5-2** — hero, feature-highlights, showreel header comments, both themes (the worked
  exemplar). `[browser]`.
- **skt-6.5-3** — testimonial, team, pricing, both themes. `[browser]`.
- **skt-6.5-4** — job-listing, event, faq, both themes. `[browser]`.
- **skt-6.5-5** — related-articles, find-us, callout, cta, both themes (the heaviest, includes the
  callout anti-example). `[browser]`.
- **skt-6.5-6** — the non-section comment sweep (render loop, helpers, functions, envelope, config
  YAML), both themes. `[browser]`.

Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress
sessions, manifests, and process reflections per the base template's Context Loading Procedure. Run the
open-coordination-note sweep across the Phase 6 / 6.5 progress sessions (`rg 'COORDINATION-NOTE
\(open\)'`) and disposition each, carrying forward any still-open notes.

## Phase-6.5-specific focus areas (fold into the spine)

Validate each against the deliverables and the live tree; each becomes a Section 1 finding at the
appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Teaching-voice adherence — zero residual build/decision narration (the phase's core contract).**
   Run the residual-narration grep holistically across ALL rewritten surfaces — the 26 section
   comments and the non-section files — for the full archaeology token set:

   ```
   rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|discovered missing|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|phase-3-preview-contract|contract\.md|weight [0-9]|reconciliations-recursive-descent|Plain-PHP port|Parity source|toExternalEntries|ConfigLoader|AddComponentButton|\.astro|precedent|kitchen-sink|vocabulary|\.md' \
     site/web/app/themes/fieldwork/resources/views/blocks/ \
     site/web/app/themes/fieldwork-classic/blocks/ \
     site/web/app/themes/fieldwork/app site/web/app/themes/fieldwork/resources/views/partials \
     site/web/app/themes/fieldwork/resources/views/layouts site/web/app/themes/fieldwork/functions.php \
     site/web/app/themes/fieldwork-classic/inc site/web/app/themes/fieldwork-classic/functions.php \
     site/web/app/themes/fieldwork-classic/header.php site/web/app/themes/fieldwork-classic/footer.php \
     site/web/app/themes/fieldwork-classic/page.php site/web/app/themes/fieldwork-classic/index.php
   ```

   Read every hit in context. A surviving task-id / iteration / `…Field.tsx` / assumption-note /
   contract-doc-path / lesson-weight / parity-source line is a High finding (the phase's whole purpose
   was to remove these). A legitimately-kept technical term that merely resembles a banned form (rare)
   is dispositioned, not flagged. Note which task's surface any survivor belongs to.

2. **Accuracy non-regression — A6 must not have regressed (the highest correctness check).** The phase
   cut voice; it must not have cut or corrupted facts. Spot-check a representative sample across all
   four clusters (at minimum: hero, pricing, faq, callout, related-articles, find-us — the
   compound/nested ones) by diffing each rewritten comment's field list / types / stored shapes /
   threading against the section's `blocks/<handle>.yaml`, the vocabulary doc
   (`vocabulary/fieldwork-vocabulary.md`), and the template body's actual field access. A comment that
   dropped a field, changed a type, mis-stated a stored shape, or lost a threading note is a High
   finding — an accuracy regression is worse than a voice miss.

3. **Load-bearing notes preserved.** Confirm the KEEP-list facts survived the rewrite as teaching
   notes (not cut along with the voice): the `$instance['values']['<handle>']` access rule (team,
   callout); the tabs-nesting rule (faq); the date-range `"start,end"` string (event); the correct
   boolean read (pricing); oembed theme-side resolution (showreel); the four relational shapes
   (related-articles); the network-free `sek_static_map()` render (find-us); and, on the infra
   surfaces, the recursive-descent render-loop contract, the `$sekAttr`-or-preview-breaks rule, and the
   footer `</body>` injection anchor. A cut load-bearing note is a High finding (it leaves a copying
   developer unable to safely use/modify the template).

4. **Blade/classic content parity.** For each of the thirteen sections, the Blade and classic comments
   must carry identical field/shape/threading content, differing only in the comment delimiter
   (`cross-source-schema-parity`). No classic twin may retain a `Parity source:` paragraph or divergent
   archaeology. A content divergence between twins is a finding. Do the same for the mirrored infra
   surfaces (the two `helpers.php`; the render-loop teaching note).

5. **The convention tightening (skt-6.5-1) is real and load-bearing.** Confirm
   `commented-template-convention.md` actually gained the no-build/decision-narration rule (with an
   enumerated forbidden-forms list), the keep-vs-cut razor (with KEEP/CUT lists), and the callout
   over-narrated anti-example with a before/after. Then confirm skt-6.5-5's callout rewrite actually
   matches the anti-example's after-target — the doc's worked fix and the shipped comment should agree.
   A convention doc missing a piece, or a callout rewrite that diverges from the doc's own target, is a
   Medium finding.

6. **CLEAN surfaces untouched + only-comments-changed across the phase.** Confirm skt-6.5-6 did not
   comment the CLEAN config-YAML surfaces (both `.sek.yml`, all `blocks/*.yaml`, the clean Blade
   partials, classic `index.php`). Then confirm the whole phase changed **comments only**: `git diff`
   across the phase's edited files should show changes confined to comment blocks — no executable code,
   no helper body, no loop logic, no YAML data, no markup. Any rendered-output-affecting change is a
   High finding (a comment phase must not touch behaviour).

7. **Validations correctness + the browser-scope design.** Confirm each task's `validations` matches
   what it touched: skt-6.5-1 `[]` (markdown convention doc); skt-6.5-2 … skt-6.5-6 `[browser]` used as
   a NARROW render-regression guard (page still renders identically post-edit) paired with the
   evaluator's residual-narration grep gate + `php -l` parse-safety — NOT a full design A/B. Confirm the
   evaluators actually ran the grep gate and the render guard and that no red gate was passed through
   (`test-failures-never-out-of-scope`). There is no `lint-config`/`php-test` surface in this phase
   (YAMLs untouched, no plugin/bundle) — confirm none was spuriously added.

## Lesson alignment

Run the three-step lesson-alignment verification (prescribed vs self-reported vs deliverable evidence):
- **skt-6.5-2 … skt-6.5-6** each prescribe `cross-source-schema-parity` — verify the Blade/classic
  comment pairs (and mirrored infra surfaces) converged on identical content per focus area 4.
- **skt-6.5-1** has an empty `lessons` array — note that; do not invent alignment findings for it.
skt-6.5-review's own `lessons` array is empty — note that and do not invent alignment findings for the
review task itself.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria. Note that
Phase 6.5 closes no new Assumption Validation Log row (A6 was Confirmed at the Phase 6 review); the
phase is a voice-quality refinement. Name the full-spec review (`skt-review-full`) as the next
spec-designated trigger.
