# Task Creation Result — ffr-5-review

## Task overview

- **ID / title**: ffr-5-review — "Phase 5 review — rendered wireframe route"
- **Phase**: 5 (Rendered wireframe Route)
- **Dependencies**: ffr-5-1
- **What it accomplishes**: The phase-boundary go/no-go review for Phase 5. Verifies that ffr-5-1's wireframe rewrite is correctly scoped (renders neutral-token grayscale variants; content stage shed to content-hierarchy; design-only apparatus omitted), that the browser road-test genuinely proved a grayscale render, that `page-scaffold.md` was retired cleanly with its dangling references carried forward, that no pin-schema drift crept in, and that the deliverable did not leak into files later phases own. Closes AVL A3 and routes to Phase 6.

## Template catalogue patterns referenced

- **review**: `review/prompt.md` is a thin adapter over `templates/review/phase-review.md` (mirrors ffr-3-review / ffr-4-review house style): it points the reviewer at the base template for the full methodology and the non-negotiable three-section spine, and layers Phase-5-specific focus areas on top. NO phase-specific appendix (like ffr-4-review, and unlike ffr-3-review's six-source parity matrix) — a single-route scope/boundary review has no quantitative per-key matrix to build.
- **human-decision**: adapts `templates/review/human-decision.md`; Decision 1 frames the code findings around the render-only scope-correctness verdict (the inverse of Phase 4's text-only verdict); Decisions 2 and 3 are the standard lesson and template-catalogue gates. Carries the explicit instruction that review-fix must not re-run the browser road-test.
- **review-fix**: adapts `templates/review/review-fix.md`; carries the Phase-5 boundary discipline (fixes stay within wireframe/SKILL.md + routes.md + priority-guide.md footer; must not touch design/SKILL.md, init/SKILL.md, the pin schema, or composition-model.md) and the do-NOT-re-run-the-road-test rule (render-evidence defects route back to the generator via re-review).
- **documentation**: `templates/documentation/review.md` (review-pipeline shape). Closes AVL A3; confirms the coordination-note carry-forward (two new -> ffr-6-1/ffr-7-1, the standing DRIFT-GUARD note, and ffr-4-1's two notes closed by ffr-5-1); advances current_phase to 5 and next_task to ffr-6-1 on pass.

## Validations rationale

`validations: []` — a review task runs no mechanical gate; its work is reading, cross-checking, and the three-gate human decision. The base review pipeline (review -> human-decision -> review-fix -> documentation) is the correct shape.

## Prompt design choices

- **Render-only scope correctness is the load-bearing review dimension** — deliberately framed as the inverse of Phase 4's text-only check. The prompt gives the reviewer concrete greps (design-only-apparatus terms must appear only in negation prose; pin-field terms must not appear as wireframe's own schema; the Status count must still read six) so the scope verdict rests on mechanical evidence, not impression.
- **Browser road-test evidence is verified, not re-run** — the review prompt mirrors the Phase Br discipline from the ffr-5-1 evaluator (screenshot present, determinism byte-identical, throwaway cleaned up) and explicitly tells the reviewer not to re-run agent-browser, consistent with the restricted-browser-permissions reality for dispatched agents.
- **The coordination-note sweep is spelled out** — two new open notes (-> ffr-6-1, -> ffr-7-1) for the deleted-template dangling references, the standing DRIFT-GUARD note still open, and ffr-4-1's two notes now closed by ffr-5-1 — with the carry-forward integrity check (named file contains the drift) so a paraphrased or mis-tagged note is caught (the exact miss ffr-3-review's M1 surfaced).
- **AVL A3 disposition is pinned** — A3 is scoped to Phase 5, so the review and documentation prompts both require the recorded disposition to match the road-test evidence (Confirmed vs partial-Pending), guarding against both overclaim and a false absence claim.

## Post-authoring review fixes (ffr-5 task-authoring review)

The phase-authoring review prompted one change touching this task: the documentation prompt's coordination-note carry-forward now enumerates the other standing open notes ([ffr-1-1] DRIFT-GUARD; [ffr-4-1] -> ffr-7-1 init altitude scaffold; [ffr-3-1] -> ffr-6-1 index.html-vs-.astro; [ffr-3-1] -> ffr-9-2 governing-spec prose) rather than only ffr-5-1's two new notes and ffr-4-1's two closures. The review prompt already carried the generic `COORDINATION-NOTE (open)` sweep as the safety net; this makes the documentation step's carry-forward explicit rather than sweep-dependent.

## Predecessor deviations

Not applicable at authoring time — ffr-5-1 has not run yet. The review will read ffr-5-1's actual deviations (the frontmatter rewrite, reuse-vs-lighter Astro conventions, write path, page-scaffold retirement, durable-notes shape — all pre-approved planner divergences per the ffr-5-1 documentation prompt) from its handoffs at review time.

## Concerns and risks

- **Render-evidence quality is the crux.** The review's hardest judgement is whether the road-test genuinely proved a grayscale render (not merely that a variant rendered). The prompt directs the reviewer at the concrete evidence (grayscale computed styles, determinism md5s, screenshot presence) rather than accepting a prose claim, and treats an absent screenshot / failed determinism as a High finding and a lingering throwaway subtree as Critical — mirroring the ffr-5-1 evaluator's Phase Br so the two layers agree.
- **Interim inconsistency is expected, not a finding.** design/SKILL.md and init/SKILL.md will still reference the deleted page-scaffold.md (and design the old flat path) until Phases 6 and 7 rework them. The prompt frames this as deliberate and tracked (the two coordination notes), so the reviewer does not flag the interim inconsistency as scope drift — the same shape ffr-4-review handled for the content-hierarchy/wireframe catalogue overlap.
