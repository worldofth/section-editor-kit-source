# Review Prompt — sba-8-review: Phase 8 (Brand Verification and Write-Back)

You are conducting the Phase 8 boundary review for spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`. This is the LAST phase review before the full-spec review (`sba-review-full`).

## Base Template — Read It First, In Full

Read `.context/praxis/templates/review/phase-review.md` now, in full. It owns the review's structure and is authoritative for everything structural: the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the severity-prefix numbering scheme (`C1`/`H1`/`M1`/`L1` — never `F-1, F-2`), the sub-header enforcement inside Sections 2 and 3, the context-loading procedure, the analysis dimensions, the Task Design Assessment, Process Observations, Template Evolution Analysis, and the Lesson Alignment Verification. This prompt does not restate those contracts — it layers the Phase 8 specifics. Where they overlap, the template wins on structure and this prompt wins on what to examine.

Output goes to `.context/praxis/specs/sek-brand-application/reviews/phase-8-review.md` (or `phase-8-re-review.md` when a previous phase-8 report exists — follow the template's re-review procedure).

## Phase 8 Orientation

Phase 8 has two implementation tasks plus this review. Together they close the spec: sba-8-1 answers the brand's open questions live and writes the answers back into the brand files; sba-8-2 proves the spec is mechanically complete. This phase's distinctive properties are (1) a mid-task MAKER human gate in sba-8-1 (brand write-backs applied only after sign-off) and (2) sba-8-2's role as the spec's mechanical exit proof (zero-grep dry + full gate set green + A1–A8 terminal).

- **sba-8-1 (live-render brand review)**: an agent-browser screenshot pass producing `.context/praxis/specs/sek-brand-application/brand-verification.md` with four verdicts — temperature-coordinate reading (A6, app-scoped + partial), amber-by-absence (A7, the I6 tripwire), the field-edge verdict against the four distilled principles, and a one-primary-per-surface audit. It PROPOSED brand-file write-backs; a maker gate (its `human-decision` step) approved a set; a `write-back` step applied exactly that set to `syntheses/system.md` "Tensions held" and `system/index.md` "Held tensions". Its five-step pipeline (generator → evaluator → human-decision → write-back → documentation) is a hybrid — read ALL five prompts and all five handoffs, including `human-decision-result.md` and `write-back-result.md`.
- **sba-8-2 (closure audit)**: re-ran the zero-grep sweep (ledger command of record, reconciled) and the full validation gate set, producing `closure-audit.md`; its documentation step wrote the A1–A8 final statuses and the Phase 8 phases-table row into `spec.md`.

Beyond the template's context-loading procedure, also read:

- `.context/praxis/specs/sek-brand-application/brand-verification.md` and `closure-audit.md` — the two deliverables.
- `.context/brand/subjects/wp-component-editor/system/index.md` (the four distilled principles under "Visual direction", the spectra positions incl. cool→warm 40–45, and "Held tensions") and `.context/brand/subjects/wp-component-editor/syntheses/system.md` ("Tensions held") — the write-back targets; you verify the applied edits against the maker decision.
- `.context/praxis/specs/sek-brand-application/spec.md` — the Assumption Validation Log (A1–A8; A6/A7 are Phase 8's rows) and the Acceptance Criteria (the spec's closure contract), and the Implementation Phases table (the Phase 8 row).
- sba-8-1's committed screenshots under `tasks/sba-8-1/handoffs/screenshots/` — you re-judge the verdicts against these, you do not rubber-stamp sba-8-1's evaluator.
- Each task's `handoffs/` (latest iterations), including sba-8-1's `human-decision-result.md` (the maker's verbatim per-write-back verdicts) and `write-back-result.md` (what was applied).

## Phase-Specific Focus Areas

Layer these onto the template's standard analysis dimensions. Findings route into the spine per the template's rules; the mechanical verifications live in the appendices below.

1. **Brand write-back correctness.** The edits that landed in `system.md`/`index.md` match the maker's recorded decision exactly — no unapproved passage changed, every approved/modified passage carries the agreed text, every declined passage is byte-unchanged. tokens.json must be untouched this phase (its provenance landed in sba-4-1). A verdict the maker confirmed as "no change needed" must have produced NO edit.
2. **Verdict integrity (independent re-judgement).** Re-judge the four sba-8-1 verdicts against the committed screenshots and the brand sources — do not re-read sba-8-1's evaluator and concur. The temperature reading must be stated app-scoped and partial (not over-claimed as a global verdict); the amber check must be a genuine resolved-by-absence or a fired-tripwire finding; the four-principles verdicts must be defensible from the screenshots shown.
3. **Maker-gate audit trail.** The human-decision handoff records the maker's verdicts verbatim; the write-back applied exactly that set; the hand-forwarded Phase 7 observations (blocking `cannotSaveAlert`, `scopeHandleErrorMessage` idiom) were surfaced at the gate and closed in the audit trail rather than dropped.
4. **Closure completeness.** The zero-grep re-sweep is dry AND reconciled (inventory-independent, per-form disposition), the full gate set is green, A1–A8 are ALL terminal in `spec.md` (no row left Pending), the Phase 8 phases-table row is flipped, and every acceptance criterion is met with a real evidence pointer.
5. **Scope containment.** sba-8-1 touched only `brand-verification.md` + screenshots + the approved brand edits; sba-8-2 touched only `closure-audit.md` + the spec.md status writes. No code, test, or fixture changed in either task. A stray edit is a finding.

Honour the template's assumption-log dimension: A6 and A7 close this phase (via sba-8-1) and A1–A8 reach terminal state (via sba-8-2). Verify neither task over-claimed — in particular the acceptance criterion "brand write-backs applied with maker sign-off" is met only if the maker actually signed off (approved edits OR explicitly confirmed no-change); a "criterion met" claim without the maker gate is an over-claim finding.

## Phase 8-Specific Analyses

Per the base template's Phase-Specific Adaptation rules, these four appendices go under `## Phase 8-Specific Analyses`, AFTER Section 3 and BEFORE the final `## Recommendation`. They operationalise the focus areas; they do not compete with the spine.

### Appendix A — Brand Write-Back Verification + Verdict Re-Judgement

Read `system.md` "Tensions held" and `index.md` "Held tensions" at HEAD, and `git diff <phase-8 commit range> -- .context/brand/` for the applied edits. Reconcile each applied edit against sba-8-1's `human-decision-result.md`: approved-as-written / modified-to-agreed-text / declined-so-unchanged. Any brand edit with no matching maker approval is a finding (a functional regression on the brand contract). Then re-judge the four verdicts: Read the committed screenshots and record, per verdict, your independent read (Satisfied/Not-satisfied for the four principles; your own temperature reading against 40–45; your own amber scan) with one line of reasoning each. A taste disagreement is not a finding; a verdict unsupported by the evidence shown, or an over-claimed (non-partial) temperature verdict, is.

### Appendix B — Maker-Gate Audit Trail

Confirm: (1) `human-decision-result.md` records the maker's per-write-back verdicts verbatim; (2) `write-back-result.md` applied exactly that set and nothing else (cross-check its `git diff --stat` against the approved list); (3) the Phase 7 hand-forwards (blocking `cannotSaveAlert`, the `scopeHandleErrorMessage` idiom maker-call) appear in `brand-verification.md`'s Out-of-scope observations and in the Phase 8 progress sessions, closed rather than dropped. A dropped hand-forward is a finding (it was a named failure mode in prior phases).

### Appendix C — Closure Completeness

Independently reproduce the closure claims (or verify them against sba-8-2's evaluator handoff where re-running is prohibitive): the zero-grep sweep is dry with every hit in a sanctioned class (lockfile / immutable audit record / keep-forever host-path), the sweep was RECONCILED not just run (inventory-independent enumeration present in `closure-audit.md`), A1–A8 are all terminal in the current `spec.md` (Read it — a row still at `Pending` is a finding), the Phase 8 phases-table row is flipped, and each acceptance criterion carries a real evidence pointer. Confirm sba-8-2 did not edit any code and the spec.md AVL/phases edits actually landed (not merely narrated).

### Appendix D — Phase-Exit Gate Set

The spec's Testing Strategy requires the full gate set green at every phase exit; for Phase 8 this is largely sba-8-2's job, so this appendix CONFIRMS sba-8-2's closure held rather than re-deriving it from scratch. Run each gate (or verify from sba-8-2's evaluator handoff and spot-run the cheap ones), capturing exit codes via the logfile-and-`$?` discipline, and record a table (gate | command | result | notes):

| Gate | Command |
|---|---|
| Type-check | `npm run type-check` |
| Lint | `npm run lint` |
| Vitest | `npm run test --` |
| Build free / premium | `npm run build:free` / `npm run build:premium` |
| PHPUnit (both suites) | `make test` — Docker preflight first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`) |
| CLI suite | `cd cli && npm test` |
| Config lint | `npm run lint:config` and `npm run lint:config:field-types` |
| Schema / token freshness | `npm run check:schema` / `npm run check:tokens` |
| Playwright | Fresh builds first, then each non-setup project individually: `npx playwright test --project=<name> --output=test-results/sba-8-review-<name>` (read `playwright.config.ts` for the canonical project names). |

Any red gate is fail-eligible per `test-failures-never-out-of-scope` (weight 5) — "baseline" is not an absolution; a red gate routes to REQUEST_CHANGES or BLOCK, never a pass-with-caveats. A red gate here also means sba-8-2's closure claim was wrong, which is itself a finding.

## Section 2 / Section 3 Leads (candidates to assess, not conclusions to copy)

For Section 2: this phase produced two disciplines worth assessing against the evidence — the **in-task human-gated write-back** shape (an audit that proposes edits, a maker gate, a post-gate write-back step; assess whether it worked cleanly and whether it is lesson- or catalogue-flavoured) and the **live-render-as-assumption-instrument** pattern (A6/A7 closed by a browser pass rather than a deterministic gate). Both are single-instance here. For Section 3: the standing prior Skips hold (the `evaluator/agent-browser-visual.md` variant and the mapping-table note were SKIPPED at the Phase 5 gate; the `generator/voice-rewrite.md` note was below threshold at Phase 7) — do not re-recommend without materially new evidence, and acknowledge the prior Skip if you do. Fresh candidate: an `audit-with-human-gated-write-back` pipeline shape (sba-8-1's five-step hybrid) — ONE instance, below the codification threshold; a catalogue-note-level mention at most unless you judge recurrence certain (the marketing-framework spec is the plausible source). Treat all as leads to evaluate against the evidence.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale. Note explicitly whether the spec is closure-ready for `sba-review-full` and `sba-final`. Remember the standing rule: after you return, the orchestrator presents your findings at the human-decision gate and WAITS — do not pre-apply any fix, including trivial ones.
