# Review — ds-4-review: Phase 4 (screenshot manifest + capture)

You are conducting the single-phase code review for Phase 4 of the `docs-site` spec. Follow
`.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read
it in full and produce the report exactly to its structure. This prompt supplies the placeholder
substitutions, the Phase-4-specific focus areas, and one phase-specific appendix; it does NOT restate the
base template's methodology or output format (doing so would compete with the template the reviewer
already follows).

## Placeholder substitutions

- `{{spec_name}}` = `docs-site`
- `{{phase_number}}` = `4`
- `{{phase_title}}` = `Screenshot manifest + capture`
- `{{spec_path}}` = `.context/praxis/specs/docs-site`
- Save the report to `.context/praxis/specs/docs-site/reviews/phase-4-review.md` (or
  `phase-4-re-review.md` if a prior Phase 4 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the
sub-headers inside Sections 2 and 3. The Phase-4 focus areas below are NOT spine peers — each folds into
Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if
lesson- or template-flavoured. Phase 4 DOES warrant one phase-specific appendix
(Capture-Reproducibility Verification) — place it after Section 3 and before the final
`## Recommendation`, per the base template's Phase-Specific Adaptation guidance.

When you fill the base template's `## Validation Results` section, reshape it to Phase 4's gates: a
`browser` row for ds-4-2 (verified from the recorded evidence — see the appendix), and a note that ds-4-1
carries no mechanical gate (a markdown/YAML manifest + recipe, `validations: []`). Mark the base
template's Type-check / Lint / Tests / Build rows N/A, and mark `docs-build` / `docs-test` N/A for this
phase — no built page imports the manifest or the PNGs yet, so the docs build does not exercise them. Do
not emit irrelevant PASS/FAIL rows.

## Tasks in scope

ds-4-1 (the screenshot `manifest.yaml` — the two-way capture index — and the reproducible `RECIPE.md`)
and ds-4-2 (the first capture pass against both showcase stacks: the PNG set under
`docs-site/src/assets/screenshots/` plus the `validation-evidence.md` road-test log). Load their
task-creation-result handoffs, generator/evaluator/documentation handoffs, ds-4-2's validation-evidence
log, progress sessions, manifests, and process reflections per the base template's Context Loading
Procedure, and run the open-coordination-note sweep (`COORDINATION-NOTE (open)` across the spec's
progress sessions) — ds-4-2 may have emitted deferred-capture notes.

ds-4-2 depends on ds-4-1 (it consumes the manifest as its capture list); confirm ds-4-2 captured against
ds-4-1's **actual** manifest entries and recipes, and that any recipe discrepancy the capture surfaced
was recorded for ds-4-1 reconciliation rather than silently applied.

## Phase-4-specific focus areas (fold into the spine)

Validate these against the authored files and the handoffs; each becomes a Section 1 finding at the
appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Manifest schema + two-way index completeness (ds-4-1).** Confirm `manifest.yaml` parses and every
   record carries all six fields — `id`, `description`, `source{url,viewport,selector,reducedMotion}`,
   `path`, `consumedBy`. The `consumedBy` field is what makes the manifest a two-way index (a shot traces
   to the pages it breaks on a global reshoot — the spec's drift-resistance thesis). Confirm every draft
   capture family from `plans/docs-site/plan.md` §6 is represented (editor states, nesting, field UX,
   lost values, source view, undo/redo, live preview, Config Editor admin UI, premium admin surfaces,
   frontend render) and that the three confirmed premium surfaces (Section Usage, Mass Migration, Global
   Sections) each have an entry. A missing family or a record missing a `source`/`path` field is a High
   finding (unreproducible or untracked shot).

2. **Recipe reproducibility (ds-4-1).** Confirm `RECIPE.md` leads with the two load-bearing
   reproducibility guards — the determinism rule (`set media reduced-motion` FIRST) and the absolute-path
   / `--full`-before-path screenshot discipline (repo-relative and `--full-page` both fail silently) —
   plus `snapshot -i` / `-s` scoping, one-stack-at-a-time, and how to add a manifest record. A recipe
   missing either load-bearing guard is a High finding; both silent-failure modes have bitten this
   project before.

3. **Every manifest entry resolves to a present, non-empty image (ds-4-2) — the phase's completeness
   contract.** This is the spec's acceptance criterion ("the screenshot manifest is complete and every
   capture is reproducible from its recorded recipe"). Reconcile the manifest against the on-disk PNGs
   **both ways**, independent of the generator's own count: every manifest `id` → a present, non-empty PNG
   at its recorded `path` (or an explicitly deferred-and-logged entry), and every emitted PNG → a manifest
   entry. See the appendix for the mechanical reconciliation. A manifest entry with neither a file nor a
   deferral note is a High finding; an orphan image is a Medium finding.

4. **Deferred shots logged, not silently omitted.** Any manifest entry not captured this pass must appear
   as a deferral (with a reason + what a top-up needs) in ds-4-2's evidence/handoff AND as a
   `COORDINATION-NOTE (open)` carry-forward. Disposition each open note: accept it as a ds-9-1 top-up
   carry-forward, or flag it if a planned family was dropped with no deferral note (a High finding — the
   plan's "log any shot deferred rather than silently omitting it" rule).

5. **Capture discipline evidence (ds-4-2).** Confirm the validation-evidence log records
   `set media reduced-motion` set BEFORE navigation/interaction for the captures, the recorded viewport,
   and absolute output paths. A capture with no reduced-motion evidence is a High finding
   (non-deterministic shot); "would capture" prose rather than recorded real captures is a High finding
   (the browser gate requires the captures actually fired).

6. **agent-browser, not Playwright (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`,
   prescribed on ds-4-2).** Confirm the captures were produced via agent-browser and that NO Playwright
   spec was authored in ds-4-2 (`git` shows no new `*.spec.ts` under a tests tree for this task). A
   Playwright spec for a live-site capture is a High finding (wrong tool).

7. **Fixture isolation (lesson `fixture-isolation-for-round-trip-tests`, browser-path clause).** Demo
   content is seeded via the idempotent DB importer (marked `_sek_demo_content`) — that is expected. But
   confirm NO committed showcase-theme fixture was edited to stage a shot
   (`site/web/app/themes/starterkit-classic/**`, `.../starterkit/**`); if one was touched, confirm it was
   hand-reverted. A committed-and-unreverted fixture edit via the capture path is a Critical finding
   (fixture corruption).

8. **Premium is a product-tier label only.** Sweep ds-4-2's evidence log + ds-4-1's manifest/recipe for
   tier-mechanics leakage in the descriptions/prose (the images depict premium surfaces; the prose must
   not explain build flags/profiles, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or
   a licensing layer):
   ```
   cd /data/projects/wp-component-editor/ && rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' docs-site/src/assets/screenshots/ .context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md; echo "SWEEP_DONE exit=$?"
   ```
   A clean zero-match prints `SWEEP_DONE exit=1`. Any leak is a High finding (spec Requirements).

9. **Placement guardrail.** Confirm the manifest and PNGs live under `docs-site/src/assets/screenshots/`,
   OUTSIDE the routed `docs-site/src/content/docs/` collection (imported assets, not routed pages). Assets
   inside routed content space is a Medium finding.

## Lesson alignment

For ds-4-2 (prescribed `live-user-reproductions-belong-to-agent-browser-not-playwright`), run the
three-step lesson-alignment verification (prescribed vs self-reported in the generator handoff/progress
narrative vs code evidence — captures via agent-browser, no Playwright spec present). ds-4-1 has no
prescribed lessons; note whether `test-failures-never-out-of-scope` was load-bearing (the YAML-parse
gate). In Section 2, consider whether any Phase-4 pattern is worth a new lesson or catalogue note —
candidates: the manifest-two-way-index-as-drift-resistance discipline, or the
capture-evidence-verified-not-re-run shape for a PNG-asset deliverable. Recommend only if it will recur;
"None" is a valid Section 2 outcome but the section still appears.

## Assumption Validation Log

Phase 4 produces no dedicated AVL row closure. The first capture pass exercises the entire docker +
agent-browser recipe end to end (spec §How We'll Learn), but that learning is not tracked as an AVL row:
A1 is ds-3-1's (Confirmed), A2/A3/A5 are other-phase concerns, and **A4** ("Getting-started reproduces
against `starterkit-classic` with no hidden prerequisites") is the getting-started reproduction owned by
ds-5-1, NOT this phase. Confirm ds-4-2's documentation did not overclaim A4 from a capture pass — an A4
transition credited to Phase 4 would be a Medium finding (wrong owner). Record the AVL as reviewed with no
row changes for Phase 4.

## Section 3 — Template Catalogue note

ds-4-2's evaluator is this spec's first use of `evaluator/prompt-markdown-with-browser-roadtest.md`
adapted from its SKILL-edit origin to a PNG-asset capture deliverable (Phase Br reconciling the manifest
two ways against on-disk images, VERIFY-not-re-run). Assess in Section 3 whether that adaptation worked as
intended (did the evidence-verification + two-way reconciliation catch what a plain evaluator would miss?)
and whether the adaptation is worth a catalogue note for future capture/asset-producing tasks — useful
catalogue-evolution signal.

## Phase 4-Specific Analyses — Appendix: Capture-Reproducibility Verification

After Section 3 and before the final `## Recommendation`, add one appendix that operationalises the
phase's load-bearing verification surface (the capture manifest ↔ the on-disk images), verified
independently at review time. This is EVIDENCE + on-disk verification, NOT live re-capture — docker and
agent-browser are not assumed available at review time, and the phase's evaluator discipline (VERIFY, do
not re-run) carries here.

**Appendix A — Capture-Reproducibility Verification.** Record, with commands shown and PASS/FAIL per line:
- **Manifest parses + record completeness**: parse `manifest.yaml`; confirm every record has the six
  fields (spot-check reproduced from focus area 1).
- **Two-way reconciliation**: `ls -l docs-site/src/assets/screenshots/*.png` vs the manifest `id`/`path`
  set — every manifest entry → a present, non-empty PNG (or a logged deferral); every PNG → a manifest
  entry. Non-empty means non-zero file size (a silent `--full-page`/repo-relative failure leaves no file).
- **Determinism evidence**: spot-check the validation-evidence log shows `set media reduced-motion` before
  a sample of captures, and the recorded recipe (url/viewport/selector) matches the manifest `source` for
  that `id`.
- **Deferred-shot disposition**: list any `COORDINATION-NOTE (open)` deferrals and their disposition.
Close the appendix by confirming `git status` shows only the expected new PNGs + bookkeeping (no committed
fixture edits, no Playwright spec). Keep it a compact appendix — it does not compete with the spine.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
