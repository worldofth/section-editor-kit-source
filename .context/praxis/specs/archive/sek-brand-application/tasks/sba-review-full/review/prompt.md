# Full-Spec Review — sek-brand-application (closure review)

You are conducting a holistic full-spec review of the `sek-brand-application` spec. Spec path:
`.context/praxis/specs/sek-brand-application/`. All eight implementation phases are complete and each has
been individually phase-reviewed (`reviews/phase-1-review.md` through `reviews/phase-8-review.md` all
exist, plus two phase-1 re-review documents from that phase's three-iteration arc). This is the closure
review: assess the spec as a coherent whole — end-to-end consistency, cross-phase drift, spec fidelity,
and whether the spec's central promises held — then produce a structured review report as the handoff
artifact. Save it to `.context/praxis/specs/sek-brand-application/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. Read that template for the full
methodology, the nine holistic analysis dimensions, the severity definitions, and the exact Output Format
scaffold. Do not re-author the report shape from scratch and do not re-state what the base template
already prescribes (severity categories, finding numbering, recommendation values); this prompt adds only
sek-brand-application's closure-specific focus areas.

## What this spec was — read this before analysing

`sek-brand-application` applied the completed SEK / Section Editor Kit brand to the app in one arc across
four workstreams, with a bidirectional brand contract (the app consumes the brand files; the spec hardens
them where they admitted uncertainty). Eight phases:

- **Phase 1 (sba-1-1)** — the rename ledger: a live-grep-verified mapping table for all three legacy
  strata (`wce`, `wpce`, `cf-`), 122 rows after a three-iteration review that authored the
  `enumerate-then-reconcile-for-completeness-contracts` lesson.
- **Phase 2 (sba-2-1/2/3)** — total shim-free rename execution: 126 ledger rows across runtime identity,
  infrastructure/e2e (fresh WordPress installs on both docker sites under `sek` names), and docs prose;
  zero-grep closure. A1 and A5 confirmed here.
- **Phase 3 (sba-3-1/2/3)** — strings extraction: per-feature TS stores (`src/strings/`), per-bundle
  admin-island stores, per-plugin PHP `Strings` consolidation, CLI strings module; byte-identical
  relocation. The phase review caught two unextracted `wp_die()` literals (H1) and a byte deviation (M1);
  the `generator/strings-extraction.md` template was born from this phase.
- **Phase 4 (sba-4-1)** — the token pipeline: `generate:tokens` with CAM16 regeneration, AA-by-construction
  plus a hex contrast gate, tokens.json write-back with provenance (maker-approved 2026-07-11), committed
  `tokens.generated.css` under a freshness test. A8 confirmed (24/32 hexes shifted 1–3 digits; 20/20
  pairings AA).
- **Phase 5 (sba-5-1/2/3/4)** — core editor retheme: `@theme inline` foundation (cream field, Manrope/
  Roboto Mono, 15px body, radius cleanup, dark-mode strip), component remap (lavender focus/selection,
  green pill primary), motion ladder, field-edge treatment. A2 confirmed mechanically. **The phase review's
  human gate approved the code mechanically but REJECTED the theme aesthetically and halted the spec** —
  see the disposition appendix below; this is the spec's most important closure question.
- **Phase 6 (sba-6-1/2)** — admin islands (`.sek-admin` scope wrapper, hex-to-token migration) and PHP
  admin chrome (Bitter titles, screen-gated Google Fonts with paired negative assertions). A3 and A4
  confirmed.
- **Phase 7 (sba-7-1/2)** — voice pass over the stores: violation closure (component→section vocabulary,
  post-type vocabulary, em-dash removal) and expressive-tier rewrite against voice.yaml. The phase review
  caught four value-asserting e2e specs broken by the renames (H1/H2, fixed; the
  `string-rename-breaks-value-asserting-e2e-specs` lesson was born).
- **Phase 8 (sba-8-1/2)** — live-render brand review (18 agent-browser screenshots; maker decision gate;
  brand-file write-backs) and the closure audit (14/14 gates green, zero-grep sweep dry, AVL A1–A8
  terminal). The phase review's REQUEST_CHANGES retoned the `FieldRenderer.tsx:382` amber banner onto the
  SEK muted idiom (M1) and reconciled the brand files' amber passages; A7 closed as Refined.

## The spine and pre-spine headers are non-negotiable

Honour the base template's Output Format verbatim. The report opens with `## Executive Summary`,
`## Changes Overview`, and `## What's Good`, then the three equally prominent spine sections in order —
`## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the holistic sub-analyses the base
template prescribes: End-to-End Data Flow, Cross-Phase Consistency, Completeness Check, Component Boundary
Analysis, Previous Review Integration, Spec Fidelity, Process Observations), `## Section 2: Lesson
Recommendations`, `## Section 3: Template Catalogue Recommendations` (with Task Design Assessment, Manifest
Summary, Cross-Phase Template Usage, Customisation Frequency, Composition Diagram Accuracy, Specific
Recommendations) — followed by `## Phase 999-Specific Analyses` and then the final `## Recommendation`.
Section 2 and Section 3 keep their headings even if a sub-section's content is "none recommended, with
rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

The three sections are the structural contract the downstream `human-decision.md` is built around (three
sequential decision gates, one per section). Do not collapse them into a flat numbered list and do not
route the Phase 999-specific analyses into the spine as top-level peers — they live in the appendix after
Section 3.

## Context loading

Follow the base template's context-loading order over the whole spec: `spec.md` (including the Assumption
Validation Log and the Decisions Register) and `project-plan.md`; `tasks/index.yaml` (all 28 task entries
— statuses, dependencies, `lessons` arrays, `deviations`, and `meta.deviation_tracking`); every
`tasks/{task-id}/handoffs/task-creation-result.md`; `progress/index.yaml` and ALL session `.md` files (the
full arc — 34 sessions at task-creation time); all canonical phase reviews under `reviews/` (including the
phase-1 re-reviews); every task's `manifest.yaml`; every `process-reflection-*.md` across all task handoff
directories; the two spec-level deliverables `rename-ledger.md`, `brand-verification.md`, and
`closure-audit.md`; `lessons/index.yaml` plus the detail files for lessons prescribed across the phases
AND the lessons this spec authored or materially sharpened
(`enumerate-then-reconcile-for-completeness-contracts`, `string-rename-breaks-value-asserting-e2e-specs`,
`negative-enqueue-assertion-discipline`, `playwright-concurrent-dispatch-shared-docker-race`, plus the
weight bumps recorded in the phase reviews); `.context/praxis/config/commands.json`. Read the brand sources the spec wrote
back into: `.context/brand/subjects/wp-component-editor/system/tokens.json` (provenance note),
`syntheses/system.md` and `system/index.md` (the amber / temperature passages sba-8-review reconciled).
Then `git log --oneline` to find the full spec commit range and `git diff [first-spec-commit]~1..HEAD
--name-only` for the complete changed-file set; the diff is very large (a total rename plus a retheme) —
read changed files selectively by risk (brand-consuming CSS/token surfaces, the strings stores, the
handshake and cross-boundary files, the brand files themselves) rather than exhaustively, and say what you
sampled.

Run the validation gates at HEAD and record results — the closure review is the last gate before the spec
leaves `active.yaml`, so a red gate at HEAD is a finding. From `.context/praxis/config/commands.json`: `type-check`,
`lint`, `test`, `build:free`, `build:premium`, `lint-config`, `lint-config-field-types`, `check-schema`,
`check-tokens`, `cli-test`, and `php-test` where Docker is reachable. For Playwright, dispatch the two
projects SEQUENTIALLY, never in parallel (lesson `playwright-concurrent-dispatch-shared-docker-race`:
`global-setup.ts` force-recreates the php_fpm containers, so concurrent dispatches false-red), with
`--output test-results/sba-review-full`; if a dispatch is genuinely infeasible in your environment, verify
from the sba-8-review review-fix validation record and state explicitly that you verified from the record
rather than ran it. Note: the sba-8-review review-fix changed `FieldRenderer.tsx` AFTER sba-8-2's
14/14-gate run, so sba-8-2's record alone does NOT cover HEAD — confirm which gates were re-run at the
review-fix and close any gap yourself.

## sek-brand-application closure focus (layer these onto the spine — do not let them displace it)

Most closure signal for THIS spec lives in Spec Fidelity, Previous Review Integration, and the Phase
999-Specific Analyses appendix. Validate these specifically:

- **The Phase 5 aesthetic rejection and the halt/resume arc.** At the sba-5-review human gate the maker
  approved the phase mechanically but rejected the rendered theme aesthetically, with four concrete
  critiques (surface `#F4F0E9` too warm — the maker hand-tuned `#F7F5F2` as the preferred value; neutral
  hovers should draw on brand hues; semantic tokens should reference primitives via `var()` rather than
  duplicating raw hex; lavender focus borders rejected in favour of greens) and a recorded process
  conclusion: stop the spec, build a frontend-exploration framework, then return and redo the application
  in a new phase. The spec was halted (`next_task: null`) and later resumed; Phases 6–8 executed and
  passed. The closure review must trace how this arc is recorded end-to-end and whether closure is honest
  about it — see appendix item 1. Do not relitigate the aesthetics; audit the disposition.
- **The bidirectional brand contract held.** The spec's Decisions Register promises the brand files remain
  the source of truth and this spec HARDENS them (CAM16 write-back with maker sign-off, temperature
  reading recorded app-scoped/partial, amber note recorded either way). Trace every brand-file edit the
  spec made (`tokens.json` at sba-4-1; the amber passages in `syntheses/system.md` and `system/index.md`
  at sba-8-1/sba-8-review) against a recorded maker decision. A brand-file edit with no matching maker
  approval is a **High** finding; a maker-approved write-back that did not land, likewise.
- **The generative pipeline is still authoritative at HEAD.** `tokens.generated.css` must match a fresh
  `generate:tokens` run (`check:tokens` green), tokens.json's provenance note intact, and no hand-edit
  drift between the brand file and the emitted CSS. Any hand-transcribed value that bypassed the generator
  contradicts `schema-generation-invariant` and is a **High** finding.
- **The strings/voice layer is coherent end to end.** Phase 3 extracted byte-identically; Phase 7 then
  rewrote copy on the stores. Spot-check that no user-facing literal regressed to inline (the stores are
  the single review surface), that the banned-terms/em-dash tripwire stays dry over the stores, and that
  the four e2e specs the sba-7-review fixed still assert the current copy.

## Phase 999-Specific Analyses (appendix after Section 3, before the Recommendation)

Render these under a single `## Phase 999-Specific Analyses` heading. Each is a closure-gate check specific
to this spec; none is a peer of the three spine sections.

1. **Phase-5 aesthetic-rejection disposition.** Walk the trail: the sba-5-review human-decision handoff
   (the four critiques and the halt decision), whatever recorded the resumption, and the state at closure.
   Answer explicitly: (a) is the maker's rejection and redo intent durably recorded somewhere a future
   session will find it (not only inside a task handoff) — e.g. spec.md, the phases table, a follow-on
   spec/plan note; (b) do any of Phases 6–8's deliverables contradict or partially address the four
   critiques (e.g. did any later task change the surface value, hover tokens, token organisation, or focus
   colour), and is that consistency assessed; (c) does the closure record state plainly that the spec
   closes with the theme in a maker-rejected aesthetic state pending the planned redo phase? A closure
   that reads as "brand fully applied, all good" with no trace of the rejection is a **High** finding
   (silent drift over the spec's most consequential human decision). A recorded, honest disposition is a
   PASS — the rejection itself is not a defect and must not be reported as one.

2. **Brand write-back integrity audit.** Reconcile every edit under `.context/brand/` in the spec's commit
   range against the recorded maker decisions (sba-4-1's sign-off, sba-8-1's decision gate, sba-8-review's
   human-decision). Confirm `tokens.json` carries the CAM16 provenance note and has NOT changed since the
   maker-approved write-back; confirm the amber passages read "tripwire fired, then remediated" per the
   sba-8-review reconciliation; confirm the temperature-coordinate write-back stays app-scoped and partial
   (marketing surfaces re-verify later) — an inflated global claim is a finding. An unapproved brand edit
   is **High**.

3. **Dual-Write Retroactive Sweep.** Cross-reference `reviews/` against `tasks/index.yaml`'s `meta.phases`.
   For every non-`999` phase entry (1 through 8), confirm a canonical `reviews/phase-{N}-review.md`
   exists. At task-creation time all eight were present, so the expected disposition is **OK** — but
   re-run the sweep yourself (`for p in 1 2 3 4 5 6 7 8; do test -f reviews/phase-${p}-review.md || echo
   "MISSING: phase-${p}-review.md"; done`), do not take it on trust. A canonical review doc absent while
   its per-task `handoffs/review-result-*.md` exists is a **High** finding. Report the sweep's result
   HERE, in this appendix item only — the base template homes this sweep as §5a under Section 1's
   Previous Review Integration, but for this closure review the appendix is its single home; in the
   Previous Review Integration sub-analysis, reference this appendix item rather than duplicating the
   sweep or its result.

4. **Zero-grep and gate-set closure re-affirmation.** sba-8-2 recorded a dry zero-grep sweep (685-file
   set, all canonical forms reconciled to sanctioned exception classes) and 14/14 gates green; the
   sba-8-review review-fix then changed source. Re-run the zero-grep sweep at HEAD using the exact command
   and exclusion set of record (in `rename-ledger.md` / `closure-audit.md`) and reconcile any hit against
   the sanctioned classes. Record the HEAD gate results per the Running Validation section above. A wet
   sweep or a red gate is a **High** finding (`test-failures-never-out-of-scope`: baseline or not, red is
   red).

5. **Deviation-tracking reconciliation.** `meta.deviation_tracking` reads `current_count: 7` with
   `tasks_with_deviations: [sba-2-1, sba-2-2, sba-2-3, sba-7-1, sba-7-2]`, but a count of
   `budget_counted: true` entries across the task entries at task-creation time was **6** (sba-2-3 ×1,
   sba-7-1 ×3, sba-7-2 ×2). Reconcile: either locate the seventh budget-counted deviation (e.g. an
   orchestrator-level deviation recorded in a session rather than a task entry) and note where it lives,
   or flag the counter as off-by-one (a **Medium** bookkeeping finding for review-fix to correct). Also
   verify the roster: sba-2-1 and sba-2-2 appear in `tasks_with_deviations` while carrying only
   `budget_counted: false` entries — confirm against the meta block's intended semantics (the sba-2-review
   M1 fix set this roster; do not undo an intentional convention, reconcile against it).

6. **AVL closure re-affirmation.** Read `spec.md`'s Assumption Validation Log. Confirm all eight rows
   (A1–A8) read a terminal, non-`Pending` state grounded in the phase that validated them: A1/A5 at Phase
   2, A2 at Phase 5, A3/A4 at Phase 6, A6 at Phase 8 (Confirmed, app-scoped/partial), A7 at Phase 8
   (**Refined** — the canonical label after the sba-8-review L1 fix; a row still reading "Challenged" is a
   finding), A8 at Phase 4. A row still `Pending`/`Assumed` at closure is a **Medium** finding.

7. **Acceptance-criteria closure re-walk.** Walk `spec.md`'s Acceptance Criteria (and the plan's Success
   Criteria). For each, mark MET / PARTIALLY MET / UNMET with concrete evidence from the current tree.
   Treat the criterion "the editor renders the brand" honestly against appendix item 1: mechanically the
   criterion's enumerated properties (cream field, green primary, lavender moments, Manrope, radius
   vocabulary, motion ladder, no dark mode) landed and were browser-verified, but the maker rejected the
   rendered result aesthetically — an honest verdict states both facts rather than a bare MET. An UNMET or
   silently-dropped criterion is a **High** finding.

## Live-regression closure — evidence status

This spec's visual phases (5, 6, 8) were gated by agent-browser against the live docker sites, and the
`live-user-reproductions-belong-to-agent-browser-not-playwright` lesson governed the browser-gate choice.
The last full live pass is sba-8-1's 18-screenshot brand review — which predates the sba-8-review amber
retone of `FieldRenderer.tsx:382`. Check the sba-8-review review-fix handoff for whether the retoned
banner was live-verified (agent-browser or screenshot evidence) after the fix. If it was, record that as
the closure evidence. If it was NOT, note it in the report as a deferred live-verification item for the
human-decision step's Closure-Phase Sidebar to resolve (run a targeted agent-browser spot-check of the
free-tier "field type not available" banner rendering in the SEK muted idiom, waive with rationale, or
block) — do not silently pass it, and do not run a full re-review of all 18 surfaces yourself unless
findings warrant it.

## Output

Save the report to `.context/praxis/specs/sek-brand-application/reviews/full-spec-review.md` (a separate
file from the phase reviews; do not overwrite them). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale — APPROVE if the spec is coherent,
the rejection disposition and brand write-backs are honestly recorded, the AVL is terminal, the sweep is
dry, and the gates are green at HEAD; REQUEST_CHANGES if the appendix checks surface fixable gaps; BLOCK
only for a fundamental problem undermining the spec's goals (e.g. an unapproved brand-file edit or a
closure record that misrepresents the maker's decisions). After writing the report, write a brief process
reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not review content.
