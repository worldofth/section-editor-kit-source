# Task Creation Result — qfb-4-2

## Task overview

- **ID**: qfb-4-2
- **Title**: Wire the motion pass into the route outside the determinism envelope
- **Phase**: 4 (Motion-measurement pass)
- **What it accomplishes**: A surgical edit to `.frameworks/frontend/routes/design/SKILL.md` that wires
  qfb-4-1's `scripts/design-motion.mjs` into the `design` route as a **distinct pass running outside the
  determinism envelope**, segregated from the byte-identical screenshot gate, evaluating each variant's
  manifest against the motion-axis budget cap and surfacing it to sharpen the human's read (never a
  gate), plus a main-thread behavioural-validation record with a live agent-browser road-test.

## Template catalogue patterns referenced

- **Generator**: adapts `templates/generator/skill-implementation.md` for a surgical route-SKILL edit —
  the direct sibling of qfb-2-2 with the **determinism placement inverted**. qfb-2-2 wired the floor
  INSIDE the envelope (it reads computed colour/size); this task wires the motion pass OUTSIDE it
  (`determinism.css` zeroes animation, so motion cannot be measured inside). It builds against the anchor
  qfb-2-2 already left in the Phase-3 wiring ("the Phase 4 motion pass, which must sit outside the
  envelope"). Context array empty by design; annotated runtime-read list (design SKILL by `###` heading,
  qfb-4-1's handoff, live `design-motion.mjs`, live `design-contract.md` motion axis, fr-6-1 precedent).
- **Evaluator**: adapts `templates/evaluator/prompt-markdown-only.md` (Phases S/P/Q + Phase
  Behavioural-S) + Phase Br (road-test evidence verification, borrowed from fr-6-1 / qfb-2-2). The
  load-bearing addition is the **determinism-segregation** check in Phase P — the inverse of qfb-2-2's
  inside-the-envelope check — with the road-test's non-empty `animations` inventory as the behavioural
  proof the pass ran outside the envelope. Narrower Phase Po token set; `npm run test` no-regression
  guard.
- **Documentation**: `templates/documentation/deviation.md` — conversational SKILL edit latitude.

## Validations rationale

`[browser]` — confirmed (matches the qfb-2-2 sibling). The deliverable is markdown, so no
type-check/lint/test/build source gate applies; the `[browser]` gate is realised as **evidence
verification of a generator-recorded live road-test** of the wired motion pass, not a re-executed
mechanical browser run. This is the recognised catalogue gap (a markdown SKILL deliverable carrying a
`[browser]` road-test) that qfb-2-2's evaluator already documented; both fr-6-1 and qfb-2-2 re-derived
the `prompt-markdown-only.md` override, and this task inherits it — surfaced again for a Section-3
template-catalogue recommendation at the phase review.

## Prompt design choices

- The generator prompt is optimised for the one thing that most distinguishes this task from qfb-2-2:
  the **determinism-envelope inversion**. The prose makes "distinct pass, outside the envelope,
  segregated from the byte-identical screenshot gate" the load-bearing property, names the failure mode
  explicitly (a motion pass inside the envelope measures zeroed motion), and requires the road-test to
  demonstrate a non-empty `animations` inventory as the behavioural proof.
- It carries the same sharpens-not-gates discipline, verbatim-gate-preservation, and
  runtime-re-verification-embedding as qfb-2-2, and additionally requires preserving qfb-2-2's own
  Phase-3 floor wiring intact.
- No static context file: the two things the generator needs (the script contract and the SKILL
  insertion point) are both live runtime reads that a frozen snapshot would stale — matching qfb-2-2's
  empty-context decision.

## Concerns and risks

- **Determinism segregation is the concentrated risk.** If the motion pass is authored inside the
  envelope or folded into the screenshot loop, it would measure zeroed motion and silently defeat the
  whole phase. Mitigation: the evaluator's Phase P determinism-segregation check + the road-test's
  non-empty `animations` inventory proof (Phase Behavioural-S + Phase Br).
- **Contract drift from qfb-4-1**: the wired invocation must match `scripts/design-motion.mjs`'s real
  signature. Mitigation: the generator runtime-reads qfb-4-1's handoff and the live script; the evaluator
  cross-checks the wired call against both.
- **Template-catalogue gap** (markdown deliverable + `[browser]` road-test) recurs a third time (fr-6-1,
  qfb-2-2, now qfb-4-2) — flagged for the phase review's Section 3 as a candidate pattern to codify.
