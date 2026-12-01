# Task Creation Result — wpi-4-review

## Task overview

`wpi-4-review` is the Phase 4 boundary review in the `wordpress-integrations` spec. It executes the review-pipeline shape (review → human-decision → review-fix → documentation) per the canonical phase-review pattern. Phase 4 is explicitly named in the spec's Review Triggers section: "After Phase 4 — the Yoast integration's defensive posture and free-build-without-Yoast no-op path warrant explicit verification before further work." The review's output drives a human-in-the-loop decision: APPROVE (proceed to Phase 5), REQUEST_CHANGES (remediate findings via review-fix, then proceed), or BLOCK (mark a Phase 4 task `failed` and halt).

The task's `dependencies` are `[wpi-4-1, wpi-4-2]` — both Phase 4 implementation tasks must be passed before the review can run. Both `requires_human_review: true` is set on the review task itself.

The review report has the canonical three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and three Phase-4-specific appendices layered after Section 3 and before the final Recommendation:

- **Appendix A — Defensive-posture independent re-verification**. The reviewer re-runs the Yoast-deactivated path (`make wp SITE=free plugin deactivate wordpress-seo` → reload editor → confirm zero JS errors + full functionality) on the free docker site. The wpi-4-2 evaluator's Path B verdict is informational; the reviewer's independent re-run IS load-bearing. This is the spec's named architectural anchor for Phase 4 ("Yoast integration as a defensive boundary").

- **Appendix B — Sync-callback discipline audit**. The reviewer reads the registered `content` modification callback at HEAD and confirms it is synchronous (no `await`, no `async` declaration, no `.then(...)` chains where the chained promise is returned, no fetch/apiFetch invocations). The failure mode (Yoast analysis breaks silently with no console error) is the canonical Phase 4 trap; the audit is mechanical and takes minutes.

- **Appendix C — apiFetch rejection-shape audit**. Per lesson `wp-apifetch-parse-false-rejects` (weight 2), the reviewer confirms the fetch wrapper's catch branch handles the non-2xx contract correctly. For `parse: false`, `err instanceof Response` discrimination + Vitest mocks using `mockRejectedValueOnce(new Response(...))`. For `parse: true` (default), `WP_Error`-shaped catch + Vitest mocks using `mockRejectedValueOnce({code, message, data})`. The catch branch must NOT throw, must NOT update `cachedHtml`, must NOT call `YoastSEO.app.refresh()`.

The three appendices target the three Phase 4 architectural anchors (defensive posture, sync-callback discipline, rejection-shape handling). Each maps to a fail-eligible failure mode — Appendix A's Path B is a CRITICAL gate (free build crashes when Yoast absent), Appendix B's sync-callback violation is a CRITICAL gate (Yoast analysis breaks silently), Appendix C's rejection-shape mishandling is a HIGH/CRITICAL gate per the specific violation shape.

## Template catalogue patterns referenced

### Review: adapting `templates/review/phase-review.md`

Adapted with Phase 4-specific Analysis Dimensions (defensive posture, version-pin handling, bootstrap order, sync-callback discipline, apiFetch rejection-shape, debounce window selection, A3 status, cross-build path correctness, boundary discipline, lessons enumeration, task design assessment).

Three Phase-4-specific appendices layered AFTER Section 3 and BEFORE the final Recommendation, following the canonical phase-review adaptation pattern (the same pattern wpi-3-review used with three appendices for sweep verification, browser-validation closure, and helper-contract integrity).

The three-section spine is preserved verbatim. Severity categories tuned to Phase 4 archetypes (CRITICAL: sync-callback violation, free build crashes on Yoast-absent path, unwrapped external call on Yoast-absent path; HIGH: bootstrap order inverted, apiFetch rejection mocked wrong, missing version-gate notice, version-compare direction flipped, debounce hardcoded; MEDIUM: missing inline rationale comment, postId/values reader without recorded rationale, lessons enumeration drift, A3 still pending, diagram not updated; LOW: cosmetic).

Recommendation Decision triggers tuned per verdict (APPROVE: all three appendices pass + zero High/Critical findings; REQUEST_CHANGES: a defensive-coding gap or version-gate-direction or debounce-branch issue; BLOCK: sync-callback violated or free build crashes on Yoast-absent path or apiFetch rejection updates cachedHtml on non-2xx).

Closure-Phase Sidebar OMITTED — this is a phase review, NOT a closure/full-spec review.

Working-directory placeholder substituted with the literal `/data/projects/wp-component-editor/`.

### Human-decision: adapting `templates/review/human-decision.md`

Standard three-gate script (Decision 1 Code Findings / Decision 2 Lessons / Decision 3 Template Catalogue). The three appendices' verdicts (Path B re-run / sync-callback / apiFetch rejection) inform Decision 1's discussion but do not introduce additional decision gates.

The Closure-Phase Sidebar is OMITTED per the phase-review-not-full-spec-review framing.

### Review-fix: adapting `templates/review/review-fix.md`

Standard template with minimal Phase-4-specific adaptation. The prompt's "What to do" section lists Phase-4-likely fix shapes: sync-callback restructuring (extract fetch out of callback into subscriber), version-gate direction correction, defensive-coding gap closure, debounce-window `__FEATURE_LIVE_PREVIEW__` branch addition, A3 row update.

The orchestrator-passes-human-decision-handoff pattern is honoured — the review-fix subagent reads the human-decision handoff for scope rather than re-asking the human.

### Documentation: adapting `templates/documentation/review.md`

The review pipeline's context contract (review_handoff + human_decision_handoff + review_fix_handoff optional + task_status_intent) is consumed. The session records the review verdict, the three decision-gate outcomes, the three appendix outcomes, and (if applicable) the review-fix outcome.

Phase 4-specific documentation additions:

- Diagram update assessment for `architecture/overall-architecture.md` — the wpi-4-2 documentation step may have updated it; the review documentation step confirms or surfaces.
- Assumption A3 audit — confirm the wpi-4-2 step's update at HEAD.
- Phase boundary signalling — Phase 4 is fully complete when this task passes; next task is `wpi-5-1`.

Commit type `review` per the existing phase-{1,2,3}-review convention.

Working-directory placeholder substituted with the literal `/data/projects/wp-component-editor/`.

## Validations rationale

The task's `validations` array is `[]` — review tasks have no automated gates. The appendices' independent re-verifications (Path B re-run, sync-callback audit, apiFetch rejection audit) are the qualitative "validations" but they are not in the canonical `validations` array shape that the evaluator step consumes.

## Prompt design choices

The review prompt is optimised for four failure modes:

1. **Section spine collapse (structural)** — a review report that emits only Section 1 (with Sections 2 and 3 absorbed as subsections or footnotes) erases the spine and degrades the human-decision step's three-gate structure. The prompt's "Output Format" section preserves the three sections verbatim with the appendices clearly layered after Section 3. The phase-review.md template's non-negotiable-spine framing is cited at the top of the prompt.

2. **Sync-callback violation missed (CRITICAL gate)** — the review's Appendix B is mechanical and explicit. The audit is a five-step procedure: find the callback, check NOT async, check NO await, check NO then-chain-returning, check NO fetch inside, check returns string synchronously. The prompt prescribes each step; the human-decision prompt's Decision 1 walks through any CRITICAL findings.

3. **Defensive-posture re-verification skipped (silent CRITICAL gate)** — the review's Appendix A is the spec's named verification trigger ("the Yoast integration's defensive posture and free-build-without-Yoast no-op path warrant explicit verification before further work"). The prompt prescribes the exact six-step re-run procedure with state-restoration discipline.

4. **apiFetch rejection-shape drift (HIGH/CRITICAL gate)** — the review's Appendix C cross-checks the production catch branch against the Vitest mock shape. The lesson `wp-apifetch-parse-false-rejects` (weight 2) explicitly names the test-mock-doesn't-match-rejection-contract failure mode as the canonical pa-9-2 iter-1 failure shape. The prompt prescribes the discrimination check + the mock-shape check per parse mode.

## Concerns and risks

The principal risk is **sync-callback discipline appearing intact at HEAD but failing under runtime conditions the audit can't reproduce**. Yoast's API has subtle timing: the registered callback is called on every analysis tick, including ticks the audit may not exercise (window focus events, navigation events, manual `YoastSEO.app.refresh()` calls). If the callback is syntactically synchronous but accidentally references a `let` whose value is `Promise`-typed (e.g., `cachedHtml = someAsyncCall()` somewhere), the audit might miss it. The mitigation: the audit checks the callback's RETURN TYPE (string), and the Vitest tests exercise the sync-callback discipline. The combination should catch this; if it doesn't, the failure surfaces in Path A's browser test (Yoast sidebar shows nothing or `[object Promise]`).

A secondary risk is **Appendix A's restoration discipline failure**. If the reviewer deactivates Yoast (step 2) but agent-browser crashes before step 9 (restoration), Yoast stays deactivated. Subsequent agent-browser sessions against the free site behave differently than a fresh test environment expects, polluting downstream observations. The mitigation: the prompt's section explicitly names the restoration step and the verification (`plugin list --status=active`) as non-skippable. The fallback path also has a restoration step.

A tertiary risk is **lessons enumeration drift in the review's own handoff**. The review reads five prescribed lessons (the wpi-4-2 ones) and may need to cite them in Section 1 or Section 2. A reviewer who paraphrases the lesson ids or invents new ones creates a meta-audit gap — the review itself violates the lessons-enumeration discipline it's auditing. The mitigation: the prompt's Context Loading Procedure step 9 names the five lesson detail files by file path; citations in Section 1 findings reference the id verbatim.

A quaternary risk is **Appendix A's fallback path producing weaker evidence**. If agent-browser crashes, the reviewer falls back to cURL + dist-bundle inspection. The fallback verdicts are evidence-grounded per `browser-crash-fallback-via-analysis` (weight 4) and the lesson explicitly says fallback verdicts are valid. But they do not exercise the dynamic JS path (the bridge module's runtime behaviour when Yoast is absent). A subtle defensive-coding gap might pass the static-analysis fallback while still throwing at runtime. The mitigation: the prompt notes the fallback is valid AND that the runtime-only failure mode is rare for try/catch-wrapped code; the dual-discipline (Vitest tests + Appendix B audit) catches it before runtime.

A quinary risk is **the human-decision step's three-gate structure being collapsed to a single yes/no**. The orchestrator runs this step in the main conversation thread; a human conversing in shorthand ("approve all") might bypass the per-gate granularity. The mitigation: the human-decision prompt's structure explicitly walks each gate in sequence; the orchestrator's responsibility is to honour the structure rather than skip ahead.

Risk overall is low — Phase 4 has the canonical Critical-gate failure modes well-defined (sync-callback, free-build-no-op, apiFetch rejection), the three appendices target each gate, and the human-decision step provides the safety valve. The phase review's role is structural verification, not catching subtle defects the wpi-4-2 evaluator already caught.
