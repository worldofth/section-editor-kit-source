# Task Creation Result — ifm-4-2

## Task overview

Task `ifm-4-2` (Phase 4, 4hr) closes the Phase 4 goal by turning the `PathPickerDropdown` and `usePathOptions` from ifm-4-1 into a usable editing surface inside both the section config editor and the content-type config editor. The five new-field-type touchpoints land a new `migration-path` field type (FieldType union, SectionConfigField discriminated variant, EAGER_FIELD_COMPONENTS map entry, ALL_KNOWN_FIELD_TYPES set entry, regenerated JSON schemas); a thin wrapper component (`src/components/fields/MigrationPathField.tsx`) bridges the eager map's `TextFieldProps` shape to PathPickerDropdown's richer prop contract by reading the current config from React context and computing path options via `usePathOptions`; two entries in `AdminPages.php`'s `editorConfigData` arrays (the content-type branch at lines 311–328 AND the section branch at lines 333–353) wire a `migrations` repeater into both editors; and a Playwright spot-check spec at `tests/e2e/free/migrations-editor.spec.ts` exercises round-trip fidelity end-to-end through `ConfigTransformer` across four scenarios.

This task closes AC-5 (the migrations editor round-trips `{from, to}` and `{from, delete}` rules into and out of YAML losslessly) and Phase 4's overall goal. It is the integration capstone that makes everything ifm-1-1 / ifm-1-4 / ifm-3-1 / ifm-4-1 produced authorable from the editor UI; without it, those upstream parts are functional but unused.

The PHP round-trip is already settled (ifm-1-4 wired it for both section and content-type configs as a pre-approved deviation), so this task touches no PHP transformer code. The runner is settled (ifm-3-1 + ifm-3-2). The picker component is settled (ifm-4-1). What remains is registration + wiring + end-to-end verification.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` IN FULL — this is the canonical worked example of the "When introducing a new field type" five-touchpoint checklist. Unlike ifm-4-1 (which stripped the checklist because no field type was being introduced), ifm-4-2 invokes every touchpoint and the prompt enumerates them with file:line references in the `generator/integration-sites.md` static context. The "live-surface verification" instruction is also invoked because the task crosses the React/PHP boundary (AdminPages.php's editorConfigData drives what the React editor renders).

The evaluator prompt adapts `templates/evaluator/prompt.md` with the Playwright-Dispatch Variant from Phase 2. Mechanical checks expand to seven gates: type-check, lint, test, schema freshness (regenerate + check), Docker preflight, PHP test (`make test`), and the build:free precondition before Playwright. Qualitative review dimensions explicitly enumerate the five touchpoints, the two AdminPages.php paths, the wrapper component's correctness, and the Playwright spec's multi-layer assertion shape (Layer 1 UI + Layer 2 on-disk YAML readback + Layer 3 reload round-trip). The schema regeneration gate and the bundle-rebuild precondition are both weight-5 lessons enforced as findings if missed.

The documentation prompt adapts `templates/documentation/deviation.md`. Deviation is expected because the task scope spans many surfaces and at least one design hand-off is realistic (Shape A vs Shape B, editor-context accessor choice, primitive carry-over from ifm-4-1). The Assumption Validation Log audit is primed to shift A3 (dropdown path picker UX) from Pending to Confirmed, with a Refined fallback if the Playwright spec observes scale friction.

## Validations rationale

The task's `validations` array is `[type-check, lint, test, browser, php-test]`.

- **type-check** — TypeScript types are modified (FieldType union, SectionConfigField variant). Non-negotiable.
- **lint** — TypeScript/React source is modified (new wrapper component, FieldRenderer edits). ESLint covers TS; PHP CodeSniffer covers PHP if a `phpcs` command exists (read commands.json — if absent, plain lint covers TS only and PHP lint is implicit in `make test`'s success).
- **test** — the wrapper component has unit tests; the Vitest suite must remain green.
- **browser** — FR-7 / AC-5 explicitly call for end-to-end editor round-trip verification. The Playwright spec at `tests/e2e/free/migrations-editor.spec.ts` is the authoritative validator of AC-5. Non-negotiable.
- **php-test** — the ConfigTransformer round-trip tests added by ifm-1-4 must remain green. The new editor flow exercises a fresh code path (editor data flowing in with `migrations` array), and a regression in the round-trip is invisible to the React-side tests. `make test` runs both free and premium PHPUnit suites unconditionally (`premium-suite-default-test` lesson, weight 2).

Beyond the validations array, two implicit gates run:
- **Schema freshness** — `npm run generate:schema && npm run check:schema`. The schemas MUST be regenerated after the FieldType union change (touchpoint 5). The check:schema test asserts the committed schemas match what generate:schema would produce; a stale commit fails this test.
- **Build:free** — `npm run build:free` is the bundle-rebuild precondition before the Playwright dispatch (`bundle-rebuild-precondition-for-typescript-regressions` lesson, weight 5). Without the rebuild, the Playwright dispatch executes against a stale bundle and a regression silently passes.

Both implicit gates are confirmed present via `.context/praxis/config/commands.json` (`generate:schema`, `check:schema`, `build:free`). The evaluator runs them explicitly.

## Prompt design choices

The generator prompt is optimised for **the five-touchpoint completeness discipline**. Each touchpoint is named explicitly in the prompt AND in the `integration-sites.md` static context, with file:line references. The principle is: when a task adds a new field type, the five touchpoints are non-negotiable, and missing any one produces a delayed-failure error that costs an iteration. The repetition (in the prompt + the context) is intentional redundancy.

The prompt also calls out **two specific failure modes the predecessors codified**:

1. **The two-branch AdminPages.php wiring**. ifm-1-4 hit exactly this failure mode in PHP and recorded it as a deviation. The lesson generalises: any time the editor has two parallel paths (section vs content-type, or any future fork), an additive change must land in BOTH. The prompt names "both branches" three times to anchor the discipline.

2. **The wrapper-vs-direct-registration discipline**. PathPickerDropdown's prop shape does not match TextFieldProps (it takes `options` which TextFieldProps doesn't carry). Naively registering PathPickerDropdown in the eager map would either fail type-check or pass with a runtime mismatch. The wrapper component is the structural fix; the prompt explains the reasoning so the generator does not invent a different bridge (e.g., changing TextFieldProps to add an optional `options` field — which would ripple to every other field component).

Context files: `generator/predecessor-output.md` quotes ifm-1-4's transformer surface and ifm-4-1's picker surface; `generator/integration-sites.md` is the exhaustive map of every site the generator touches with file:line references and the Shape A vs Shape B decision framework. Both are load-bearing — the task scope cannot be inferred from the prompt alone.

The evaluator prompt is optimised for **two-angle scope-and-correctness verification**: every touchpoint is asserted present, AND every adjacent surface is asserted UNCHANGED. The "no changes to ConfigTransformer", "no changes to ConfigLoader", "no changes to premium plugin files", "no changes to PathPickerDropdown" all act as guardrails against scope creep into adjacent tasks' territory. The Playwright multi-layer assertion audit dimension is the deepest qualitative review element because the spec is the sole validator of AC-5; a UI-only assertion would silently pass a broken round-trip.

The documentation prompt is optimised for **honest A3 shift with refinement awareness**. A3 (dropdown path picker UX) is primed to confirm at this task — the Playwright spec exercises the picker in the real editor — but the prompt explicitly notes the Refined fallback if scale friction surfaces. This keeps the Assumption Log from claiming more certainty than the evidence supports.

## Concerns and risks

**Editor-context accessor uncertainty.** The wrapper component reads the current config from `EditorStateContext` or an equivalent context. The exact accessor name is not specified in the prompt — the generator reads the context to confirm. If the context does NOT expose the root config object easily (e.g., only individual field paths are addressable), the wrapper's implementation gets more complex and may require a small context extension. That extension is outside this task's scope and would be a deviation. Mitigation: the prompt tells the generator to read `src/contexts/EditorStateContext.tsx` first and to escalate if the context shape is inadequate.

**Schema post-processor may need an update.** The new `migration-path` field type has an empty type-specific options block, so the schema post-processor (`scripts/post-process-schema.js`) MAY handle it without changes. However, if the post-processor enforces a closed set of known types (e.g., for the handle-pattern constraint), the new type might silently bypass the constraint or trigger a false error. Mitigation: the generator runs `npm run generate:schema && npm run check:schema` and inspects the generated schemas for the new type; if the post-processor needs an update, the generator records it as a deviation. The evaluator's schema freshness gate catches this either way.

**PortalContainerProvider boundary verification.** The plugin's editor mounts `PortalContainerProvider` around the field-renderer tree in `App.tsx`. The wrapper component renders inside this boundary by default — but if the field-renderer tree composition has changed since ifm-4-1's prompt was authored, the boundary may need a small adjustment. Mitigation: the prompt instructs the generator to verify, and the evaluator's qualitative review checks for nested-provider regressions.

**Playwright fixture isolation.** The four spec scenarios create and tear down fixture YAML files. If `afterEach` / `try/finally` cleanup is missed, the working tree will pollute and `git status` will show non-empty diff. The evaluator's post-run cleanup verification catches this. Mitigation: the prompt names the cleanup discipline explicitly and the generator is expected to follow the existing `try/finally` pattern from Phase 2 specs.

**dnd-kit drag locator brittleness.** The reorder scenario uses dnd-kit's drag interaction. The Playwright API for dnd-kit drags is finicky (mouse-down + move + up sequence rather than a single drag call); the generator may need two iterations to land the locator pattern. Mitigation: the prompt names `dnd-kit-accessible-name-scope-hazard` (weight 3) and instructs the generator to use `data-slot` or `aria-controls` locators. ifm-2-1's `dnd-kit-accessible-name-scope-hazard.md` lesson is the canonical fix pattern.

**Scope-creep risk into ifm-4-1 (a closed task).** The wrapper component lives in `src/components/fields/` and is a NEW file. The generator might be tempted to "fix" something in `PathPickerDropdown.tsx` to make the integration cleaner. The prompt prohibits this; the evaluator's "no changes to PathPickerDropdown.tsx" check catches it. If a real bug surfaces in PathPickerDropdown during integration, that is a deviation worth recording, not a silent in-scope fix.

**Bundle rebuild ordering.** The Playwright dispatch MUST run after the bundle rebuild. If the generator runs the dispatch before the rebuild (or skips the rebuild entirely), the dispatch executes against stale code and any regression silently masks as a pass. The lesson `bundle-rebuild-precondition-for-typescript-regressions` is weight 5; the evaluator's bundle freshness re-check in pre-dispatch is the structural safeguard.

**A3 confirmation has a real failure mode.** The spec exercises the picker at typical config scale (10–40 path options for normal section configs). If a test fixture happens to be a small config (only 2–3 options), the spec passes without exercising the UX claim. A3's confirmation should reflect the actual scale tested. The documentation prompt instructs the generator to qualify the A3 shift with the option-count actually exercised.
