# Review — skt-6-review: Phase 6 (classic PHP starter kit + preview conformance)

You are conducting the single-phase code review for Phase 6 of the `starterkit-themes` spec.
Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format
contract — read it in full and produce the report exactly to its structure. This prompt supplies
the placeholder substitutions and the Phase-6-specific focus areas; it does NOT restate the base
template's methodology or output format.

**Phase 6 IS a spec-designated review trigger.** The spec's Review Triggers name "After Phase 6
(classic kit — the live preview conformance crucible)". This is not a routine per-phase gate: it
is the designated review for the phase where the Phase 3 preview refactor first met a real
non-Blade theme, and where the two-theme parity contract closes. Review the cross-engine parity
and the live-conformance closure above all.

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `6`
- `{{phase_title}}` = `Classic PHP starter kit`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-6-review.md` (or
  `phase-6-re-review.md` if a prior Phase 6 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus
the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`,
`## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-6 focus areas below are
NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a
deliverable-level finding, or routes to Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 6 warrants ONE phase-specific analysis rendered
as a `## Phase 6-Specific Analyses` appendix AFTER Section 3 and before the Recommendation: a
**Twelve-Section Cross-Engine Parity + Assumption-Closure table**. Rows are the twelve sections
(hero, feature-highlights, showreel, testimonial, team, pricing, job-listing, event, faq,
related-articles, find-us, callout) plus the embed-only `cta`; columns are: classic
`blocks/<handle>.php` present, three-part header comment present + accurate, `<?= $sekAttr ?>` on
the root, cross-source field-access parity vs the Sage twin (byte-symmetric access), renders vs
the Sage twin + the pinned `.astro`. Add an assumption-closure block beneath it noting the
disposition of A1 / A2 / A3 / A4 / A5 / A6 / A8. The table makes the two-theme parity audit
legible at a glance; the per-section findings still live in Section 1. Do not let the appendix
absorb spine content. (Phase 4's appendix is the worked-example pattern for layering a
phase-specific analysis after Section 3.)

## Tasks in scope

- **skt-6-1** — the new `site/web/app/themes/fieldwork-classic/` classic theme scaffold:
  headers/bootstrap, the render-mode flip (`sek/render_mode` → `classic`), the visible plain-PHP
  render loop, `page.php`/`index.php` envelope, the five helpers, build-optional shipped Tailwind
  assets, config discovery + the twelve-handle allowlist, the icon sprite — AND the first live
  conformance test of the Phase 3 preview refactor. `validations: [php-test, lint-config, browser]`.
- **skt-6-2** — hero, feature-highlights, showreel (sections 1-3). `[lint-config, browser]`.
- **skt-6-3** — testimonial, team, pricing (sections 4-6). `[lint-config, browser]`.
- **skt-6-4** — job-listing, event, faq (sections 7-9). `[lint-config, browser]`.
- **skt-6-5** — related-articles, find-us, callout (sections 10-12) + the `cta` embed target.
  `[lint-config, browser]`.

Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress
sessions, manifests, and process reflections per the base template's Context Loading Procedure.
Run the open-coordination-note sweep across the Phase 6 progress sessions (`rg 'COORDINATION-NOTE
\(open\)'`) and disposition each, carrying forward any still-open notes inherited from Phase 5.

## Phase-6-specific focus areas (fold into the spine)

Validate each against the deliverables and the live tree; each becomes a Section 1 finding at the
appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Cross-engine parity — the twelve Blade/PHP pairs (the highest-value correctness check).**
   This phase's whole purpose is a second engine at parity with the Sage kit. For each of the
   twelve sections (plus `cta`), diff the classic `fieldwork-classic/blocks/<handle>.php` field
   access against the Sage `fieldwork/resources/views/blocks/<handle>.blade.php` twin: the same
   field keys, the same nesting depth, the same helper calls (`cross-source-schema-parity`,
   weight 5). Spot-check the load-bearing nestings against the generator parity tables and the
   React components: team `members` at `$member['values']['<handle>']` (`ChildrenField.tsx`);
   faq `detailTabs` at `$data['detailTabs']['<tab>']['<handle>']` (`TabsField.tsx`); callout
   `embeddedCta` at `$instance['values']['<handle>']` (`SectionsField.tsx`); the four
   related-articles relational fields against `PostObjectField`/`TaxonomyField`/`UserField`/
   `MenuField.tsx` (absent from kitchen-sink); the repeaters (features, plans) and gallery; event
   `date-range` as a `"start,end"` string; testimonial `rating` as a single-range scalar. (The
   React field components live at `src/components/fields/` in the repo-root editor source, not
   under `site/web/app/plugins/`.) A divergent key or nesting level is a High finding — it
   renders blank with no compile-time signal and is exactly the two-theme drift this phase exists
   to prevent. Confirm each
   sweep/parity-table-prescribed task (skt-6-2 … skt-6-5) actually embedded the
   candidate/decision/reason parity table.

2. **Classic render-loop recursive-descent fidelity (A-load-bearing).** skt-6-1's visible
   plain-PHP loop must **recurse the config/data tree by its discriminators** (the
   `sections`/`children`/`tabs` shapes), NOT enumerate fixed section locations
   (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5). Diff the
   descent logic (not layout chrome) against `fieldwork`'s `sek-section` partial and the plugin's
   `SectionRenderService::descendFields`. A find-paths-then-loop or flat-only walker that misses
   `page_tabs`/`children`/nested shapes is a High finding even if the demo page renders. Confirm
   the `__global_wrapper__` branch, the `isAllowedPath` + resolved-file gate, and the block-
   include-with-only-`$data`+`$sekAttr` contract are all mirrored.

3. **`<?= $sekAttr ?>` on every top-level section element.** Preview fragment-swap depends on it.
   Grep all classic templates (`rg -Fn 'sekAttr' <classic-theme>/blocks/`); a root missing the
   raw echo is a High finding (silently breaks preview).

4. **A1 / A2 / A5 closure (Phase 3's live crucible).** These three were left Pending after Phase
   3 pending a real classic theme. Confirm from skt-6-1's conformance evidence:
   - **A1** — the theme's `sek/render_mode` filter flips preview to the classic path live, AND
     the Sage path is unregressed (the plugin's Sage-path PHPUnit suites stayed green). Should
     move to **Confirmed** if both halves hold; flag if only structurally shown.
   - **A2** — traversal attempts against the per-section include path are rejected live by the
     five-part gate. Should move to **Confirmed** if the evaluator verified rejection vectors.
   - **A5** — the classic theme renders from shipped/committed pre-compiled assets with **no
     build step** run. Should move to **Confirmed** if the browser check used committed output;
     flag if a local build was implicitly required.

5. **A3 + A6 closure (they close HERE).** A3 (two-theme parity via parallel hand-authoring) and
   A6 (terse header comments stay accurate without a checker) are two-theme properties whose full
   closure needs both kits. Both kits now exist. Confirm from the twelve-pair parity table: A3 →
   **Confirmed** if the twelve classic templates render at parity with their Sage twins (field
   access byte-symmetric, output matching); A6 → **Confirmed** if the twelve classic templates
   carry accurate, terse three-part header comments consistent with the Sage twins and the
   vocabulary. If either fails on any pair, record the counterexample and the disposition (a
   Refined/Challenged outcome is legitimate if the evidence demands it) — but neither should
   remain Pending after Phase 6.

6. **A4 + A8 classic-side reinforcement.** Both were Confirmed on the Sage side (Phase 5).
   Confirm the classic mirror upholds them: find-us renders the map statically with zero
   `googleapis`/`google.maps`/key reads (`rg` the classic find-us path + `sek_static_map()`);
   callout holds the reworked three-field set with no `global-section` (`rg -n -i 'global-section'
   <classic-theme>/blocks/callout.*` → zero field usage) and the `cta` embed renders. These are
   reinforcing evidence on already-Confirmed rows, not re-openings.

7. **Deviation-budget audit (this phase was expected deviation-heavy).** The plan budgets Phase
   6 as the heaviest deviation phase (the live crucible surfacing latent preview bugs). Audit the
   `deviation_tracking` block and each task's deviations: every in-scope plugin/preview fix must
   be bounded (one logical change), recorded with its trigger + scope boundary, and NOT deferred
   to a successor phase (`discovery-first-scope-expansion-vs-phase-boundary-deferral`). Flag any
   architectural fix that was done silently instead of surfaced, any deferral that fragmented the
   audit trail, and any unrecorded plugin edit. A high but well-recorded deviation count is
   healthy, not a finding; an under-reported or silently-architectural one is a High finding.

8. **bundle-rebuild discipline.** For any in-scope fix that touched `.ts`/`.tsx`, confirm the
   bundle was rebuilt (`build:free`/`build:premium`) before the agent-browser re-check
   (`bundle-rebuild-precondition-for-typescript-regressions`), with the freshness signal recorded
   (hash transition, or the deterministic-hash content-grep sub-case). A TS-touching fix verified
   only against a stale bundle is a High finding (the browser ran old code).

9. **agent-browser as the conformance gate.** Confirm the live conformance + per-section parity
   checks were driven via `agent-browser`, NOT Playwright
   (`live-user-reproductions-belong-to-agent-browser-not-playwright`). Any Playwright regression
   spec must have been carved to a separate downstream task, not authored inside a Phase 6
   implementation task.

10. **New-theme boundary containment.** All Phase 6 theme work lands under
    `site/web/app/themes/fieldwork-classic/` (plus its committed assets + sprite/build script).
    No task edited `site/web/app/themes/sage/` or `site/web/app/themes/fieldwork/`. Plugin edits
    are permitted ONLY as recorded in-scope preview-bug-fix deviations — confirm each plugin edit
    maps to a recorded deviation. A boundary breach or an unexplained plugin edit is a High
    finding.

11. **Validations correctness + the conditional-gate design.** Confirm each task's `validations`
    array matches what it touched: skt-6-1 `[php-test, lint-config, browser]` (php-test = the
    plugin-fix surface + regression guard, both suites per `premium-suite-default-test`);
    skt-6-2 … skt-6-5 `[lint-config, browser]` with the conditional php-test/TS gate riding in
    the evaluator (run only when an in-scope plugin/bundle fix landed). Confirm the evaluators
    actually ran php-test/TS when a plugin/bundle fix was present, and correctly skipped it for
    pure template ports. A red gate passed through is a High finding
    (`test-failures-never-out-of-scope`).

12. **Config-schema lint coverage (`lint:config`).** Phase 5 deliberately carried `lint-config`
    on its section tasks; Phase 6 restores it. Confirm the section YAMLs (and the post-type
    config) were actually schema-validated, not just nominally gated. The `lint:config` block
    pass globs `themes/*/resources/views/blocks`, which does NOT reach the classic theme's
    top-level `blocks/` tree — so verify EITHER skt-6-1 extended the `package.json` block-pass
    glob to include `site/web/app/themes/fieldwork-classic/blocks` (recorded as a deviation, the
    preferred fix) OR the section-task evaluators hand-validated each section YAML against a
    known-valid Sage section YAML. A section-config tree that was silently unvalidated (glob not
    extended AND no hand-validation) is a Medium finding — it is the exact Phase-5-flagged gap
    this phase was meant to close. Confirm the post-type pass reached
    `fieldwork-classic/config/post-types/main.yaml` (its glob does match).

## Lesson alignment

Run the three-step lesson-alignment verification (prescribed vs self-reported vs deliverable
evidence) for each task:
- **skt-6-1** prescribes `section-callsites-must-mirror-reconciliations-recursive-descent`,
  `discovery-first-scope-expansion-vs-phase-boundary-deferral`,
  `bundle-rebuild-precondition-for-typescript-regressions`, and
  `live-user-reproductions-belong-to-agent-browser-not-playwright` — verify each is evidenced in
  the loop shape, the in-scope fixes, any bundle rebuild, and the browser-gate tool.
- **skt-6-2 … skt-6-5** each prescribe `cross-source-schema-parity` — verify the parity table is
  present and the classic templates' field access matches the shapes it claims to have mirrored
  from the Sage twins + verified against the React components.
skt-6-review's own `lessons` array is empty — note that and do not invent alignment findings for
the review task itself.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria. Note
that the next spec-designated trigger is the full-spec review at close (`skt-review-full`), which
depends on this review.
