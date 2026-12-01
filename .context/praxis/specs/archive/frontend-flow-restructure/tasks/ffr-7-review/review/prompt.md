# Phase 7 Review — init route rework (ffr-7-review)

You are conducting the single-phase review of **Phase 7** of the `frontend-flow-restructure`
spec. This prompt **adapts `.context/praxis/templates/review/phase-review.md`** — read that
template in full and follow it as the governing contract. It defines your methodology
(Context Loading Procedure, analysis dimensions, task-design assessment, process
observations, template-evolution analysis, lesson-alignment verification, severity
categories, the recommendation decision) and, critically, the **report shape you must
produce**: the four pre-spine headers (`## Summary`, `## Changes Overview`,
`## Validation Results`, `## What's Good`) followed by the non-negotiable three-section
spine —

- `## Section 1: Code Findings` (Critical / High / Medium / Low, `C1`/`H1`/`M1`/`L1`)
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`)
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`)

— then the Phase-7-specific appendix (below), then `## Recommendation`. Do not re-derive or
re-state that shape here; the base template owns it. This prompt adds only the Phase-7
focus areas and the one appendix the spine does not surface.

Spec: `frontend-flow-restructure`. Spec path:
`.context/praxis/specs/frontend-flow-restructure`. Phase: 7 (init Route Rework). The phase
contains one implementation task, **ffr-7-1**.

## Phase 7 focus areas (layer these onto the base methodology)

Phase 7's deliverable is a rework of `.frameworks/frontend/routes/init/SKILL.md` plus
comment-only reciprocal drift-guard touches on the real Astro playground infra files and
the deletion of the inert `playground/vite.config.ts`. The load-bearing risk is **silent
drift between the SKILL's inline infra mirrors and the real committed files** — a fresh
adopter running `/frontend init` must get a working Astro playground, not a stale scaffold.
Prioritise, when you reach the corresponding base-template steps:

- **Mirror-parity is the phase's central contract** (lesson `inline-embedded-infra-copy-
  drifts-without-a-seed-directory`, weight 2). Do not trust the ffr-7-1 evaluator's
  recorded pass — re-run the parity diffs yourself (see the appendix). A functional
  divergence between any inline mirror and its real source is a High finding (it ships a
  fresh adopter a broken scaffold).
- **Generated-artefact discipline** (lesson `schema-generation-invariant`, weight 3):
  confirm the reworked SKILL instructs regeneration of `playground/dist/index.html` via
  `design:build`/`design:nav` (never hand-edit) under the build-then-serve model, and does
  not reintroduce a hand-edited-artefact path.
- **Altitude scaffold correctness**: confirm Step 2 creates the empty `pages/`/`sections/`/
  `elements/` collection folders (flat `wireframes/`/`library/` retired) consistent with
  `.frameworks/frontend/references/composition-model.md`, and that init does NOT create the
  per-instance subfolders (those stay runtime-created by content-hierarchy/wireframe/design).
- **Frontmatter override**: the `description` rewrite was authorised (substrate changed);
  confirm `name`/`argument-hint`/`user-invocable`/`model: sonnet`/`effort: max` were
  preserved verbatim. This is an approved deviation, not a finding — but a rewrite that
  dropped or altered a preserved core field IS a finding.
- **Surgical-diff scope-containment**: confirm the `init/SKILL.md` diff touches only the
  sections `tasks/ffr-7-1/generator/sections-to-touch.md` lists as to-touch, and that the
  Step-1 idempotence logic and subject/target resolution were preserved (only the carved-
  out refusal-message path tokens updated).
- **Real-file touches are comment/deletion only**: confirm no executable-logic hunk landed
  in `astro.config.mjs`, the nav generator's functions, the CSS rules, or `package.json`
  beyond the `design:*` keys — the only real-file changes are drift-guard headers, the two
  coordination-note token flips, and the `vite.config.ts` deletion.
- **Assumption Validation Log**: no AVL row is scoped to Phase 7 (A1–A6 close in earlier
  phases). Confirm the ffr-7-1 doc step recorded the explicit "no row closes this phase"
  disposition rather than a false absence claim — an unrecorded disposition is a Medium
  finding per the base template's AVL dimension.

The **open-coordination-note sweep** (base template Context Loading step 9) is especially
load-bearing this phase: ffr-7-1 was supposed to CLOSE two standing `(open)` notes in
`scripts/generate-playground-nav.mjs`. Confirm both are now `(closed: ffr-7-1 …)` with
faithful origin descriptions, and that no other open note across the spec's progress
sessions was left un-dispositioned.

## Phase 7-Specific Appendix (after Section 3, before `## Recommendation`)

Add ONE appendix under a `## Phase 7-Specific Analyses` header — do not let it compete with
or subordinate the spine:

**Appendix A — Mirror-Parity Re-Audit & Coordination-Note Closure Verification.**
Independently (not trusting the ffr-7-1 evaluator's recorded diffs) verify:

1. **Mirror-parity table.** For each shared-infra inline mirror in the reworked
   `init/SKILL.md` (`astro.config.mjs`, `playground.css`, `determinism.css`,
   `generate-playground-nav.mjs`, `.gitignore`, `PlaceholderCard.astro`, and the per-target
   `.astro` placeholder), extract the inline body and diff it against the real committed
   source per `tasks/ffr-7-1/generator/mirror-parity-anchors.md` § "Diff commands".
   Present a table (Mirror | Real source | Body match? | Drift-guard reciprocal both ways? |
   Verdict). The permitted divergences are exactly the reciprocal drift-guard header, the
   two spec-internal coordination-note blocks (nav generator), and the documented
   tokens-CSS path genericisation (playground.css). Any other functional divergence is a
   High finding routed to Section 1.
2. **Drift-guard reciprocity.** Confirm the three real files that lacked drift-guards
   (`astro.config.mjs`, `PlaceholderCard.astro`, `.gitignore`) gained reciprocal ones, that
   `PlaceholderCard.astro`'s sits inside the `---` frontmatter fence (not a rendering HTML
   comment), and that `playground/vite.config.ts` was deleted.
3. **Coordination-note closures.** Confirm the two `(open)` notes in the nav generator are
   now `(closed: ffr-7-1 …)`; run the Carry-Forward Integrity Check (the closed line's
   origin tag `[ffr-1-2]`/`[ffr-7-1]` and drift description are faithful to the origin
   session, and `rg` of the named file confirms the drift the note describes) — a
   paraphrased/mis-tagged closure is a Medium finding (ffr-3-review M1 was exactly this
   failure shape on this note family).
4. **Fresh-adopter buildability (static reasoning).** Confirm by reading — not by running
   `/frontend init` — that a fresh adopter laying down the mirror set (the `.astro`
   placeholder + `PlaceholderCard.astro` + `astro.config.mjs` + `playground.css` +
   `determinism.css` + nav generator + `.gitignore` + the four `design:*` keys + the
   `astro`/`@tailwindcss/vite` install) would obtain a buildable Astro playground. Note any
   gap (a missing dependency, an unresolvable relative import, a `src/pages/` underscore-
   prefix routing hazard) as a finding.

Record each sub-audit's command and verdict so the audit is replayable.

## Output

Save the report to `.context/praxis/specs/frontend-flow-restructure/reviews/phase-7-review.md`
per the base template's Output Format. End with `## Recommendation: APPROVE |
REQUEST_CHANGES | BLOCK`. Write a process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`. Do not run `git commit`.
