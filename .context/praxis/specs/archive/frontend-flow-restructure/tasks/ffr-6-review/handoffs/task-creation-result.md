# Task Creation Result — ffr-6-review

## Task overview

- **ID / title**: ffr-6-review — "Phase 6 review — design route rework"
- **Phase**: 6 (design Route Rework)
- **Dependencies**: ffr-6-1 (design route rework), ffr-6-2 (adversarial-pre-read update)
- **What it accomplishes**: The phase-boundary review gate for Phase 6. It reviews both implementation tasks (ffr-6-1 and ffr-6-2) against the load-bearing dimension — Astro-render-migration correctness across four axes (render primitive / input / pin-write / rendered-half naming) — plus the inverse-of-Phase-5 check that the design apparatus was PRESERVED, the browser road-test evidence, ffr-6-2's producer-consumer reconciliation, boundary integrity, the bidirectional-loop acceptance criterion, and lesson alignment. It uses the review pipeline (review → human-decision → review-fix → documentation).

## Template catalogue patterns referenced

- **Review**: `templates/review/phase-review.md` via a thin adapter (mirrors ffr-3-review / ffr-4-review / ffr-5-review). Points the reviewer at the base template for the full methodology and the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations), layering Phase-6-specific focus areas on top. **No phase-specific appendix** (mirrors ffr-4-review / ffr-5-review's deliberate omission) — a single-route rework has no per-key or per-source matrix; the four-source `index.html`→`.astro` reconciliation is a bounded prose-parity check that lives as a Section 1 focus area.
- **human-decision**: `templates/review/human-decision.md` — three sequential gates; Decision 1 carries the Astro-render-migration-correctness verdict (the four-axis scope check + apparatus-preserved + road-test + boundary integrity) rather than a parity verdict.
- **review-fix**: `templates/review/review-fix.md` — carries the Phase-6 boundary discipline (fixes stay in design/SKILL.md, adversarial-pre-read.md, routes.md, and the rendered-half PROSE of the two templates + library (its rendered-half naming wherever it appears); never a schema key, never library's read-location, never init/wireframe/content-hierarchy/composition-model/specs-Data-Models). Does not re-run the browser road-test.
- **documentation**: `templates/documentation/review.md` (review-pipeline shape).

## Validations rationale

`validations: []` — review tasks run no mechanical validation of their own; the reviewer runs the validation commands the base template prescribes (e.g. `npm run test` as a no-source-regression guard) as part of its methodology, not as task-level `validations`. Correct for a review task.

## Prompt design choices

- **Both implementation tasks are in scope.** Unlike ffr-5-review (a single implementation task), Phase 6 has two — ffr-6-1 (the load-bearing route rework) and ffr-6-2 (the reviewer-prompt contract update). The review prompt reads both tasks' handoffs and both deliverables, and names ffr-6-2's producer-consumer reconciliation against ffr-6-1's handover as a distinct focus area (the qfb-5-review M1/L1 drift shape).
- **The four migration axes are the load-bearing spine of Decision 1.** The review prompt gives each axis a concrete grep and a severity, so the reviewer produces a crisp per-axis verdict rather than a vague "looks migrated." The rendered-half reconciliation carries a two-part check: zero `index.html` residue across all four sources AND the eight schema keys untouched (a Critical if a key changed) — guarding both directions of the prose-vs-keys boundary.
- **Full-apparatus preservation is stated as the explicit inverse of Phase 5's omission check** — wireframe OMITS floor/motion/budget/adversarial; design RETAINS them. A dropped apparatus is a High/BLOCK finding, so a reviewer does not mistake the migration for a licence to strip design down to wireframe's lighter shape.
- **The three-section spine is preserved verbatim** per the base template's structural contract, so the human-decision step's three gates each have content to populate. The review prompt explicitly forbids a phase-specific appendix and a flat numbered list, per the known review-prompt-structural-drift failure mode.

## Predecessor deviations

- **ffr-6-1** settles several plan-deferred decisions as pre-approved deviations (frontmatter rewrite, reuse-vs-heavier Astro conventions, altitude pin-write path, the four-source rendered-half reconciliation). The review confirms each landed as recorded rather than as a silent scope expansion, and that the reconciliation touched prose only (keys locked).
- **ffr-6-2** is expected to land with no deviations (a low-latitude targeted contract update); the review confirms its input contract matches ffr-6-1's reworked handover cell-for-cell.

## Post-authoring review fixes (ffr-6 task-authoring review)

The phase-authoring review's "fix all" pass touched ffr-6-review in two places: (1) the review prompt gained an explicit coordination-note-sweep focus area confirming ffr-6-1 opened the new `[ffr-6-1]` → ffr-8-1 note (library reads `library/{pin-id}/` while design writes altitude `design/` folders) and closed its two `[ffr-5-1]`/`[ffr-3-1]` notes, alongside the standing notes; (2) the documentation prompt's `current_phase` instruction was corrected from "set to 6" to "set to 7" (the phase of the recomputed `next_task` ffr-7-1, per the live index convention where `current_phase` equals the phase of `next_task`), and its open-note list now carries the new `[ffr-6-1]` → ffr-8-1 note.

## Concerns and risks

- **Two-task scope.** The review must not let ffr-6-2's small update hide behind ffr-6-1's large rework — the producer-consumer reconciliation between them is exactly where drift hides (the reviewer prompt names it explicitly).
- **Parity-vs-keys boundary.** The rendered-half reconciliation touched Phase-3-locked template files. The review's Critical-on-any-key-change check plus the zero-`index.html`-residue grep guard both directions; a reviewer must confirm the templates changed ONLY their rendered-half prose.
- **Browser road-test verification, not re-run.** The reviewer verifies ffr-6-1's recorded road-test evidence (build + serve + floor/motion on built output + determinism + altitude-pin/`render-link` round-trip + cleanup) and does NOT re-run agent-browser — a dispatched reviewer has restricted browser permissions.
- **Next-phase routing.** On APPROVE, Phase 7 (`ffr-7-1`) is next — its deps `[ffr-1-review, ffr-3-review]` are already satisfied and it does NOT depend on Phase 6, so it becomes the next pending task by phase-then-position. The documentation prompt states this so the doc step recomputes `next_task` correctly.
