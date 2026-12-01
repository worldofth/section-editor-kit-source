# Task Creation Result — rsh-4-1

## Task overview

- **ID**: rsh-4-1
- **Title**: Port `containsDangerousToken` to the Blade `view()` path + `.yaml`/`.yml` write whitelist in `ConfigFileManager`
- **Phase**: 4 (File-path hardening)
- **What it accomplishes**: Closes Phase 4's two file-path exposures on the free plugin. (1) The Sage (Blade) render branch reaches `view($templatePath)` gated only by the prefix-only `SectionRenderer::isAllowedPath()`, which today returns `true` for a traversal-token path that begins with an allowed prefix (`isAllowedPath('blocks.../../../wp-config') === true`); the task hardens that shared gate to also reject `containsDangerousToken`, achieving parity with the already-hardened classic branch across both Sage callers. (2) `ConfigFileManager::validatePath` gains a case-insensitive `.yaml`/`.yml` extension whitelist so config writes/renames reject non-YAML extensions. Both are pinned by free-suite PHPUnit tests. No dependencies (independent workstream); no React (A5).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator**: `templates/generator/general.md`, **adapted** to Mode-B (empty `context[]` + annotated runtime-read list). Edit sites are cited by structural marker (`isAllowedPath`, `containsDangerousToken`, `validatePath`) with advisory line numbers; the generator relocates by marker. The `handoff-runtime-read` discipline (weight 5) is applied here to **plan-vs-reality drift** rather than predecessor drift: rsh-4-1 has no dependency tasks, but the project-plan.md (2026-09-24) predates the current code state, so the prompt carries an explicit Reality-check section correcting the plan.
- **Evaluator**: `templates/evaluator/prompt.md`, **adapted** — stripped `type-check`/`lint`/`build` (A5, no TypeScript) and `browser` (no user-facing UI flow; pure path-validation, fully unit-testable). Retained `php-test` (both suites). Qualitative review tuned to Sage-gate traversal rejection, classic-branch non-regression, extension-whitelist correctness, and reuse-not-rebuild of the `callView` seam.
- **Documentation**: `templates/documentation/standard.md` (well-specified mechanical hardening against named callsites + a defined test contract; not exploratory).

## Plan-vs-reality reconciliation (the load-bearing authoring decision)

The project-plan.md already pointed in the right direction — it names `isAllowedPath` as the shared gate reached by both Sage callers and, on the seam, already says "the existing `callView` may already be that seam — verify and reuse rather than adding a second." But it still framed the render-path fix as an open choice ("strengthen `isAllowedPath` OR apply `containsDangerousToken` at the Sage branch") and predated confirmation of the current code state. Reading the live code (item 7 of context loading) confirmed which branch the plan's guidance resolves to:

- The **classic branch is already fully hardened**: `callView` → `includeClassicTemplate` → `SectionRenderer::resolveTemplateFile`, which already calls `containsDangerousToken` + `realpath` confinement + `.php` whitelist. Nothing to add; regressing it is out of scope.
- The **`callView` protected seam already exists** and is already test-overridden (`ViewDataCapturingSectionRenderService`), which resolves the plan's "verify and reuse" instruction concretely. So `protected-seam-for-untestable-global-helper`'s counter-clause ("verify and reuse rather than adding a second") governs — the prompt directs REUSE, not rebuild.
- The **real gap is the Sage branch**: `isAllowedPath` is prefix-only and is the shared gate for both Sage callers (`SectionRenderService::renderSectionInstance` walker at ~168 and `PreviewController::renderFragments` at ~479). Hardening `isAllowedPath` to also screen `containsDangerousToken` is the single-seam parity fix covering both, and it leaves the classic branch's own call chain correct (`resolveTemplateFile` step 1 gets a stricter-but-consistent `false`).

The prompt **recommends** the harden-`isAllowedPath` approach (per the human's authoring decision to steer, not mandate) and permits a purely-additive belt-and-suspenders `containsDangerousToken` at `callView` if the generator justifies it. Because `isAllowedPath` is a pure static predicate, traversal-rejection tests assert it directly with no `view()` environment needed — sidestepping the seam question the plan worried about.

## Validations rationale

- **`[php-test]`** — both deliverables are server-side PHP exercised entirely by PHPUnit (free suite: `SectionRenderer`, `ConfigFileManager`, their tests). Confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`, which runs both suites).
- **No `type-check`/`lint`/`build`** — zero TypeScript touched (A5); recorded not-applicable.
- **No `browser`** — no user-facing UI flow; `isAllowedPath` is a pure static predicate and `validatePath` is internal path validation, both fully unit-testable. Phase 6 owns the end-to-end role matrix.

## Prompt design choices

- The generator prompt names both edit sites by structural marker with advisory line numbers and tells the generator to relocate by marker and to read the live files first (the Reality-check section is explicit that the plan's framing must not be implemented over the current code).
- The render-path fix is steered to the shared `isAllowedPath` seam with a stated rationale (covers both Sage callers, one greppable seam, classic branch unaffected); the generator retains latitude to add an additive `callView` guard.
- The extension whitelist is placed inside `validatePath` (the single security boundary) so all five callers are covered; the prompt requires the generator to confirm no caller legitimately passes a non-YAML path through `validatePath` (there is none) so the whitelist rejects nothing legitimate.
- Test guidance mirrors the existing `resolveTemplateFile` traversal-rejection idiom and the `ConfigFileManagerTest` temp-theme-dir fixture (lesson `fixture-isolation-for-round-trip-tests` — never reach a target by mutating a committed fixture).
- The A6 assumption (Blade view-finder traversal exposure) is surfaced as a handoff output so the review and documentation steps can flip/refine the AVL row.

## Predecessor deviations

None — rsh-4-1 has no dependency tasks. The only "drift" is plan-vs-reality (classic branch and `callView` seam already built by prior specs, skt-3-1 / lpl-2-1), which is surfaced in the prompt's Reality-check section and is expected, not a deviation the generator introduces.

## Concerns and risks

- **Approach latitude on the render fix.** The prompt recommends but does not mandate the `isAllowedPath` hardening; the evaluator accepts either the shared-seam fix alone or shared-seam + additive `callView` guard, and flags only a single-caller fix that leaves the other Sage path open. Low risk given the shared gate is explicitly the right layer.
- **A6 is low-confidence.** Whether the Sage `view()` traversal was actually reachable (vs Laravel's view-finder already rejecting `..`) is resolved empirically by the generator's observation; the fix is cheap parity regardless, so a "defense-in-depth only" outcome is still a valid pass — documentation refines A6 accordingly.
- **Thin blast radius otherwise** — two independent, single-method edits against verified callsites, both in the free plugin, expected to land near-clean.
