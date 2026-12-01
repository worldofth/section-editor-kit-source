# Review — skt-5-review: Phase 5 (Sage/Blade starter kit)

You are conducting the single-phase code review for Phase 5 of the `starterkit-themes` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-5-specific focus areas; it does NOT restate the base template's methodology or output format.

Phase 5 is NOT a spec-designated review trigger (the spec's Review Triggers name after-Phase-3 and after-Phase-6). This is a routine per-phase gate. But it is the spec's largest implementation phase: a new Sage theme scaffold plus the twelve-section Fieldwork showcase across six tasks. It produces the **Sage half of the two-theme parity contract** — every field definition, stored-data-shape comment, and Tailwind surface that Phase 6's classic PHP kit must mirror. Drift baked in here propagates into the classic kit. Review for the twelve-template parity and the data-shape-access correctness above all.

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `5`
- `{{phase_title}}` = `Sage/Blade starter kit`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a prior Phase 5 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-5 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a deliverable-level finding, or routes to Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 5 warrants ONE phase-specific analysis rendered as a `## Phase 5-Specific Analyses` appendix AFTER Section 3 and before the Recommendation: a **Twelve-Section Parity + Assumption-Closure table**. Rows are the twelve sections (hero, feature-highlights, showreel, testimonial, team, pricing, job-listing, event, faq, related-articles, find-us, callout); columns are: three-part header comment present + accurate, `{!! $sekAttr !!}` on the root, stored-shape access verified (against the generator sweep tables + the React components), renders vs the pinned `.astro`. Add a short assumption-closure block beneath it noting the disposition of A3 / A4 / A6 / A8. The table makes the parity audit legible at a glance; the per-section findings still live in Section 1. Do not let the appendix absorb spine content.

## Tasks in scope

- **skt-5-1** — the new `site/web/app/themes/fieldwork/` Sage theme scaffold: headers/bootstrap, `.sek.yml` + `config/post-types`, the copied render-loop partials, Vite/Tailwind + enqueue, and the `sek_image*` / `icon()` / static-map helpers. `validations: [lint-config, php-test, browser]`.
- **skt-5-2** — the Hero block; establishes the commented-template convention concretely (the exemplar the other eleven mirror). `[lint-config, browser]`.
- **skt-5-3** — feature-highlights, showreel, testimonial (sections 2-4). `[lint-config, browser]`.
- **skt-5-4** — team, pricing, job-listing (sections 5-7). `[lint-config, browser]`.
- **skt-5-5** — event, faq, related-articles (sections 8-10). `[lint-config, browser]`.
- **skt-5-6** — find-us, callout (sections 11-12); closes A4 + A8. `[lint-config, browser]`.

Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure. Run the open-coordination-note sweep across the Phase 5 progress sessions (`rg 'COORDINATION-NOTE \(open\)'`) and disposition each — e.g. a skt-5-5 note flagging a vocabulary-doc discrepancy stays `(open)` until a task with edit authority over the vocabulary doc resolves it; the skt-4-1 content-hierarchy stale-comment note, if carried, stays `(open)`.

## Phase-5-specific focus areas (fold into the spine)

Validate each against the deliverables and the live tree; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Stored-shape access correctness (the highest-value correctness check).** The phase's dominant failure mode is a `@foreach` / compound access that reads a key the stored shape doesn't carry — it renders blank with no compile-time signal AND propagates into Phase 6. Spot-check the load-bearing nestings against the generator sweep tables and the React components: team's `members` children accessed at `$member['values']['<handle>']` (never `$member['<handle>']` — `ChildrenField.tsx`); faq's `detailTabs` accessed at `$data['detailTabs']['<tab>']['<handle>']` (`TabsField.tsx`); callout's `embeddedCta` sections accessed at `$instance['values']['heading']` (`SectionsField.tsx`); the repeaters (features, plans, articles) and gallery. The four relational shapes (post-object/taxonomy/user/menu in related-articles) must have been verified against their `.tsx` components, not kitchen-sink (they are absent there). A wrong nesting level or key is a High finding. Confirm each sweep-table-prescribed task (skt-5-3/5-4/5-5/5-6) actually embedded the candidate/decision/reason sweep table.

2. **Twelve-template convention adherence (A6).** Every one of the twelve templates carries the three-part header comment (config link / field + data-shape list / inline threading) in fixed order, terse and accurate, with stored shapes matching the vocabulary doc verbatim. The Hero (skt-5-2) exemplar is the reference; the later eleven must be consistent with it. A comment whose stored shape disagrees with the vocabulary, or that drifts verbose (paragraph prose, editorial narration), is a finding — A6's only guard is the terseness discipline, since there is no automated comment checker. This is the phase where A6 gets its real test.

3. **`{!! $sekAttr !!}` on every top-level section element.** The preview fragment-swap depends on it. Grep all twelve templates (`rg -Fn '$sekAttr' <theme>/resources/views/blocks/`); a top-level `<section>` missing the raw echo is a High finding (silently breaks preview).

4. **A4 closure (static map, find-us).** Confirm find-us renders the `map` field statically from stored coordinates with **no Google Maps JS SDK and no API key** — grep the find-us render path + the static-map helper for `googleapis` / `google.maps` / any key read (expect zero), and confirm the skt-5-6 evaluator verified no `maps.googleapis.com` network request. Confirm the documentation step recorded A4 as **Confirmed** with grounded evidence (the static render mechanism named), not overclaimed and not left Pending.

5. **A8 closure (block 12, callout).** Confirm block 12 holds the reworked three-field set (`sections` + `shortcode` + `link`) with **no `global-section`** (`rg -n -i 'global-section' <theme>/resources/views/blocks/callout.*` — zero hits), the embedded `cta-1` copy renders, and the shortcode expands via `sek_text()`→`do_shortcode()`. Confirm the documentation step closed A8 honestly — **Confirmed** if block 12 held as designed, or **Refined/Challenged** with a counterexample if the accepted redesign was taken. A8 must not be left Pending after Phase 5 — this was its designated empirical crucible.

6. **Icon reconciliation consistency.** The vocabulary's demo icon names that are not in skt-4-2's 12-symbol manifest (`compass`, `layout`, `life-buoy`, …) must have been reconciled consistently across the section tasks (mapped to an existing symbol / theme manifest extended + sprite regenerated / rendered per design). Grep the templates for `<use href="...#icon-...">` refs and confirm each resolves to a symbol that exists in the theme's sprite; a dangling `<use>` is a finding. If the theme's icon manifest was extended, confirm the sprite was regenerated by running the build (not hand-edited) — `schema-generation-invariant`-adjacent.

7. **New-theme boundary containment.** All Phase 5 work must land under `site/web/app/themes/fieldwork/` (plus at most a theme-local build script + `package.json` dep for the sprite). Confirm no task edited the existing `site/web/app/themes/sage/` theme (including `cta-1.blade.php`/`cta-1.yaml`/`kitchen-sink.blade.php` — referenced/embedded, never edited) or the plugin. A boundary breach is a High finding — the deliverable is a *new* theme.

8. **Validations correctness + scaffold regression guard.** Confirm each task's `validations` array matches what it touched: skt-5-1 `[lint-config, php-test, browser]` (php-test is the regression guard — the scaffold must leave the plugin's existing Sage-path suites green, both suites per `premium-suite-default-test`); skt-5-2 … skt-5-6 `[lint-config, browser]`. If the evaluators reported that `lint:config`'s scan path does not reach the new theme's `blocks/` tree, that is a real coverage gap (section YAMLs were not actually machine-validated) — surface it as a Medium finding with a recommendation to cover the new theme in lint:config or add a covering check, since Phase 6 will have the same gap.

9. **oembed resolution (showreel).** Confirm `reel` resolves theme-side via `wp_oembed_get()` (guarded for false), not dumped as a raw URL.

## Lesson alignment

skt-5-3 / skt-5-4 / skt-5-5 / skt-5-6 prescribe `sweep-table-in-handoff` (weight 3) — run the three-step lesson-alignment verification (prescribed vs self-reported vs deliverable evidence) for each: the generator handoff must contain the candidate/decision/reason sweep table, and the loop accesses in the templates must match the shapes the sweep table claims it verified against the React components. skt-5-1 and skt-5-2 have empty `lessons` arrays — note that and do not invent alignment findings for them.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
