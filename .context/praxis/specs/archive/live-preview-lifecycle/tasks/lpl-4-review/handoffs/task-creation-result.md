# Task Creation Result — lpl-4-review

## Task overview

lpl-4-review is the Phase 4 boundary review for the live-preview-lifecycle spec. Phase 4 is one
task: lpl-4-1's reference `sekInit`/`sekDestroy` implementation in Sage's `app.js`, the
measuring widget landed as kitchen-sink's second top-level root (the repo's first multi-root
section), and the agent-browser road test validating A1/A3/A6/A7 plus the four sequential e2e
spec re-runs. Everything Phase 5 documents is decided here — the theme-author guide presents
`app.js` as the worked example and the contract as road-test-proven, so an idiom defect or a
shaded assumption verdict that survives this gate gets documented verbatim into the guide. The
review's centrepiece is an independent agent-browser reality test (wrap-don't-replace
instrumentation, since the hooks are now real theme functions) plus a per-row evidence audit of
the four assumption verdicts, feeding the spec's reserved Review Trigger: an A3 or A7 challenge
converts Decision 1 into the human's revisit-before-Phase-5 decision with three pre-named
resolution shapes. It closes with the standard three-gate human decision.

## Template catalogue patterns referenced

All four prompts adapt their canonical review-pipeline templates, rebuilt from the templates
rather than inherited from lpl-3-review (the phase-review format-drift lesson). `review/prompt.md`
adapts `templates/review/phase-review.md`: the three-section spine, the Section 2/3 sub-headers,
and the four pre-spine headers are preserved verbatim, with seven phase-specific focus areas
(reference-implementation contract fidelity including the L3 empty-container obligation,
widget/multi-root markup, road-test reality test, per-assumption evidence audit +
Review-Trigger disposition, restore-discipline verification, e2e dispatch-evidence audit,
theme-build freshness evidence) layered as Section 1 subsections or the
`## Phase 4-Specific Analyses` appendix — never top-level peers of the spine.
`review/human-decision.md` adapts `templates/review/human-decision.md` keeping the three gates
intact, surfacing the appendix verdicts inline at Decision 1, and adding the conditional A3/A7
resolution framing (Revisit now / Accept-document / Descope, per challenged row) with the
durable-record requirement from `spec-trajectory-decisions-in-spec-durable-records` — the same
conditional shape lpl-3-review used for A8, re-targeted at this phase's reserved trigger.
`review/review-fix.md` adapts `templates/review/review-fix.md` with the established compensation
(scoping already decided; follow recorded verdicts, never re-ask), defaults to the inline path,
lists the likely Phase 4 fix shapes, and walls off three boundaries: client/server surfaces (an
A3 "Revisit now" routes to new task creation, never review-fix edits on temp-wrapper mechanics),
Phase 5 surfaces (guide obligations, not guide drafts), and the unmark probe's restore
discipline. `documentation/prompt.md` adapts `templates/documentation/review.md` with the
concrete orchestrator-context values, the phase-boundary computation (current_phase → 5,
next_task → lpl-5-1 on a clean pass, with the phase-4.5 insertion exception), and a conditional
durable-record verification step for any Review-Trigger resolution.

## Validations rationale

The `validations` array is empty, as for all review tasks — the review step itself runs the full
gate set (type-check, lint, full Vitest, both builds, `make test` with Docker preflight) and
records it in the Validation Results table, and the review-fix prompt re-runs whatever gates its
remediation touches (including the THEME bundle rebuild + hash check when `app.js` is touched —
the theme builds through Sage's own Vite pipeline, not the plugin's, so the plugin-dist
freshness checks are the wrong signal here). The four value-asserting Playwright specs are
deliberately NOT re-dispatched by default: lpl-4-1's evaluator ran them sequentially against
this tree, and the review audits that evidence instead, re-dispatching only if the tree changed
since or the evidence is thin.

## Prompt design choices

The review prompt is optimised for two things. First, independence with the right
instrumentation: the reality test is a from-scratch agent-browser pass that WRAPS the now-real
theme hooks (capture-and-delegate) rather than stubbing them — the Phase 3 stub pattern would
replace the very functions under review — it verifies theme-bundle freshness before trusting
any observation (a stale `app-*.js` makes every browser result uninterpretable), and it adds
the kitchen-sink section itself, client-only under the road test's no-save discipline, because
the fixture page never persistently carries it (`_sek_data` stays byte-untouched across the
whole phase). The e2e evidence audit is precision-guarded: the four Playwright specs render
committed single-root e2e fixtures, so they are leakage detection — any handoff prose claiming
Playwright exercised the two-root fragment is flagged as an evidence-mischaracterisation.
The evaluator-timing constraint is named explicitly: the reviewer never unmarks a template, so
A7 is verified by evidence audit plus independently confirming the restoration (git diff empty,
marker count 8, zero live warnings) rather than by re-execution. Second, trigger-awareness
toward Phase 5: the challenge-vs-defect asymmetry is stated on both sides — a cleanly-evidenced
A3/A7 challenge is never a finding against lpl-4-1 (preventing bad-news-punishing pressure, the
A8/Outcome-B precedent), while an engineered-around challenge IS a High finding — and APPROVE
is explicitly compatible with a fired trigger, because the resolution shape is the human's
Decision-1 call, not a precondition for approving the phase's work. The per-row resolution
shapes are pre-named so the human's answer is directly recordable, the documentation step can
verify it reached spec.md's durable record, and lpl-5-1's authoring can read exactly what the
guide must document.

## Concerns and risks

Three. First, this review carries the spec's heaviest potential gate — up to two challenged
rows, each needing its own resolution shape alongside the three standard verdicts; the prompt
mitigates by pre-naming shapes per row and requiring the orchestrator to present the challenge
evidence compactly, but a double-challenge session will be cognitively dense. Second, the
reality test depends on the same theme-bundle-to-preview chain as lpl-4-1 itself — if the
reviewer's environment serves a stale theme asset, the independent pass could contradict clean
handoff evidence for environmental reasons; the freshness pre-check ordering (stat before any
leg) is the guard. Third, proportionality: seven focus areas on a one-task phase invites
over-generation; the prompt legitimises short dimensions (security and performance each earn
one honest sentence) but an opus reviewer may still inflate — the human gate is the backstop.
