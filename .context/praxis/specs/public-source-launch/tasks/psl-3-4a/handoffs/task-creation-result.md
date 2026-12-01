# Task Creation Result: psl-3-4a

## Task overview

psl-3-4a was inserted at Phase 3 task creation (2026-11-26, maker-approved). It carries `COORDINATION-NOTE (open): [psl-2-review → psl-3 task creation]`: the Yoast SEO bridge's bootstrap (`src/integrations/yoast/index.ts:216-251`) returns before `YoastSEO.app` exists on Yoast 27.6, so it never registers on a normal page load (phase-2-review O1). The task makes the bridge register when Yoast becomes ready, exactly once, with Vitest cases and a live Yoast-active check, so the fix ships in free 1.0.1. psl-3-5 gained it as a dependency. Its own dependency is only psl-2-review.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` for a small TypeScript fix: § Verifying framework specifics (Yoast's readiness signal read from the installed `wordpress-seo` source), Boundaries and Output Format. The evaluator adapts `evaluator/prompt.md` with the browser phase kept: Bundle Freshness, Section-Bearing Fixture Discovery, the Plan-Required Live Check With an Absent Precondition rule (Phase 2 review Rec 8), and Test Data Restoration.

## Validations rationale

`[type-check, lint, test, browser]`. The change is TypeScript source with Vitest cases. The defect is only visible in a live editor with Yoast active, which is why `browser` is required. `build:free`/`build:premium` are run as a precondition of the browser step rather than listed.

## Prompt design choices

The fix is specified by behaviour, not by mechanism. It registers whichever way readiness arrives (already present, the event, or a bounded poll), exactly once, keeping the order `registerPlugin` → `registerModification` → subscriber (lesson `module-store-subscribe-before-publish-effect-ordering`). The mechanism is chosen from Yoast's installed source, with file and line cited. Each Vitest case isolates the module's IIFE with `vi.resetModules` and a dynamic import, and the new cases are proven with mutants on a scratch copy. The live check activates Yoast only if it is inactive and restores the found state. It checks registration on a plain load and after a reload with no manual trigger, which is exactly how the defect was missed before. The plugin handle `'WPComponentEditor'` is kept, and any rename is routed as a review note.

## Concerns and risks

If Yoast's 27.x readiness signal differs from both the event and a poll (for example a different app shape), the generator stops with `decision: needed` rather than widening the fix into PHP. The dev site's Yoast state is shared with other work, and the restore step is checked by the evaluator.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): H6 the Yoast version file corrected to `wp-seo.php`; M1 the event target (`jQuery(window)`, while the bridge binds `document`) stated as a fact to confirm, with tests and a mutant that pin it; L1 a stack start; L3 a lesson added; L7 `build:free` in validations; L8 bounded extraction of minified bundles.

Round 2 (`task-creation-review-2.md`; fix all): R2-L7 the document-only negative case given a defined expectation.

Round 3 (`task-creation-review-3.md`; fix all): R3-H1 the document-only case removed, because in the installed jQuery a document trigger also reaches window handlers; the stub must model that path, and the evaluator checks it.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule. R4-L2 and R4-L3 are carried as reviewer notes at the end of the generator and evaluator prompts.

Review rounds: see `task-creation-review-<n>.md` in this folder.
