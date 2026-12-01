# Task Creation Result — sba-review-full

## Task overview

`sba-review-full` (phase 999, "Full-spec review") is the closure review for the `sek-brand-application`
spec. It is a review task using the review-pipeline shape (review → human-decision → review-fix →
documentation). All eight implementation phases are complete and each has been individually phase-reviewed;
this task assesses the spec holistically — end-to-end consistency, cross-phase drift, spec fidelity, and
whether the spec's central promises held: the total shim-free rename, the strings layer as the single
review surface, the generative token pipeline with the brand files structurally authoritative, the voice
pass, and the bidirectional brand contract (write-backs with maker sign-off). Its dependencies are the
eight phase-review tasks (`sba-1-review` … `sba-8-review`), all passed. Passing it makes `sba-final` (the
spec-completion admin task) dependency-ready.

The spec's most consequential closure fact shapes this review: at the sba-5-review human gate the maker
approved Phase 5 mechanically but rejected the rendered theme aesthetically (four concrete critiques and a
recorded plan to halt, build a frontend-exploration framework, and redo the application in a new phase);
the spec halted, then resumed through Phases 6–8. The review's job is to audit the disposition of that
decision at closure — is it durably recorded, does the closure record state it honestly — NOT to relitigate
the aesthetics or treat the rejection as a defect.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline catalogue, mirroring the ar-review-full closure precedent.
`review/prompt.md` adapts `templates/review/full-spec-review.md` — the base template supplies the nine
holistic analysis dimensions, the severity scheme, and the Output Format scaffold; the phase prompt injects
the spec's closure focus (rejection disposition, bidirectional brand contract, generative-pipeline
authority at HEAD, strings/voice coherence) and layers seven closure checks as a `## Phase 999-Specific
Analyses` appendix AFTER Section 3, keeping the three-section spine intact for the downstream three-gate
human-decision step. `review/human-decision.md` adapts `templates/review/human-decision.md` (three gates
intact). `review/review-fix.md` adapts `templates/review/review-fix.md` with the
human-decision-handoff-first scoping directive plus a brand-file fix discipline and an explicit
theme-redo-is-out-of-scope pin. `documentation/prompt.md` adapts `templates/documentation/review.md` with
`review_type: full-spec-review` and pass-path routing to `sba-final`.

The single most load-bearing adaptation inverts ar-review-full's: the base human-decision template's
`## Closure-Phase Sidebar: Live-Regression Closure Verification` APPLIES here (agent-browser gated the
visual phases) and is adapted to the one concrete gap — sba-8-1's 18-screenshot live pass predates the
sba-8-review amber retone of `FieldRenderer.tsx:382`, so the retoned banner may never have been
live-verified. The review prompt establishes the evidence status; the sidebar gives the human three
resolution paths (targeted agent-browser spot-check now / waive citing review-fix evidence / block); the
review-fix prompt carries the delegated-run shape.

## Validations rationale

`validations: []`. Review tasks produce a review report, not code; the review step internally runs the
project's full gate set at HEAD (type-check, lint, test, both builds, config lints, schema and token
freshness, CLI suite, PHP where reachable, and sequential Playwright per
`playwright-concurrent-dispatch-shared-docker-race`) and treats a red gate as a finding. The prompt flags
that sba-8-2's 14/14-gate record does NOT cover HEAD because the sba-8-review review-fix changed
`FieldRenderer.tsx` after that run — the reviewer must confirm which gates were re-run at the review-fix
and close any gap itself. This matches how every phase-review task in this spec is configured.

## Prompt design choices

The review prompt is optimised against the four ways this closure could go soft. First, a vacuous closure
over the Phase-5 rejection: appendix item 1 forces an explicit three-part disposition verdict (durably
recorded? later phases consistent with it? closure record honest?) and pre-declares that a "brand fully
applied, all good" record with no trace of the rejection is a High finding while the rejection itself is a
PASS-eligible recorded decision. Second, brand-contract drift: appendix item 2 reconciles every
`.context/brand/` edit in the commit range against a recorded maker decision, and the review-fix prompt
refuses brand edits without a citable decision. Third, false mechanical closure: appendix items 3–6 re-run
(not trust) the dual-write sweep and the zero-grep sweep, require HEAD gate results, and reconcile the
deviation counter (recorded 7 vs 6 counted `budget_counted: true` entries — an off-by-one found at
task-creation time and handed to the review to ground or correct). Fourth, dishonest AC closure: appendix
item 7 requires the "editor renders the brand" criterion to state both facts (mechanically landed and
browser-verified; aesthetically rejected pending redo) rather than a bare MET.

Two adjustments landed at the phase-review fix loop (iteration 2): the `commands.json` references in
`review/prompt.md` and `review/review-fix.md` were fully qualified to `.context/praxis/config/commands.json`
(the bare `config/commands.json` shorthand was inherited from the ar-review-full precedent but does not
resolve from the working directory), and appendix item 3 (Dual-Write Retroactive Sweep) now pins the
appendix as the sweep's single reporting home — the Section 1 Previous Review Integration sub-analysis
references the appendix item rather than duplicating the sweep, resolving a double-homing ambiguity
against the base template's §5a placement.

No static context files were staged. A full-spec review reads spec.md, project-plan.md, all task handoffs,
all 34+ progress sessions, all phase reviews, every manifest, the spec deliverables (rename-ledger,
brand-verification, closure-audit), the brand sources, the lessons corpus, and the spec's full git diff at
runtime by design — a frozen snapshot would only go stale. The prompt does tell the reviewer the diff is
very large (a total rename plus a retheme) and to sample changed files by risk rather than exhaustively,
stating what was sampled.

## Concerns and risks

The review's scope is the largest of any sba task (28 tasks, 34+ sessions, ten review documents, a
rename-scale diff, and a brand corpus to cross-reference); the prompt mitigates by prioritising the
appendix reproductions as load-bearing and permitting risk-based sampling of the diff. The rejection
disposition is a judgement-adjacent audit — the prompt pins it to three concrete verifiable questions to
keep the reviewer off aesthetic relitigation. The gate re-run is expensive; Playwright especially, and the
prompt permits verifying from the sba-8-review review-fix record where dispatch is infeasible, with an
explicit said-so requirement. Finally, the deviation-counter reconciliation baked into the prompt records a
count made at task-creation time (6 budget-counted entries); if the index changes before execution, the
reviewer's own recount governs — the prompt frames the discrepancy as a question to ground, not a
pre-decided finding.
