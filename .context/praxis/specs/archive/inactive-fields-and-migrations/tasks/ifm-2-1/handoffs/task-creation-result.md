# Task Creation Result — ifm-2-1

## Task Overview

- **ID**: ifm-2-1
- **Title**: InactiveFieldsPanel — per-section + top-level surface with copy + delete actions
- **Phase**: 2 — Inactive fields UI
- **Complexity**: 4hr
- **Dependencies**: ifm-1-3 (top-level lostValues persistence)
- **What it accomplishes in context**: Phase 2 delivers the visible, controllable surface for `lostValues` at every applicable level — closing FR-1 from spec.md. ifm-1-3 (Phase 1) threaded top-level `lostValues` through state, context, and serialisation but stopped short of the UI. ifm-2-1 builds that UI surface (collapsible panel with copy + delete per entry) and integrates it at both the top level (for fields-based content types) and per-section (for any section with orphaned values). The task also adds a new EditorStateContext mutation method (`removeSectionLostValue`) and a corresponding pure-function data-layer recipe (`removeSectionLostValueWithPatches`) so per-section deletes flow through the existing patch / history pipeline and undo/redo observes them — a scope expansion required by `data-layer-context-flow` (weight 5) but not anticipated by the project plan.

## Template Catalogue Patterns Referenced

- **Generator**: adapted from `templates/generator/react-component.md`. The task creates a new React component, adds tests for it, and integrates into two existing render sites — squarely within this template's "Suited for" envelope. Adaptations:
  - Custom static context file `generator/integration-sites.md` follows the `architectural-decision-context.md` shape, overriding the project-plan.md's wrong references (ComponentCard → ComponentBody; App → TopLevelFields). This is the canonical use case for an architectural-decision-context file: the spec rejects the "obvious" implementation site and the static context overrides the generator's natural pattern-matching.
  - The "walk the actual component tree before threading props" directive (added to `react-component.md` after the ifm-1-review update) is directly invoked in the prompt's Step 1 and Step 2.
  - Custom static context file `generator/predecessor-output.md` follows the `templates/generator/predecessor-output.md` reference shape: verbatim API surface from ifm-1-3 with absolute paths and explicit file:line references. The "Important — what `setLostValues` does and does NOT do" block is the load-bearing addition that drives the new context method's existence.
  - The Playwright spec section embeds `playwright-spec-multi-layer-assertion-shape` (weight 4) without invoking the deeper Playwright generator templates (`playwright-spec-multi-layer.md`, `playwright-kitchen-sink.md`) — the spec is a single-file independent test, not a setup spec or scenario suite, so the React-component template's lighter Playwright section is sufficient.

- **Evaluator**: adapted from `templates/evaluator/prompt.md`. Adaptations:
  - PHP gates (php-test, lint-config) stripped because the task touches only TS/React.
  - Browser testing phase uses the Playwright-Dispatch Variant (NOT the agent-browser interactive flow), since the deliverable is a Playwright spec.
  - Flavour detection records the spec as **spot-check** (independent specs, 120 000 ms per-project budget).
  - Multi-layer assertion audit is a first-class qualitative review dimension specific to this task — Layer 1 (UI) + Layer 2 (hidden-input readback) must both be present in the spec.
  - Qualitative review dimensions tuned to: EditorStateContext mutation discipline (data-layer-context-flow), data-layer recipe purity, component shape (collapsible primitive + AlertDialog + sonner toast), render-site integration (walk the tree), mock referential stability, portal-container concerns, import conventions (no barrels), bundle rebuild precondition.
  - `{working-directory}` placeholder substituted with literal `/data/projects/wp-component-editor/` throughout.

- **Documentation**: adapted from `templates/documentation/deviation.md`. Deviation is expected because:
  - The plan named ComponentCard / App as integration sites; the generator integrates into ComponentBody / TopLevelFields. Pre-approved at task-creation time but still a deviation from project-plan.md prose (`pre_approved: true`, `budget_counted: false`).
  - The new context method + data-layer recipe are an in-scope scope expansion. Pre-approved but `budget_counted: true` per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.
  - Adaptations: explicit deviation taxonomy in Step 4 with canonical descriptions and pre-approved/budget-counted classification for each expected deviation. Mechanical verification (`rg '^\s*deviations: \[\]'` post-update) is unchanged from template default. Assumption Validation Log audit (Step 3a) is included — no log rows have evidence from ifm-2-1, but the explicit walked-and-recorded note matters.

## Validations Rationale

Task validations: `[type-check, lint, test, browser]`.

- **type-check**: required — modifies `.ts` and `.tsx` files (`EditorStateContext.tsx`, `sectionsDataLayer.ts`, `TopLevelFields.tsx`, `ComponentBody.tsx`, `InactiveFieldsPanel.tsx`, `InactiveFieldsPanel.test.tsx`). Confirmed against commands.json: `type-check: npm run type-check`.
- **lint**: required — same set of TypeScript files. Confirmed against commands.json: `lint: npm run lint`.
- **test**: required — new Vitest tests for the component, the data-layer recipe, and the context method. Confirmed against commands.json: `test: npm run test --`.
- **browser**: required — a new Playwright spec covers the round-trip behaviour with Layer 1 UI + Layer 2 hidden-input readback assertions. The evaluator's Playwright-Dispatch Variant covers the dispatch flow. The spec is spot-check flavour (independent specs, 120 000 ms budget).

No `build` (despite being available in commands.json) — the Playwright dispatch in Phase 2 of the evaluator already requires a successful `npm run build:free && npm run build:premium`, which the evaluator runs explicitly under the bundle-rebuild-precondition discipline. The validations array doesn't need to duplicate it.

No `php-test` — purely TS/React work. The Phase 1 PHP work (ConfigTransformer migrations round-trip, ConfigLoader conflict validation) is unaffected.

No `lint-config` — no YAML config changes.

All commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

- **Two static context files** rather than embedding the API surface and integration-site override in the generator prompt itself. The two files have orthogonal concerns: `predecessor-output.md` is **API reference** (read-only data), `integration-sites.md` is an **architectural decision** (overrides default pattern-matching). Mixing them in one file dilutes both. The split also lets the evaluator audit them separately if a later iteration needs to re-check predecessor accuracy without re-reading the architectural override.
- **Predecessor-output uses absolute paths** per `templates/generator/predecessor-output.md`'s "Mandates absolute paths" directive. Cited examples are full `/data/projects/wp-component-editor/...` paths so Read tool calls succeed without prefix-resolution retries.
- **Integration-sites uses the architectural-decision-context.md four-section shape** (Why this file exists / Recommended architecture / Where the new code lives / What does NOT change). The first section explicitly states the natural instinct (ComponentCard / App), rejects it, and explains why (card shell vs body content; provider root vs field renderer). Subsequent sections lay out the recommended architecture and what stays unchanged.
- **The new context method's existence is framed as a derivative of the data-layer-context-flow constraint**, not as a freestanding scope expansion. This grounds the divergence in a weight-5 lesson and makes the "fix in scope" decision auditable.
- **Predecessor deviations from ifm-1-3 are quoted verbatim** (the App.tsx fourth-edit story), per the create-next-task skill's "do not summarise deviations" directive. This positions ifm-2-1's generator to recognise the same pattern (plan-named-chain ≠ real-tree-chain) and apply the runtime-check correctly without re-deriving the lesson.
- **Step 3 (data-layer recipe) names the literal no-op return**: `return [values, [], []]` is spelled out explicitly, with rationale for why a no-op input must NOT re-run `produceWithPatches` (the resulting reference-distinct values object would defeat the `lastNotifiedPatchesRef` dedup guard downstream). Added at the Phase 2 review step on the basis that the prior phrasing ("Mirror the no-op-returns-original pattern") required the generator to infer the literal shape from existing recipes — fine in principle, but a one-line snippet eliminates the inference cost.
- **Step 7 (Layer 2 readback) shows the discrimination pattern in code**: an inline TypeScript snippet replaces the prior prose-only "Discriminate on parse" directive. The snippet uses `('values' in parsed && 'lostValues' in parsed)` rather than `'lostValues' in parsed` alone, because the flat shape may legitimately contain a user-authored field named `lostValues` (handles are author-controlled strings). Added at the Phase 2 review step to remove a class of plausible-but-wrong implementations.

### Context files chosen

- `generator/predecessor-output.md` — verbatim ifm-1-3 API surface (lostValues, setLostValues, HiddenInput auto-serialise, App.tsx provider tree) plus brief context on ifm-1-1, ifm-1-2, ifm-1-4 deviations.
- `generator/integration-sites.md` — architectural-decision-context redirecting the two wrong references and framing the new context method scope.

Both files load as static context for the generator step (see `index.yaml`'s `context:` array). Evaluator step has no static context (`context: []`); documentation step inherits `handoffs: all`.

## Concerns and Risks

- **The new context method introduces a new mutation surface on EditorStateContext.** The risk is that subsequent reviewers (or Phase 3+ tasks) might forget the method exists or use the wrong variant (`setLostValues` for per-section, `removeSectionLostValue` for top-level). The static context's "Recommended architecture" section explicitly separates the two cases with rationale — Phase 4 (migrations editor UI) will not consume either method directly (migration rules ≠ lostValues entries), so the risk is bounded.
- **The Playwright spec's hidden-input readback is shape-sensitive.** HiddenInput writes the wrapper shape `{values, lostValues}` when `lostValues` is non-empty, else flat `values`. The spec must discriminate on parse. The generator prompt names this explicitly; the evaluator's qualitative review audits for it.
- **Per-section delete patches must integrate cleanly with the existing history provider.** The new recipe must produce patches compatible with the `applyPatches` consumer in `_applyPatchesInternal`. The generator prompt directs the generator to mirror `updateField`'s structure exactly, which gives the same shape; risk of patch-shape divergence is low but non-zero. The unit tests for the recipe cover the success cases; the context-method test should cover the history-observing case (subscribe a patch listener, dispatch a delete, assert the patch arrives).
- **Bundle rebuild precondition.** The Playwright dispatch reads the compiled JS from `dist/assets/`. If the generator's iteration loop ends with TypeScript modified but the bundle un-rebuilt, the dispatch runs against stale JS and the regression-net is broken. Both the generator prompt (Step 7) and the evaluator (Phase 1 build + Phase 3 qualitative audit) front-load this — but the risk recurs across iterations if the agents skip the rebuild. Weight-5 lesson; named explicitly.
- **No prescribed lessons in the global index for this task.** The task entry in `tasks/index.yaml` has `lessons: []`. Universal lessons (data-layer-context-flow, test-failures-never-out-of-scope, handoff-runtime-read, out-of-scope-validation, fix-all-errors, agent-git-discipline, portal-container-radix, bundle-rebuild-precondition-for-typescript-regressions, playwright-spec-multi-layer-assertion-shape) load via the harness automatically — the prompt embeds the constraints directly so the executing agent naturally applies them. No risk of a prescribed-but-ignored lesson here.

## Catalogue Notes for the Phase Review

- **New catalogue pattern observation**: The "static-context overrides project-plan.md prose" pattern is increasingly common — every time the plan names a file that has since been renamed, moved, or whose responsibilities have been narrowed/widened, the static-context file shoulders the correction. The `architectural-decision-context.md` template already covers this case ("the natural implementation site for the new code is the wrong site") but does not explicitly name the "plan named the wrong file" sub-pattern. Consider whether the catalogue should add a "plan-correction" sub-bullet under architectural-decision-context's "Suited for" section, naming this as a first-class use case. Not a new template — just clearer guidance on when to invoke this one.
- **New catalogue pattern observation**: The "two flavours of lostValues mutation" decision (plain useState replace for top-level recovery surface; patch-flowing for per-section to observe undo/redo) is a useful precedent. The `data-layer-context-flow` lesson covers the rule; the new pattern is the **decision tree** for when to apply it vs. exempt from it. Recovery-surface operations (a user-visible "remove this orphan" action where undo is not the primary recovery path) can exempt; in-flow data operations (anything the user might naturally undo as part of editing) cannot. Worth a sentence in the lesson detail file if Phase 2 review confirms the distinction holds.
