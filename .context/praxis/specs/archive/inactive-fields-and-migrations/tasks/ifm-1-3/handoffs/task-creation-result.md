# Task Creation Result — ifm-1-3

## Task overview

ifm-1-3 closes the top-level `lostValues` persistence gap for fields-based content types. Today `reconcileValues()` returns `{ values, lostValues }` (signature at `src/lib/sectionsDataLayer.ts` lines 158–165), and per-section `lostValues` correctly propagate through `Section.lostValues` storage and the `HiddenInput` serialiser's `countLostValuesInSections` recursion. But for fields-based content types — where the top-level data shape is `Record<string, Field>` rather than `Section[]` — `src/main.tsx` destructures only `values` and discards `lostValues` (briefing confirmed line ~118). The orphans never reach the provider, never reach the hidden input, and disappear on the next save.

The task threads `lostValues` through three data-layer entry points: load-time reconciliation in `main.tsx`, provider state in `EditorStateContext.tsx`, and the JSON serialiser in `HiddenInput.tsx`. A Vitest regression test pins the round-trip at the data-layer level; Phase 2's `InactiveFieldsPanel` (ifm-2-1) will be the end-to-end browser canary. This task is the AC-1 enabler for the spec: "Top-level lostValues persist round-trip for fields-based content types".

The task exists at this position because Phase 2's UI surface depends on the data already being in state — without ifm-1-3, the panel would render against state shape that's missing the value it's supposed to display. Splitting the data-layer threading from the UI surfacing is also the cleanest test surface: Vitest can catch a data-layer regression deterministically, where Playwright would be needed if the two were bundled.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` — three `.tsx` files touched (`main.tsx`, `EditorStateContext.tsx`, `HiddenInput.tsx`). The choice of react-component over generator/general.md is deliberate: although the deliverable is not a new component, the data flow crosses provider state shape, context-value typing, and component-level serialisation — all React-shaped surfaces that the react-component template's discipline addresses (`PortalContainerProvider` requirement, hook patterns, prop interfaces, context-value sibling parity). The template's "Identify all files to touch" section covers exactly the three-file shape here.

The evaluator prompt adapts `templates/evaluator/prompt.md` with three task-specific audits: a three-entry-point trace (Audit A — confirms all three files were touched AND the threading reaches end-to-end), a per-section regression check (Audit B — `countLostValuesInSections` survives untouched), and a round-trip test substance check (Audit C — the new test actually asserts persistence, not just reconciler return shape). Audit A is the canonical `data-layer-context-flow` evaluator pattern — name each entry point, confirm each was modified, confirm the threading reaches end-to-end.

The documentation prompt is `templates/documentation/standard.md`. No deviation variant — the planned approach is concrete and bounded by three named files. Task-specific notes call out the two affected diagrams (reconciliation-flow.md and crud-operations.md) so the documentation step runs Step 4 deliberately rather than skipping it.

## Validations rationale

The validations array is `[type-check, lint, test]`.

- **`type-check`**: The generator extends `EditorStateContextValue` with a new top-level `lostValues` field. Type-check is the canonical regression net for context consumers — any component that destructures from `useEditorState()` and type-narrows the result will surface as a type error if the new field is missed downstream. Command exists in `config/commands.json`.
- **`lint`**: Three edited `.tsx` files plus one or two test files. The codebase's ESLint config covers no-barrel-files (relevant here — imports must be direct), react-refresh/only-export-components (relevant for the context file), and standard TS rules. Command exists in `config/commands.json`.
- **`test`**: Vitest covers the new top-level round-trip test in `sectionsDataLayer.test.ts` and any serialiser-level assertion in `HiddenInput.test.tsx`. The full suite must also stay green — `EditorStateContext.test.tsx` (if it exists), `sectionsDataLayer.test.ts`'s pre-existing tests, and `HiddenInput.test.tsx`'s pre-existing tests all transitively exercise the threading. Command exists in `config/commands.json`.

`browser` is deliberately excluded — Phase 1 explicitly defers UI/browser layers to Phase 2 (the panel) and Phase 3 (the toast drain). The round-trip pin at the data-layer level is sufficient to catch the canonical regression; Phase 2's browser test (ifm-2-1) will be the end-to-end canary. Including browser here would require building a synthetic fixture for a fields-based content type with orphans, simulating save → reload via Playwright, and asserting persistence — three units of work for one assertion that Vitest can pin at the data-layer level. `php-test` is excluded because the PHP receiving side is shape-permissive (it stores the JSON verbatim); no PHP changes are needed. `build` is excluded because Phase 1 has no bundle-affecting browser surfaces.

## Prompt design choices

The generator prompt is optimised for **threading discipline**. The three-entry-point structure is laid out explicitly in numbered sections so the generator works through them in order: edit the provider state shape first (the foundation), then `main.tsx` (the producer), then `HiddenInput.tsx` (the consumer). The "do not break the per-section path" caveat is named explicitly because the existing `countLostValuesInSections` recursion is easy to inadvertently restructure when adding a sibling top-level handler.

The HiddenInput serialiser section also carries a **concrete JSON shape contract** — the payload shifts from `JSON.stringify(values)` (current) to a wrapper object `{ values, lostValues }` with `lostValues` omitted when there are no top-level orphans. Without the explicit shape, a generator could plausibly produce `JSON.stringify({ ...values, lostValues })` (merging the keys at the same level) or some other variant; the shape contract closes off that ambiguity and names the backward-compat default (the old `values`-only shape continues to parse cleanly because `lostValues` is omitted when absent).

The prompt embeds `data-layer-context-flow` (weight 5) in-context — not as out-of-band reading, but as the **structural spine** of the task. Three entry points, one invariant. The lesson's weight-5 standing earns this much real estate; the prompt's "Lessons to apply" section repeats the three entry points and demands per-entry-point evidence in the handoff (not generic "I followed the lesson"). The evaluator's Audit A reads the same three entry points and confirms each was threaded — the lesson surfaces at authoring time, generation time, AND evaluation time.

The "Order of operations" section sequences the work so type-check failures surface early (extending the state shape first means downstream consumers fail-fast if the new field's type is wrong) and the round-trip regression test is the last code-touching step before validation (so it's the freshest in the generator's working memory when handing off).

The "Boundaries" section is explicit about Phase 2/3 scope — the prompt names what NOT to do: no `InactiveFieldsPanel`, no user-facing delete action surfaced via a component, no reconciler signature changes. Without this boundary, the generator could plausibly try to "complete" the spec by reaching into Phase 2 territory; the boundary keeps the task scope clean.

The `handoff-runtime-read` lesson is named in the predecessor-output section because ifm-1-1's type edits may have shifted line numbers across `src/types/index.ts` (where the `ValuesRecord` / `Field` types live). The prompt's "re-anchor by structural marker, not by line number" instruction surfaces the lesson without copying it verbatim.

No static context files are placed in the task folder. The prompt names every file path with the relevant line ranges and structural markers. A static context file would duplicate the prompt.

## Concerns and risks

Two concerns.

First, **the PHP receiving side's shape-permissiveness is an unverified assumption**. The prompt asserts that adding a top-level `lostValues` key to the JSON payload will Just Work because the consumer stores/reads the JSON verbatim. This is consistent with how per-section `lostValues` already round-trip (they're part of the JSON, not a separately-handled field), but it's a load-bearing assumption. The prompt instructs the generator to read `PostMeta.php` (or wherever `_wce_data` is decoded) as a read-only sanity check before editing. If the read surfaces a field allowlist or shape validator on the PHP side, that's a coordination note for an additional in-scope edit; if not, the assumption holds and the work proceeds as planned.

Second, **the round-trip test's substance is the deepest risk**. A test that merely re-runs `reconcileValues(initial, fieldConfigs, true)` and asserts `result.lostValues.orphan === 'value'` reproduces the existing assertion at line 3120 and doesn't actually pin the new persistence path. The evaluator's Audit C is designed to catch this — but the generator must actually write the round-trip test (serialise via JSON.stringify, deserialise, re-feed to `reconcileValues`, assert orphans intact). If the generator produces an insufficient assertion, the iteration cycle catches it; if it slips through, the regression net is one assertion thinner than the spec assumes. The risk is bounded by the evaluator's audit.

Validation coverage feels right for the deliverable: data-layer + serialiser + context — three React/data surfaces — pinned by Vitest. The 1hr complexity estimate matches the three-file scope. The biggest risk-of-deviation is if `EditorStateContext.tsx` turns out to use `useReducer` (or some other state-management pattern not visible from the brief) where the state shape is harder to extend than a simple `useState({})`. The generator's Order-of-operations step 4 ("read the full provider state shape and the useState/useReducer plumbing") is the structural recon that surfaces this; if the recon surfaces complexity beyond the brief, the generator will either absorb the cost in scope or surface as a deviation with rationale.
