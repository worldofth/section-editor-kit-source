# Task Creation Result: srf-5-review

## Task overview

- **ID**: srf-5-review
- **Title**: Phase 5 review — pro Strings reshape
- **Phase**: 5 (Strings reshape — pro)
- **Depends on**: srf-5-1
- **What it accomplishes**: Reviews the Phase 5 pro reshape (the single srf-5-1 task) against the spec's acceptance criteria, certifies cross-source schema parity between the reshaped pro `SEKPro\Strings` and the completed free `SEK\Strings` canonical class, and gates the phase boundary (advance to Phase 6). An explicit review trigger.

## Template catalogue patterns referenced

- **`review/phase-review.md`** — adapted for a single-phase, single-task review, preserving the three-section spine verbatim and layering Phase 5 focus areas on top. Retuned from srf-4-review's three-task free review to the one-task pro review; the A4-certification focus is swapped for cross-source-parity certification, and the `_n()`-plural-pair check is dropped (the pro class has no plurals).
- **`review/human-decision.md`** — three-gate structure intact; the appendix (parity table + ledger table + sweep + `.pot`) surfaced alongside Decision 1.
- **`review/review-fix.md`** — adapted minimally (already generic); Phase-5 remediation shapes enumerated, cross-source parity drift added as a distinctive shape.
- **`documentation/review.md`** — review-task variant (correct context contract: `review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`). Phase boundary → `next_task: srf-6-1`.

## Validations rationale

- `[]` (empty) — correct for a review task. Review tasks produce a markdown report and run no automated deliverable of their own; the review step itself RE-RUNS `php-test` (`make test`) + the `.pot` msgid-set integrity check as verification of the phase's code, but the task's own `validations` array stays empty because there is no generator deliverable to gate. This matches srf-1-review/srf-2-review/srf-3-review/srf-4-review.

## Prompt design choices

- **Cross-source schema parity is the phase-distinctive review dimension.** Phase 4 had no upstream sibling to mirror; Phase 5 does. The review prompt adds a first-class cross-source parity focus area and a Free↔Pro Cross-Source Parity Table as the signature appendix artefact — the certification that the two registries read as one system. This is the review analogue of the srf-5-1 generator's headline cross-source-parity directive, giving the discipline the three-layer defence (generator directive + evaluator check + reviewer appendix) the lesson prescribes.
- **The `.pot` flip is spelled out** so the reviewer certifies pro-set-unchanged / free-byte-identical, not the Phase 4 framing.
- **The deactivation-guard caller** (`section-editor-kit-pro.php:~95`) is called out as a latent-High focus because it fires only when free is missing/old and escapes normal testing.
- **Global key uniqueness** uses the srf-4-review-amended rule 2; "No change needed" ledger rows for already-role-named pro methods are explicitly legitimate (many pro names were already role-named), avoiding false wording-echo findings.
- **Out-of-scope i18n polish** is a Medium-finding focus (scope creep muddies the msgid-set guard); the srf-2-2 coordination note must be re-carried, not resolved.
- **Three-section spine preserved verbatim** with the Phase 5-specific analyses as an appendix after Section 3 (never as peers of the three sections), per the structural-integrity contract — mirroring srf-4-review's canonical appendix layering.

## Concerns and risks

- **Single-task phase** means the review has one implementation task to assess rather than three — lighter than srf-4-review, but the cross-source parity certification is new work with no prior phase-review precedent in this spec (srf-3-review did a slug-parity table for DocsLinks, the closest analogue).
- **Parity is a shape judgement, not a byte-diff** (keys/literals legitimately differ) — the parity table marks structural match/drift and quotes divergences, which is the intended granularity.
- **Phase boundary correctness**: on APPROVE the documentation step must advance `next_task` to `srf-6-1`; the prompt states this explicitly to avoid a stale pointer.
