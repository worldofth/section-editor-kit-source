# Task Creation Result — ifm-7.5-3

## Task overview

ifm-7.5-3 is a bounded UX improvement in Phase 7.5 that closes MT-3 from the manual-test findings. The current Mass Migration admin page uses a free-text `<input>` for the section handle ([MassMigrationPage.tsx:393](src/admin/mass-migration/MassMigrationPage.tsx#L393)); operators have no signal about what handles exist in the catalogue, so typos lead directly to the "no migrations" output that surfaced MT-4 (the architectural fix for which lands in ifm-7.5-1 and ifm-7.5-2). The deliverable replaces the section-scope free-text input with a Radix Select dropdown sourced from `/wce/v1/usage/sections-ranked` — already fetched on mount by the existing last-indexed badge effect — filtered to `is_global === 0`. For the content-type scope, the existing input remains (no equivalent ranked catalogue exists for content types in this codebase). Two reasonable source-reuse strategies (Approach A: lift the response into shared state for badge + dropdown; Approach B: separate fetch for the dropdown) are pre-approved with rationale required. The task is intentionally bounded — it does not invent new endpoints, does not touch the migration handlers, and does not change the submit form's flow; the dropdown feeds the same `scopeHandle` state the input fed, and the existing Preview button submits.

The task depends on ifm-7.5-2 (per `tasks/index.yaml`): the dropdown's UX value depends on the mass-migration page actually returning PendingChanges for the selected handle, which 7.5-2 unlocks. ifm-7.5-3 does NOT invoke `/wce/v1/migrations/preview` itself — that's the existing flow — but the chain matters for the operator's end-to-end experience.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` as the backbone. Two sections from the template were stripped: (a) the five-touchpoint field-type checklist (the dropdown is not a new field type — it's a UI element inside an existing page), and (b) the wrapper-component bridging guidance from ifm-4-review (not relevant here — the new component is a Select, not a field-type wrapper bridging TextFieldProps to a richer primitive). What was kept and emphasised: the "Confirm primitive availability before prescribing a Radix shape" directive (from ifm-2-review), the bundle-rebuild precondition for Playwright (weight 5), and the Playwright Specs Authored Alongside React Components guidance (spot-check-serial-mode prohibition, multi-layer assertion discipline).

The evaluator prompt adapts `templates/evaluator/prompt.md` (standard, not the PHP variant — no PHP changes). Phase 1 keeps type-check / lint / test / build:premium; strips php-test. Phase 2 engages the Playwright-Dispatch Variant with the bundle-rebuild precondition. Phase 3 (Qualitative Review) is task-tuned with six dropdown-specific audits — source-reuse decision consistency, is_global filter, conditional rendering, state-handling (loading/empty/error), portal-container threading, and auto-submit-on-select rationale. Test corpus and multi-layer Playwright audits follow the standard discipline.

The documentation prompt uses `templates/documentation/standard.md` rather than the deviation variant. The task has few runtime-discovery surfaces — the major UX decisions (Approach A vs B; content-type-scope fallback to input; is_global filter; auto-submit-on-select) are pre-pinned in the prompt. The generator's choices among the pre-pinned options are pre-approved and classified as not budget-counting in the deviation tracking.

## Validations rationale

The validations array is `[type-check, lint, test, browser, build]`, matching what the task index already declared. Per-validation rationale:

- **type-check** (`npm run type-check`): new TypeScript in a modified .tsx file (and possibly a new .tsx file). Type-check enforces that the dropdown's props match what MassMigrationPage threads, and that the RankedSection shape is consumed correctly with the optional `handle?` field handled.
- **lint** (`npm run lint`): ESLint config present per `config/commands.json`; React + TS rules apply.
- **test** (`npm run test --`): Vitest unit tests for the dropdown's rendering, filter, loading/empty/error states, and submit-flow integration. Existing `MassMigrationPage.test.tsx` is extended; possibly a new co-located test file for a split subcomponent.
- **browser** (Playwright): load-bearing acceptance signal. Layer 1 (dropdown visible, options render, selection works) + Layer 2 (preview fetch carries selected handle). Multi-layer assertion discipline per lesson weight 4.
- **build** (`npm run build:premium`): the Mass Migration page ships in the premium bundle (the React island is premium-only). build:premium validates the bundle compiles cleanly. build:free is not strictly required for this task — the page doesn't ship in free — but adding it as a defensive check is acceptable; the generator can decide.

Excluded:

- **php-test**: no PHP changes. The mass-migration handlers are out of scope (their fix is ifm-7.5-2).
- **lint-config**: no YAML field-type changes.

## Prompt design choices

The generator prompt is optimised for three things a generic React-component prompt would not enforce:

1. **The source-reuse decision (A vs B) is named explicitly with the lesson framing.** Both approaches are valid; the prompt asks the generator to pick with rationale, citing `mock-referential-stability` (weight 2) as a soft preference for A (single fetch produces predictable mock setup). This avoids an iter-1 → iter-2 cycle where the generator picks one approach, the evaluator finds it slightly off, and iter-2 swaps to the other.

2. **Two-mode UX is pre-pinned.** Section-scope gets the dropdown; content-type-scope keeps the input. The simpler conditional rendering shape is shown in the prompt as the recommended approach (a single combined control is acceptable but adds complexity). This prevents the generator from over-engineering a unified picker that satisfies both modes when only one mode needs the catalogue.

3. **The `is_global === 0` filter is pre-pinned with rationale.** Global sections store data differently and the existing migration handler scopes section-handle queries to `is_global = 0` (verified against `findAffectedPagesByHandle` SQL). The filter is not a UX choice — it's a scope-alignment requirement. The evaluator's audit-2 verifies via grep.

Two context files were chosen:

- **`generator/predecessor-output.md`** — verbatim slices of MassMigrationPage.tsx around lines 110-135 (RankedSection / RankedResponse types), 195-220 (sections-ranked fetch), 386-420 (form rendering with the current input), plus the scope tab toggle state and the `wcpMassMigration.nonce` note (NOT needed here, but flagged so the generator doesn't accidentally introduce a raw fetch). Names ifm-7-1's `vi.resetAllMocks` test discipline.
- **`generator/integration-sites.md`** — the Radix Select primitive's location (`src/components/ui/select.tsx`), the canonical reference component (`MigrationPathField.tsx` from ifm-4-1), the portal-container threading discipline, the Vitest mock-order patterns for both approaches, and the Playwright real-theme fixture pattern (ifm-6-2 deviation — bootstrap bypasses e2e-fixtures filter, use real-theme `hero` or similar).

A third candidate file (`generator/state-shapes.md` enumerating the loading/empty/error states) was considered but excluded — the states are already enumerated in the prompt's "States the dropdown must handle" section, and the evaluator's state-handling audit reads from the same list. Duplication noise.

## Concerns and risks

1. **Source-reuse decision (A vs B) could produce a slightly different test setup that surprises the iter-1 evaluator.** The mock order differs (A: 1 sections-ranked + 1 preview; B: 2 sections-ranked + 1 preview). The prompt names both shapes explicitly with the expected mock sequence; the evaluator's audit-1 verifies the implementation matches the declared option. If the generator declares A but actually issues two fetches, that's a finding for iter-2 to consolidate.

2. **Portal-container threading is easy to forget.** The Select's dropdown content portals out of the scoped CSS context unless `portalContainer` is threaded. The evaluator's audit-5 reads the JSX and confirms threading; the prompt's "Portal-container threading" section names the discipline with the canonical reference (MigrationPathField pattern). If the iter-1 implementation forgets, the Playwright spec will likely still pass (Radix's defaults render the content somewhere visible) but the dropdown styling will be off — a Layer 1 visual regression visible only on the docker site, not in unit tests.

3. **`is_global === 0` filter discipline depends on the response shape.** The `RankedSection.is_global?` field is OPTIONAL in the TypeScript type. If a section in the response has `is_global` undefined, the filter `s.is_global === 0` excludes it (strict equality with undefined). Verify the endpoint always sets `is_global` to 0 or 1 (read the PHP handler) OR change the filter to `s.is_global !== 1` (more lenient). The prompt names the issue but does not force a choice; the generator should pick and document. The evaluator's audit-2 looks for the filter expression; either form is acceptable.

4. **Content-type fallback might surface an analogous UX concern.** Operators who use content-type scope are stuck with free-text input. Some sites might benefit from a content-type catalogue (sourced from `cmsData.contentTypes` if available — read the existing `cmsData` shape). The prompt explicitly scopes this out — "no equivalent catalogue endpoint for content types" — but flagging here as a future-work candidate for the phase review.

5. **Auto-submit-on-select would be a UX refinement but not strictly required.** If the generator implements it, the test count grows (need a test for the auto-submit path) and the Playwright spec needs to assert the preview fetches without an explicit Preview-button click. If the generator omits it, the prompt explicitly says it's optional. Either is fine; the documentation records the choice.

6. **Test-failures-never-out-of-scope (lesson weight 5) discipline applies.** If extending `MassMigrationPage.test.tsx` introduces a mock-order regression that breaks an unrelated existing test (e.g., the badge test was relying on the old single-fetch pattern, and Approach A merges them), the generator must fix the broken test in scope rather than passing through. The evaluator's Vitest mock discipline check (audit on `vi.clearAllMocks` vs `vi.resetAllMocks`) is the proxy.

7. **The dependency on ifm-7.5-2** is documented but not enforced at the test level. If ifm-7.5-2 has not yet landed, the dropdown's Playwright spec might fail at the Layer 2 assertion (the preview returns empty for handles whose sections are nested in tabs). The evaluator's pre-dispatch environmental check should verify the docker site state; the prompt's "Cross-task awareness" section flags the dependency. If 7.5-3 runs before 7.5-2 due to scheduling, the evaluator may need to surface this as a temporary blocker and recommend waiting for 7.5-2.
