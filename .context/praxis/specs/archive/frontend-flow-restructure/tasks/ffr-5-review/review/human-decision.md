# Human Decision — ffr-5-review: Phase 5 (Rendered wireframe route)

This step runs in the main conversation thread (not a subagent). The orchestrator reads the Phase 5 review report and presents the findings across three sequential decision points. Because Phase 5's load-bearing dimension is render-only scope correctness rather than a quantitative audit, Decision 1 frames the code findings around the **render-only scoping verdict**. Complete all three decisions before proceeding. Follow `.context/praxis/templates/review/human-decision.md` for the general three-gate structure; the Phase-5 framing below layers on top.

---

## Decision 1: Code Findings + Render-Only Scope-Correctness Verdict

Present, from the review report:

- The **render-only scope-correctness verdict**: does the rewritten wireframe route now RENDER neutral-token grayscale variants into the Astro playground, and has it SHED the content stage (now content-hierarchy's)? Did it correctly OMIT the design-only apparatus (floor / motion / expressive-budget / adversarial)? Is the write path the altitude `pages/{page}/wireframes/` shape (reading `content-hierarchy.md`, rendering into the Astro tree)? Did the browser road-test actually prove a grayscale render (served, direct-URL nav, screenshot present, determinism byte-identical, throwaway cleaned up)? Is `page-scaffold.md` deleted with the footer/catalogue fixed and the two forward coordination notes (-> ffr-6-1, -> ffr-7-1) recorded? Is boundary integrity intact (no leak into design/SKILL.md, init/SKILL.md, or the pin schema)? Was the frontmatter rewritten to the render nature? Did wireframe avoid restating the pin schema?
- Code findings grouped by severity: **Critical** / **High** / **Medium** / **Low** (or "None" per bucket).

Options:

- **APPROVE** — the route correctly renders, is correctly scoped (renders, content stage shed, design-only apparatus omitted), correctly bounded (no leak into design/init/pin schema), the road-test evidence holds, and page-scaffold.md is retired with its references handled (fixed in-scope or carried forward). No blocking findings. Phase 5 is done; Phase 6 may proceed. Optionally note which minor findings are deferred.
- **REQUEST_CHANGES** — the route is sound but findings must be fixed. Specify which (e.g. "REQUEST_CHANGES: name the omitted floor/motion apparatus explicitly as design-only, fix the write path to the altitude folder, and all mediums"). "Fix all" means every severity, low included.
- **BLOCK** — a load-bearing boundary is broken: the content stage was not shed (wireframe still authors content), a design-only apparatus (floor/motion/budget/adversarial) leaked into wireframe, the browser road-test never actually proved a grayscale render, or the deliverable leaked into a file a later phase owns (design/SKILL.md, init/SKILL.md, the pin templates/schema). The most relevant task (`ffr-5-1`) is marked `status: failed`. Do not APPROVE past a broken scope boundary — a wireframe route that still authors content, or that grew the design apparatus, defeats the reason the three-stage split exists.

Reply `APPROVE`, `REQUEST_CHANGES: <scope>`, or `BLOCK: <what boundary is broken, or which owned file leaked>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". This phase applied `conversational-skill-validation-discipline` (the generator-recorded main-thread render road-test verified by the evaluator) and `deterministic-dispatch-vs-dynamic-execution` in a new setting — a route that RENDERS (drives the playground + agent-browser) rather than merely facilitates conversation; a lesson candidate about "a route rewrite that flips a stage from text to rendered while shedding the prior stage's ownership" or about carrying forward dangling references when retiring a shared template is plausible but not required. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations — or "None". The combining-generator shape (praxis-route-update + skill-implementation with a deliberate frontmatter-override) and the browser-roadtest evaluator applied to a wireframe render may warrant a catalogue note if the "wholesale route rewrite that changes the route's nature (and its frontmatter)" shape recurs. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK -> review-fix step (Decision 1 APPROVE skips it and proceeds to documentation); Decision 2 and Decision 3 Approve/Modify entries -> applied inline by review-fix. All three feed one review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation know the settled scope. Note that review-fix must NOT re-run the browser road-test — if a finding concerns render evidence, it routes back to the generator via re-review, not a fix-step re-execution. On BLOCK, the documentation step records the blocked state and the specific broken boundary durably.
