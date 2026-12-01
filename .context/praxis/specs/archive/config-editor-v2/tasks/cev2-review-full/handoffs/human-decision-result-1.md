# Human Decision — Full-Spec Review

**Date**: 2026-04-15
**Reviewing**: handoffs/review-result-1.md (verdict: REQUEST_CHANGES)

## Summary

Human accepted most findings but rejected H1 and M1 on the grounds that the spec itself was wrong about structural types. `tab`, `children`, and `sections` are **intended** to be selectable field types in the picker — they are essential tools for authoring configs. The spec.md wording that excluded them is incorrect and must be updated.

---

## Disposition per finding

### H1 — Picker exposes structural types (`tab`, `children`, `sections`)
**Decision: REJECT (spec is wrong, code is right)**

- These three types **are** intended to be user-selectable in the picker.
- Do NOT add picker filtering.
- Instead, **update spec.md** to correctly describe `tab`, `children`, `sections` as first-class selectable field types.
- The originally-recommended "structural-vs-selectable-field-types" lesson must be **reframed**: the lesson is that structural types ARE selectable, not that they should be hidden. (See Lessons section below.)

### M1 — Undocumented runtime-vs-YAML convention for structural types
**Decision: REJECT**

- `sections.yaml` is the correct field-type YAML file for the sections handle. There is no undocumented convention — the YAML file IS the source of truth.
- No change needed.

### M2 — No cache on per-request YAML loading
**Decision: ACCEPT**

- Add caching to `AdminPages::loadFieldTypes()`.
- These files change rarely, so request-scoped or transient-based caching is appropriate.
- Implementation: choose the simplest correct approach (likely static memoization within the request, or WordPress transients if cross-request caching is warranted).

### M3 — Inconsistent file-mode handling on `.wce.yml` write
**Decision: ACCEPT**

- Fix to use consistent file-mode handling.

### L1 — `metaConfig` variable naming carry-forward
**Decision: ACCEPT**

- Rename to align with Phase 8 cleanup naming conventions.

### L2, L3, L4 (not addressed by human)
**Decision: DEFER**

- `@file_put_contents` suppression — defer.
- `children.yaml` Layout category — defer (may be reconsidered alongside spec.md update, since the category assignment depends on whether children is a "layout" concept).
- `next_task` pointer cleanup — defer (will be cleaned up naturally when task completes).

---

## Additional required work

### Spec.md Assumption Validation Log (A1–A5)
**Decision: ACCEPT — required before cev2-final**

- All five assumptions validated in practice; log must be updated to reflect this.

### Spec.md field-type scope correction
**Decision: ACCEPT — required before cev2-final (derives from H1 rejection)**

- Update spec.md wording at lines ~82-84 to correctly include `tab`, `children`, and `sections` as selectable field types.
- This is the corrective action in place of H1's picker-filter fix.

---

## Lessons

**Decision: ACCEPT ALL (with reframing)**

1. **New lesson — reframed**: Instead of "structural-vs-selectable-field-types" framed as "hide structural types," the lesson should be captured as: when a spec excludes a category of types from user interaction, verify that assumption against actual authoring workflows before locking it in — structural types are often essential tools, not noise. (Review-fix agent to choose final lesson id/title; weight 2, category architecture or process.)

2. **Weight bump**: `reconciliation-awareness` 2 → 3 (bit across three phases before being codified).

---

## Templates

**Decision: ACCEPT ALL**

1. **New sub-template**: `generator/add-field-type-yaml.md` with picker-visibility checklist and category guidance.
2. **Backport**: add "Predecessor Output" and "What Stays" sections into `generator/refactor.md` base template.
3. **Augment**: add "assumption validation log update" item to `review/phase-review.md`.

---

## Scope for review-fix step

The review-fix agent should implement the following, in any order it finds efficient:

1. **Code**
   - M2: add caching to `AdminPages::loadFieldTypes()`
   - M3: consistent file-mode handling on `.wce.yml` write
   - L1: rename `metaConfig` carry-forward variable

2. **Spec**
   - Update spec.md lines ~82-84 to include `tab`, `children`, `sections` as selectable field types (H1 corrective)
   - Update spec.md Assumption Validation Log (A1–A5 → Validated)

3. **Lessons** (files under `.claude/lessons/`)
   - Author new lesson on spec-vs-reality verification for type-category assumptions (reframed from "structural-vs-selectable")
   - Bump `reconciliation-awareness` weight 2 → 3 in `.claude/lessons/index.yaml` and the detail file

4. **Templates**
   - Create `.claude/skills/*/generator/add-field-type-yaml.md` (or wherever generator templates live) with picker-visibility + category checklist
   - Edit `generator/refactor.md` to include "Predecessor Output" and "What Stays" sections
   - Edit `review/phase-review.md` to include assumption-log update item

## Explicitly out of scope

- Picker filtering (H1 rejected)
- Documenting runtime-vs-YAML convention (M1 rejected — there is no such convention)
- `@file_put_contents` review (L2 deferred)
- `children.yaml` Layout category change (L3 deferred)
- `next_task` pointer (L4 handled by pipeline)

## Acceptance criteria

- All accepted code changes implemented and validation-clean (type-check, lint, test, build, php-test).
- spec.md reflects the H1 correction and Assumption Log update.
- Lessons and templates updated per above.
- No picker-filter logic introduced.
