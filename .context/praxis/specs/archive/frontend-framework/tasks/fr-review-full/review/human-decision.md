# Human Decision — fr-review-full (Full-spec review)

This is the human-decision step for the frontend-framework full-spec review. The orchestrator runs it
**in the main conversation thread, not as a subagent** — it requires live dialogue. Adapt
`.context/praxis/templates/review/human-decision.md` — **read that template at runtime and keep its
three sequential decision gates intact** (Decision 1 Code Findings, Decision 2 Lessons, Decision 3
Template Catalogue). This prompt adds only the closure-phase presenter notes.

## Before Presenting

Read the review report at `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md`.
Present each decision gate populated from the report.

## Presenter Notes

- **Route the five appendices' findings into Decision 1 with provenance.** Appendix A (Dual-Write
  Sweep), Appendix B (Framework Schema Self-Consistency — B.1 four-way pin-schema parity, B.2
  route-archetype/gate-polarity, B.3 playground-infra self-consistency, B.4 design-only boundary),
  Appendix C (AC Closure Re-Affirmation), Appendix D (Portability Residue), and Appendix E (AVL
  Closure Disposition) each surface material the human must see under Decision 1 — name the appendix
  each finding came from (e.g. "H1 — Appendix B.1: `interactivity-flags` shape drifts between the
  library read contract and the pin template").
- **Present the closure verdicts verbatim even when clean.** State Appendix A's dual-write result, the
  Validation Results code-gate table (type-check / lint / build / test at HEAD), Appendix B.1's
  four-of-four pin-schema verdict, Appendix C's per-AC MET/DRIFTED table, and Appendix E's per-row
  A1–A7 disposition in full even if all are clean. The point of a closure review is that the
  re-affirmation is visible to the human; a silent "all clean" defeats it.
- **A1/A2/A4/A6/A7 remaining Partial/Pending is the expected, correct outcome — not a REQUEST_CHANGES
  trigger.** Appendix E records A3 and A5 as Confirmed and A1/A2/A4/A6/A7 as deferred-by-design to the
  framework's first real non-fixture dogfood descent (the spec's Review Triggers schedule it; A6's
  Blade-port half is deferred to the downstream theme-build praxis spec). When the human weighs
  Decision 1, make explicit that an APPROVE here does NOT claim those five are validated — it accepts
  them as scheduled reality-tests. Only a *thin or contradicted* A-row (a boilerplate grounding on a
  Confirmed row, or an A1/A2/A4/A6/A7 silently flipped to Confirmed without dogfood evidence) is a
  REQUEST_CHANGES-worthy finding.
- **The diagram-flip warrant is a Decision 1 item.** The review states whether
  `architecture/frontend-framework-flow.md` accurately depicts the shipped flow (warranting the
  documentation step's flip to `implemented`) or names an inaccuracy that must be corrected first.
  Surface this explicitly: an APPROVE authorises the documentation step to flip the diagram to
  `implemented`; a diagram inaccuracy is a REQUEST_CHANGES-worthy Section 1 finding (review-fix
  corrects the diagram, then the flip proceeds).
- **BLOCK vs REQUEST_CHANGES criteria at closure.** BLOCK is warranted for: a phase review missing
  from `reviews/` (dual-write retroactively broken), an Acceptance Criterion re-verified UNMET
  (Appendix C DRIFTED), a design-only boundary breach (a route authoring Blade/SEK/interactivity), a
  code gate RED at HEAD (spec AC8), or a portability residue in `.frameworks/frontend/` that
  invalidates the reuse promise. REQUEST_CHANGES is warranted for: a pin-schema drift (Appendix B.1),
  a route-archetype/gate-polarity break (Appendix B.2), a thin/ungrounded AVL row (Appendix E), an
  unresolved coordination note, an inaccurate diagram, or a scrubbable portability residue. Everything
  else is APPROVE-with-future-work.
- **The Closure-Phase Sidebar (Live-Regression Closure Verification) DOES NOT APPLY.** The
  frontend spec has no live-site reproduction work — no `agent-browser`-against-named-live-posts
  tasks, no DO-NOT-REVERT markers. All Phase 2/6 browser validation was road-testing of the local
  playground render surface and the design visual gate, not live-post reproduction. Decision 1 is not
  gated on any deferred live verification; state this explicitly so the sidebar's unresolved-deferral
  trap cannot fire.
- **Name the closure inheritance cost.** This is the terminal gate. There is no later review to catch
  an ungrounded AVL row, an unresolved schema drift, or a wrong closure disposition — whatever is
  approved here is what `fr-final` reads when it writes the `## Closure Disposition` into `spec.md`
  and moves the spec to `completed.yaml`, and what the documentation step reads when it flips the
  diagram to `implemented`. Make that explicit when the human weighs APPROVE vs REQUEST_CHANGES.

## After All Three Decisions

Write the human-decision handoff recording the verdicts (Decision 1 APPROVE/REQUEST_CHANGES/BLOCK with
scoped finding IDs and the diagram-flip authorisation; Decision 2 per lesson recommendation; Decision
3 per template recommendation). The orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix (which
reads this handoff and honours the scoping verbatim, never re-asking); APPROVE → straight to
documentation. Decision 2/3 Approve/Modify entries are applied inline by review-fix regardless of the
Decision 1 path. On APPROVE or successful REQUEST_CHANGES, the next task is `fr-final`.
