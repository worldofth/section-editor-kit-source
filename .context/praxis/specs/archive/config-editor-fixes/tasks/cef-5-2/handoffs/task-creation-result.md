# Task Creation Result: cef-5-2

## Task overview

Task **cef-5-2** (Phase 5, 2hr) implements the design produced by cef-5-1's spike. It lands a single coordinated commit with five parts: (A) create `child-section.yaml` under `configs/field-types/`, (B) upgrade `children.yaml`'s existing hidden `childrenSections` entry to a user-facing `children` control referencing `child-section`, (C) implement picker exclusion at the location cef-5-1 recommended, (D) register `ChildSectionField` in the `FIELD_COMPONENTS` registry, and (E) optionally add a `child-section` case to `ConfigTransformer.php` if cef-5-1's Q3 concluded one was required.

This task delivers the end-user feature for Phase 5: inline nested-section editor UI. The `children` field type has existed since earlier phases, but it resolved inner sections only from existing picker-visible field-types (e.g., `tabs` resolves `"tab"`). cef-5-2 introduces a field-type whose whole purpose is to represent an inline nested section and that must therefore be excluded from the picker — ending the spec's default rule that every YAML in `configs/field-types/` is user-selectable.

## Template catalogue patterns referenced

Structural backbone is `generator/add-field-type-yaml.md`. That template provides the YAML-creation + React-component-binding + FIELD_COMPONENTS-registry + optional-transformer-case pattern, which maps cleanly onto Parts A, D, and E. It's combined with `generator/general.md` for the Cross-Cutting Change and Predecessor Handoff Runtime Read subsections — Parts B and C reach beyond a single YAML into `children.yaml`, the picker components (`ComponentList.tsx`, `AddComponentButton.tsx`) or the PHP loader (`AdminPages.php`) depending on cef-5-1's choice, and the sweep-table discipline is needed to verify cross-surface exclusion.

One important inversion of the standard `add-field-type-yaml.md` pattern is called out explicitly in the prompt: that template states the default rule "all YAMLs in `configs/field-types/` appear in the picker — there is no allow-list, filter, or `hiddenFromPicker` flag." cef-5-2 invalidates that rule. The generator prompt flags this inversion so the cef-5-review template-catalogue assessment can propose updating the template.

The evaluator template adapts `evaluator/prompt.md` to cover full mechanical suite + browser testing + cross-surface qualitative review + scope-coherence diff check. Browser scenarios are split into four: primary-picker exclusion, per-surface exclusion across every cef-5-1-enumerated surface, user-facing `childrenSections` round-trip, and content-edit rendering.

Documentation uses `documentation/standard.md` unchanged, with task-specific notes about the diagram evaluation (`architecture/recursive-nesting.md`) and the `spec-category-assumption-verification` lessons-applied quote.

## Validations rationale

- `type-check` — the new `ChildSectionField` component is TypeScript and must type-check.
- `lint` — the registry map and component follow project ESLint rules.
- `test` — vitest suite exercises the reconciliation and field-type layers; changes to `children.yaml` shape and `FIELD_COMPONENTS` are well-covered.
- `build` — Vite build must succeed because the new component is imported into the registry.
- `lint-config-field-types` — validates `configs/field-types/*.yaml` against the project's shape-checker; the new `child-section.yaml` must pass.
- `browser` — per CLAUDE.md's hard rule, browser testing must run in the WordPress app (never the dev harness) for any change that affects form UX. cef-5-2 changes both the picker UI and the inline-nested rendering, both of which only surface correctly in the real app.

`php-test` is NOT in the default validations list — but the evaluator prompt includes a conditional: if `git diff --stat HEAD` shows `ConfigTransformer.php` was modified (Part E), php-test is added. This avoids running php-test when the transformer is untouched (the majority case if cef-5-1 Q3 concludes no transformer change is needed).

## Prompt design choices

The generator prompt is optimised for **faithfulness to cef-5-1's spike recommendations** and **multi-surface picker verification**. The biggest failure mode is the generator re-deriving design decisions at runtime instead of reading `phase5-integration-notes.md` — that would make the spike's effort wasted and risks the generator making a different choice than the spike documented. The prompt opens with "Read These First (Runtime)" naming the spike deliverable as item #1 and explicitly saying "Follow it. Do not re-derive these decisions."

The second-biggest failure mode is single-surface-only picker exclusion. The `spec-category-assumption-verification` lesson is the target — "X is excluded from Y" is an assumption class that must be checked across every enumeration point. The prompt's Part C explicitly demands cross-surface verification and asks the generator to produce a sweep table listing every surface it verified. The evaluator's Phase 2 Scenario B cross-references that table against cef-5-1's Q2 enumeration — if the generator's sweep table is shorter than cef-5-1's enumeration, it's a REQUEST_CHANGES.

The prompt is careful about Part B's "upgrade in place, do not duplicate" wording. The existing hidden `childrenSections` entry in `children.yaml` was added in cef-2-1 for data preservation; if the generator creates a second `childrenSections` entry alongside the hidden one, the round-trip will break. The evaluator's Phase 3 qualitative review explicitly checks for this.

Part E (transformer case) is explicitly conditional. The plan assumed a transformer case would be needed, but cef-5-1's Q3 may conclude otherwise — the current state of `ConfigTransformer.php` after cef-4-1/2/4/5 may already handle arbitrary `children` inner-section shapes without a dedicated `child-section` case. The prompt's "only if cef-5-1 Q3 concluded..." framing makes the conditional explicit and the evaluator checks for coherence between handoff and diff.

No context files are attached — cef-5-1's deliverable is read at runtime from its canonical path (`.claude/specs/config-editor-fixes/phase5-integration-notes.md`) because attaching it as static context would prevent the generator from reading the latest iteration if cef-5-1 was retried.

## Concerns and risks

The largest risk is that cef-5-1 produces a spike recommendation that is subtly infeasible (e.g., recommends PHP-side exclusion but misses that `ChildrenField` also renders a nested picker on the React side that cannot reach PHP state). If that happens, cef-5-2 will discover the infeasibility mid-implementation. The generator prompt tells the generator to document any departure from cef-5-1's recommendation in the handoff with the reason; the evaluator's verdict rules allow FAIL with redo-escalation if the infeasibility is architectural. This is acceptable but noteworthy.

A second risk: the `FIELD_COMPONENTS` registry location may have drifted since the last refactor. The generator prompt points at `src/components/fields/FieldRenderer.tsx` as the canonical location per CLAUDE.md memory, but instructs the generator to verify at runtime. If the location has moved, the generator must discover it via grep — the prompt flags the `grep → rp` zsh alias issue so the generator doesn't waste retries on that.

A third risk: the `architecture/recursive-nesting.md` diagram may or may not need updating. Adding a new node (`child-section`) to the recursive-nesting flow is visually a minor update, but a diagram that instead illustrates resolution abstractly (without listing every field-type) may not need any change. The documentation prompt's Step 4 procedure handles this — auto-update if clearly minor, flag as outdated otherwise, no-op if truly unrelated.

A smaller concern: the 2hr complexity estimate covers 5 files across 3 languages (YAML, TypeScript, PHP). It's tight. If the generator has to iterate on browser failures or cross-surface holes, it may exceed the estimate. This is acceptable — the task's exit criterion is "passes evaluation", not "fits the estimate."
