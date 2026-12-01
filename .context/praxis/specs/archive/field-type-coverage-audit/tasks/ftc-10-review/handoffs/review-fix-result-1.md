# Review-Fix Result — ftc-10-review (Phase 10)

## Scope (Resolved from Human-Decision Handoff)

Per `handoffs/human-decision-result-1.md` (Timestamp: 2026-05-28T14:15:00Z):

- **Decision 1 — Code Findings: SKIP_ALL** — both M1 (ftc-7-1 absent from Pass 1 predecessor-claims enumeration in `tasks/ftc-10-1/handoffs/generator-result-1.md`) and L1 (`tab` row YAML/Kitchen-sink symbol asymmetry in `.context/praxis/diagrams/architecture/field-type-coverage.md`) absorbed as process observation only. **No code fixes applied. The coverage table and the generator handoff are NOT modified by this review-fix.**
- **Decision 2 — Lessons: APPROVE all three actions** — L1 Action 1 (sharpen `two-pass-acceptance-audit` weight 3) applied as written; L2 Action 2 (no weight change for `audit-procedure-as-template-deliverable` weight 4) recorded only; L3 Action 3 (carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson to next compact-lessons cycle) recorded only.
- **Decision 3 — Template Catalogue: APPROVE both recommendations** — T1 (R1 defer `templates/generator/audit-closure.md` catalogue extraction to second occurrence) recorded only; T2 (R2 carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson authoring — same scope as L3) recorded only.

Scope reduced to a single lesson-sharpening edit. NO code changes. NO task-deliverable fixes. NO new templates authored. NO new lessons authored inline.

## Findings Out of Scope per Human Decision

| Finding | Severity | Reason for Skip |
|---|---|---|
| M1 — `ftc-7-1` scope absent from Pass 1 predecessor-claims enumeration in `tasks/ftc-10-1/handoffs/generator-result-1.md` (Pass 1 enumerated ftc-5-1, ftc-6-1, ftc-7.5-1, ftc-8-1, ftc-8-2; ftc-7-1 surfaced only in Pass 2 + Deviations; deliverable correctness unaffected because ftc-7-1's dropdown UX fix has no coverage-table column) | Medium | Human: "skip — absorb as process observation only" |
| L1 — `tab` row uses inconsistent symbols for intentional-absence cells (YAML location = `N/A (intentional; control-plane internal)`; Kitchen-sink = `❌ (intentional — control-plane internal, ...)`); both are defensible under the Column Glossary but the asymmetry is worth noting | Low | Human: "skip — absorb as process observation only" |

Note: the prevention-shape underlying M1 IS captured in the L1 Action 1 lesson sharpening below (the `two-pass-acceptance-audit` lesson body now explicitly names the partial-application failure mode and the prevention rule). The historical M1 occurrence in `generator-result-1.md` remains unamended; future closure-phase tasks benefit from the sharpened lesson without retroactively touching the Phase 10 historical artefact. L1's asymmetry is left in the coverage table as-is per human decision — the inline annotations on the `tab` row already resolve the ambiguity at the reader level.

## Remediations Applied

### Section 2 — Lesson Updates (APPROVED)

**Action 1 — Sharpen `two-pass-acceptance-audit` (weight 3) with explicit "enumerate every predecessor scope in Pass 1, including scopes without table columns" guidance.**

- **Files**:
  - `/data/projects/wp-component-editor/.context/praxis/lessons/two-pass-acceptance-audit.md` (detail file extended with new "Pass 1 scope clarification" paragraph naming the partial-application failure mode and the Phase 10 worked example)
  - `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` (index summary extended with the same Pass 1 scope clarification in one-liner shape, citing ftc-10-review M1)
- **Category**: lessons-update
- **Edit shape — detail file**: Inserted a new paragraph immediately after the existing "What we learned" paragraph and before the "Origin story" paragraph. The new paragraph: (a) opens with "**Pass 1 scope clarification (ftc-10-review M1, 2026-05-28)**" so the addition is dated and traceable to its origin review; (b) states the rule as "Pass 1 enumerates every predecessor scope named in the briefing prose, including scopes whose verification is not a cell-flip in the deliverable"; (c) names the discipline framing ("enumerate claims before opening source files, not enumerate cells before flipping them"); (d) records the worked example (Phase 10 enumerated ftc-5-1 / ftc-6-1 / ftc-7.5-1 / ftc-8-1 / ftc-8-2 in Pass 1 and omitted ftc-7-1 because ftc-7-1 has no coverage-table column; ftc-7-1's verification still ran in Pass 2 but the structural two-pass separation collapsed for that scope); (e) names the prevention ("drive enumeration from the predecessor-briefing prose's complete predecessor list, not from the deliverable's cell-flip targets").
- **Edit shape — index summary**: Extended the existing one-liner with the same Pass 1 scope clarification compressed to one-liner shape. The extended summary preserves the original "When acceptance-criteria is prescribed for a markdown/YAML deliverable..." framing and appends "Pass 1 scope clarification (ftc-10-review M1): Pass 1 enumerates EVERY predecessor scope named in the briefing prose, including scopes whose verification is not a cell-flip in the deliverable (e.g., dropdown UX fixes that affect no table column). The discipline is to enumerate claims before opening source files, not to enumerate cells before flipping them; a claim lacking a corresponding cell still gets a Pass 1 entry plus a Pass 2 verification, otherwise the two-pass separation collapses for that scope (Phase 10 omitted ftc-7-1 from Pass 1 because it had no coverage-table column — ftc-7-1's verification still ran in Pass 2 but the structural separation was lost for that one scope)."
- **No weight change**: Per the review's Section 2 Action 1 rationale ("the sharpening is supported by one instance — sufficient for a body-clarification (which is reversible) but not yet for a weight bump"), the lesson's weight remains 3. The sharpening clarifies an existing established discipline rather than promoting it to a new tier.

**Action 2 — Confirm `audit-procedure-as-template-deliverable` (weight 4) is correctly weighted at 4.**

- **Disposition**: Recorded only. No file edit. Per the human-decision handoff Decision 2 line "L2 (Action 2 — Confirm `audit-procedure-as-template-deliverable` weight 4): Approve — no weight change, recorded".
- **Rationale**: The review's Section 2 Action 2 framing was confirmatory rather than prescriptive — Phase 10 is the fourth concrete application across a different spec (field-type-coverage-audit's coverage-table audit-closure mirrors the eight-section template-level contract the lesson prescribes), and the four-instance precedent (automated-e2e-tests Phase 7 / 7.5 / 7.6 + field-type-coverage-audit Phase 10) supports keeping weight 4. The lesson is functioning as intended.
- **Recorded for next compact-lessons cycle**: when the next compact-lessons cycle reviews this lesson, the Phase 10 application should be cited as the fourth concrete instance (and the first instance outside the automated-e2e-tests spec), strengthening the cross-spec generalisation evidence for the current weight 4 placement.

**Action 3 — Carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson to next compact-lessons cycle.**

- **Disposition**: Recorded only. No file edit. Per the human-decision handoff Decision 2 line "L3 (Action 3 — Carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson for next compact-lessons cycle): Approve — carry-forward note recorded for next compact-lessons cycle".
- **Rationale**: Phase 10's verification-recipes path stale-reference (`src/components/FieldRenderer.tsx` rather than `src/components/fields/FieldRenderer.tsx`) is the third concrete instance of the static-context-staleness pattern across three consecutive phases of `field-type-coverage-audit`:
  - **Phase 8 instance** (ftc-8-review Section 2 Action 3): recipe-file shape briefings stale + fixture-instance-registration briefing drift.
  - **Phase 9 instance** (ftc-9-review Section 2 Action 4): `predecessor-output.md` "No edits to committed fixtures" / "No new fixtures" scope-statement drift after in-conversation amendment.
  - **Phase 10 instance** (this review's Section 2 Action 3): verification-recipes file path `src/components/FieldRenderer.tsx` (incorrect) vs `src/components/fields/FieldRenderer.tsx` (live); the generator's `rg` failed, `Glob` resolved the correct path immediately, one extra tool call cost.
- **Recommended for next compact-lessons cycle**: when the lesson is authored, the author should cite all three concrete instances and frame the prevention shape as **reference, don't duplicate; reflect runtime amendments back into the static context**. The discipline generalises across shape-drift (Phase 8), scope-drift (Phase 9), and path-drift (Phase 10) under the same root pattern: a static context file's claim about a canonical source (shape, scope, or path) goes stale at runtime; the runtime read recovers correctness, but the static context itself silently misleads future readers until rewalked or re-anchored.
- **No lesson-file edit at this review-fix step**: per the deferred-authoring discipline established in ftc-8-review and ftc-9-review, multi-instance lessons accumulate citation evidence across review-fix handoffs and land as a single authored lesson at the next compact-lessons cycle rather than at the review-fix step that surfaces each new instance.

### Section 3 — Template Catalogue Updates (APPROVED)

**T1 (R1 priority: low) — Defer `templates/generator/audit-closure.md` catalogue extraction to second occurrence.**

- **Disposition**: Recorded only. No file edit. No new template authored. Per the human-decision handoff Decision 3 line "T1 (R1 — Defer `templates/generator/audit-closure.md` catalogue addition to second occurrence): Approve — defer, no template added now".
- **Rationale**: Phase 10 of field-type-coverage-audit is the first occurrence in praxis history of the markdown-only audit-closure shape (a closure phase that re-walks a Phase-1 baseline table; confirms later phases closed the ❌ cells; produces a final-state coverage diagram with explicit intentional-absence annotations + changelog frontmatter + closure-prose update). The task-creation-result for ftc-10-1 explicitly anticipated this deferral discipline: *"If a future spec runs a similar closure phase... the create-next-tasks skill could surface 'audit-closure' as a generator-template proposal."* A single instance is insufficient signal for catalogue codification — the shape might be unique to this spec, or the next spec's closure phase might exhibit enough variation that a single template would be too rigid.
- **Recorded for future create-next-tasks discovery**: the shape is documented in this review (Section 3 R1 of `.context/praxis/specs/field-type-coverage-audit/reviews/phase-10-review.md`) and in the ftc-10-1 task-creation-result handoff. A future create-next-tasks invocation discovering a second closure-phase candidate should find this precedent via the standard cross-spec discovery (grep template-catalogue-recommendations across review reports + handoffs), assess catalogue-worthiness at that point, and either extract the template variant or document a second deferral with cross-instance evidence.

**T2 (R2 priority: medium) — Carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson authoring (same scope as L3).**

- **Disposition**: Recorded only. No file edit. Per the human-decision handoff Decision 3 line "T2 (R2 — Carry forward queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson authoring): Approve — same scope as L3".
- **Rationale**: T2 / R2 is a duplicate of L3 / Action 3 — both name the same queued lesson authoring deferred to the next compact-lessons cycle. The review report's Section 3 R2 cites the same three-phase pattern (Phase 8 + Phase 9 + Phase 10) as the Section 2 Action 3 carry-forward. The unified disposition reduces the carry-forward to a single tracked item across the lessons and template-catalogue channels.
- **Cross-reference**: see Action 3 above for the three concrete instances, the prevention-shape framing, and the next-compact-lessons-cycle authoring guidance. No separate template-side carry-forward is required; the lesson body when authored will codify the discipline and serve as the canonical prevention-shape reference for both the lessons-index and template-catalogue surfaces.

## Validation Pass After Remediation

All edits are to markdown files under `.context/praxis/lessons/`. None touch `.ts`, `.tsx`, `.php`, `.css`, `.yaml` (other than `lessons/index.yaml`), or any build- or runtime-affecting surface. Per the review-fix prompt's "What You Do NOT Do" guidance ("Do not run validation commands beyond what is needed to verify a targeted fix (typically `Read` against the changed file is enough)"), the mechanical validation chain was NOT re-run at this review-fix step — the deliverable is markdown-only and the spec's `validations` array is `[]` per the markdown-only deliverable contract.

| Check | Status | Notes |
|---|---|---|
| All | N/A — markdown-only | Phase 10's `validations` array is `[]`. Per `templates/handoff/review-fix-result.md` shape, this is a permissible "N/A — markdown-only" outcome. The targeted-fix verification was a `Read` of the changed file (`two-pass-acceptance-audit.md`) confirming the new paragraph landed correctly and the existing structure is unbroken. |

The structural anchor at the test-failures-never-out-of-scope (weight 5) discipline: no tests were skipped, no gates were bypassed — there were simply no mechanical gates prescribed for this markdown-only edit. The discipline is honoured trivially.

## Cleanup Invariant Confirmation

No fixture mounts, no mu-plugin installs, no transient files — this review-fix is markdown-only across two files. The cleanup invariant is trivially satisfied.

Modified files (only these two; no other surface touched):

- `.context/praxis/lessons/two-pass-acceptance-audit.md` (detail file extended with Pass 1 scope clarification paragraph)
- `.context/praxis/lessons/index.yaml` (one-liner summary extended with same Pass 1 scope clarification)

No new files created. No files deleted. No source code, fixture, mu-plugin, configuration, or schema files touched. The coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`) and the addition-surface diagram (`.context/praxis/diagrams/architecture/field-type-addition-surface.md`) are untouched per Decision 1 SKIP_ALL. The Phase 10 generator handoff (`tasks/ftc-10-1/handoffs/generator-result-1.md`) is untouched per Decision 1 SKIP_ALL for M1.

## Carry-Forward to Phase 999 (`ftc-review-full`) and Next compact-lessons Cycle

**Phase 999 (`ftc-review-full`) — carry-forward**: None directly attributable to this review-fix. The full-spec review will independently audit all 10 phases; the sharpened `two-pass-acceptance-audit` lesson body is now available to the full-spec review's framing if Phase 999 re-applies the two-pass audit discipline at full-spec scope (the lesson's prescription scope explicitly includes "Phase or full-spec reviews of any task whose acceptance-criteria application warrants re-verification at review level"). The two skipped code findings (M1, L1) are documented in this review's "Findings Out of Scope per Human Decision" table and in the phase-10-review.md Section 1 — Phase 999's reviewer can reference both surfaces if a full-spec retrospective on Phase 10 closure quality is in scope.

**Next compact-lessons cycle — carry-forward (queued lesson authoring)**: One lesson now has three-instance cross-phase evidence and is ready for authoring at the next compact-lessons cycle:

- `recipe-file-staleness-vs-runtime-read-canonical-source` (queued from ftc-8-review + ftc-9-review + this ftc-10-review)
  - **Phase 8 instance**: recipe-file shape briefings stale + fixture-instance-registration briefing drift.
  - **Phase 9 instance**: `predecessor-output.md` scope-statement drift after in-conversation amendment.
  - **Phase 10 instance**: verification-recipes file path `src/components/FieldRenderer.tsx` (incorrect) vs `src/components/fields/FieldRenderer.tsx` (live).
  - **Prevention shape**: reference, don't duplicate; reflect runtime amendments back into the static context. Generalises across shape-drift, scope-drift, and path-drift under the same root pattern.

**Future create-next-tasks discovery — carry-forward**: The `audit-closure` template variant shape (Recommendation R1) is documented at the phase-10-review.md Section 3 R1 surface; a future closure-phase task creator should find this precedent if discovery turns up a second closure-phase candidate. Trigger: second occurrence of the markdown-only audit-closure shape in any spec.

## Summary

Phase 10 review-fix executed cleanly within the human-decision scope. Both code-side findings (M1, L1) skipped per Decision 1 SKIP_ALL — the prevention-shape for M1 is captured in the L1 Action 1 lesson sharpening. The single Lesson Action 1 sharpening applied (`two-pass-acceptance-audit` weight 3, detail file + index summary both extended with the Pass 1 scope clarification paragraph). Two lesson outcomes recorded only (L2 confirmation of `audit-procedure-as-template-deliverable` weight 4; L3 carry-forward of queued `recipe-file-staleness-vs-runtime-read-canonical-source`). Two template-catalogue outcomes recorded only (T1 deferral of `templates/generator/audit-closure.md` to second occurrence; T2 same-scope carry-forward as L3).

Two files modified. No new files. No files deleted. No source code, fixture, mu-plugin, or runtime surface touched. The deliverable's markdown-only contract is preserved. The cleanup invariant is trivially satisfied. The validation chain is "N/A — markdown-only" per the spec's `validations: []` contract.

Iteration: 1. Next step: documentation.
