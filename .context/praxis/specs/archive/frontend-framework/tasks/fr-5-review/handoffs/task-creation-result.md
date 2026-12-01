# Task Creation Result — fr-5-review

## Task overview

fr-5-review is the Phase 5 boundary review — the review-pipeline task that gates the `wireframe` route before the spec advances to Phase 6. It reviews the single Phase 5 implementation task, fr-5-1, whose deliverables are `.frameworks/frontend/routes/wireframe/SKILL.md` (the second conversational route in the frontend tree) and `generator/validation-evidence.md` (a main-thread behavioural-validation record). Its passing closes Phase 5, advances `current_phase` to 6, and sets `next_task` to fr-6-1.

## Template catalogue patterns referenced

Base pipeline: `review-pipeline.yaml` (review → human-decision → review-fix → documentation).

Review: `templates/review/phase-review.md`, adapted for a single-phase review of one task. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim; phase-specific concerns are layered as a `## Phase 5-Specific Analyses` appendix after Section 3 (A: Conversational-Archetype Conformance — including the content-before-layout gate and taste-free discipline — & Behavioural-Evidence Reconciliation; B: Portability Residue Sweep & two-template wireframe Schema-Parity). Modelled on fr-4-review's structure and re-pointed at the wireframe route: where fr-4-review weighed a single-artefact whole-site sitemap schema, fr-5-review weighs the two-stage content-then-layout gate structure, the taste-free content-first discipline, and Element-4 parity across TWO templates (priority-guide.md + page-scaffold.md). The load-bearing carry-over is the `conversational-skill-validation-discipline` three-layer reconciliation (generator-record vs evaluator-reread vs reviewer Appendix-A) of the behavioural-validation evidence.

Human-decision: `templates/review/human-decision.md`, three gates intact, with a Phase-5 sidebar (modelled on fr-4-review's sidebar) resolving conversational conformance + the content-before-layout gate + taste-free discipline + behavioural-evidence integrity + portability + two-template schema-parity as part of Decision 1.

Review-fix: `templates/review/review-fix.md`, minimal adaptation (the template is generic) — notes the human-decision step owns scoping, that verification is re-read + re-grep + re-check-evidence (not code gates), that any wireframe schema fix stays byte-symmetric with BOTH fr-1-3 templates + spec Data Models, that a missing content-before-layout gate or diluted taste-free discipline must be restored, and that any SKILL prose change bearing on recorded behaviour requires re-running the affected behavioural scenario main-thread and refreshing the evidence record.

Documentation: `templates/documentation/review.md`, with an injected AVL audit (A2 derive-messaging is first-exercised this phase and gets partial support, not a full close; A1 continues partial; A3–A7 as-is) and a next_task recompute to fr-6-1.

Template approach: adapting (each prompt adapts its template; the review prompt is the fr-4-review shape re-pointed at Phase 5's two-stage conversational task with a behavioural-evidence appendix).

## Validations rationale

`validations: []` — review tasks carry no mechanical validations of their own; the review step re-runs the fr-5-1 portability grep, the phase-gate grep (including the content-before-layout gate check), the two-template schema-parity check, and the behavioural-evidence quote-source spot-checks independently inside its appendices rather than trusting the task evaluator. Phase 5 has no runtime code, so there is no type-check/lint/test/build/browser gate to re-run.

## Prompt design choices

The review prompt is optimised to catch the failure modes specific to a conversational-route phase that would propagate silently into the downstream `design` and `library` routes. The first is a broken conversational contract — a missing or collapsed phase gate — with the Phase-5-specific sharpening that the **content-before-layout gate** is load-bearing: if the taste-free content stage does not close before the layout stage opens, taste leaks backward into content decisions and the content-first discipline the whole route exists to enforce is defeated. The archetype-conformance appendix re-runs the gate grep and checks the stage separation directly, and it checks Element 3's taste-free discipline in both the SKILL prose and the recorded content-stage response.

The second, the load-bearing carry-over from fr-4-review, is a void behavioural validation: because fr-5-1's generator authored AND validated the SKILL main-thread, the review must confirm the validation was a real main-thread recording rather than a static-prose audit, and it reconciles the three layers itself (Appendix A spot-checks verbatim quote-source fidelity against the live sibling sources, the no-auto-dispatch wait at the content gate, the no-layout-in-the-content-stage assertion, and the throwaway-tree cleanup) — the reviewer is Layer 3 of the discipline's cross-check.

The third and fourth are portability leaks and wireframe schema drift, both of which propagate into the design route that reads the page ids the wireframe route writes; Appendix B re-runs the portability sweep independently and confirms Element-4 parity across BOTH fr-1-3 templates (the two-template parity is the key schema difference from fr-4-review's single-template check), plus the runtime-re-read embedding.

The AVL guidance is deliberately calibrated against over-claiming: Phase 5 is the first content stage, so it is the first exercise of A2 (derive-messaging) — but one page's content stage gives A2 partial supporting evidence, not a full close, so the prompt directs the reviewer and the documentation step to say exactly that and leave A2 open (or `Refined` only on a grounded qualification). A1 (route decomposition) accrues continued partial support from a second conversational route, not a close. After the phase-review pass a Low refinement (L2) was applied: the documentation step now states the AVL-write ownership boundary explicitly — the fr-5-1 documentation step owns the initial partial-evidence write of the A2/A1 transitions, and this review's documentation step audits and confirms that write landed rather than duplicating it (writing A2/A1 itself only if the initial write is absent or the human's Decision-1 rationale directs a qualification it did not capture).

## Concerns and risks

The chief risk is the integrity of the main-thread behavioural validation itself: if fr-5-1's generator was dispatched as a subagent (voiding the validation), the review must catch it — the Appendix-A reconciliation is the backstop, but it depends on the reviewer genuinely re-reading the live sources rather than trusting the evidence file's self-report. The prompt directs independent verification (resolve the active marketing cycle yourself; re-grep the gate sentence; `ls` the throwaway path), which is the mitigation.

The Phase-5-specific risk is a **subtle taste-free-discipline violation** — a content stage that specifies layout or colour in a way that reads as reasonable but defeats the content-first separation. This is why the review checks the discipline in two places (the SKILL's Element 3 rule and the recorded content-stage response) and treats a content stage carrying layout/colour as a code finding rather than a stylistic note.

A secondary risk is thin coverage inherent to a single-task markdown phase: with no runtime gate, the review leans entirely on the appendix sweeps and the behavioural-evidence reconciliation. This is mitigated by re-running each check independently (not trusting the fr-5-1 evaluator) and by the human-decision sidebar forcing an explicit resolution of each before APPROVE. Finally, the wireframe route's downstream correctness (whether the `page` ids and page-scaffold sections it writes actually thread through `design`/`library`) is only fully exercised when those later routes run — noted so the Phase 7 full-spec review's cross-source parity audit can confirm it empirically.
