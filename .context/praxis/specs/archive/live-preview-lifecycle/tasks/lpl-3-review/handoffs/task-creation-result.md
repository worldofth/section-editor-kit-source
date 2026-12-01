# Task Creation Result — lpl-3-review

## Task overview

lpl-3-review is the Phase 3 boundary review for the live-preview-lifecycle spec. Phase 3 is the
client half of the spec's core: lpl-3-1's set-based rewrite of `preview.ts` with the public
lifecycle contract, and lpl-3-2's three-outcome A8 diagnostic of the global-wrapper fragment
path. Everything Phase 4 builds on is decided here — the reference `sekInit`/`sekDestroy`
implementation and the road test are written against the lifecycle semantics this phase shipped,
and lpl-5-1's theme-author guide documents them as shipped. The review's centrepiece is an
independent agent-browser reality test with lifecycle instrumentation from the iframe realm, plus
an A8 outcome verification whose result feeds directly into the human gate: if lpl-3-2 recorded
Outcome C, the spec's Review Trigger ("A8 resolves to broken → human scope decision") is
presented at Decision 1 with three named resolution shapes. It closes with the standard
three-gate human decision.

## Template catalogue patterns referenced

All four prompts adapt their canonical review-pipeline templates, rebuilt from the templates
rather than inherited from lpl-2-review (the phase-review format-drift lesson). `review/prompt.md`
adapts `templates/review/phase-review.md`: the three-section spine, the Section 2/3 sub-headers,
and the four pre-spine headers are preserved verbatim, with seven phase-specific focus areas
(reality test, A8 verification, removal sweeps, tracked-id/lifecycle code verification,
Vitest-rewrite audit, AVL audit with the premature-advancement inversion, e2e dispatch-evidence
audit) layered as Section 1 subsections or the `## Phase 3-Specific Analyses` appendix — never
top-level peers of the spine. `review/human-decision.md` adapts
`templates/review/human-decision.md` keeping the three gates intact, surfacing the two appendix
verdicts inline at Decision 1, and adding the conditional A8 scope-decision framing (Fix now /
Defer-document / Descope) with the durable-record requirement from
`spec-trajectory-decisions-in-spec-durable-records`. `review/review-fix.md` adapts
`templates/review/review-fix.md` with the established compensation (scoping already decided;
follow recorded verdicts, never re-ask), defaults to the inline path, lists the likely Phase 3
fix shapes, and walls off three boundaries: Phase 4 surfaces (app.js, widget, road test), the A8
no-fix rule (breachable only by an explicit recorded "Fix now" routed through review-fix), and
server surfaces (Phase 2 contract changes escalate as cross-phase questions).
`documentation/prompt.md` adapts `templates/documentation/review.md` with the concrete
orchestrator-context values, the phase-boundary computation (current_phase → 4, next_task →
lpl-4-1 on a clean pass, with the A8-insertion exception), and a conditional A8 durable-record
verification step.

## Validations rationale

The `validations` array is empty, as for all review tasks — the review step itself runs the full
gate set (type-check, lint, full Vitest, both builds, `make test` with Docker preflight) and
records it in the Validation Results table, and the review-fix prompt re-runs whatever gates its
remediation touches (including the preview-chunk freshness check when TS is touched, and the
sequential one-spec Playwright re-run when client behaviour changed). The Playwright spot-check
is deliberately NOT re-dispatched by default: lpl-3-1's evaluator ran it sequentially against
this tree, and the review audits that evidence instead, re-dispatching only if the tree changed
since or the evidence is thin.

## Prompt design choices

The review prompt is optimised for two things. First, independence with the right
instrumentation: the reality test is a from-scratch agent-browser pass that stubs
`sekInit`/`sekDestroy` and the CustomEvent listeners inside the iframe realm BEFORE editing, so
hook timing and attachment state are observed rather than inferred from the evaluator's evidence;
the fixture-discovery and container-name-resolution corrections from the phase-2 review are baked
in (the stale 222/224 ids are explicitly named as nonexistent). Second, seam-awareness toward
Phase 4: severity calibration and the Recommendation criteria say explicitly that lifecycle-
contract findings (hook timing, container semantics, batch ordering, tracked-id scoping) are the
ones that compound if deferred, because the theme-side reference implementation and the
theme-author guide inherit them. The A8 handling threads a needle the templates don't cover: the
outcome LETTER is never a finding against lpl-3-2 (a cleanly-evidenced Outcome C is that task
succeeding — the review prompt says so, preventing bad-news-punishing iteration pressure), but
Outcome C converts Decision 1 into the spec's reserved scope decision, with the three resolution
shapes pre-named so the human's answer is directly recordable and the documentation step can
verify it reached spec.md's durable record. The AVL focus area carries the mechanical
expectations forward (A5 and A9 Confirmed, A8 matching the outcome, A1 Pending-with-note, the
premature-advancement inversion for the untouched rows).

## Concerns and risks

Three. First, the reality test's add/delete/reorder legs depend on the discovered page's section
topology and the editor UI — the prompt marks them "if achievable non-destructively", which risks
a thin reorder observation; the Vitest identity assertions and Phase 4's road test are the
backstops. Second, an Outcome C at Decision 1 makes this the spec's heaviest human gate (three
verdicts plus a scope decision) — the prompt mitigates by pre-naming the resolution shapes and
their routing, but the cognitive load is real and the orchestrator should present the A8 evidence
summary compactly. Third, proportionality: seven focus areas on a two-task phase invites
over-generation; the prompt legitimises short dimensions (security and performance each earn one
honest sentence) but an opus reviewer may still inflate — the human gate is the backstop.
