# Review — ds-7-review: Phase 7 (Editing, content-editor track)

You are conducting a single-phase code review of **Phase 7** of the `docs-site` spec: the
Editing content-editor-track content (five MDX pages) that documents composing a page from
sections, editing field values and conditional visibility, undo/redo + the source (JSON) view +
the section clipboard, working with lost values (Inactive Fields), and live preview. Produce a
review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template in
full at runtime and follow its methodology, Context Loading Procedure, Analysis Dimensions,
Task Design Assessment, Process Observations, Template Evolution Analysis, severity scheme, and
Output Format. This prompt adds the **Phase-7-specific focus** and **one phase-specific
appendix** on top of that template — it does not restate the base template's structure.

## The Three-Section Spine — carry it verbatim

The base template's output scaffold is the contract. Preserve, in order, the four pre-spine
headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the
three equally-prominent sections:

1. **Section 1 — Code Findings** (severity C/H/M/L)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Section 2 keeps its two sub-headers; Section 3 keeps its four. Do NOT flatten the spine into a
numbered list, and do NOT subordinate Section 2/3 to Section 1. The Phase-7 focus areas below
are Section 1 subsections/findings, not spine peers.

Note on this prompt's own headings: some `##` headers in THIS prompt (e.g. "Scope of this
phase", "Phase-7-specific focus", "Lesson Alignment", "Open coordination-note sweep") are
prompt-side instructions to you, NOT headers to emit in the report — route their content into the
report per the instructions, do not echo them as peers of the three sections. The report's
top-level headers are exactly those the base template's Output Format scaffold prescribes: the
four pre-spine headers (including `## Validation Results`), the three Sections, the `## Phase
7-Specific Analyses` appendix header, and `## Recommendation`. (Where a prompt heading below
names a genuine report header — `## Validation Results`, `## Phase 7-Specific Analyses` — that is
the report header to emit, not a prompt-only instruction.)

## Scope of this phase

Phase 7 has one implementation task (ds-7-1) and this review (ds-7-review). ds-7-1 authored five
MDX pages over ds-2-1's stubs, IN PLACE: `editing/{composing-pages, editing-values,
history-and-clipboard, lost-values, live-preview}.mdx`. The pages document the editor's
observable behaviour, grounded in the live React-app source under `src/`. There are NO generated
fragments in the editor track (contrast Phase 6) and NO live agent-browser walkthrough gate
(contrast Phase 5) — the single gate is `docs-build`.

**Prose-only decision that governs the whole track** (human-confirmed at task creation): no
authored content page in this docs site embeds a screenshot; the tree is prose-first with
cross-links, and `core-concepts/lost-values.mdx` documents the Inactive Fields subject with no
image. ds-7-1 matches that convention — prose only, no embedded PNGs. Editor-track screenshot
wiring, including the ds-4-2 shot `editor-inactive-fields-panel` that was **deferred and never
captured**, is re-carried to the ds-9-1 consistency/top-up sweep. Judge the pages against that
decision: prose-only is correct here; an embedded screenshot breaks the convention, and a
reference to the deferred `editor-inactive-fields-panel.png` is a build-or-asset defect.

## Validation Results — reshape to Phase 7's gates

Populate the `## Validation Results` table with Phase-7-relevant rows:

- **docs-build** — run `cd docs-site && npm run build` (redirect to a logfile, read `$?`
  directly). PASS/FAIL. The five content pages must build; frontmatter validation and
  internal-link/MDX compile run here.
- **Prose-only / no deferred-PNG reference** — `rg -n '!\[|astro:assets|\.png'
  docs-site/src/content/docs/editing/; echo "img-sweep-exit=$?"` (self-signalling: `rg` exits 1
  = no matches = PASS; exit 0 = an image embed to inspect — the regex anchors on image syntax
  only, not the bare word "Image") and confirm no page references
  `editor-inactive-fields-panel.png`. PASS/FAIL.
- **Type-check / Lint / Tests / Build** (root suites) — N/A (no source touched this phase).
  **docs-test** — N/A (no generator unit surface added this phase). There is no
  generated-fragment-integrity row this phase — the editor track consumes no `_generated`
  fragments.

## Phase-7-specific focus (layer as Section 1 subsections / findings)

Assess and route each into Section 1 (as findings when they fail, or as confirmations in the
analysis prose). Spot-check the prose against the live source; do not rewrite.

- **Content accuracy vs source** (the load-bearing dimension):
  - `composing-pages.mdx` vs `src/components/ComponentList.tsx` + `ComponentCard.tsx` — accordion
    section list; reorder is drag-WITHIN-a-level (a `DndContext` per level, no cross-level drag);
    duplicate/remove + the remove-confirm dialog; nesting recurses. Material inaccuracy is Medium.
  - `editing-values.mdx` vs `src/hooks/useFieldVisibility.ts` — conditional visibility is a
    `showWhen` field subscribing to a sibling field's value; the page documents the editor-facing
    effect and links the config shape to the dev track. Wrong visibility semantics is Medium.
  - `history-and-clipboard.mdx` vs `src/lib/historyManager.ts` + `SourceView.tsx` +
    `clipboardApi.ts`/`ClipboardTab.tsx` — undo/redo with the 500 ms coalescing window (rapid
    same-field edits collapse to one step; section ops do not coalesce); the source (JSON) view is
    READ-only; the section clipboard copies/pastes a section, capped at 50. A wrong cap, a wrong
    coalescing claim, or calling the source view editable is Medium.
  - `lost-values.mdx` vs `src/components/InactiveFieldsPanel.tsx` + `sectionsDataLayer.ts` — the
    Inactive Fields panel lists lost values; re-adding a field restores its value on next mount;
    the delete-an-inactive-value control exists (`removeSectionLostValueWithPatches`,
    Ctrl-Z-restorable). Wrong recovery/delete claim is Medium.
  - `live-preview.mdx` vs `src/components/PreviewPanel.tsx` + `README.md` §"Live Preview" — the
    split-pane preview updates as you edit; `$sekAttr` keeps it faithful; **it is FREE, opt-in per
    post type via `preview: true`**. Mis-tiering live preview as premium, or omitting the
    free/opt-in fact, is a Medium finding.
- **Prose-only discipline** (load-bearing): no page embeds a screenshot (`![]()`, `astro:assets`,
  or a `.png` reference); an embedded image is a Medium finding, and a reference to the
  deferred/never-captured `editor-inactive-fields-panel.png` is a High finding (it can only mean a
  broken build or a broken asset link).
- **Cross-link integrity**: `lost-values.mdx` cross-links to `/core-concepts/lost-values/` and
  complements it rather than duplicating the concept; internal links are absolute trailing-slash
  slugs and resolve. A wholesale concept duplication is Low; a broken link would have failed
  docs-build.
- **Premium tier-label discipline** (only if a premium surface is mentioned): the editor track is
  free, so a Premium badge should be rare or absent; if present it badges product tier only via
  the existing `Premium.astro`. Any exposition of build flags, feature-flag groups, gating
  mechanics, cross-plugin wiring, or the licensing layer is a High finding.
- **Field-type count**: no page may cite README's stale "32" as a live count; a verified snapshot
  ("43 at the time of writing") or a pointer to the generated catalogue is required. A bare stale
  number is a Medium finding.
- **Author-in-place discipline**: pages keep ds-2-1's `title`(quoted)+`description` frontmatter
  with no added sidebar/order/template keys, no re-slug, and `astro.config.mjs`, other parts'
  stubs, and all `src/` source are untouched (scope containment — check `git diff --name-status`
  across the phase range; a `src/` edit is a High finding).
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block, not a live
  comment.

## Lesson Alignment (Section 2 input)

ds-7-review has no prescribed lessons of its own. Verify ds-7-1's two prescribed lessons against
the git diff + the built content:

- `spec-assumption-verification` (weight 3) — editor-behaviour claims are grounded in live `src/`
  source (historyManager.ts, ComponentList.tsx, useFieldVisibility.ts, SourceView.tsx,
  clipboardApi.ts, InactiveFieldsPanel.tsx, PreviewPanel.tsx, README), not remembered facts or the
  stale README "32".
- `test-failures-never-out-of-scope` (weight 5) — docs-build is green; no red gate was passed
  through.
- Note: `schema-generation-invariant` is NOT expected this phase (no `_generated` fragments in the
  editor track). Do not flag its absence as a finding.

## Open coordination-note sweep

Per the base template's Context Loading step 9, `rg -n 'COORDINATION-NOTE \(open\)'` across the
spec's progress sessions and task handoffs. Disposition each open note to closure
(resolved-in-phase / route as a finding / re-carry explicitly). In particular, confirm the ds-7-1
documentation step emitted the **unconditional** carry-forward note routing editor-track
screenshot wiring — and specifically the deferred `editor-inactive-fields-panel` shot — to ds-9-1.
Its absence is a Medium finding (the carry-forward is standing scope, not a runtime deferral, so
it must be recorded even on a clean ds-7-1 run). Also confirm the pre-existing open ds-4-2 notes
(the two deferred shots; the ~17 wp-admin PHP-deprecation-banner production re-shoot; the
usage-index empty-data gap) are correctly re-carried to ds-9-1, not treated as Phase-7 gaps.

## Phase 7-Specific Analyses (appendix — after Section 3, before Recommendation)

Add exactly one appendix under a `## Phase 7-Specific Analyses` header:

### Appendix A — Editor-Track Accuracy & Screenshot-Deferral Verification

Produce a table (Contract | Present? | Evidence — file/citation | Verdict) covering:

- **Each of the five pages grounded in its source**: one row per page (composing-pages /
  editing-values / history-and-clipboard / lost-values / live-preview), citing the `src/` file the
  key behaviour claim was verified against and whether it matches. Material drift is Medium.
- **Live preview is FREE**: `live-preview.mdx` states live preview ships in the free build and is
  opt-in per post type via `preview: true`, grounded in `README.md` §"Live Preview". Mis-tiering
  or omission is Medium.
- **Prose-only / no embedded screenshots**: `rg` over `docs-site/src/content/docs/editing/` finds
  no image embed, and no page references `editor-inactive-fields-panel.png`. An embedded image is
  Medium; a reference to the deferred PNG is **High**.
- **Screenshot carry-forward recorded**: the ds-7-1 documentation step's unconditional
  `COORDINATION-NOTE (open): [ds-7-1 → ds-9-1]` routing editor-track screenshot wiring + the
  deferred inactive-fields shot to ds-9-1 is present. Absence is Medium.

Note: ds-7-1 closes no AVL row by design (a content phase over already-built editor behaviour and
already-authored concept pages). If ds-7-1's documentation step noted supporting evidence without
forcing an AVL row to Confirmed, that is correct. An AVL row overclaimed to Confirmed by ds-7-1 is
a Medium finding (the fix is a `spec.md` edit).

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the base
template.

## Output

Save the report to `.context/praxis/specs/docs-site/reviews/phase-7-review.md` (or
`phase-7-re-review.md` if a prior report exists — this is then a re-review; scope the diff to
remediation commits per the base template). Write the review-result handoff.
