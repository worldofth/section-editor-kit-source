# Review Fix: Phase 2 — Composition & Altitude Architecture (ffr-2-review)

iteration: 1
scope_source: handoffs/human-decision-result-1.md (authoritative)
review_source: handoffs/review-result-1.md (recommendation: APPROVE, Appendix A: READY)
progress_session: .context/praxis/specs/frontend-flow-restructure/progress/session-009.md (session 9)

The human-decision gate settled the scope: **REQUEST_CHANGES — fix L1 only** (schema-lock readiness
accepted as READY, not gated by L1), approve the new lesson (Decision 2), and approve both template
recommendations (Decision 3). All approved scope has been applied inline. No scope beyond the human's
settled decisions was touched. The orchestrator owns the commit.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: ffr-2-3 documentation-result AVL-audit conflates `frontend-framework/spec.md`'s A1–A7 AVL with the frontend-flow-restructure six-row AVL | Low | Fixed | Rewrote § "Assumption Validation Log Audit" in `tasks/ffr-2-3/handoffs/documentation-result-1.md` to name `frontend-flow-restructure/spec.md` (six rows, A1–A6) as the spec under review; A2/A6 attributed to ffr-2-2, A1 to ffr-1-review, A3/A4/A5 left Pending (Phases 5/3/8). Added a post-hoc correction note (committed handoff). |

## Deferred Findings

None. The human scoped exactly L1 (the only finding at any severity — review reported no C/H/M). Schema-lock
readiness accepted as **READY** by the human; not a review-fix action.

## Lesson Changes Applied

- **New lesson (Decision 2)** — created `astro-underscore-prefix-excludes-pages-routing`
  (category: platform, weight: 2).
  - Detail file: `.context/praxis/lessons/astro-underscore-prefix-excludes-pages-routing.md` (written
    first, per the two-step pattern), following `templates/lesson-detail.md` structure.
  - Index: `.context/praxis/lessons/index.yaml` — `total_lessons` incremented 73 → 74; entry appended.
  - Summary: Astro silently drops any `_`-prefixed path segment under `src/pages/` from route generation
    (a `_`-prefixed file/dir builds zero routes, served at no URL, no error — Astro's private-page
    convention); a page that builds cleanly but 404s at its expected clean URL is the signature.
    Component directories under `src/components/` are unaffected. Bit ffr-2-2; expected to recur in
    Phases 5/6/7.

## Template Catalogue Changes Applied

- **Rec 1 (Decision 3)** — `.frameworks/frontend/references/composition-model.md`, § "The Astro
  static-subset conventions": added a one-sentence routing caveat to the served-surface paragraph — Astro
  drops any `_`-prefixed segment under `src/pages/` from route generation, so altitude/example folders
  under `src/pages/` must avoid a leading underscore; `src/components/` unaffected.
  - **Optional `templates/generator/general.md` echo: declined (left to judgement per the decision).**
    The caveat now lives in the composition-model reference that every render/re-point route already
    reads, and the new platform lesson carries the rule index-wide; a third copy in `general.md` would be
    redundant surface that could drift out of sync.
- **Rec 2 (Decision 3)** — `.context/praxis/templates/handoff/documentation-result.md`: added a new
  "Assumption Log Audit Notes Block" section. It names explicitly that the AVL under audit is the
  **spec-under-review's own** (`{spec_path}/spec.md`), and warns against auditing, citing row IDs from, or
  attributing closures to a *different* (governing/parent) spec the task also edits — the exact L1 failure
  mode. The ffr-2-review L1 origin is cited. (The handoff-format template previously carried no AVL
  guidance; the actual Step 3a instruction lives in `documentation/standard.md`, which already references
  "a brief 'Assumption Log audit' notes block in the handoff" — this new section documents that block's
  spec-scoping requirement, matching the file the human named.)

- **Composition-diagram sync: reviewed, no changes needed.** No template file under `templates/` was
  created, renamed, or removed, and no selectable generator/evaluator/documentation step-template's
  purpose or applicability changed. The Rec 2 edit sharpens guidance *within* the existing
  `handoff/documentation-result.md` format spec (a handoff-format reference, not a pipeline step-template
  that `create-next-tasks` selects); its purpose is unchanged, so `composition-diagram.md` needs no update.

## Validation

No runtime source changed — every edit is markdown/YAML (a committed handoff narrative, a lessons detail
file + index, a framework reference doc, a handoff-format template, and the progress session + index).
Per the base template's post-closure-audit clause, no closure gate set re-run is required: nothing under
`src/`, a plugin `includes/` tree, or a gate script (`.mjs`) was touched, so ffr-2-2's recorded
"green at HEAD" (2123/2123 tests, clean `design:build` at `5e256175`) still holds.

| Check | Result | Notes |
|-------|--------|-------|
| Runtime source changed | None | markdown/YAML only |
| `lessons/index.yaml` parse | PASS | `total_lessons: 74` == 74 lesson entries; last id `astro-underscore-prefix-excludes-pages-routing` |
| `progress/index.yaml` update | PASS | session 9 registered; `total_sessions`/`last_session` = 9 |
| Closure gate re-run | N/A | no runtime / gate-script surface touched |

## Files Changed (in-repo, git-tracked)

1. `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-2-3/handoffs/documentation-result-1.md` — L1 correction.
2. `.context/praxis/lessons/astro-underscore-prefix-excludes-pages-routing.md` — new lesson detail file.
3. `.context/praxis/lessons/index.yaml` — total_lessons 73 → 74; new lesson entry appended.
4. `.frameworks/frontend/references/composition-model.md` — Rec 1 one-sentence caveat.
5. `.context/praxis/templates/handoff/documentation-result.md` — Rec 2 AVL-audit guidance section.
6. `.context/praxis/specs/frontend-flow-restructure/progress/session-009.md` — new review-fix session.
7. `.context/praxis/specs/frontend-flow-restructure/progress/index.yaml` — session 9 registered.
8. This handoff.

## Re-Review Recommendation

Not required. Remediation was documentation/metadata only (one committed-handoff narrative correction, one
new lesson, two guidance sharpenings). The schema-lock gate stands **READY** — Phase 3 (`ffr-3-1`) is clear
to lock the six-source pin schema.

## Commit Message (for the orchestrator)

```
[ffr-2-review]: chore - Apply Phase 2 review-fix (L1 AVL-audit correction, lesson, template guidance)

Applied the human-settled Phase 2 review scope: corrected the ffr-2-3
documentation-result AVL-audit narrative to name frontend-flow-restructure/spec.md's
six-row A1-A6 AVL (not frontend-framework/spec.md's A1-A7), added the platform lesson
astro-underscore-prefix-excludes-pages-routing (weight 2), noted the _-prefixed
src/pages/ routing caveat in composition-model.md, and sharpened the
documentation-result handoff template's AVL-audit guidance to name the
spec-under-review's own AVL. Docs/metadata only; no runtime source changed.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```
