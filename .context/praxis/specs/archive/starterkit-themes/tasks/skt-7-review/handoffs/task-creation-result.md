# Task Creation Result — skt-7-review

## Task overview

- **ID / title**: skt-7-review — Phase 7 review (demo-content importer).
- **Phase**: 7. The phase-boundary review for the optional demo-content importer.
- **What it accomplishes**: Reviews both Phase 7 tasks — the `\SEK\DemoImporter` service + token fixtures
  + media sideload + `_sek_data` remap (skt-7-1) and the admin button + idempotency markers + remove
  action (skt-7-2) — against the phase's contract: a recursive token→ID remap (never a flat scan), the
  single canonical `_sek_data` write, capability + nonce on every state-changing handler, an opt-in
  marker-scoped remove, idempotent re-runs, both-themes rendering of seeded content, and static-map
  no-key parity (A4) preserved by the seed.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix (optional) →
  documentation).
- **Review**: adapts `templates/review/phase-review.md` — the three-section spine is preserved verbatim;
  Phase-7 focus areas fold into Section 1; an Importer Correctness table (token classes × remap /
  markers / removal / both-themes-render, plus a security-and-idempotency audit block) is rendered as a
  `## Phase 7-Specific Analyses` appendix after Section 3 (the Phase 4 appendix pattern).
- **human-decision**: adapts `templates/review/human-decision.md` — three-gate structure intact; framed
  around the phase's sharpest risks (non-recursive remap, missing capability/nonce guard, unscoped or
  auto-firing remove).
- **review-fix**: adapts `templates/review/review-fix.md` — importer plugin-PHP + fixture fix families
  (no TypeScript surface this phase); re-verified via `make test` (both suites) + an agent-browser
  import/remove round-trip, fixture-isolated.
- **documentation**: `templates/documentation/review.md` — records the "no new AVL row closes; the
  canonical-writer open question is resolved" disposition, advances `current_phase` to 7, sets
  `next_task` to `skt-review-full` (flagging the spec is at closure).

## Validations rationale

`validations: []` — review tasks carry no automated gate; the review IS the verification. The review's
own checks (reading the remap walker, grepping the seeded `_sek_data` for residual tokens, confirming the
security guards and the live round-trip evidence) are run by the reviewer, not as `validations` gates.
Confirmed against the review-pipeline template.

## Prompt design choices

The review prompt makes the phase's highest-value dimensions explicit and non-negotiable: (1) the
recursive-descent remap correctness — because a flat top-level remapper passes on today's fixture but
silently drops tokens nested inside block-12's `embeddedCta`, the review re-verifies the walker recurses
and that the seeded `_sek_data` has zero residual `@@…` tokens at any depth; (2) security — every
state-changing admin handler verifies a nonce AND enforces a capability; (3) the remove action is opt-in
and marker-scoped and never auto-fires; (4) idempotency. It records that Phase 7 is NOT a spec-named
trigger (the original triggers named Phase 3 and Phase 6), so the review is framed as a routine
phase-boundary gate, while noting the "3+ tasks deviate" trigger may independently apply. It closes by
naming the full-spec review (`skt-review-full`) as the next and final trigger and flagging spec closure.

## Post-authoring-review revisions

Phase-7 authoring-review fix (L2): the review prompt's Importer Correctness appendix (and focus area 6)
now scope the "both themes render" column to structural + A3 evidence rather than live dual-theme
screenshots. No Phase-7 evaluator drives a render under both starter-kit themes (skt-7-1/skt-7-2 run
agent-browser on the free site with a single active theme), so the both-themes claim is populated from
the transitive argument — the importer is plugin-side / theme-agnostic and A3 (Confirmed at skt-6-review)
certifies the two engines render byte-symmetrically — plus the single-theme live render the evaluators do
produce. This keeps the reviewer from hunting for dual-theme evidence that Phase 7 does not generate,
while still catching a genuine importer defect (a theme-coupled seed, an engine-divergent token).

## Concerns and risks

- **The remap recursion is the sharp correctness risk** the review must catch — a flat remapper is wrong
  the moment tokens nest, which the real Fieldwork content (block-12) already does. The Importer
  Correctness table's nested-token column and the residual-token grep are the guards.
- **Security is the sharp destructive risk** — a missing capability/nonce guard on the import or remove
  handler is a real vulnerability; the review makes the rejection-path coverage and the guard presence a
  High-severity check.
- **No new assumption closes** — the doc step must state the "no row closes; canonical-writer question
  resolved outside the AVL" disposition rather than drifting a row or inventing a closure.
- **Spec closure adjacency** — after this review, only the full-spec review and `skt-final` remain; the
  doc step should set `next_task` to `skt-review-full` and flag closure so the human can decide whether
  to proceed straight to the full-spec review.
