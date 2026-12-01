# Human Decision — fr-1-review (Phase 1: Skeleton & registration)

Recorded by the orchestrator from the main-thread decision gate. Review report:
`.context/praxis/specs/frontend-framework/reviews/phase-1-review.md`
Review handoff: `handoffs/review-result-1.md` (Recommendation: APPROVE).

## Decision 1 — Code / Content Findings: REQUEST_CHANGES (fix all)

The human elected **REQUEST_CHANGES** with **fix all** — every severity is in scope
(no severity was excluded). Route all of the following to the review-fix step:

- **M1** — Advance AVL row **A5** from `Pending` → `Confirmed` in
  `.context/praxis/specs/frontend-framework/spec.md`. Evidence: fr-1-3's five
  `.frameworks/frontend/templates/` files are genuinely design-artefact-shaped
  (zero question-corpus `{categories,frameworks,questions}` keys).
- **L1** — Portable pin templates (`pin-rationale.md` / `pin-meta.yaml`, and any
  other portable-tree deliverable) name a specific downstream stack (Blade,
  Alpine.js) illustratively. Generalise/neutralise the stack references so the
  portable tree does not presume a downstream implementation stack.
- **L2** — Add the numeric route count ("five") to the `### frontend` registry
  entry in `.frameworks/README.md`, matching the sibling entries' convention.
- **L3** — Remove the phantom forward-references to non-existent "fr-1-review
  finding L2/L3" from fr-1-3's `task-creation-result.md` and `manifest.yaml`
  (planning artifacts only).

### Phase-1 Sidebar resolution (part of Decision 1)

- **Portability** — Accepted. Appendix A's independent re-run found zero
  subject/project identifiers across all eight portable files (host dispatch
  skill + registry entry correctly excluded as project-local infrastructure).
  No live portability leak. (L1 above is a portability-strictness polish —
  stack-name generality — not a subject-identifier leak.)
- **Pin-schema seed** — Accepted. Appendix B confirms the pin templates are
  byte-symmetric with spec Data Models (all five `meta.yaml` keys, exact
  spelling, four-file set complete) and carry the canonical-source pin sentence.
  Correct seed for fr-6-1 / fr-7-1 to mirror.
- **A5** — Confirmed advancing to `Confirmed` (actioned as M1 above; the
  documentation step / review-fix performs the `spec.md` edit).

## Decision 2 — Lessons: Approve

- Approve sharpening **`three-layered-portability-discipline`** (keep weight 3)
  to define a canonical, uniform layer-3 grep token set applied across all
  portable-tree tasks (the gap that let L1 through).

## Decision 3 — Template Catalogue: Approve

- Approve standardising the **Phase-Po portability token set** across
  portable-tree tasks so every portable deliverable is swept with the same
  identifier list.

## Routing

Decision 1 = REQUEST_CHANGES → dispatch **review-fix** (applies code/content
fixes M1, L1, L2, L3 + the approved Decision 2 lesson edit + the approved
Decision 3 template-catalogue edit), then **documentation**.
