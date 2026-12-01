# Task Creation Result — ffr-8-review

## Task overview

ffr-8-review is the single-phase go/no-go review of Phase 8 (support routes — library + sitemap).
It reviews two markdown route-SKILL touch-ups: `ffr-8-1` (library reworked to read the
altitude-keyed graph pins design now writes, surface the reference mechanism at v1, and log the
rich-browse deferral) and `ffr-8-2` (sitemap page-id → altitude `pages/{page}/` keying plus a
stale flat-folder fix). It exists to confirm the phase's central contract before Phase 9 closure
work begins: that the producer/consumer read path is now whole (library can discover design's
pins), that the byte-symmetric pin-schema parity source in `library/SKILL.md` did not drift during
the read-location edit, that the sitemap page id is bound to the altitude directory structure, and
that the phase's coordination-note and AVL bookkeeping is faithful. On pass, this review advances
`current_phase` to 9.

## Template catalogue patterns referenced

The review prompt adapts `review/phase-review.md`, preserving its non-negotiable three-section
spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue
Recommendations) with the four pre-spine headers, and layering the Phase-8 focus areas on top. The
phase-specific analyses are injected as a single appendix after Section 3 and before the
Recommendation (`## Phase 8-Specific Analyses` → Appendix A — Producer/Consumer Read-Path Parity &
Schema-Block Preservation Re-Audit), following the appendix pattern the base template prescribes
and that ffr-4-review / ffr-7-review demonstrate — never as top-level peers of the spine. The
human-decision prompt adapts `review/human-decision.md` (three sequential gates intact, with the
Appendix A verdicts surfaced alongside Decision 1). The review-fix prompt adapts
`review/review-fix.md` with the scope-already-decided compensation (read the human-decision
handoff, do not re-ask). The documentation prompt adapts `documentation/review.md` (the review
pipeline's context contract), advancing `current_phase` to 9 on pass.

## Validations rationale

`validations: []`. A review task runs no mechanical validations — its deliverable is the review
report. The review methodology itself performs the load-bearing verification: Appendix A's
producer/consumer read-path parity table and schema-block-preservation `git diff` are the phase's
independent re-audit, run without trusting the ffr-8-1 / ffr-8-2 evaluators' recorded passes.

## Prompt design choices

The review prompt is optimised to catch the two failure modes that would make Phase 8 a false
pass. The first is a broken producer/consumer read path — library's glob not mirroring design's
altitude write path, so pins stay undiscoverable even though the schema and the folders are
correct; Appendix A.1 forces an independent read-path parity table extracting both live paths. The
second is a drifted parity source — an over-broad edit to `library/SKILL.md` Element 3's eight-key
schema block during the read-location reconciliation; Appendix A.2 forces an independent
`git diff` confirming only the read-LOCATION sentence changed. The prompt is explicit that the
reviewer must NOT trust the implementation-task evaluators' recorded results, because both risks
are exactly the kind that a passing evaluator can miss if it read the diff too generously. The
prompt also directs the open-coordination-note sweep with specific expectations (the `[ffr-6-1]`
note closed by ffr-8-1; the `[ffr-8-2]` routes.md note validly open and deferred to Phase 9) and
the AVL A5 closure verification, since coordination-note mis-tagging (ffr-3-review M1) and AVL
overclaim/underclaim have both recurred in this spec.

## Concerns and risks

The chief risk is the reviewer treating Phase 8 as trivial because the deliverables are small
markdown touch-ups, and skimming the two load-bearing re-audits. The prompt counters this by
naming the producer/consumer read path and the parity-source preservation as the phase's central
contracts and giving each a concrete, replayable Appendix A sub-audit with commands. A secondary
risk is spine erosion — folding the phase-specific analyses into a flat findings list rather than
the appendix; the prompt preserves the three-section spine verbatim and injects the phase focus as
one clearly-subordinated appendix, following the established ffr-4/ffr-7 pattern. The
human-decision and review-fix prompts carry the standard review-pipeline compensations
(scope-already-decided; conditional review-fix skipped on APPROVE/BLOCK). Overall the risk profile
is low — this is a well-scoped single-phase review of two narrow tasks — and the appendix structure
gives the human a concrete evidence surface at the Decision 1 gate.
