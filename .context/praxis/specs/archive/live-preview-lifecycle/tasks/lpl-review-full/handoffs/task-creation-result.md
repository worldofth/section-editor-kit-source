# Task Creation Result — lpl-review-full

## Task overview

`lpl-review-full` (phase 999, "Full-spec review") is the closure review for the `live-preview-lifecycle`
spec. It is a review task using the review-pipeline shape (review → human-decision → review-fix →
documentation). All five implementation phases are complete and each has been individually phase-reviewed;
this task assesses the spec holistically — end-to-end consistency, cross-phase drift, spec fidelity, and
whether the spec's central promises held: free-tier enablement via the compile-time flag, the inverted
anchor contract with byte-clean live pages and two-engine parity, the set-based client rewrite with the
public theme-JS lifecycle, the road-tested reference implementation, and truthful documentation. Its
dependencies are the five phase-review tasks (`lpl-1-review` … `lpl-5-review`), all passed. Passing it
makes `lpl-final` (the spec-completion admin task) dependency-ready.

The spec's most consequential closure facts shape this review: two Deferred Follow-ups recorded in spec.md
by the lpl-3-review "fix all" decision — the `__global_wrapper__` section-add editor-unmount crash
(out-of-scope, pre-existing, OPEN at closure) and the accepted A8 `{"fragments":[]}` degradation (Outcome
B; the "broken" Review Trigger did not fire) — plus the three Closure Disposition trajectory decisions
(A8 acceptance, the Phase-4 L1/L2 guide-obligation arc, the A6 jQuery-absent human context). The review's
job is to audit the disposition of these at closure — are they durably recorded, does the closure record
state them honestly — NOT to relitigate the acceptance or treat either backlog item as a defect of this
spec.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline catalogue, mirroring the sba-review-full closure precedent
(itself descended from ar-review-full). `review/prompt.md` adapts `templates/review/full-spec-review.md` —
the base template supplies the nine holistic analysis dimensions, the severity scheme, and the Output
Format scaffold; the phase prompt injects the spec's closure focus (Deferred Follow-ups disposition,
Closure Disposition faithfulness, two-engine parity at HEAD, guide-as-shipped spot-checks, the
recursive-descent named exception) and layers seven closure checks as a `## Phase 999-Specific Analyses`
appendix AFTER Section 3, keeping the three-section spine intact for the downstream three-gate
human-decision step. `review/human-decision.md` adapts `templates/review/human-decision.md` (three gates
intact). `review/review-fix.md` adapts `templates/review/review-fix.md` with the
human-decision-handoff-first scoping directive plus two standing exclusions pinned in both directions
(fixing the *record* of a Deferred Follow-up is in scope; fixing the underlying behaviour is not, under
any decision). `documentation/prompt.md` adapts `templates/documentation/review.md` with
`review_type: full-spec-review` and pass-path routing to `lpl-final`.

The load-bearing adaptation relative to the sba precedent inverts its sidebar posture: sba-review-full had
a genuine live-verification gap (a post-live-pass runtime retone); this spec's expected status is CLEAN —
no runtime source changed after lpl-4-1's road test (Phase 4's review-fix was record-only; Phase 5 was
docs/diagrams only). The review prompt has the reviewer verify that claim via `git log --name-only` rather
than assert it, and the human-decision sidebar presents an expected confirm/waive with an escalation path
if the verification surprises.

## Validations rationale

`validations: []`. Review tasks produce a review report, not code; the review step internally runs the
project's full gate set at HEAD (type-check, lint, test, both builds, `make test` for both PHPUnit suites,
config lint — all confirmed present in `.context/praxis/config/commands.json`) and treats a red gate as a
finding per `test-failures-never-out-of-scope`. The four value-asserting Playwright specs are dispatched
sequentially per `playwright-concurrent-dispatch-shared-docker-race` with per-run `--output
test-results/<name>` dirs, with an explicit verify-from-record fallback (citing the lpl-4-1 evaluator's
green sequential re-runs, valid because no runtime source changed since) that must be stated if used. The
two refreshed preview diagrams get a mermaid-cli parse (the Phase 5 gate), and two spot sweeps of record
are re-run: the FR8 `renderEnvelope`/`include_envelope` removal sweep and the 8-file
`{!! $sekAttr !!}` marker-coverage count. This matches how every phase-review task in this spec is
configured.

## Prompt design choices

The review prompt is optimised against the ways this closure could go soft. First, silent drift over
recorded decisions: appendix items 1 and 2 force explicit disposition verdicts on the two Deferred
Follow-ups (OPEN crash, ACCEPTED degradation) and the three Closure Disposition arcs, pre-declaring that a
"all good" closure record with no trace of them is a High finding while the honestly-recorded items
themselves are PASS-eligible. Second, false mechanical closure: appendix items 3 and 4 re-run (not trust)
the dual-write sweep, the gate set, the mermaid parses, and the two spot sweeps at HEAD. Third,
bookkeeping drift: appendix item 5 reconciles the deviation counter with the correct semantics spelled out
(count 1 from lpl-3-1's budget-counted surface amendment; lpl-3-2's three entries pre-approved and
budget-exempt by the three-outcome framework's contract — the prompt warns against "correcting" them into
the count). Fourth, a stale AVL: appendix item 6 names all NINE rows with their expected terminal labels
(this spec has nine rows where the sba precedent had eight — the prompt says so explicitly to head off
pattern-matched under-counting). Fifth, dishonest AC closure: appendix item 7 requires tree-level evidence
per criterion, noting the criteria do not name the global-wrapper path so no A8 caveat is required there.
The spec-digest section frontloads the five-phase arc with each phase review's human-decision outcome so
the reviewer reads handoffs to verify, not to orient.

Two adjustments landed at the phase-review fix loop (iteration 2): the dual-write sweep command in
appendix item 3 was fully qualified to the spec path
(`.context/praxis/specs/live-preview-lifecycle/reviews/phase-{N}-review.md`) so it resolves from the repo
root the reviewer actually runs in — the spec-relative form inherited from the sba-review-full precedent
would have false-positive-reported every phase as MISSING — and the documentation prompt's session-number
hedge now names review-fix explicitly as the only step in this pipeline that could write an earlier
session, replacing a vaguer "unless an earlier step" caveat.

No static context files were staged. A full-spec review reads spec.md, project-plan.md, all task handoffs,
all 14 progress sessions, all five phase reviews, every manifest, the A8 deliverable, the shipped guide
and diagrams, the research artefacts, the lessons corpus, and the spec's full git diff at runtime by
design — a frozen snapshot would only go stale. The prompt names the changed runtime surfaces to read in
full and permits risk-based sampling of the rest, with a said-what-you-sampled requirement.

## Concerns and risks

The review's scope is the spec's largest single read (14 tasks, 14 sessions, five review documents, a
cross-language diff, four research artefacts), though considerably smaller than the sba closure; the
prompt mitigates by prioritising the appendix reproductions as load-bearing and naming the runtime
surfaces that must be read in full. The gate re-run is expensive — Playwright especially — and the
verify-from-record fallback is sound only while the no-runtime-change claim holds, which is why the prompt
chains the fallback's validity to the git-log verification rather than letting them be independently
waived. The Deferred Follow-ups audit is judgement-adjacent — the prompt pins it to three concrete
verifiable questions (durably recorded? contradicted later? stated plainly at closure?) to keep the
reviewer off relitigating the Outcome-B acceptance. Finally, the deviation-counter reconciliation encodes
semantics (pre-approved entries are budget-exempt) that a pattern-matching reviewer could "helpfully"
normalise; the prompt states the intended convention explicitly and frames only a genuine internal
inconsistency as a finding.
