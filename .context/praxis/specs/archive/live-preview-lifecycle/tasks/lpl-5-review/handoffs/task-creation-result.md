# Task Creation Result — lpl-5-review

## Task overview

lpl-5-review is the Phase 5 boundary review of the live-preview-lifecycle spec, gating the
spec's only documentation phase (one task, lpl-5-1: theme-author guide, README section, both
preview-diagram refreshes, spec closure prep). It exists for two forward-looking reasons the
prompt makes explicit: the guide is the contract's public face (a wrong claim ships to every
theme author who adopts it), and the spec.md record this phase wrote is what the closure
phase — lpl-review-full and the final acceptance walk — reads. Because the phase ships no
runtime code, the review's centre of gravity is documentation truthfulness rather than code
correctness, and its appendix renders two named verdicts the downstream pipeline consumes:
a guide-truthfulness verdict and a closure-readiness verdict (READY / GAPS). No spec Review
Trigger names Phase 5; the prompt states that plainly instead of carrying a
trigger-resolution block.

## Template catalogue patterns referenced

The review pipeline shape follows `base/review-pipeline.yaml` exactly (review →
human-decision → review-fix (conditional) → documentation; opus / main-thread / opus /
haiku). `review/prompt.md` adapts `templates/review/phase-review.md`, preserving the
three-section spine and pre-spine headers verbatim (copied structurally from lpl-4-review's
prompt, the spec's established realisation of the canonical form) and layering six
phase-specific focus areas per the appendix pattern — guide-claim verification, L1/L2
obligation verification, and README scope as Section 1 material; diagram currency and spec
closure-readiness as `## Phase 5-Specific Analyses` appendix entries; the two-pass
evaluation audit as lesson-alignment material. `review/human-decision.md` adapts
`templates/review/human-decision.md` with the three-gate structure intact; Decision 1
additionally surfaces the two appendix verdicts plus the guide-readability judgement, which
the task-creation record for lpl-5-1 explicitly deferred to this gate (upstream checks
verify claims, not prose quality). `review/review-fix.md` adapts
`templates/review/review-fix.md` with the established scoping-already-decided compensation
and one phase-specific hard boundary stated in both directions: a guide-vs-code mismatch
fixes the GUIDE, and a finding that reveals a genuine code bug escalates cross-phase rather
than being fixed here. `documentation/prompt.md` adapts `templates/documentation/review.md`;
its Step 4a is re-purposed from lpl-4-review's trigger-verification step into
closure-readiness verification, and its index step advances `current_phase` to 999 /
`next_task` to lpl-review-full on a clean pass.

## Validations rationale

The `validations` array is empty (`[]`), correct for a review task — the review itself runs
the phase's gates as evidence rather than being gated. The review prompt scales the gate set
honestly to a markdown-only phase: `npm run lint` (the phase's task gate) plus
`npm run type-check` and `npm run test` as leakage sanity (all confirmed in
`config/commands.json`), with builds, `make test`, and Playwright explicitly conditional on
the phase diff showing non-markdown files — which would itself be a containment finding.
This avoids burning a full suite on a diff with no runtime surface while keeping
`test-failures-never-out-of-scope` intact (any red gate is a finding regardless of cause).

## Prompt design choices

The review prompt is optimised for independence from the artefacts it audits: focus area 1
requires the reviewer to read the shipped code itself — explicitly independent of the
generator's handoff, the evaluator's Pass 2, AND the task's own `predecessor-output.md`
briefing, because a mis-distilled briefing would propagate into the guide and only a code
read catches it. The closure-readiness area carries the fidelity spot-check the lpl-5-1
task-creation record assigned here by name: the Closure Disposition's summaries are read
against the actual human-decision handoffs they summarise — lpl-4-review's Decision 1 for
the L1/L2 arc and lpl-3-review's Decision 1 for the A8 acceptance (lpl-3-2's findings
deliverable holds the diagnostic evidence, not the acceptance decision) — since the
full-spec review reads spec.md, not handoffs, and a misstated decision arc would otherwise
close the spec untraceably (the exact failure
`spec-trajectory-decisions-in-spec-durable-records` exists to prevent). The rename-residue grep and mermaid-check are repeated at review level with
self-signalling markers rather than trusted from the evaluator. Context files: none static —
the reading list names everything at runtime (deliverables, ground-truth handoffs, live
code), which is correct for a review whose value is independent re-derivation.

## Concerns and risks

Three worth naming. First, the truthfulness verification overlaps the evaluator's Pass 2 by
design — the redundancy is the point (independent verification), but a reviewer might be
tempted to sample rather than re-verify the full checklist; the prompt enumerates the
checklist per file to resist that. Second, guide readability is a judgement call
concentrated at Decision 1 with no mechanical backstop — if the human is short on time and
approves on green findings alone, a technically-correct-but-unadoptable guide could pass;
the human-decision script names readability as first-class Decision 1 material to keep it
visible. Third, the closure-readiness verdict's GAPS path assumes review-fix can repair
spec-record issues inline; a gap rooted in a genuinely undocumented human decision (nothing
to summarise from) would need the human to restate the decision at the gate — the
human-decision step's free-text scoping accommodates it, but the prompt does not
special-case it.
