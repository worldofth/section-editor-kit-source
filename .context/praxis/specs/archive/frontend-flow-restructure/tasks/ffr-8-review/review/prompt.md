# Phase 8 Review — support routes: library + sitemap (ffr-8-review)

You are conducting the single-phase review of **Phase 8** of the `frontend-flow-restructure`
spec. This prompt **adapts `.context/praxis/templates/review/phase-review.md`** — read that
template in full and follow it as the governing contract. It defines your methodology (Context
Loading Procedure, analysis dimensions, task-design assessment, process observations,
template-evolution analysis, lesson-alignment verification, severity categories, the
recommendation decision) and, critically, the **report shape you must produce**: the four
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`,
`## What's Good`) followed by the non-negotiable three-section spine —

- `## Section 1: Code Findings` (Critical / High / Medium / Low, `C1`/`H1`/`M1`/`L1`)
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`)
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`)

— then the Phase-8-specific appendix (below), then `## Recommendation`. Do not re-derive or
re-state that shape here; the base template owns it. This prompt adds only the Phase-8 focus
areas and the one appendix the spine does not surface.

Spec: `frontend-flow-restructure`. Spec path:
`.context/praxis/specs/frontend-flow-restructure`. Phase: 8 (Support Routes — library + sitemap).
The phase contains two implementation tasks, **ffr-8-1** (library graph-aware, v1) and
**ffr-8-2** (sitemap page-id → altitude `pages/{page}/` keying).

## Phase 8 focus areas (layer these onto the base methodology)

Phase 8's deliverables are two markdown route-SKILL touch-ups: `library/SKILL.md` reworked to
read the altitude-keyed graph pins `design` now writes (closing the `[ffr-6-1] → ffr-8-1` gap),
surface the reference mechanism at v1, and log the rich-browse deferral; and `sitemap/SKILL.md`
touched up so its `page` id keys the altitude `pages/{page}/` directories, plus a stale
flat-folder fix. The load-bearing risks are a **broken producer/consumer read path** (library's
read glob not matching design's write path, so pins stay undiscoverable) and a **drifted parity
source** (an over-broad edit to `library/SKILL.md` Element 3's byte-symmetric eight-key schema
block). Prioritise, when you reach the corresponding base-template steps:

- **Producer/consumer read-path parity is the phase's central contract** (see Appendix A). Do
  NOT trust the ffr-8-1 evaluator's recorded pass — independently confirm that library's reworked
  glob (`pages|sections|elements /design/*/meta.yaml`) mirrors the altitude write path
  `design/SKILL.md` produces (`pages|sections|elements /{instance}/design/{pin-id}/`). A read
  path that cannot discover design's pins is a High finding — the phase's whole point is that
  library can now see them.
- **Schema-block preservation** (`cross-source-schema-parity`, weight 5): `library/SKILL.md` is
  the sixth byte-symmetric parity source. Independently confirm the eight-key Element 3 block
  (`page` / `altitude` / `variant-basis` / `interactivity-flags` / `provenance` /
  `budget-profile` / `child-references` / `render-link`, the anchor-split paragraph, the
  hyphenation paragraph) is byte-unchanged by ffr-8-1 — the only permitted Element 3 edit was the
  read-LOCATION sentence. A drift in any key definition is a High finding (it breaks the
  six-source parity `ffr-3-review` certified).
- **Reference-mechanism v1 + deferral discipline**: confirm library surfaces the reference
  mechanism (`child-references` composition edges) as v1 grounding without over-reaching into a
  navigable graph-browse UI, and that the rich browse-across-altitudes deferral is logged durably
  in the SKILL — this is the statement AVL A5 is closed against.
- **Sitemap page-id keying + consistency**: confirm Element 4 now binds the `page` id to the
  altitude `pages/{page}/` directory (unifying the sitemap entry, the altitude directory, and the
  pin `meta.yaml` `page` field), that the framing is consistent with library's altitude
  vocabulary, that the existing "stable slug, not a display title" / `sitemap-ref` cross-reference
  guidance and the Element 4 file-shape schema are preserved, and that the Pre-init Refusal stale
  `wireframes/`/`library/` flat-folder reference was reconciled to the altitude structure.
- **Surgical-diff scope-containment**: confirm both diffs touch only the sections their
  sections-to-touch files list, that neither task changed frontmatter (both are no-override
  tasks — library and sitemap keep their nature), and that `routes.md` was NOT edited by ffr-8-2
  (its stale init-entry is legitimately carried forward as a coordination note).
- **Assumption Validation Log**: A5 is the Phase-8-scoped row. Confirm ffr-8-1's doc step closed
  it to `Confirmed` with grounded evidence (the read-location reconciliation + deferral log), not
  a false or overclaimed status; confirm ffr-8-2 correctly recorded "no row closes this phase". An
  unrecorded or overclaimed disposition is a Medium finding per the base template's AVL dimension.

The **open-coordination-note sweep** (base template Context Loading step 9) is load-bearing this
phase: ffr-8-1 was supposed to CLOSE the standing `[ffr-6-1]` note in `library/SKILL.md`, and
ffr-8-2 legitimately OPENS a new `[ffr-8-2]` note for the `routes.md` init-entry drift deferred to
Phase 9. Confirm the `[ffr-6-1]` note now reads `(closed: ffr-8-1 …)` with a faithful origin
description, that the `[ffr-8-2]` note is validly open (the named file `routes.md` actually
carries the drift — run the Carry-Forward Integrity Check grep), and that no other note across the
spec's progress sessions was left un-dispositioned.

## Phase 8-Specific Appendix (after Section 3, before `## Recommendation`)

Add ONE appendix under a `## Phase 8-Specific Analyses` header — do not let it compete with or
subordinate the spine:

**Appendix A — Producer/Consumer Read-Path Parity & Schema-Block Preservation Re-Audit.**
Independently (not trusting the ffr-8-1 / ffr-8-2 evaluators' recorded results) verify:

1. **Read-path parity table.** Extract library's reworked pin-read glob(s) from the live
   `library/SKILL.md` and design's altitude write path from the live `design/SKILL.md`. Present a
   table (Altitude collection | design writes | library reads | Discoverable?). Confirm the read
   glob for each of `pages/` / `sections/` / `elements/` mirrors design's write path so a pin
   `design` writes is a pin `library` finds. A mismatch is a High finding routed to Section 1.
2. **Schema-block preservation.** Run `git diff .frameworks/frontend/routes/library/SKILL.md` (or
   `git show` the ffr-8-1 wave commit) and confirm no diff hunk lands on Element 3's eight key
   definitions, the anchor-split paragraph, or the hyphenation paragraph — only the read-LOCATION
   sentence changed. Optionally cross-grep `child-references`/`render-link` spellings against
   `pin-meta.yaml` to confirm zero drift. A key-definition hunk is a High finding.
3. **Reference-mechanism v1 + deferral log.** Confirm library names the composition edges as v1
   grounding without a navigable graph-browse UI, and quote the durable deferral statement from
   the SKILL that AVL A5 is closed against.
4. **Sitemap keying + stale-ref fix.** Confirm Element 4 binds the `page` id to the altitude
   `pages/{page}/` directory (`rg -n -F 'pages/{page}' sitemap/SKILL.md`), that the file-shape
   schema is unchanged, and that the Pre-init Refusal `wireframes/`/`library/` flat-folder text
   was reconciled (`rg -n -F 'wireframes/ and library/' sitemap/SKILL.md` returns zero live hits).
5. **Coordination-note & AVL verification.** Confirm the `[ffr-6-1]` note reads
   `(closed: ffr-8-1 …)` with a faithful origin description; run the Carry-Forward Integrity Check
   on the `[ffr-8-2]` `routes.md` note (grep `routes.md` — the named file must carry the drift the
   note describes); confirm `routes.md` was NOT edited this phase; and confirm AVL A5 reads
   `Confirmed` with grounded (not overclaimed) evidence and ffr-8-2 recorded a truthful
   "no row closes this phase" disposition.

Record each sub-audit's command and verdict so the audit is replayable. A mis-tagged or
paraphrased coordination-note closure is a Medium finding (ffr-3-review M1 was exactly this
failure shape on a note family in this spec).

## Output

Save the report to
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-8-review.md` per the base
template's Output Format. End with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Write
a process reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`. Do not run `git commit`.
