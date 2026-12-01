# Human Decision — ffr-4-review: Phase 4 (content-hierarchy route)

This step runs in the main conversation thread (not a subagent). The orchestrator reads the Phase 4 review report and presents the findings across three sequential decision points. Because Phase 4's load-bearing dimension is scope correctness rather than a quantitative audit, Decision 1 frames the code findings around the **text-only / page-only scoping verdict**. Complete all three decisions before proceeding. Follow `.context/praxis/templates/review/human-decision.md` for the general three-gate structure; the Phase-4 framing below layers on top.

---

## Decision 1: Code Findings + Scope-Correctness Verdict

Present, from the review report:

- The **scope-correctness verdict**: is the content-hierarchy route text-only AND page-only, with the no-layout boundary held cleanly against wireframe? Is the write path the altitude `pages/{page}/content-hierarchy.md` shape? Is routes.md registered correctly (entry under Planning, Status five→six, wireframe entry left for Phase 5)? Is boundary integrity intact (`git status` shows only the two intended files)? Are the two coordination notes (Phase-7 altitude scaffold; Phase-5 wireframe-entry reword) recorded?
- Code findings grouped by severity: **Critical** / **High** / **Medium** / **Low** (or "None" per bucket).

Options:

- **APPROVE** — the route is correctly scoped (text-only, page-only, no layout), correctly registered, and correctly bounded (no leak into wireframe/priority-guide/pin schema). No blocking findings. Phase 4 is done; Phase 5 may proceed. Optionally note which minor findings are deferred.
- **REQUEST_CHANGES** — the route is sound but findings must be fixed. Specify which (e.g. "REQUEST_CHANGES: strip the layout-note allowance from the content stage, fix the Status count, and all mediums"). "Fix all" means every severity, low included.
- **BLOCK** — the text-only/page-only boundary is broken (layout leaked into the content stage, or the route authors below the page altitude), or the deliverable leaked into a file a later phase owns (wireframe/SKILL.md, priority-guide.md, the pin schema). The most relevant task (`ffr-4-1`) is marked `status: failed`. Do not APPROVE past a broken scope boundary — a content-hierarchy route that permits layout defeats the reason the route exists.

Reply `APPROVE`, `REQUEST_CHANGES: <scope>`, or `BLOCK: <what boundary is broken, or which owned file leaked>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". This phase is a clean route-extraction with a pinned design decision (the altitude write path); a lesson about "extract a stage as its own route with a sharpened boundary" or about pinning a forward-dependent write path with a coordination note is plausible but not required. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations — or "None". The thin-adapter review prompt with no phase-specific appendix (a deliberate departure from ffr-1/2/3-review's appendix pattern) may warrant a catalogue note if the "single-SKILL scoping review needs no appendix" shape recurs. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix step (Decision 1 APPROVE skips it and proceeds to documentation); Decision 2 and Decision 3 Approve/Modify entries → applied inline by review-fix. All three feed one review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation know the settled scope. On BLOCK, the documentation step records the blocked state and the specific broken boundary durably.
