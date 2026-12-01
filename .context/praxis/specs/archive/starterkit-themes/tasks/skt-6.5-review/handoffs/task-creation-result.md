# Task Creation Result — skt-6.5-review

## Task overview

- **ID / title**: skt-6.5-review — Phase 6.5 review (teaching-voice header comments).
- **Phase**: 6.5. The phase-boundary review for the teaching-voice rewrite.
- **What it accomplishes**: Reviews all six Phase 6.5 tasks — the convention tightening (skt-6.5-1),
  the four section-cluster rewrites (skt-6.5-2…5), and the non-section sweep (skt-6.5-6) — against the
  phase's contract: zero residual build/decision narration, accuracy non-regression (A6), Blade/classic
  content parity, load-bearing-note preservation, CLEAN-surfaces-untouched, and only-comments-changed.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix (optional) →
  documentation).
- **Review**: adapts `templates/review/phase-review.md` — the three-section spine is preserved verbatim;
  Phase-6.5 focus areas fold into Section 1; a Teaching-Voice + Accuracy + Parity table over the 13
  sections × 2 engines plus the non-section surfaces is rendered as a `## Phase 6.5-Specific Analyses`
  appendix after Section 3 (the Phase 4 appendix pattern).
- **human-decision**: adapts `templates/review/human-decision.md` — three-gate structure intact; framed
  around the phase's two sharpest risks (accuracy regression, cut load-bearing note).
- **review-fix**: adapts `templates/review/review-fix.md` — comment-only fix families (no plugin/bundle
  surface exists this phase); re-verified via the residual-narration grep + `php -l` + agent-browser
  render-regression spot-check.
- **documentation**: `templates/documentation/review.md` — records the "no new AVL row closes; A6 stays
  Confirmed" disposition, advances `current_phase` to 6.5, sets `next_task` to skt-7-1 (flagging Phase
  7's optional status).

## Validations rationale

`validations: []` — review tasks carry no automated gate; the review IS the verification. The review's
own checks (the holistic residual-narration grep, the accuracy spot-check, the parity diff) are run by
the reviewer, not as `validations` gates. Confirmed against the review-pipeline template.

## Prompt design choices

The review prompt makes the phase's two highest-value dimensions explicit and non-negotiable: (1) the
deterministic residual-narration grep run holistically across the whole phase's edited surface, and
(2) accuracy non-regression — because the phase's risk is precisely that cutting voice cuts facts.
It ties skt-6.5-1's convention tightening to skt-6.5-5's callout rewrite (the doc's after-target and
the shipped comment must agree), closing the loop between the phase's first and heaviest tasks. It
records that Phase 6.5 is NOT a spec-designated trigger (the original Review Triggers named Phase 3 and
Phase 6 only), so the review is framed as a routine phase-boundary gate.

## Post-authoring-review revisions

Phase 6.5 authoring-review fix: the review prompt's holistic residual-narration grep (focus area 1)
gained `precedent|kitchen-sink|vocabulary|\.md` so the phase's final backstop catches the same
cross-file / kitchen-sink / doc-reference forms the cluster gates now cover. (Also fixed at the plan
level: `project-plan.md` gained a Phase 6.5 stanza, closing the plan-traceability gap the review
flagged — the review prompt already correctly frames Phase 6.5 as a routine phase-boundary gate, not a
spec-designated trigger.)

## Concerns and risks

- **Accuracy regression is the sharp risk** the review must catch — a rewrite that silently corrupted a
  field/shape/threading fact is worse than a residual-narration miss. The review's accuracy spot-check
  across the compound/nested sections (hero, pricing, faq, callout, related-articles, find-us) is the
  guard.
- **Load-bearing notes cut with the voice** — the review's KEEP-list preservation check guards this.
- **No new assumption closes** — the doc step must state the "A6 stays Confirmed, no row closes"
  disposition rather than drifting a row or inventing a closure.
