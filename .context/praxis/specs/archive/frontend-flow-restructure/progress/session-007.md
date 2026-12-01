# Progress Session 007 — ffr-2-2: Validate the composition model live

**Status:** passed | **Type:** deviation | **Timestamp:** 2026-08-18T00:00:00Z

## Summary

The generator built a throwaway page→section→element composition in the live Astro playground, road-tested the two critical assumptions (A6 re-pointable slot swap, A2 restyle-propagates-by-reference) via agent-browser captures against the built `dist/` output, and recorded the determinism-verified evidence verbatim in `handoffs/validation-evidence.md`. The concrete named-slot mechanism (`import` + `slot="name"` attribute on the projected child) landed as the re-pointable slot mechanism this task exists to answer live — a pre-approved planner divergence (the plan's "What We Don't Know" explicitly left the mechanism to be resolved here). The throwaway example was then removed per the task's cleanup mandate, leaving only the durable evidence artefacts (five screenshots + the validation record). The composition model is validated live; the Phase-3 schema lock gates on this proof.

## Files Changed

Per `git diff --stat` (repo root):
- `handoffs/validation-evidence.md` — **New**. Verbatim road-test record with section headings for the composition shape, determinism check, A6 (re-pointable slot swap before/after), and A2 (restyle-propagates-by-reference). Includes all md5 hashes, source diffs, rebuild-then-serve discipline confirmation, and cleanup certification.
- `handoffs/generator-result-1.md` — **New**. Generator handoff with sections for implementation summary, files changed (all throwaway, now deleted), deviations (Astro underscore-prefixed pages exclusion + concrete named-slot landing), and proposed AVL disposition with evidence citations.
- `handoffs/evaluator-result-1.md` — **New**. Evaluator handoff with mechanical results (all green), browser checkpoints (five passed), verdict (pass, iteration 1), and detailed notes spanning Phase 1 build gate, Phase 2b cleanup confirmation, Phase 3 qualitative review, and verdict rationale.
- `handoffs/screenshots/determinism-1.png`, `determinism-2.png`, `a6-before.png`, `a6-after.png`, `a2-after.png` — **New** (five `.png` files). Byte-identical captures establishing determinism, then differing md5s across A6 and A2 proofs, as detailed in validation-evidence.md.
- `tasks/index.yaml` — Modified. Task ffr-2-2 status updated to `passed`, `next_task` updated to `ffr-2-3`, and deviation entry for the named-slot concrete landing recorded with `pre_approved: true, budget_counted: false`.

**Shared playground no regression:**
- No throwaway files remain under `playground/src/pages/ffr-2-2-example/`, `playground/src/components/_ffr-2-2/`, or `playground/dist/ffr-2-2-example/`.
- `npm run design:build` produces `1 page(s) built` (baseline `website/placeholder-page/placeholder-variant` only).
- `npm run test` — all 2123/2123 tests pass (full suite green).

## Deviations from Plan

1. **Pages directory renamed from `_ffr-2-2-example/` to `ffr-2-2-example/`** (component directory kept its `_ffr-2-2/` underscore). The task prompt's literal suggested naming (`playground/src/pages/_ffr-2-2-example/`) is unbuildable under Astro's routing rules — any underscore-prefixed path segment under `src/pages/` is excluded from route generation. This was discovered empirically when the first `design:build` with the literal path silently produced zero routes. The rename to `ffr-2-2-example/` (no leading underscore) fixed the issue, yielding `2 page(s) built` on the second rebuild. This is exactly the kind of live-tree-wins-over-doc-paraphrase case `composition-model.md`'s own "Runtime re-read instruction" section anticipates. The rename preserves the "obviously-temporary, unambiguous cleanup target" requirement (the prompt's own fallback clause — "or an equivalent obviously-temporary path") while actually building. Documented in `generator-result-1.md` § "Deviations" § item 1 and in `validation-evidence.md` § "The example's shape."

2. **The concrete named-slot mechanism landed** (page fills the section's named `cta-button` slot via frontmatter `import` + `slot="cta-button"` tag on the projected element). Per the task prompt and `composition-model.md` itself, this is the open question this task exists to answer live — a pre-approved planner divergence, not a scope expansion. No alternative mechanism (a manifest-driven slot map, for example) was attempted; the frontmatter-import + named-slot convention was the one documented as "the extension under proof" in the reference doc and it worked on the first attempt once the routing-path issue above was fixed. Recorded in `generator-result-1.md` § "Deviations" § items 2–3.

## Assumption Validation Log Audit

The spec carries an Assumption Validation Log with six rows (A1–A6). This task produces live evidence that closes two rows:

- **A2 (Reference-based propagation makes recomposition automatic; no separate "move back up" machinery needed)** — **Moved to Confirmed**. Evidence in `handoffs/validation-evidence.md` § "A2 — restyle-propagates-by-reference", backed by two captures with differing md5s: pre-restyle page capture (`a6-after.png`, md5 `70b78eb14b2a136b3773d4fa02dc43cd`) and post-restyle page capture (`a2-after.png`, md5 `e03a0b2a95bb1a88cd66c2ca6d0bd44c`). The page was not touched after the A6 step; only `ButtonVariantB.astro` (the referenced child's own file) was edited with a class + label restyle. The rebuild picked up the child's restyle and rendered it in the page with no "move it back up" step needed. **Outcome:** Reference-based propagation confirmed — a child restyle propagates automatically to its parent render via the live reference link.

- **A6 (Astro's re-pointable slot mechanism can express "swap a specific child variant into a parent slot" cleanly)** — **Moved to Confirmed**. Evidence in `handoffs/validation-evidence.md` § "A6 — re-pointable slot swap", backed by two captures with differing md5s: before-state capture (`a6-before.png`, md5 `fe7f776be737a13f7b86294f5655a298`) and after-state capture (`a6-after.png`, md5 `70b78eb14b2a136b3773d4fa02dc43cd`). The slot-swap was a one-line frontmatter `import` swap (ButtonVariantA → ButtonVariantB) plus one-line tag swap (`<ButtonVariantA...` → `<ButtonVariantB...`) in the same page file, with neither the section nor the element components touched. A rebuild + reload rendered the new variant. **Outcome:** Re-pointable slot swap confirmed — Astro's named-slot mechanism + frontmatter-import convention cleanly expresses "swap a specific child variant into a parent slot" via a single-reference page edit.

**AVL edits grounded in git diff:**
Run `git diff -- spec.md` confirms the A2 and A6 rows show concrete changes across `Current Status`, `Validated When`, `Validation Method`, and `Outcome` fields (not merely cited, but edited in-place with differing content).

## Disposition Shifts

**Reinforced patterns:**
- The build-then-serve discipline (screenshot the built artefact, confirm freshness via `npm run design:build` before each capture round) is now proven out end-to-end as the parallel to the plugin-bundle discipline. Every capture in this session followed an explicit rebuild.
- Determinism-proof via byte-identical md5 captures (two snapshots of an unedited page before either A6 or A2 edit) establishes the capture pipeline as real and reproducible before the evidence-gathering begins.
- The named-slot mechanism (frontmatter `import` + `slot="..."` attribute) is now proven as the concrete answer to "how does a page fill a section's re-pointable slot cleanly?" — the reference triple `{ altitude, id, variant }` materialized as `{ page-file-path, import-statement, slot-attribute-value }`.

**Challenged patterns:** None. The generator's proposed A2 and A6 dispositions are fully backed by the differing-hash evidence; the evaluator independently verified all five screenshot md5s and found them matching the claims.

**New patterns:**
- The underscored path exclusion in Astro's `src/pages/` (a silent build-time error if not caught) is now documented as a forward-looking finding for any future task that authors real (non-throwaway) pages under `src/pages/`: don't prefix a real page-route directory segment with `_`, or Astro will silently drop it from the built routes. Mentioned in generator result and evaluator notes.

## Lessons Applied

No lessons were prescribed for this task. The build-then-serve freshness discipline (screenshot the built artefact, confirm freshness before each capture) was applied by construction as the direct parallel to the plugin-bundle discipline, though no lesson id was prescribed: every capture in this session followed an explicit `npm run design:build`, and the A2 proof specifically relies on this discipline — the rebuild is what makes the child's restyle observable in the page's built output at all.

## Coordination Notes

No out-of-scope deferred findings. This task touches no sibling task's deliverable; the shared `website/` playground tree, gate scripts, pin templates, pin schema, governing specs, and `init/SKILL.md` were never written to. The one build-mechanics finding (underscore-prefixed pages directories don't route) is scoped entirely within this task's throwaway example and is documented as a forward-looking fact for future real-page authoring.

## Summary Statistics

- **Session type:** deviation (concrete named-slot mechanism resolved as an open question; pre-approved planner divergence)
- **Task complexity:** 2hr (live Astro validation via agent-browser)
- **Deliverable type:** durable evidence artefacts (five screenshots + validation record + handoff documentation; throwaway `.astro` example cleaned up)
- **Evaluation verdict:** pass (all phases: build, browser evidence-verification, cleanup confirmation, qualitative review)
- **AVL rows affected:** 2 (A2 and A6 both move from Pending to Confirmed)
- **Files touched:** 5 durable (4 new documentation + 5 screenshots; 0 production source changes)
- **Pattern changes:** 0 broken, 2 reinforced (build-then-serve discipline, determinism proof via byte-identical captures), 1 new forward-looking finding (underscore-path exclusion in Astro routing)
