# Human Decision: cef-5-review — Phase 5

Timestamp: 2026-04-17T11:15:00Z

## Decision 1: Code Findings — REQUEST_CHANGES

Fix all code findings. H1 is scoped to a **new task** (cef-5-3) rather than review-fix, because it represents a fundamental UX failing of what Phase 5 was meant to deliver: the config editor must visually distinguish handle-reference child sections from inline section objects, otherwise users cannot safely edit inline sections without accidentally deleting them.

- **H1** — Not in review-fix scope. **Spawn new task cef-5-3** to build the missing UI affordance: inline section objects (with nested fields) must render with a visibly distinct treatment from handle-reference strings. The git-checkout restore of `content-22.yaml` is part of cef-5-3's scope, not a separate commit. cef-5-review will re-run after cef-5-3.
- **M1** — Fix in review-fix. Update `tab.yaml` (and audit other surfaces flagged by cef-5-1's sweep) to use `sections: "pickerFieldTypes"` for their inner Fields controls so `child-section` is excluded cross-surface.
- **M2** — Fix in review-fix. Add a unit test for `EditorStateContext.addSection` that exercises the `sectionLists`-threading path.
- **M3** — Fix in review-fix. Update `architecture/recursive-nesting.md` (or add a changelog note) reflecting the Phase 5 additions.
- **L1** — Fix in review-fix. Cosmetic cleanup in `children.yaml`.
- **L2** — Fix in review-fix. `EditorStateContext` symmetry.

## Decision 2: Lessons — APPROVE LESSON CHANGES

All lesson catalogue changes approved:
- **New** `schema-generation-invariant` (weight 1, architecture) — run `npm run generate:schema` rather than hand-editing schemas.
- **New** `mutation-context-wiring` (weight 1, react) — provider mutation entry points must thread context into data-layer calls.
- **Weight bump** `spec-category-assumption-verification` 2 → 3.

## Decision 3: Template Catalogue — APPROVE ALL TEMPLATE CHANGES

All template catalogue changes approved:
- **High priority** — Update `generator/add-field-type-yaml.md`: remove the "no `hiddenFromPicker` flag" default rule; reflect the new mechanism.
- **Medium priority** — Add a "Runtime Wiring Checklist" for new children/sections field tasks (verify `EditorStateContext.addSection` threads `sectionLists`).
- **Low priority** — Discourage using committed shipped fixtures as browser round-trip test beds.

## Review-fix scope (summary)

- M1, M2, M3, L1, L2
- Lesson catalogue changes (new + weight bump)
- Template catalogue changes (3 updates)

## Out of review-fix scope

- H1 → new task **cef-5-3** (blocks cef-5-review)

## Task dependency update required

- Add cef-5-3 to `tasks/index.yaml` with dependencies `[cef-5-2]`
- Update `cef-5-review` dependencies to include cef-5-3: `[cef-5-1, cef-5-2, cef-5-3]`
