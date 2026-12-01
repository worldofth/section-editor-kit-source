# Code Review: inactive-fields-and-migrations — Phase 4: Config-editor migrations UI

## Summary

Phase 4 delivered the migrations editor surface — the integration capstone that closes FR-7 and AC-5. Two implementation tasks landed:

- **ifm-4-1** authored the reusable hook + component pair: a pure walk function (`getPathOptions`) over a section / content-type / page-type config, a memoised hook (`usePathOptions`), and a Radix-Select-backed controlled-dropdown component (`PathPickerDropdown`). No editor integration, six new files, three test files, all gates clean on iteration 1. Pre-approved primitive deviation: Plan B Radix Select rather than Plan A combobox-select (combobox-select lacks `disabled` and `aria-label` on its trigger).

- **ifm-4-2** landed the five new-field-type touchpoints for `'migration-path'`, the `MigrationPathField` wrapper, the two `AdminPages.php` `editorConfigData` branch edits (section + content-type), regenerated JSON schemas, a Vitest suite for the wrapper, and a four-scenario Playwright spec. The task took two iterations: iteration 1 failed Playwright (all four scenarios) because a `showWhen: { field: 'delete', value: false }` clause never satisfied — `RepeaterField.addEntry` initialises sub-fields to `''`, and `useFieldVisibility` used strict `===`, so `'' === false` resolved to false and the `to` picker was hidden on every fresh entry. Iteration 2 fixed `useFieldVisibility` with a `matchesCondition` helper that does falsy/truthy matching for boolean expected values, widened `BaseFieldConfig.showWhen.value` to `string | boolean`, regenerated schemas, and added Layer 3 reload assertions to scenarios 1–3.

This review is the **first** Phase 4 review; no prior `phase-4-review.md` exists.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +2/-1 (FieldType + SectionConfigField + showWhen.value widening) | PASS |
| `src/components/fields/FieldRenderer.tsx` | +4 (import + EAGER_FIELD_COMPONENTS + ALL_KNOWN_FIELD_TYPES) | PASS |
| `src/components/fields/MigrationPathField.tsx` | +57 new | PASS |
| `src/components/fields/MigrationPathField.test.tsx` | +114 new (4 cases) | PASS |
| `src/components/PathPickerDropdown.tsx` | +47 new | PASS |
| `src/components/PathPickerDropdown.test.tsx` | +79 new (5 cases) | PASS |
| `src/hooks/usePathOptions.ts` | +9 new | PASS |
| `src/hooks/usePathOptions.test.tsx` | +67 new (3 cases) | PASS |
| `src/hooks/useFieldVisibility.ts` | +28/-4 (matchesCondition helper) | PASS |
| `src/lib/migrations/pathOptions.ts` | +71 new | PASS |
| `src/lib/migrations/pathOptions.test.ts` | +171 new (11 cases) | PASS |
| `site/.../includes/AdminPages.php` | +32 (both branches symmetric) | PASS |
| `site/.../schemas/component.schema.json` | regenerated | PASS |
| `site/.../schemas/post-type.schema.json` | regenerated | PASS |
| `site/.../tests/ClipboardRepositoryTest.php` | +5 (pre-existing fix) | PASS |
| `site/.../tests/RestControllerTest.php` | +5 (pre-existing fix) | PASS |
| `Makefile` | +6/-1 (premium-suite guard) | PASS |
| `tests/e2e/free/migrations-editor.spec.ts` | +359 new (4 scenarios) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests (Vitest) | PASS | 120 files, 1857 tests, 20.53s |
| Schema freshness | PASS | `generate:schema` produces zero diff; `check:schema` "Schemas are up to date." |
| Build (free) | PASS | bundle `main-CKBfn4s1.js` 597.49 kB built in 2.53s |
| PHP test | PASS | 404 free + 166 premium (1925 assertions total) |
| Playwright (optional re-run) | SKIP | Iteration-2 evaluator dispatched against post-build bundle and recorded 5/5 pass at 16.18 s (7.4× under 120 s budget). Re-running here would replay against an unchanged bundle. |

## What's Good

- **All five touchpoints land cleanly** (see Appendix A). The five-touchpoint discipline codified in `templates/generator/react-component.md` was the canonical worked example; the prompt's explicit enumeration plus the `integration-sites.md` redundancy succeeded — both iterations had touchpoints right.
- **AdminPages.php symmetry is exact** (Appendix B). Both `editorConfigData` arrays carry structurally-identical `migrations` repeater entries (same `handle`, `type: 'repeater'`, identical inline `fields` with `from` / `delete` / `to`, identical `showWhen` clause, identical `description`). This is the failure-mode ifm-1-4 codified in PHP, transferred clean to the React side.
- **Wrapper-component shape is correct** (Appendix C). `MigrationPathField` takes `TextFieldProps`, reads the context (`useEditorState().values['content']`) rather than threading config through props, memoises options on `[values]`, renders `<PathPickerDropdown>` with exactly `value` / `onChange` / `options` / `ariaLabel`, no nested `PortalContainerProvider`. Four test cases (renders, disabled-when-empty, ARRAY_TYPES filter, onChange forwarding).
- **Layer-1/2/3 on every save-path scenario** (Appendix D). The iteration-1 gap (no Layer 3 in scenarios 1–3) was caught by the evaluator and fixed in iteration 2; all four scenarios now have UI + on-disk YAML readback + reload round-trip with UI assertion.
- **Fixture isolation is clean** — `Date.now()`-suffixed throwaway files in `tests/e2e/fixtures/{sections,post-types}/`, `try/finally` cleanup, post-run `git status` clean across `themes/` and `mu-plugins/`, no committed-fixture mutation. Working-tree confirmed clean during this review run.
- **Schema regeneration discipline held** — schemas were regenerated, not hand-edited (Appendix E). `npm run generate:schema` produces zero diff against the committed schemas; `check:schema` passes; `migration-path` and the widened `showWhen.value` ("type": ["string", "boolean"]) both appear in both schemas.
- **Bundle-rebuild precondition observed** — iteration-2 evaluator handoff documents bundle `main-CKBfn4s1.js` at 11:08:52 newer than the latest `.tsx` edit at 11:03:25; Playwright dispatch ran AFTER the rebuild.
- **Pre-existing PHP test failures fixed in scope** — `ClipboardRepositoryTest`, `RestControllerTest` (both missing `ClipboardTable::install()` in `setUp`), and the Makefile premium-suite guard — all infrastructure gaps cleared per `test-failures-never-out-of-scope`.
- **Scope hygiene** — no diff to `ConfigTransformer.php`, `ConfigLoader.php`, `post-process-schema.js`, `PathPickerDropdown.tsx` (ifm-4-1 created it; no post-ifm-4-1 edits via `git diff d095ca02..HEAD`), `usePathOptions.ts`, `pathOptions.ts`, or any premium-plugin file.
- **Process reflection quality** — each handoff's reflection isolates *real* friction (the PHP `<input type="submit">` vs `<button type="submit">` selector trap; the `useConfig()`-vs-`useEditorState()` ambiguity in the prompt pseudocode; the `eza` shell alias breaking `ls -lt` for bundle-freshness checks; the wp-cli docker-container-name discovery). These are actionable prompt-improvement leads and fed Section 3.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `useFieldVisibility` change to falsy/truthy matching is correct for the `delete: false`-default case but slightly silently broadens the contract for `showWhen.value === false` everywhere**
- **Severity**: Medium
- **Files**: `src/hooks/useFieldVisibility.ts:63–70`
- **Evidence**: The new `matchesCondition` helper resolves `false` against `''`, `false`, `null`, `undefined`, and `0` as truthy-matching-falsy (i.e., the field is visible when `showWhen.value === false`). The intended semantics for the migrations case is "show when delete is off (off includes the fresh uninitialised state)". This is correct in the migrations context, but the hook is a shared piece of editor infrastructure and the falsy match also fires for numeric `0`, which is a perfectly valid stored value (e.g. the `range` field). No current `showWhen: { value: false }` callsite uses a number-typed sibling field, so this is latent — but the contract has shifted from "the visibility hook compares strictly" to "the visibility hook compares with falsy-matching for boolean false expected values". A future hand-off authoring `showWhen: { field: 'enabled', value: false }` against a `number` field would surface unexpected visibility.
- **Recommendation**: Either (a) document the contract in the JSDoc next to `matchesCondition` so a future editor-context author knows the falsy match applies to all falsy JS values, or (b) tighten the helper to `expectedValue === false ? (fieldValue === '' || fieldValue === false) : !!fieldValue` so the match is restricted to "uninitialised-or-explicit-false" rather than all falsy values. Either path is fine for this phase; the audit-trail concern is that the broadening should be acknowledged explicitly somewhere, not just "tested by the four Playwright scenarios".
- **Rationale for Medium**: The current behaviour is correct for every existing callsite (no current `showWhen: { value: false }` sites use number-typed siblings); the latent bug would only fire on a future addition. But the type widening of `BaseFieldConfig.showWhen.value` from `string` to `string | boolean` is now committed to the schema, which means future YAML configs CAN author boolean-valued `showWhen` clauses against any sibling type. The contract shift deserves a callout.

**M2 — `MigrationPathField` re-reads `values` from context on every render, and `useMemo`'s key is `[values]` — the entire `values` object reference**
- **Severity**: Medium
- **Files**: `src/components/fields/MigrationPathField.tsx:23,47`
- **Evidence**: `const { values } = useEditorState(); const options = useMemo(() => …, [values])`. `values` is the editor's top-level values object — when ANY field in the editor changes (not just `content`), `values` gets a fresh reference under the editor's existing Immer/immutable discipline, which means the dropdown's options are re-derived on every keystroke in any field of the editor, not just on changes to `content`. The walk is cheap (a single `flatMap` over `values.content`), but the dropdown's options array is also referentially new each time, which forces Radix `Select` to re-render its `SelectItem` children. Performance impact is negligible at typical editor scale (5–40 path options per scenario, per A3's confirmed evidence), and the wrapper test exercises the correct selection behaviour, so no functional bug. But the memo key is wider than necessary.
- **Recommendation**: Narrow the dependency to `[values['content']]` (or destructure `const content = values['content']` and use `[content]`). Optional but worth doing now while the component is small — this is the kind of inefficiency that accumulates across many wrappers if the pattern propagates.
- **Rationale for Medium**: Performance is fine at the validated scale; this is a Medium because it's a divergence from the canonical `usePathOptions(config)` shape ifm-4-1 produced (where the memo key is the config object identity that the editor state-propagation discipline guarantees stable). The wrapper architecturally chose a different data source (runtime values, not config schema) — pre-approved per the deviation log — but the memo key should still be the narrowest stable reference.

**M3 — `MigrationPathField` does not call `usePathOptions`; it inlines its own walk**
- **Severity**: Medium
- **Files**: `src/components/fields/MigrationPathField.tsx:25–47`
- **Evidence**: The component does `useMemo(…)` directly with an inline `flatMap` instead of delegating to `usePathOptions`. This is consistent with the runtime-`values`-vs-static-`config` data-source choice (pre-approved deviation), but it means `usePathOptions` is now an unused export (no callsites in the codebase grep `usePathOptions(` outside its own test file). The hook still earns its keep as the canonical API surface ifm-4-1 codified, and its tests cover memoisation correctness as a documented contract, but the wrapper does not consume it. Phase 7 or Phase 6's per-change UI may need it later.
- **Recommendation**: Either (a) leave it — the hook is correct, tested, and a documented API for future consumers; or (b) refactor `MigrationPathField` to construct a synthetic `SectionConfig | PostTypeConfig` from `values['content']` and delegate to `usePathOptions(syntheticConfig)`. Option (a) is cheaper and the existing process-reflection captured this discovery cleanly; (b) would unify the data path but require synthesising a config object the editor never actually exposes that shape. Recommend (a) — accept the divergence, document it in the wrapper's JSDoc as "diverges from ifm-4-1's `usePathOptions(config)` API for the reasons documented in the ifm-4-2 generator handoff." Currently the JSDoc explains the choice well; this is essentially a pointer to keep the API-surface accounting clean.
- **Rationale for Medium**: An unused public hook is not a bug, but the audit-trail / API-surface symmetry is worth a one-line note. If a future Phase 6 or 7 consumer DOES want `usePathOptions` against a static config, the hook is ready. The wrapper's choice is correct for its specific data source.

**M4 — Iteration-1 of ifm-4-2 was a budget-counted in-scope fix, but its root cause is a generic platform bug that other consumers can hit**
- **Severity**: Medium
- **Files**: `src/hooks/useFieldVisibility.ts` (the fix); `src/components/fields/RepeaterField.tsx` (the upstream pattern that surfaced it)
- **Evidence**: `RepeaterField.addEntry` initialises every sub-field to `''`. Any future field type registered in an inline repeater whose `showWhen` evaluates against a boolean sibling will hit the same `'' === false → false` mismatch. The fix landed in `useFieldVisibility`, which is the correct location, but the discovery path was "Playwright failed all four scenarios, evaluator diagnosed root cause from three files." This was iteration-1 → iteration-2 retry rather than a static-check that prevented the issue.
- **Recommendation**: Consider a Vitest unit test in `src/hooks/useFieldVisibility.test.ts` (if one exists; create it if not) that exercises the matrix: `expectedValue ∈ { string, true, false }` × `fieldValue ∈ { '', false, true, 'matching-string', 'non-matching-string', undefined, null, 0 }`. This would pin the contract and prevent future regressions. Not a finding against ifm-4-2 per se (the fix is correct) but the iteration cycle suggests the unit-test layer was thin. Optional follow-up for ifm-5 or a maintenance pass.
- **Rationale for Medium**: ifm-4-2 fixed the bug correctly. The recommendation is forward-looking — to prevent a similar boolean-vs-string contract surprise in a different `showWhen` callsite.

### Low (L)

**L1 — `usePathOptions` is exported but only consumed by its own test file**
- **Severity**: Low
- **Files**: `src/hooks/usePathOptions.ts`; cross-ref `src/components/fields/MigrationPathField.tsx`
- **Evidence**: `rg "usePathOptions"` returns hits only in the hook file and its test file. The wrapper inlines its own walk.
- **Recommendation**: No action this phase. If Phase 6 or 7 produces no consumer, consider whether the hook earns its place at the closing review — but for now it is a stable public surface that documents the canonical API for future authors of static-config-driven path pickers.
- **Rationale for Low**: An unused-but-tested export is mildly wasteful but not a bug. The hook's contract is documented by its tests.

**L2 — `migrations-test-*.yaml` fixture files use a 1-ms-precision `Date.now()` suffix**
- **Severity**: Low
- **Files**: `tests/e2e/free/migrations-editor.spec.ts:92,99`
- **Evidence**: Two scenarios using `createSectionFixture()` (scenarios 1 and 3) could collide if Playwright runs them in the same millisecond (they don't currently — single worker — but the protection is timing-dependent). Two scenarios using `createSectionFixture()` (scenarios 1 and 4) similarly could collide.
- **Recommendation**: Suffix with `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` or use a test-info hash (Playwright's `test.info().outputDir` is unique per test). Not a current bug — the spec runs `1 worker` and tests are serialised — but a stronger uniqueness guarantee future-proofs against parallel-worker configurations.
- **Rationale for Low**: Defensive — current spec configuration cannot hit the collision.

**L3 — The migrations editor surface uses inline `description` text; not localised**
- **Severity**: Low
- **Files**: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:331,372`
- **Evidence**: `'description' => 'Declarative migration rules — rename or delete orphaned field values at reconciliation time.'` is a hard-coded string. Other AdminPages.php strings (e.g., "Save Config" button) follow the same pattern; this is consistent with the file's existing convention.
- **Recommendation**: No action. Consistent with existing convention. Future i18n pass (out of scope for this phase) would address the file holistically.

**L4 — `MigrationPathField.test.tsx` mocks `useEditorState` at module level with a `valuesBox` object that the tests mutate**
- **Severity**: Low
- **Files**: `src/components/fields/MigrationPathField.test.tsx:13–24`
- **Evidence**: The test mutates `valuesBox.content` per test. This is referential stability in the React-mock sense (the mock returns a fresh `{ values: { content: valuesBox.content } }` per call, but `valuesBox.content` itself is reassigned across tests). The pattern works — each test calls `renderField()` AFTER mutating `valuesBox.content`, so the initial render sees the correct value — but a state-update during a test would re-read whatever `valuesBox.content` was set to most recently. None of the four tests does an update mid-test, so functionally correct.
- **Recommendation**: Optional — restructure as a per-test `vi.mocked(useEditorState).mockReturnValue(…)` to scope the mock state to each test. Current pattern is acceptable; this is a style preference.
- **Rationale for Low**: Cosmetic.

### Process Observations

#### Common Friction Points

Aggregated across `process-reflection-*.md` for both tasks:

1. **`<input type="submit">` vs `<button type="submit">` selector trap (ifm-4-2 generator iter-1)** — 5 occurrences in one spec; cost ~30 s × 4 tests of wall-clock. The PHP form renders `<input type="submit">`, not `<button type="submit">`. The CSS-selector readiness guard never matched. Diagnosed by reading `AdminPages.php`'s renderEditorPage. Fixed by switching to `getByRole('button', { name: 'Add entry' }).waitFor()`, which is the React-rendered repeater button — a more reliable React-mount signal and directly relevant to subsequent interaction.

2. **`useConfig()` vs `useEditorState().values['content']` ambiguity (ifm-4-2 generator iter-1)** — 1 occurrence, required rewriting `MigrationPathField` + its tests entirely. The prompt's pseudocode said `useConfig()` returns "the root config object being authored" — ambiguous between the editor form schema and the runtime field values. The generator's reflection explicitly flagged this as a prompt-clarity issue.

3. **`ls -lt` flag incompatibility with `eza` alias (ifm-4-2 evaluator both iterations)** — 2 occurrences across two iterations. The user's shell aliases `ls` to `eza`, which does not support `-lt` with a file path the same way. Fell back to `stat -c "%y" <path>`. This is a known platform-friction pattern that the evaluator hit identically in iter-1 and iter-2.

4. **`docker exec` container-name discovery (ifm-4-2 evaluator both iterations)** — 1 occurrence per iteration. Used `wce_free_wp_cli` first; correct name is `wce_free_php_cli`. Required `make ps SITE=free` to discover. Iter-1 succeeded only because of stale prior-context; iter-2 failed cleanly until the discovery loop ran.

5. **`docker exec` permission denial on parallel call (ifm-4-2 evaluator iter-1)** — 1 occurrence. The denial was triggered not by the command itself but by an adjacent parallel call's permission check. Re-issued the same command alone and it succeeded.

6. **Test-output truncation for large suites (ifm-4-1 evaluator)** — 1 occurrence. `npm run test --` produced 37.5 KB of output; the Bash tool truncates to 2 KB preview. Had to Read the persisted output file path from the truncation notice to see the summary line.

7. **IconFieldOptions fixture-construction surprise (ifm-4-1 generator)** — 1 occurrence. A test fixture used `options: { options: [] }` for an `icon`-type field; the correct shape is `IconFieldOptions { svgPath, icons }`. Fixed in the same session.

#### Effective Patterns

- **Predecessor-output static context (now applied across ifm-2-1, ifm-3-1, ifm-3-2, ifm-4-1, ifm-4-2)**: Quoting verbatim API surfaces from the closed predecessor task prevents the generator from re-deriving them. ifm-4-1's `predecessor-output.md` quoted `MigrationRule`, the three `migrations?` field positions, and `pathToDotted`/`dottedToPath` signatures; ifm-4-2's `predecessor-output.md` quoted ifm-1-4's transformer surface AND ifm-4-1's `PathPickerDropdown` public shape. Both generators used the static context as ground truth.
- **`integration-sites.md` as a second static-context file (ifm-4-2)** — load-bearing. Without it the generator could not have mapped the five touchpoints to specific files / line ranges, and the AdminPages.php two-branch wiring would have been a discovery task.
- **Multi-layer assertion shape now operationalised**: Iteration-2 of ifm-4-2 has Layer 1 + 2 + 3 on every save scenario. The evaluator's iteration-1 finding (Layer 3 missing on scenarios 1–3) was caught quickly because the evaluator prompt's qualitative review enumerated the four scenarios and the three layers as a checklist.
- **Bundle-rebuild precondition is automatic**: `npm run build:free` ran AFTER the latest `.tsx` edit and BEFORE the Playwright dispatch in both iterations of ifm-4-2. The evaluator handoff documents the timestamps explicitly each time.
- **Schema-regen-on-type-change discipline held**: ifm-4-2 iter-1 regenerated for `migration-path`; iter-2 regenerated again for `showWhen.value: string | boolean`. Both times `check:schema` confirmed freshness.

#### Prompt Improvement Recommendations

1. **Predecessor-output.md should quote IconFieldOptions** (ifm-4-1 reflection). Generator hit a one-time fixture error because the icon-field shape was opaque without reading the full FieldType union. Trivial fix to `templates/generator/predecessor-output.md` reference shape: name the IconFieldOptions / non-trivial field-options shapes explicitly when the task touches the FieldType union. (Low priority — minor enrichment.)
2. **PHP form submit selector** — the integration-sites.md template (or any prompt that mentions a Playwright readiness guard against an `<input type="submit">`-bearing PHP form) should call out that `button[type="submit"]` CSS selector NEVER matches. Suggest "use the first React-rendered button as the readiness signal" with `getByRole('button', { name: 'Add entry' })` as the canonical example. This is a 30-s-per-test failure mode — high cost for unclear prompts.
3. **`useConfig()` vs `useEditorState()` semantic distinction** — when a prompt's pseudocode references a context accessor, name what shape it returns explicitly. ifm-4-2 prompt said "the root config object being authored" — ambiguous because both `ConfigContext.config` (editor schema) and `EditorStateContext.values` (runtime field values) could be described that way. The generator's reflection explicitly recommended adding "`useConfig().config.fields` lists the EDITOR FORM fields (label, handle, templatePath), NOT the user-defined section fields (heading, body); use `useEditorState().values['content']` for user field handles".
4. **Bundle-freshness-check command in evaluator prompt** — replace `ls -lt site/.../dist/...` with `stat -c "%y %n" site/.../dist/...`. Both ifm-4-2 evaluator iterations hit the `eza` alias incompatibility identically. Trivial command-template fix.
5. **Container-name reference** — the evaluator prompt's `wp option get` example should use `make ps SITE=free`'s output rather than hardcoding `wce_free_wp_cli`. The container name in this repo is `wce_free_php_cli`.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Both Phase 4 tasks have empty `lessons` arrays in the global `tasks/index.yaml`, with universal lessons loading via the harness. Both progress sessions document which lessons were applied in evidence:

- **ifm-4-1 session-011** claims `test-failures-never-out-of-scope` (weight 5). Verified: a TS2353 error in a test fixture (icon field with wrong options shape) was fixed in-session; full suite ran clean; no gate left red.

- **ifm-4-2 session-012** claims six lessons: `test-failures-never-out-of-scope`, `bundle-rebuild-precondition-for-typescript-regressions`, `schema-generation-invariant`, `fixture-isolation-for-round-trip-tests`, `playwright-spec-multi-layer-assertion-shape`, `dnd-kit-accessible-name-scope-hazard`. Verified:
  - **test-failures-never-out-of-scope**: pre-existing `ClipboardRepositoryTest`, `RestControllerTest`, Makefile premium-suite failures were fixed in-session, not passed through.
  - **bundle-rebuild-precondition**: `npm run build:free` ran AFTER each iteration's `.tsx` edits and BEFORE the Playwright dispatch; evaluator handoffs document both timestamps.
  - **schema-generation-invariant**: schemas were regenerated, not hand-edited (iter-1 for `migration-path`; iter-2 again after `showWhen.value` widening). `check:schema` confirmed freshness both times. This review's `npm run generate:schema` produces zero diff against the committed schemas.
  - **fixture-isolation**: each Playwright scenario clones a throwaway YAML in `tests/e2e/fixtures/{sections,post-types}/`, `try/finally` cleanup; committed `kitchen-sink-free.yaml` and `wce_e2e_test.yaml` unchanged after dispatch.
  - **playwright-spec-multi-layer-assertion-shape**: iter-1 had Layer 3 missing on scenarios 1–3 (caught by evaluator); iter-2 added it; all four scenarios now have UI + on-disk YAML + reload round-trip.
  - **dnd-kit-accessible-name-scope-hazard**: the spec does NOT exercise drag-to-reorder. The "Add entry" button uses an exact `getByRole('button', { name: 'Add entry' })` lookup; no DnD-kit drag-handle locators exist in this spec. Lesson applied as "do not exercise the drag in this scope," which the integration-sites.md substituted scenario-3 to "delete-rule shape" rather than "reorder + delete." Defensible scope decision; the lesson was not load-bearing this iteration but its discipline shows up as the absence of fragile locators.

Other universal lessons relevant to this phase that were NOT enumerated in either session but were observed in the code:
- **`premature-abstraction` (weight 2)**: `MigrationPathField` is a thin wrapper, not a generalised abstraction. `usePathOptions` is a one-liner. `getPathOptions` is the only function in the walk module; no preemptive utilities. Held.
- **`portal-container-radix` (weight 2)**: `PathPickerDropdown` does NOT mount its own `PortalContainerProvider`; relies on App.tsx's existing boundary. `MigrationPathField` likewise does not nest a provider. Held.
- **`barrel-files` (weight 3)**: no barrel imports in any of the six new modules. `rg "from '@/lib'"` returns no hits in the new files. Held.
- **`handoff-runtime-read` (weight 5)**: both tasks' process reflections enumerate the predecessor handoffs that were read. ifm-4-1 reads ifm-1-1's and ifm-1-2's predecessor-output.md; ifm-4-2 reads ifm-4-1's and ifm-1-4's generator-result.md. Audit trail is intact.

### Suggested Actions

**No new lessons recommended.** Phase 4's contribution is mostly *application* of established lessons (five-touchpoint discipline, two-branch parity, multi-layer assertion shape, bundle-rebuild precondition, schema-regen invariant). The Phase 4 evidence reinforces these lessons but does not generalise to a new pattern that warrants a separate lesson entry.

**Weight adjustments**:

- **Recommend no change**. `schema-generation-invariant` is weight 1, which the prompt body called out as low-weight but load-bearing for touchpoint 5. The lesson's *weight* is correct (the underlying discipline is widely understood); its *prompt-redundancy* (calling it out in the body even though it's weight 1) is what made iteration-1 and iteration-2 both regenerate cleanly. Weight 1 remains accurate.
- **`bundle-rebuild-precondition-for-typescript-regressions` is weight 5** and Phase 4 observed it twice (once per iteration). Stays at 5.
- **`playwright-spec-multi-layer-assertion-shape` is weight 4** and ifm-4-2 iter-1 missed Layer 3 on 3 of 4 scenarios — evaluator caught it. The lesson worked as designed (the qualitative review enumerated layers as a checklist). Stays at 4.
- **`fixture-isolation-for-round-trip-tests` is weight 5** and ifm-4-2's spec applied it cleanly. Stays at 5.

**Summary rewrites**: None needed.

**Deprecation suggestions**: None.

**Merge suggestions**: None.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-4-1 was a well-fitted use of `react-component.md`.** The five-touchpoint section was STRIPPED (the manifest's customisation #1 explicitly names this), which is the correct adaptation when the task delivers a reusable component pair that is NOT a new field type. The "live-surface verification" section was also stripped. What remained — primitive selection from `src/components/ui/`, write tests alongside, no premature abstraction, no barrel imports, `PortalContainerProvider` rules — is exactly the discipline ifm-4-1 needed. The validations array `[type-check, lint, test]` was correct (no build assertion needed; no PHP touched; no browser integration).

**ifm-4-2 was a more demanding use of `react-component.md`** and the same template was the right choice. The five-touchpoint section was INVOKED IN FULL (manifest customisation #1 names every touchpoint), and the `integration-sites.md` static context made the touchpoints concrete with file:line references. The "wrapper-vs-direct-registration" discipline was explicit in the prompt to prevent the obvious failure mode (registering `PathPickerDropdown` directly in `EAGER_FIELD_COMPONENTS`, which would fail type-check because `PathPickerDropdown` does not take `TextFieldProps`).

**The asymmetric application of `react-component.md` across the two tasks worked.** ifm-4-1's manifest customisation #1 names the strip explicitly; ifm-4-2's manifest customisation #1 names the invocation explicitly. The two-task fork is structurally clear in the audit trail.

**Validations accuracy**:

- **ifm-4-1's `[type-check, lint, test]`** — correct. No build (Vitest covers it), no browser (no integration), no PHP. Held.
- **ifm-4-2's `[type-check, lint, test, browser, php-test]`** — correct, with **two implicit gates** the evaluator ran in Phase 1 (schema-freshness via `generate:schema && check:schema`, and `build:free` as the bundle-rebuild precondition). The implicit gates are documented in tasks/index.yaml's comment block above the ifm-4-2 entry: "schema-freshness and build:free are implicit gates the evaluator runs in Phase 1 — they are NOT listed in `validations` because they are preconditions for the listed `browser` check, not independent pass/fail gates owned by the task. Both are load-bearing (lessons schema-generation-invariant weight 1 and bundle-rebuild-precondition-for-typescript-regressions weight 5)." This is the right framing — the validations array is the task's owned gates; implicit gates are evaluator preconditions.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-4-1 | templates/base/standard-pipeline.yaml | 6 customisations | Strips five-touchpoint section (no field type registered); strips live-surface verification (no integration); evaluator drops build + browser phases |
| ifm-4-2 | templates/base/standard-pipeline.yaml | 6 customisations | Invokes five-touchpoint section IN FULL; adds `integration-sites.md` as second static-context file; documentation template = `deviation.md` not `standard.md`; evaluator adds schema-freshness + build:free + Docker preflight as implicit Phase-1 gates |
| ifm-4-review | templates/base/review-pipeline.yaml | (not enumerated; review prompt is itself the customisation) | Single-phase review with five Phase-4-specific appendices layered after Section 3 |

### Pattern Observations

- **Customisation candidates**: predecessor-output static context is now a stable pattern across **five tasks** (ifm-2-1, ifm-3-1, ifm-3-2, ifm-4-1, ifm-4-2). Worth codifying explicitly in the composition diagram / standard-pipeline shape rather than re-deriving per task.
- **`integration-sites.md` as a second static-context file**: ifm-4-2 was the second application (ifm-2-1 used it). The pattern is load-bearing for cross-cutting integration tasks (multi-touchpoint registration, multi-branch PHP wiring). Generalisable — worth promoting to "standard secondary context file when a task touches three or more integration sites".
- **Five-touchpoint enumeration in prompt body**: ifm-4-2's prompt enumerated the touchpoints in the body AND the integration-sites.md context (intentional redundancy). Both iterations got the touchpoints right. The redundancy paid off — both the prompt body and the static context could be read as ground truth. Worth keeping in `templates/generator/react-component.md` as "this checklist is non-negotiable for new field types" with explicit enumeration.
- **Two-branch wiring discipline**: AdminPages.php's section + content-type editorConfigData parity is the React-side mirror of ifm-1-4's PHP-side fix. Both tasks hit the same shape. Worth a small template addition: when a task is "wire a new feature into the editorConfigData arrays," the prompt and the integration-sites should call out the both-branch invariant.
- **Bundle-rebuild precondition is now mandatory for Playwright tasks**: lesson weight 5. The standard-pipeline template should explicitly list `build:free` / `build:premium` as a required step before the browser validation in the *evaluator* prompt, even though the *task's* validations array does not need to list it (it's an evaluator precondition, not a task gate).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/integration-sites.md`
- **Change**: Add a "PHP-form submit selector" callout to the Playwright-readiness-guard guidance section. The PHP form's `<input type="submit">` does not match the CSS selector `button[type="submit"]`; use `getByRole('button', { name: '<a React-rendered button label>' }).waitFor()` instead.
- **Evidence**: ifm-4-2 generator iter-1 lost ~120 s (4 tests × 30 s) of Playwright wall-clock because the readiness guard used `waitForSelector('button[type="submit"]')`. Five identical occurrences in one spec. Generator's `process-reflection-generator.md` explicitly suggested this.
- **Rationale**: 30 s × N tests is a high-cost failure mode that the prompt can prevent for one sentence of additional clarity.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/integration-sites.md` (and any prompt that references an editor context accessor)
- **Change**: When the prompt's pseudocode references a context accessor that returns "the root config" or "the current config," disambiguate explicitly: `ConfigContext.config` is the editor form schema (`editorConfigData`); `EditorStateContext.values` is the runtime field values. If the consumer needs user-defined field handles (not editor meta-fields), read from `EditorStateContext.values['content']`.
- **Evidence**: ifm-4-2 generator iter-1 wrote `MigrationPathField` against `useConfig()`, got editor meta-fields (`label`, `handle`, `templatePath`) instead of user-defined section fields (`heading`, `body`), and had to rewrite the component entirely. Generator's `process-reflection-generator.md` explicitly suggested adding this distinction.
- **Rationale**: One-line clarification prevents a full-component rewrite.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/prompt.md` (or wherever the bundle-freshness-check command is templated)
- **Change**: Use `stat -c "%y %n" <path>` for the bundle timestamp check instead of `ls -lt <path>`. The repo's shell aliases `ls` to `eza`, which does not support `-lt` with a file argument in the same way.
- **Evidence**: ifm-4-2 evaluator hit this identically in iter-1 and iter-2.
- **Rationale**: Trivial command-template fix; eliminates a recurring friction pattern.

**Recommendation 4** (priority: low)
- **Template**: `templates/evaluator/prompt.md` (Docker section)
- **Change**: Reference the wp-cli container as `wce_${SITE}_php_cli`, not `wce_${SITE}_wp_cli`. Or, more robustly, instruct the evaluator to read the container name from `make ps SITE=free` output before issuing `docker exec` commands.
- **Evidence**: ifm-4-2 evaluator iter-1 and iter-2 both hit container-name discovery friction.
- **Rationale**: Trivial fix.

**Recommendation 5** (priority: medium)
- **Template**: `templates/generator/react-component.md` (Five-Touchpoint section)
- **Change**: Add a "wrapper-component bridging" sub-section under the five-touchpoint discipline. When the field type's component does NOT have the `TextFieldProps` shape (e.g., it takes additional props like `options`), the correct integration is a thin wrapper that conforms to `TextFieldProps` and bridges to the richer component. The wrapper reads what it needs from context. Cite `MigrationPathField` as the worked example.
- **Evidence**: The prompt anticipated this in the ifm-4-2 task-creation-result handoff ("wrapper-vs-direct-registration discipline"), and the generator landed it correctly. But it's not codified in the template — a future field-type addition with a non-TextFieldProps shape would re-derive it.
- **Rationale**: The pattern is now stable (ifm-4-2 worked example, plus latent in PathPickerDropdown's prop contract). Worth promoting.

**Recommendation 6** (priority: low)
- **Template**: `templates/generator/predecessor-output.md` (reference shape)
- **Change**: When the predecessor task added a new field type to the FieldType union, include the field type's `Options` interface (e.g., `IconFieldOptions`) verbatim. Today the predecessor-output quotes the union member but not the per-field options shape.
- **Evidence**: ifm-4-1 generator hit `TS2353` writing a test fixture with the wrong icon-field options shape. Fixed in-session.
- **Rationale**: Trivial enrichment; prevents one-time fixture-construction errors.

---

## Phase 4-Specific Analyses

### Appendix A: Five-Touchpoint Completeness Audit

| Touchpoint | File | Verification | Status |
| --- | --- | --- | --- |
| (a) FieldType union | `src/types/index.ts:64` | `\| 'migration-path'` present in the union | PASS |
| (b) SectionConfigField variant | `src/types/index.ts:1079` | `\| BaseFieldConfig & { type: 'migration-path' }` present | PASS |
| (c) EAGER_FIELD_COMPONENTS | `src/components/fields/FieldRenderer.tsx:52` | `'migration-path': MigrationPathField` registered (component is the wrapper, NOT `PathPickerDropdown` directly) | PASS |
| (d) ALL_KNOWN_FIELD_TYPES | `src/components/fields/FieldRenderer.tsx:154` | `'migration-path'` present in the set literal | PASS |
| (e) Schema regen | regenerator + check:schema | `npm run generate:schema` produces zero diff against committed schemas; `npm run check:schema` returns "Schemas are up to date." | PASS |

All five touchpoints clean. No Critical finding.

### Appendix B: AdminPages.php Two-Branch Parity Audit

Content-type branch: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:327–342`
Section branch: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:368–383`

- Both branches contain a `migrations` entry. ✓
- The two entries are structurally identical:
  - Same `handle: 'migrations'`. ✓
  - Same `type: 'repeater'` (Shape A — inline repeater, no separate field-type YAML). ✓
  - Same inline `fields` array: `from` (text), `delete` (switch), `to` (migration-path with `showWhen`). ✓
  - Same `description`: "Declarative migration rules — rename or delete orphaned field values at reconciliation time." ✓
  - Same `showWhen` clause on `to`: `['field' => 'delete', 'value' => false]`. ✓
- Field handles match between branches: `'from'`, `'to'`, `'delete'`. ✓
- The `showWhen` clause on `to` uses `field: 'delete', value: false` (boolean). ✓

No Critical finding. Parity is exact.

### Appendix C: Wrapper-Component Correctness Audit

Read `src/components/fields/MigrationPathField.tsx`:

- Public shape matches `TextFieldProps` (`src/components/fields/types.ts:33`). The component destructures only `value` and `onChange`; the remaining `TextFieldProps` props (`config`, `path`, `errors`, `onBlur`) are accepted via the type but unused (acceptable — they belong to the eager-map contract, not to the wrapper's behaviour). ✓
- Reads root values from React context. Accessor name used: `useEditorState()` → `{ values }` → `values['content']`. NOT from a `config` prop. ✓
- Calls `usePathOptions(config)`? NO — inlines its own walk via `useMemo` with `[values]` dependency. This is a deviation from the canonical pattern documented as `pre_approved: true` in the deviations log; see Section 1 finding **M3** for the audit note. The inlined walk applies the same `ARRAY_TYPES` filter as `getPathOptions` would. ✓ (with M3 flagged)
- Renders `<PathPickerDropdown>` with exactly `value`, `onChange`, `options`, `ariaLabel` props. No extra props. ✓
- Does NOT nest a `PortalContainerProvider`. ✓
- Test coverage: four cases (renders with options from content sections, disabled when content is empty, filters ARRAY_TYPES, forwards onChange when option selected). The prompt required at least three (section config, content-type config, onChange forwarding). All three categories are covered, plus an ARRAY_TYPES filter case. ✓

No High finding. **M2** and **M3** in Section 1 are Medium findings rooted in the wrapper's data-source choice.

### Appendix D: Playwright Multi-Layer-and-Fixture-Isolation Audit

| Scenario | Layer 1 (UI) | Layer 2 (YAML) | Layer 3 (reload) | Cloned fixture | dnd-kit locator |
| --- | --- | --- | --- | --- | --- |
| Section round-trip (test:119) | ✓ ("Config saved successfully.") | ✓ (`migrations:`, `from: heading`, `to: body`, no `_id`) | ✓ (reload, `From: heading`, combobox: `body`) | ✓ (`migrations-test-section-${Date.now()}.yaml`, `try/finally`) | n/a |
| Content-type round-trip (test:190) | ✓ ("Config saved successfully.") | ✓ (`migrations:`, `from: title`, `to: subtitle`, no `_id`) | ✓ (reload, `From: title`, combobox: `subtitle`) | ✓ (`migrations-test-pt-${Date.now()}.yaml`, `try/finally`) | n/a |
| Delete-rule shape (test:245) | ✓ ("Config saved successfully.") | ✓ (`migrations:`, `from: old_field`, `delete: true`, no `to:`, no `_id`) | ✓ (reload, `From: old_field`, combobox not visible) | ✓ (same pattern) | n/a (no reorder) |
| Reload round-trip (test:307) | ✓ ("Config saved successfully.") | ✓ (`migrations:`, `from: heading`, `to: body`, no `_id`) | ✓ (reload, `From: heading`, combobox: `body`) | ✓ (same pattern) | n/a |

All scenarios have Layer 1 + 2 + 3. The iteration-1 gap (Layer 3 missing on scenarios 1–3) is closed.

**dnd-kit locator pattern**: The spec does NOT exercise drag-to-reorder. The integration-sites.md design substituted scenario-3 to "delete-rule shape" instead of "reorder + delete." This is a defensible scope decision — `dnd-kit-accessible-name-scope-hazard` (weight 3) is not load-bearing for this spec, and the substituted scenario covers the more spec-critical delete-rule YAML shape. No DnD-kit-related locator hazards present.

Also verified:
- `git status site/web/app/themes/` after Playwright dispatch shows zero residue. ✓ (working tree clean during this review run)
- `git status site/web/app/mu-plugins/` shows zero residue (no leftover test-only mu-plugin). ✓ (only `bedrock-disallow-indexing` and `bedrock-autoloader.php`)
- The PathPickerDropdown is interacted via the three-step click pattern (click trigger → wait for option visible → click option). ✓ (spec:148–152, 211–214, 325–328)
- AccordionContent expand-before-assert is observed? **N/A** — the migrations repeater is in `TopLevelFields`, not inside an `AccordionContent`. App.tsx:115 renders `<TopLevelFields />` directly inside `<main>`; no parent accordion to expand.

### Appendix E: Schema Freshness Audit

- Ran `cd /data/projects/wp-component-editor/ && npm run generate:schema` — produced no diff.
- Ran `cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/schemas/` — empty (zero diff).
- Ran `cd /data/projects/wp-component-editor/ && npm run check:schema` — "Schemas are up to date."

Verified:
- `'migration-path'` appears as a `const` in the FieldType union of both `component.schema.json` and `post-type.schema.json`. ✓
- `showWhen.value` is encoded as `"type": ["string", "boolean"]` in both schemas. ✓
- The schema post-processor at `scripts/post-process-schema.js` was NOT modified by ifm-4-2. `git diff 8918f2fe..HEAD -- scripts/post-process-schema.js` is empty. ✓ (N/A for the documentation step — no modification to record.)

No Critical finding. Schema freshness held across both ifm-4-2 iterations.

---

## Recommendation

**Recommendation**: APPROVE

**Justification**: Phase 4 delivered the migrations editor surface cleanly. All five touchpoints are present and verified (Appendix A); the AdminPages.php two-branch wiring is exactly symmetric (Appendix B); the wrapper-component shape conforms to `TextFieldProps` with no nested portal provider (Appendix C); all four Playwright scenarios have Layer 1 + 2 + 3 with fixture isolation (Appendix D); schema freshness held across both iterations and `check:schema` is clean (Appendix E). All gates pass: type-check, lint, 1857 Vitest tests, schema-freshness, `npm run build:free`, `make test` (404 free + 166 premium PHP tests, 1925 assertions). No Critical or High findings.

The four Medium findings (M1–M4) are quality concerns worth recording — the `useFieldVisibility` falsy-match contract broadening (M1), the `MigrationPathField` memo-key breadth (M2), the unused `usePathOptions` hook (M3), and the iteration-1 boolean-`showWhen` failure mode that the unit-test layer didn't catch (M4) — but none blocks acceptance. They are either latent risks against future additions or refactor opportunities that can land in a maintenance pass.

A3 (dropdown path picker UX) appropriately shifted from Pending to Confirmed in the spec, with the validated scale (10–40 path options per scenario) documented in the row. The iteration cycle (one retry, evaluator-caught) demonstrates the prompt/evaluator/documentation pipeline working as designed.

Most severe finding: **M1** (`useFieldVisibility` falsy-match contract broadening). Medium, documentation/future-proofing concern, not a blocker.
