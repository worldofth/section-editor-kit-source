# Task Creation Result — fr-4-review

## Task overview

fr-4-review is the Phase 4 boundary review — the review-pipeline task that gates the `sitemap` route before the spec advances to Phase 5. It reviews the single Phase 4 implementation task, fr-4-1, whose deliverables are `.frameworks/frontend/routes/sitemap/SKILL.md` (the first conversational route in the frontend tree) and `generator/validation-evidence.md` (a main-thread behavioural-validation record). Its passing closes Phase 4, advances `current_phase` to 5, and sets `next_task` to fr-5-1.

## Template catalogue patterns referenced

Base pipeline: `review-pipeline.yaml` (review → human-decision → review-fix → documentation).

Review: `templates/review/phase-review.md`, adapted for a single-phase review of one task. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim; phase-specific concerns are layered as a `## Phase 4-Specific Analyses` appendix after Section 3 (A: Conversational-Archetype Conformance & Behavioural-Evidence Reconciliation; B: Portability Residue Sweep & sitemap.md Schema-Parity). Modelled on fr-3-review's structure but re-pointed at a conversational route: where fr-3-review weighed a deterministic scaffold's idempotence/scaffold-parity, fr-4-review weighs conversational-archetype conformance (verbatim phase gates, main-thread operation) and — the load-bearing Phase-4 addition — the `conversational-skill-validation-discipline` three-layer reconciliation (generator-record vs evaluator-reread vs reviewer Appendix-A) of the behavioural-validation evidence.

Human-decision: `templates/review/human-decision.md`, three gates intact, with a Phase-4 sidebar (modelled on fr-3-review's sidebar) resolving conversational conformance + behavioural-evidence integrity + portability + schema-parity as part of Decision 1.

Review-fix: `templates/review/review-fix.md`, minimal adaptation (the template is generic) — notes the human-decision step owns scoping, that verification is re-read + re-grep + re-check-evidence (not code gates), that any sitemap.md schema fix stays byte-symmetric with the fr-1-3 template + spec Data Models, and that any SKILL prose change bearing on recorded behaviour requires re-running the affected behavioural scenario main-thread and refreshing the evidence record.

Documentation: `templates/documentation/review.md`, with an injected AVL audit (A1 route-decomposition gets partial support from Phase 4, not a full close; A2–A7 as-is) and a next_task recompute to fr-5-1.

Template approach: adapting (each prompt adapts its template; the review prompt is the fr-3-review shape re-pointed at Phase 4's conversational task with a behavioural-evidence appendix).

## Validations rationale

`validations: []` — review tasks carry no mechanical validations of their own; the review step re-runs the fr-4-1 portability grep, the phase-gate grep, the schema-parity check, and the behavioural-evidence quote-source spot-checks independently inside its appendices rather than trusting the task evaluator. Phase 4 has no runtime code, so there is no type-check/lint/test/build/browser gate to re-run.

## Prompt design choices

The review prompt is optimised to catch the failure modes specific to a conversational-route phase that would propagate silently into every downstream route. The first is a broken conversational contract — a missing or collapsed phase gate, or a missing main-thread/no-sub-agent statement — which would break the mid-session close-and-resume the gates exist to enable; the archetype-conformance appendix re-runs the gate grep and checks the statement directly. The second, and the genuinely new Phase-4 concern, is a void behavioural validation: because fr-4-1's generator authored AND validated the SKILL main-thread, the review must confirm the validation was a real main-thread recording rather than a static-prose audit, and it must reconcile the three layers itself (Appendix A spot-checks verbatim quote-source fidelity against the live sibling sources, the no-auto-dispatch wait at the gate, and the throwaway-tree cleanup) — the reviewer is Layer 3 of the discipline's cross-check. The third and fourth are portability leaks and sitemap.md schema drift, both of which propagate into downstream routes that read the page ids the sitemap route writes; Appendix B re-runs both independently and confirms the runtime-re-read embedding.

The AVL guidance is deliberately calibrated against over-claiming: Phase 4 is the first conversational route and gives A1 (route decomposition) partial supporting evidence, not a full close, so the prompt directs the reviewer and the documentation step to say exactly that and leave A1 open (or `Refined` only on a grounded qualification) rather than flipping it to `Confirmed`.

## Concerns and risks

The chief risk is the integrity of the main-thread behavioural validation itself: if fr-4-1's generator was dispatched as a subagent (voiding the validation), the review must catch it — the Appendix-A reconciliation is the backstop, but it depends on the reviewer genuinely re-reading the live sources rather than trusting the evidence file's self-report. The prompt directs independent verification (resolve the active marketing cycle yourself; re-grep the gate sentence; `ls` the throwaway path), which is the mitigation.

A secondary risk is thin coverage inherent to a single-task markdown phase: with no runtime gate, the review leans entirely on the appendix sweeps and the behavioural-evidence reconciliation. This is mitigated by re-running each check independently (not trusting the fr-4-1 evaluator) and by the human-decision sidebar forcing an explicit resolution of each before APPROVE. Finally, the sitemap route's downstream correctness (whether the page ids it writes actually thread through `wireframe`/`design`/`library`) is only fully exercised when those later routes run — noted so the Phase 7 full-spec review's cross-source parity audit can confirm it empirically.
