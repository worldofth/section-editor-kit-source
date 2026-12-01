# Task Creation Result — ifm-4-1

## Task overview

Task `ifm-4-1` (Phase 4, 2hr) authors the reusable hook + component pair the migrations editor surface (ifm-4-2) consumes for its `to`-path cell. Three new TypeScript modules and three sibling test files: a pure walk function in `src/lib/migrations/pathOptions.ts` that emits a flat list of valid destination paths from a section or content-type config; the memoised React hook `usePathOptions` in `src/hooks/usePathOptions.ts` that wraps the walk against config identity; and the controlled-select component `PathPickerDropdown` in `src/components/PathPickerDropdown.tsx` that renders the options.

The task exists because the migration runner (FR-5) accepts only non-array primitive or tabs-leaf destinations — array-typed fields (`repeater`, `sections`, `children`) are explicitly forbidden destinations. The picker's job is to surface exactly the destinations the runner accepts, so config authors cannot author rules the runner will reject. The walk's partition (skip `repeater` / `sections` / `children`; recurse through `tabs`; include all other primitives as leaves) mirrors FR-5's destination validity check on the runner side. Pinning the partition in one shared module would be premature — the walk is consumed by the picker only — so the walk lives next to the picker and recapitulates the rule.

The hook + component are built without editor integration. Wiring the component into a new field type and registering that field type in `AdminPages.php`'s `editorConfigData` belongs to ifm-4-2, which also produces the Playwright round-trip spec.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md`. The adaptation strips the five-touchpoint new-field-type checklist (`FieldType` union, `SectionConfigField` discriminated union, `EAGER/LAZY_FIELD_COMPONENTS` map, `ALL_KNOWN_FIELD_TYPES` set, schema regen) because the component in this task is NOT a field type — that registration belongs to ifm-4-2. The "live-surface verification" instruction is also stripped because no integration site is touched in this task. What remains from `react-component.md` is the core discipline: read primitives from `src/components/ui/` before importing, write tests alongside implementation, no premature abstraction, no barrel imports, `PortalContainerProvider` rules.

The evaluator prompt adapts `templates/evaluator/prompt.md`. Mechanical checks reduce to TypeScript-only (`type-check`, `lint`, `test`); the build phase is dropped because Vitest covers the deliverable and no bundle assertion is needed; the browser-testing phase is dropped entirely. Qualitative review dimensions are tuned to: walk-rule correctness against the `FieldType` union, hook contract correctness (memoisation key), primitive selection from `src/components/ui/`, no-editor-integration verification, no-new-field-type-registration verification.

The documentation prompt adapts `templates/documentation/standard.md`. Deviation is not expected because the deliverable is well-specified; the primitive-choice hand-off is a primitive-availability decision, not a scope deviation. The Assumption Validation Log audit explicitly flags A3 (dropdown path picker UX) as remaining Pending until ifm-4-2's browser exercise — this task builds the picker but does not exercise it against real editor scale.

## Validations rationale

The task's `validations` array is `[type-check, lint, test]`.

- **type-check** — every new file is `.ts` or `.tsx`. TypeScript correctness is non-negotiable. Confirmed via `.context/praxis/config/commands.json` (`npm run type-check`).
- **lint** — every new file is TypeScript source subject to ESLint. The `react-refresh/only-export-components` rule is load-bearing here (the component file exports only the component; the type re-export lives in the walk module). Confirmed via commands.json (`npm run lint`).
- **test** — the deliverable IS the unit test pass. Three test files cover ten + five enumerated cases. Confirmed via commands.json (`npm run test`).

- **build** — excluded. No bundle assertion is needed because no browser test runs and no editor integration ships. The bundle-rebuild lesson applies to integration tasks (ifm-4-2), not to this task.
- **browser** — excluded. No editor integration in this task; the component will be exercised end-to-end in ifm-4-2's Playwright spec.
- **php-test** — excluded. No PHP touched.
- **lint-config** — excluded. No YAML config touched.

## Prompt design choices

The generator prompt is optimised for **mechanical correctness of the walk's partition**. The five-touchpoint distinction (this task does NOT register a field type; ifm-4-2 does) is repeated explicitly in two sections to prevent scope creep into ifm-4-2's territory. The walk's accepted leaf types are described as **open** (default-include any FieldType union member that is not `tabs` / `repeater` / `sections` / `children`) rather than enumerated, so a future field-type addition does not silently drop out of the picker — but the prompt also instructs the generator to read the union before writing the switch, which is the discovery step.

Context files: `generator/predecessor-output.md` is the only static context. It quotes the verbatim API surface of `MigrationRule`, the three `migrations?` field positions in `src/types/index.ts`, and the `pathToDotted` / `dottedToPath` signatures from `src/lib/migrations/path.ts`. The `verbatimModuleSyntax` `import type` convention is called out explicitly because the ifm-1-2 generator hit a related issue in iter-1 (recorded in `tasks/ifm-1-2`'s deviations). No other context files are needed — the field-type union and the existing field components live at well-known locations in `src/`, and the prompt directs the generator to read them at runtime rather than pre-loading them via static context.

The evaluator prompt is optimised for **scope-containment verification** as much as correctness. The "no integration" boundary is checked twice: once by listing the six expected files (anything else in `git diff` is a finding) and once by enumerating the five new-field-type touchpoints and asserting each is unchanged. This redundancy is intentional — the prompt's two angles catch different failure modes (extra files vs unexpected edits to listed files).

The documentation prompt is optimised for **honest A3 Pending preservation**. The Assumption Validation Log row A3 (dropdown path picker UX is sufficient for v1) is primed to drift from Pending to Confirmed when an implementation lands, but the implementation in ifm-4-1 is the component in isolation — A3 should only shift after ifm-4-2's browser test exercises the picker in the real editor against a real config. The prompt names this explicitly to prevent a premature shift.

## Concerns and risks

**Primitive availability.** The plan brief mentions `cmdk` / Combobox; the codebase has `combobox-select.tsx` (likely) but the generator must confirm at runtime. If the existing primitives are inadequate AND the generator falls back to native `<select>`, that fallback is recorded as a budget-counted deviation and surfaces for the phase reviewer. This is a known unknown; the prompt handles all three branches.

**Walk-rule completeness against an evolving FieldType union.** The walk's partition is described as open (default-include for unknown primitives). If the FieldType union gains a new array-typed field in the future (not currently planned), the walk would emit invalid options. The current spec rules out only `repeater` / `sections` / `children`; future array-typed additions would need to update this walk in lockstep. Mitigation: the walk's test coverage includes the three named exclusions explicitly, so a future regression that drops one of them is caught immediately. Future array-typed additions are a separate concern flagged in this handoff for the phase reviewer.

**Memoisation key correctness.** The hook memoises on config object identity. This is correct for the editor's current state-propagation discipline (editor state always emits a fresh config reference on change) but would be fragile if a future editor surface mutates the config in place. The evaluator prompt's hook-contract check assert the exact `[config]` shape; a finding here is fail-eligible. Mitigation is the codebase's existing immutable-update discipline; if that discipline regresses, this hook breaks early and visibly rather than silently producing stale options.

**Scope expansion risk.** The task brief and prompt repeatedly tell the generator not to register a field type or modify `AdminPages.php`. The risk is that a generator reading the prompt aggressively might decide the registration is "obvious next step" and ship it as a deviation. The evaluator prompt's no-integration check is the structural safeguard; the deviation budget is the accounting safeguard.

**No browser smoke at this task.** The component is unit-tested only. A render bug that only surfaces inside the editor's portal hierarchy (e.g., a missing `PortalContainerProvider` boundary at the integration site) will not be caught here; it surfaces in ifm-4-2's Playwright spec. The generator prompt names this explicitly (the component does NOT mount its own provider; ifm-4-2 verifies the integration is inside the provider).
