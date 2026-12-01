# Task Creation Result — qfb-4-review

## Task overview

- **ID**: qfb-4-review
- **Title**: Phase 4 review
- **Phase**: 4 (Motion-measurement pass)
- **What it accomplishes**: A phase review of qfb-4-1 (the getAnimations motion-manifest script) and
  qfb-4-2 (the outside-the-envelope route wiring), producing a three-section report that a human
  adjudicates across three sequential decision gates, with an optional review-fix remediation pass. On
  approval the documentation step advances the phase boundary (Phase 4 → 5, next_task `qfb-5-1`).

## Template catalogue patterns referenced

- **review/prompt.md**: adapts `templates/review/phase-review.md` (single-phase). The three-section spine
  is preserved verbatim; Phase-4-specific focus areas are layered onto Section 1's dimensions.
- **review/human-decision.md**: adapts `templates/review/human-decision.md`, three-gate structure intact,
  with a Phase-4 severity note.
- **review/review-fix.md**: adapts `templates/review/review-fix.md`, scope-pre-decided, with the
  determinism-envelope-escape / subprocess / manifest-determinism disciplines foregrounded.
- **documentation/prompt.md**: `templates/documentation/review.md` (review pipeline shape).

## The appendix decision (revised at the Phase-4 review)

**No parity/reality-test appendices — but one discipline-gated behavioural-evidence appendix.** The
first-pass authoring dropped *all* appendices, reasoning that Phase 4 is not a spec-designated review
trigger (correct for the parity/reality-test appendices) — but that conflated "designated trigger" with
"needs an appendix" and missed a discipline-gated one. The Phase-4 review (REQUEST_CHANGES) caught it.

The distinction: qfb-3-review's two appendices (a five-axis reality-test and a four-source parity audit)
were **trigger-gated** — tied to its designated post-Phase-3 A2/A3/A5 trigger and its four-source schema
change. Phase 4 has neither, so those appendices are correctly absent. But `conversational-skill-validation-discipline`
(weight 4) is a three-layer contract whose **Layer 3 is a reviewer reconciliation appendix**, and the
phase-review template carries it as the canonical "Four-Appendix Pattern for Behavioural-Validation
Phases" worked example. That appendix is **discipline-gated** (any behavioural-validation phase),
orthogonal to the review triggers. qfb-4-2 is a behavioural-validation task, so the review now carries a
**single compact `Appendix A — Behavioural-Evidence Reconciliation`** scoped to qfb-4-2 (A.1 quote-source
verbatim, A.2 outside-the-envelope non-empty-inventory proof, A.3 no-auto-dispatch/waits-for-human, A.4
recording-vs-execution drift, A.5 cross-layer parity). qfb-4-1 (code, no behavioural surface) contributes
nothing. The compact single-appendix form is used because the phase has exactly one such task (the
template sanctions fewer appendices for a smaller concern surface). `human-decision.md` surfaces Appendix
A's verdict alongside Decision 1, as qfb-3-review did with its Appendix A. The `phase-review-format-drift`
guidance still holds: the spine is anchored to `phase-review.md`, and the one appendix is added from the
template's own worked example, not pattern-matched from qfb-3-review's parity/reality-test appendices.

## Validations rationale

`[]` — a review task produces a markdown report + metadata edits, not code, so there is no
type-check/lint/test/build gate on the task itself. The review step nonetheless RUNS the spec's
validation commands (`type-check`, `lint`, `test`) as part of its Phase-4 focus (green-gate audit per
`test-failures-never-out-of-scope`), and review-fix re-runs them after any remediation — but those are
audit actions inside the review, not task-level validations.

## Prompt design choices

- The review prompt foregrounds the phase's highest-risk property — the **determinism-envelope escape**
  actually working — and tells the reviewer to confirm it independently (a non-empty `animations`
  inventory on an animated variant is the behavioural proof), mirroring how qfb-2-review was told to
  reality-test borrow-and-flatten independently.
- It carries explicit **authoring-scope notes** so the reviewer does not mis-file deliberate decisions as
  gaps: qfb-4-1's absence of a full-engine-live/deps-pin audit (heuristics re-implemented, not imported),
  qfb-4-2's markdown-only + `[browser]`-road-test shape (the recurring catalogue gap), the optional
  reduced-motion render-proof, and the absence of parity/reality-test appendices.
- Models mirror qfb-2-review / qfb-3-review: review `opus` (pipeline default), review-fix `opus` (explicit
  task-level override so remediation runs at the review tier rather than inheriting the `sonnet`
  `default_model`), documentation `haiku`, human-decision main-thread (no model).

## Concerns and risks

- **Format drift toward qfb-3-review**: the most likely authoring error would be inheriting qfb-3-review's
  *parity/reality-test* appendix structure. Mitigation: the prompt and this record state the
  appendix decision explicitly — no parity/reality-test appendices, one discipline-gated
  behavioural-evidence appendix drawn from the template's own worked example, not from qfb-3-review.
- **The `phase-review-format-drift` hazard** (review subagents pattern-match on the previous review and
  inherit drift): mitigated by anchoring the review prompt to `phase-review.md` and naming the
  three-section spine as the contract, not qfb-3-review's realised report.
- **Section 3 candidate**: the markdown-only + behavioural-browser-road-test evaluator shape now recurs a
  third time (fr-6-1, qfb-2-2, qfb-4-2). The human-decision Decision 3 note surfaces it as a codification
  candidate; whether to act is the human's call.
