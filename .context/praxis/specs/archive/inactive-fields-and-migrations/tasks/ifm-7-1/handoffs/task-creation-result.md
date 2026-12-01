# Task Creation Result — ifm-7-1

## Task overview

ifm-7-1 is the first of two implementation tasks in Phase 7 ("Per-change interactive surface") of the `inactive-fields-and-migrations` spec. Phase 7's goal is to extend the Mass Migration admin page (delivered by ifm-6-2) with a per-row interactive UX that lets the operator choose, per pending change, whether to apply the migration's default transform, delete the source value regardless of the rule's declared `to`, manually edit a custom value, or preview the post-migration shape via the existing fragment endpoint. ifm-7-1 owns the first three actions (Accept / Delete Value / Manually Edit) plus the structural row redesign and the Preview-button placeholder ifm-7-2 will wire. The deliverable is a new React component at `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`, a refactor of `src/admin/mass-migration/MassMigrationPage.tsx` that excises the existing single-Apply scaffold (replaced, not augmented), and a refresh+extension of `tests/e2e/premium/mass-migration-admin.spec.ts` covering all four per-row actions with the multi-layer assertion shape's contract-shift refresh discipline.

The task closes part of spec.md acceptance criterion AC-8 (mass migration end-to-end with per-row actions) and is the validation point for assumption A5 (whether "manually edit" is genuinely useful UX) — though A5's outcome typically requires the combined evidence from both ifm-7-1 and ifm-7-2 plus post-merge usage signal.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` as its structural backbone and combines `templates/generator/refactor.md`'s removal-discipline framing for the predecessor-scaffolding cleanup of the existing single-Apply button + `rowApplyStates` + `handleApplyRow` in MassMigrationPage.tsx. The combination is necessary because Phase 7's per-row UI is simultaneously a new component (React-component pattern: new .tsx, new test, JSX with handlers) AND a cross-task contract refactor (refactor pattern: the predecessor's scaffold is to be removed, not coexisted with). Both patterns were adapted rather than copied — the react-component template's "wrapper-component bridging when the new field's component does NOT take TextFieldProps" section was stripped (this is not a field component), and the refactor template's "deletion-completeness audit" was tightened into a specific `rg` sweep over `MassMigrationPage.tsx`.

The evaluator prompt adapts `templates/evaluator/prompt.md`. The Phase 1 mechanical-check phase keeps type-check, lint, test, build (premium profile is default), and strips php-test (no PHP changes). The Phase 2 Playwright-Dispatch Variant is engaged because the browser validation dispatches an existing serial-mode spec; the prompt embeds the kitchen-sink-flavour budget (300 000 ms) and the five pre-dispatch environmental checks. The evaluator's predecessor-scaffolding cleanup audit and the multi-layer assertion audit are first-class qualitative checks specific to this task.

The documentation prompt adapts `templates/documentation/deviation.md` because Phase 7 has known runtime discovery surface (Manually Edit best-effort type detection per spec, cross-task contract-shift cleanup boundaries) likely to produce documentable deviations. The cross-language deviation shapes section in deviation.md does not apply (Phase 7 is TS-only), but the audit-trail discipline for cited universal lessons does apply.

## Validations rationale

The validations array is `[type-check, lint, test, browser, build]`.

- **type-check** (`npm run type-check`): new .tsx files + import shape changes in MassMigrationPage.tsx need TypeScript verification. The PendingChange / ApplyResponse interfaces are imported from MassMigrationPage; if the generator's refactor changes the export surface unintentionally, type-check catches it.
- **lint** (`npm run lint`): ESLint config exists at `.eslintrc.cjs` (verified via `config/commands.json`); React + TypeScript rules apply.
- **test** (`npm run test --`): Vitest config exists; the new component file has a co-located `.test.tsx` and the existing `MassMigrationPage.test.tsx` is affected by the refactor.
- **browser** (Playwright): the deliverable's primary acceptance signal is end-to-end (Layer 1 UI + Layer 2 REST + Layer 2 wpdb readback for manually-edit). Browser is the only layer that catches contract-shift refresh regressions (lesson `playwright-spec-multi-layer-assertion-shape` weight 4).
- **build** (`npm run build`): the premium bundle must include the new component (otherwise the browser tests see the old bundle); the free bundle must NOT include it (free-build leak audit). `npm run build` runs the premium profile by default per `config/commands.json` notes. The bundle-rebuild precondition (lesson weight 5) makes this explicit in the evaluator prompt's Phase 2 pre-dispatch checks.
- **php-test** excluded: no PHP changes — the apply / preview / preview-popup endpoints already exist from Phase 6 and the per-row actions wire to them as a client. `make test` would re-run the full PHP suite for no benefit.

The schema-related lint commands (`lint-config`, `lint-config-field-types`) are not relevant — Phase 7 is not authoring YAML field types.

## Prompt design choices

The generator prompt is optimised for getting three things right that a generic react-component prompt would not enforce:

1. **Filepath correction.** The plan-prose said `src/premium/MassMigrationPendingChangeList.tsx`. The actual convention (established by ifm-6-2) is `src/admin/mass-migration/...`. The prompt names this explicitly in two places (the "Read These Files First" instruction and the predecessor-output static context's "Critical filepath correction" header) plus includes the integration-sites file's verbatim quote from ifm-6-2's manifest. Three reminders is intentional — agents drift to the plan-prose path otherwise.
2. **Refactor-not-add discipline.** The Accept action replaces the existing single-Apply button; the prompt cites `refactors-replace` (weight 3) and `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) by name and embeds an explicit `rg` sweep the generator is expected to run after its refactor. The evaluator runs the same sweep independently. Without this discipline the four-action row would coexist with the dead single-Apply path, leaving permanent baggage.
3. **No pass-by-fallthrough in Playwright.** The existing spec's Test 4 has an `if (applyCount > 0)` gate that the lesson `playwright-spec-multi-layer-assertion-shape` (contract-shift refresh sub-clause) explicitly disallows. The prompt instructs the generator to replace that pattern with a fixture-setup-then-assert-unconditionally shape, including a `try/finally` teardown.

Two context files were chosen:

- **`generator/predecessor-output.md`** — freezes the actual REST / TS API surface from ifm-6-1 / 6-2 / 6-3 with verbatim quotes (including ifm-6-3's contract-shift deviation block) so the generator works from reality, not plan-prose. The PendingChange + ApplyResponse interfaces are listed; the current row JSX in MassMigrationPage.tsx is quoted verbatim around lines 485-538 so the generator knows precisely what it's replacing.
- **`generator/integration-sites.md`** — names the exact splice points, the new file paths, the CSS class name registry for Layer 1 selector stability, and the ifm-7-2 hand-off contract (the Preview button placeholder shape). Walks the shallow component tree (main.tsx → MassMigrationPage → new component) so the generator does not over-thread props.

A third candidate file (a `lessons-cite.md` summarising the five lessons in one place) was considered but excluded — the lessons are already named in the prompt itself with their weights, and the harness loads them automatically from the lessons index. Duplicating would be noise.

## Concerns and risks

1. **Cross-task contract-shift cleanup is a non-obvious failure mode.** If the generator leaves `rowApplyStates` or the single-Apply button label in MassMigrationPage.tsx, the four-action row still appears to work in unit tests but the evaluator's `rg` sweep flags it. This is a high-probability iter-1 → iter-2 cycle. Mitigation: the prompt explicitly names the sweep commands the generator should run after their refactor, plus the evaluator runs the same sweep independently. The generator handoff is also expected to declare which scaffold lines were removed.

2. **Playwright fixture setup via `docker exec` may surface unexpected friction.** Creating a test post with stored `_wce_data` on a specific path via WP-CLI requires either two-step (`wp post create` then `wp post meta update`) or a single-step heredoc-style. The generator may discover the WP-CLI heredoc edges (escaping JSON with backslashes) — this is iter-1-cycle-eligible but bounded. Mitigation: the prompt names the two-step pattern explicitly and the integration-sites file flags the docker-exec-container-name hardcoding lesson for consistency.

3. **Manually Edit textarea-JSON fallback for unusual `currentValue` shapes** is best-effort by spec design. If a fixture surfaces a `currentValue` shape outside the five typeof branches (e.g., `Date` instance from a deserialization path the spec didn't model), the generator must choose between extending the table and falling back to textarea-JSON. The prompt allows the fallback explicitly; the generator must document the choice in deviation.

4. **Test 4's contract-shift refresh removes the conditional fallthrough.** If the test environment's fixture cannot satisfy the new unconditional assertion (e.g., the e2e-fixtures mu-plugin filter is not engaged at run time, the WCE_E2E_FIXTURES env var did not propagate), the test fails loudly. This is the correct outcome per the lesson — but it makes ifm-7-1 sensitive to Phase 6's infrastructure carry-forward. The evaluator's pre-dispatch environmental checks (permalink, env-var propagation, leftover mu-plugin) catch this before the run.

5. **The `wp.apiFetch` global declaration is duplicated in two files** (MassMigrationPage.tsx and the new component) under the current shape. Extraction to a shared declaration file is a candidate refactor but not in scope for ifm-7-1 — surface it in deviation if the generator extracts.

6. **Assumption A5's status decision lives in the documentation step.** The documentation prompt explicitly defers to the generator + evaluator evidence: if Manually Edit's affordance landed cleanly and is exercised by a non-trivial Playwright test, A5 can move from Pending to Refined or Confirmed; if the affordance landed but the test only exercises a happy path with a trivial value, A5 likely stays Pending until ifm-7-2 + post-merge usage. This is recorded for transparency rather than as a defect — it's the correct shape for an assumption whose validation requires real-usage evidence.

7. **Test failures are never out-of-scope** (lesson `test-failures-never-out-of-scope` weight 5). If the evaluator hits a baseline failure (e.g., a pre-existing Vitest test that was already red on main), the generator must fix it as part of the task. The prompt embeds this discipline; the evaluator enforces it.
