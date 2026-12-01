# Session 020: skt-5-1 — Scaffold the Sage starter-kit theme (documentation)

**Status**: Passed  
**Task**: skt-5-1 (Phase 5)  
**Date**: 2026-09-02

## Summary

Documented the successful scaffold of the Fieldwork theme — a new Sage/Blade WordPress theme at `site/web/app/themes/fieldwork/` containing the render loop, helpers (icon/image/static-map), and asset pipeline required for the twelve-section starter-kit showcase. The generator produced 44 tracked files (theme directory + one infrastructure `.gitignore` change), all evaluated and validated. No blocking issues found; task status set to `passed`.

## Deviations from Plan

The generator reported seven deviations, all pre-approved design choices or necessary infrastructure wiring within the task's granted latitude:

1. **`site/.gitignore` modification** — Added `!web/app/themes/fieldwork/` negation to make the new theme committable. Not anticipated by the prompt, but load-bearing infrastructure following the exact precedent of `!web/app/themes/sage/`. Pre-approved as necessary infrastructure outside the theme scope; `budget_counted: false`.

2. **`app/View/Composers/Post.php` addition** — Added despite not being explicitly named in deliverable-4 because it is scaffold-blocking: the blog-index render (`index.blade.php` → `partials.page-header`) fatals without it. Discovered via browser smoke-test and fixed in scope per the in-scope override for latent activation bugs. Pre-approved at task-creation time; `budget_counted: false`.

3. **`content-page.blade.php` adaptation** — Adapted rather than byte-copied because the Fieldwork config omits `settings_tab`/`bg_color` (the prompt only required mirroring the `page_tabs.content_tab.content` shape, not additional settings tabs). The `$bgColor` wrapper was dropped; section-extraction and delegation logic preserved unchanged. Pre-approved design choice within task latitude; `budget_counted: false`.

4. **Static-map design choice** — `sek_static_map()` renders a deterministic, network-free inline card (address + lat/lng + map-pin icon) rather than a static tile-image URL or keyed-API iframe. Chosen explicitly because it requires zero network calls at render time, critical for offline/CI/screenshot safety in Docker environments. Pre-approved approach; `budget_counted: false`.

5. **Icon helper manifest strategy** — `icon()` validates against the curated `resources/icons/manifest.json` rather than parsing the built SVG at request time. Cheaper and makes the helper degrade gracefully regardless of sprite rebuild state (returns `''` for unmapped names). Pre-approved design choice; `budget_counted: false`.

6. **Sprite build script `@tabler/icons` resolution** — Anchors resolution via `require.resolve('@tabler/icons/outline/arrow-right.svg')` (a known glyph guaranteed present) rather than the package's `package.json` (which has no `"./*"` export for `package.json` itself). Theme-local deviation from the root script's approach; fully self-contained and functional. Pre-approved engineering choice; `budget_counted: false`.

7. **Trimmed base-view surface** — Deliberately omitted `search.blade.php`, `404.blade.php`, `single.blade.php`, `template-custom.blade.php`, components, and partial views not required for "theme activates + renders a page." No preemptive scope creep; the twelve section tasks will never reference these views. Pre-approved scope boundary; `budget_counted: false`.

**No runtime deviations encountered.** All deviations were pre-approved at plan time or represent necessary infrastructure changes following established precedent. No budget-counted scope expansions.

## Assumption Validation Log Disposition

Walked the spec's Assumption Validation Log (A1–A9). This scaffold task does NOT close any rows; deferred as follows:

- **A1** (Render-mode filter): Confirmed structurally in Phase 3 (unit tests + byte-identical Sage branches); lives-test closure deferred to Phase 6.
- **A2** (realpath traversal gate): Confirmed structurally in Phase 3 (per-vector rejection unit tests); live closure deferred to Phase 6.
- **A3** (Parity via hand-authoring): No closes on scaffold; tested empirically across skt-5-2…skt-5-6 section tasks.
- **A4** (Static map render): Helper built here; exercised live by skt-5-6 (find-us section); stays Pending.
- **A5** (Pre-compiled assets): Phase 6 deliverable; stays Pending.
- **A6** (Terse comments): Groundwork formalized in skt-4-4; empirical test across skt-5-2…skt-5-6; stays Pending.
- **A7** (Runtime Maps key): Confirmed Phase 2 (skt-2-1 + skt-2-2).
- **A8** (Block 12 without global-section): Formalized in skt-4-1; live render test Phase 5 (skt-5-6); stays Pending.
- **A9** (Eight field-type clean flips): Confirmed Phase 2 (research).

**Explicit verdict**: No row closes on the scaffold. All deviations are pre-approved, pre-scoped design decisions within the task's latitude. The task correctly declined scope expansion and shipped exactly the deliverable named.

## Diagram Evaluation

Task specifies `[architecture/overall-architecture.md]` in its diagrams array. The diagram file does not currently exist in the spec's diagrams directory. The new Fieldwork theme introduces a second render contract (Sage → Blade render; Fieldwork → classic PHP render, with a theme-registered filter selecting between them). When the diagram is authored in a future phase, it should surface this two-engine render contract as additive to the existing architecture. **Flagged as deferred** — not blocking this task's completion.

## Lessons Applied

The task's `lessons` array is empty (no prescribed lessons). The generator applied two universal lessons load-bearing in the implementation:

1. **`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5)** — The generator preserved the recursive-descent walker by byte-identical copy of `sek-sections.blade.php` and `sek-section.blade.php` rather than re-implementing the logic. This is the exact discipline the lesson teaches: fidelity over reimplementation when the contract's shape is already correct elsewhere. Verified by `diff` exit 0 against the sage originals; the `__global_wrapper__` branch, render-mode filter, `@include` call, and `$sekAttr` default-vs-passed contract are all preserved verbatim.

2. **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — Applied to Deviation 2 (Post composer addition). The generator discovered the missing composer during browser bring-up, evaluated it as a scaffold-blocking latent activation bug, and fixed it in scope rather than deferring to a downstream phase. This is the lesson's core discipline: surface a blocking discovery, scope-expand when the fix is self-contained and directly required, and document the deviation as pre-approved in-scope override. The composer is one logical addition, read-only to all downstream section tasks, and unambiguously required for the "activates + renders a page" acceptance criterion.

## Coordination Notes

The spec notes (per skt-4-2's documented reconciliation gap) that the vocabulary's demo icon names (`compass`, `layout`, `life-buoy`) are not all in the 12-icon curated manifest. Two of the twelve sections (Hero, Feature-Highlights) will reference icon fields and must reconcile this gap during their authoring (skt-5-2+). The `icon()` helper degrades gracefully (`returns ''` for unmapped names), so this is a **content decision, not a blocker** — skt-5-2 authors must either extend the manifest + rebuild, or map demo icon names to existing curated glyphs. No coordination note needed (the gap is surfaced in skt-4-2's handoff and in the generator's coordination notes here); skt-5-2 authors are already aware.

## Process Reflection

**What went well:**
- The generator's handoff was exceptionally clear and thorough, documenting every deviation with rationale, validation method, and coordination notes. Made the documentation step straightforward.
- The evaluator's three-phase structure (mechanical checks, browser bring-up, qualitative review) was well-scoped and comprehensive. No gaps in validation surface.
- The assumption-log discipline in the prompt (explicit "don't close A3–A6" guidance) prevented over-claiming. The task correctly stayed in scope.

**What caused friction:**
- The diagram reference (`architecture/overall-architecture.md`) points to a file that doesn't exist yet. The reference is forward-looking (correct for Phase 5 planning), but documenting "outdated" vs. "no action needed" requires knowing whether the diagram exists. Recommend adding a helper note in future specs: "if diagram X doesn't exist yet, state 'deferred authoring' rather than flagging outdated."
- The lessons array being empty required cross-reading the generator's handoff to surface the universal lessons that were load-bearing. Consider adding a "Lessons Applied (auto-detected)" comment in task-index entries that have `lessons: []` but whose implementation is known to apply universals.

**Suggestions for prompt improvement:**
- The "don't overclaim" guidance for AVL rows was excellent. Consider making it a standing template note for all documentation steps: "Record explicit dispositions for every row, even when the row doesn't close; do not skip silently."
- The deviation template's worked examples (pre-approved + uncounted, runtime + counted, etc.) were load-bearing. Consider adding a worked example specific to infrastructure changes (`.gitignore`, `package.json` discovery-path edits, etc.) that are pre-approved but outside the task's primary scope — those recur and could benefit from template guidance.
