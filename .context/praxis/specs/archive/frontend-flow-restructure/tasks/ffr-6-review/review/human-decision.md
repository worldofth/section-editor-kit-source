# Human Decision — ffr-6-review: Phase 6 (design Route Rework)

This step runs in the main conversation thread (not a subagent). The orchestrator reads the Phase 6 review report and presents the findings across three sequential decision points. Because Phase 6's load-bearing dimension is Astro-render-migration correctness rather than a quantitative audit, Decision 1 frames the code findings around the **render-migration scope verdict**. Complete all three decisions before proceeding. Follow `.context/praxis/templates/review/human-decision.md` for the general three-gate structure; the Phase-6 framing below layers on top.

---

## Decision 1: Code Findings + Astro-Render-Migration-Correctness Verdict

Present, from the review report:

- The **render-migration scope verdict** across the four axes: (1) did the render primitive migrate from raw standalone Tailwind-HTML to Astro composition-model `.astro` variants? (2) did the input migrate from the flat `wireframes/{page}.md` + "page-scaffold sections" to the rendered wireframe variants + `pages/{page}/wireframes/` notes as starting variants? (3) did the pin-write migrate from `library/{pin-id}/` to altitude-keyed `design/` folders under the graph schema? (4) did the rendered-half naming reconcile from `index.html` to the two-tree `.astro` shape across all four parity sources with the eight schema KEYS untouched? Plus: was the full apparatus (floor/motion/budget/adversarial) PRESERVED (not dropped)? Did the browser road-test actually prove the reworked mechanics on Astro built output (build, serve, floor+motion on built output, determinism byte-identical, altitude-pin + `render-link` round-trip, throwaway cleaned up)? Does ffr-6-2's adversarial-pre-read input contract match design's reworked handover cell-for-cell? Is boundary integrity intact (no leak into init/SKILL.md, the specs' Data Models keys, or wireframe/content-hierarchy/composition-model)? Was the frontmatter rewritten to the reworked substrate?
- Code findings grouped by severity: **Critical** / **High** / **Medium** / **Low** (or "None" per bucket).

Options:

- **APPROVE** — all four migration axes landed, the full apparatus is preserved, the four-source rendered-half reconciliation is clean with the schema keys intact, ffr-6-2's contract matches the handover, the road-test evidence holds, and boundary integrity is intact. No blocking findings. Phase 6 is done; Phase 7 may proceed. Optionally note which minor findings are deferred.
- **REQUEST_CHANGES** — the rework is sound but findings must be fixed. Specify which (e.g. "REQUEST_CHANGES: close the residual flat-wireframe path reference, reconcile the last `index.html` hit in library, and all mediums"). "Fix all" means every severity, low included.
- **BLOCK** — a load-bearing migration axis did not land or a preserved boundary is broken: the render primitive is still raw standalone HTML, the input still consumes page-scaffold/flat-wireframe, pins still land in `library/{pin-id}/`, the rendered-half reconciliation broke six-source parity or a schema KEY was changed, a design apparatus (floor/motion/budget/adversarial) was DROPPED, the browser road-test never proved the reworked mechanics on built output, or the deliverable leaked into a file a later phase owns (init/SKILL.md, the specs' Data Models keys, wireframe/content-hierarchy/composition-model). The most relevant task (usually `ffr-6-1`) is marked `status: failed`. Do not APPROVE past a half-migrated route — a design route still on the old flat-HTML primitive, or one that lost its apparatus, defeats the reason the restructure exists.

Reply `APPROVE`, `REQUEST_CHANGES: <scope>`, or `BLOCK: <which migration axis failed, which apparatus was dropped, or which owned file leaked>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". This phase applied `conversational-skill-validation-discipline` (the generator-recorded main-thread render road-test verified by the evaluator, now against a full-apparatus route on built output) and `content-equality-dirty-tracking-neuters-force-refresh` (the watch against a dead re-emit/re-point affordance under the composition model's reference re-pointing). A lesson candidate about "migrating a route's render primitive while preserving its apparatus" or about "a lockstep renamed-identifier prose sweep across parity sources that leaves the schema keys locked" is plausible but not required. For each recommendation, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations — or "None". The combining-generator shape (praxis-route-update + skill-implementation with a deliberate frontmatter-override) applied to a second render route, and the browser-roadtest evaluator applied to a full-apparatus design gate, may warrant a catalogue note if the "wholesale render-primitive migration of an existing route" shape recurs. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK -> review-fix step (Decision 1 APPROVE skips it and proceeds to documentation); Decision 2 and Decision 3 Approve/Modify entries -> applied inline by review-fix. All three feed one review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation know the settled scope. Note that review-fix must NOT re-run the browser road-test — if a finding concerns render evidence, it routes back to the generator via re-review, not a fix-step re-execution. On BLOCK, the documentation step records the blocked state and the specific broken migration axis or leaked file durably.
