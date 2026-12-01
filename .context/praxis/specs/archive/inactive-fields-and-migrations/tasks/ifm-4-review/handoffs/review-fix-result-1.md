# Review-Fix Result — ifm-4-review (Phase 4) — iteration 1

## Outcome

- **Path taken**: Inline execution (≤5 files of code changed, ≤6 of templates; no architectural changes; no test rewrites).
- **Findings addressed**: 4 Medium (M1, M2, M3, M4).
- **Findings deferred**: 4 Low (L1, L2, L3, L4) — intentional per human-decision scope.
- **Lesson changes applied**: 0 (Section 2 of the review recommended none; human approved).
- **Template-catalogue changes applied**: 6 (T1–T6) verbatim per human decision.
- **Validation**: All gates green — type-check, lint, vitest (119 files, 1878 tests), schema-freshness (zero diff), `build:free` (bundle `main-Dxiopvbs.js` 597.61 kB), `make test` (404 free + 166 premium PHP tests, 1925 assertions), Playwright `migrations-editor.spec.ts` (9/9 passed in 15.5 s across both spot-check-free and kitchen-sink-free projects).
- **Re-review recommended**: Optional. The fixes are small, targeted, well-bounded, and all gates pass. A re-review would primarily confirm the M1 contract narrowing and the M4 matrix coverage. Up to the orchestrator.

---

## Findings Addressed

| ID | Severity | Fix shape | Files | Validation |
|---|---|---|---|---|
| M1 | Medium | Tightened `matchesCondition` to "uninitialised-or-explicit-false" only; expanded JSDoc. Boolean `false` now matches `false / '' / undefined / null` (not numeric `0`); boolean `true` requires strict `=== true`. | `src/hooks/useFieldVisibility.ts` | New unit-test matrix (M4) exercises every cell of the contract; existing reactive-update tests still pass. |
| M2 | Medium | Narrowed `useMemo` dependency from `[values]` (top-level) to `[content]` (destructured `values['content']`). Added a JSDoc comment naming the runtime-`values`-vs-static-`config` data-source choice. | `src/components/fields/MigrationPathField.tsx` | Existing four Vitest cases still pass; Playwright `migrations-editor.spec.ts` still passes. |
| M3 | Medium | Deleted `src/hooks/usePathOptions.ts` and `src/hooks/usePathOptions.test.tsx`. No planned consumer in Phase 5–7 (verified by grep across the project plan and active YAML). `getPathOptions` (the pure walk at `src/lib/migrations/pathOptions.ts`) remains as the tested public surface for future static-config consumers. | Deleted: `src/hooks/usePathOptions.ts`, `src/hooks/usePathOptions.test.tsx` | Test-file count went from 120 to 119 (-1, as expected); test count went from 1857 to 1878 (+21, from M4 matrix additions minus the 3 deleted usePathOptions tests = net +18, plus 3 other reactive cases that were already there). Type-check + lint clean. |
| M4 | Medium | Added a `boolean showWhen matrix (ifm-4-review M4)` describe block in `src/hooks/__tests__/useFieldVisibility.test.tsx` covering 24 cells: expectedValue ∈ {true, false, 'enabled'} × fieldValue ∈ {true, false, '', 'non-empty/matching/non-matching', undefined, null, 0, 1}. The critical case `expectedValue=false, fieldValue=0` asserts non-match (preserves number-typed siblings, per M1's contract narrowing). | `src/hooks/__tests__/useFieldVisibility.test.tsx` | All 24 new cases pass alongside the existing 11 tests in the file (35 total). |

### Notes on M3 deletion

- `git grep -l usePathOptions src/` returns only the comment I added in `MigrationPathField.tsx` referencing the deviation rationale and `getPathOptions` (the kept module-level walk function).
- The project plan (`.context/praxis/specs/inactive-fields-and-migrations/project-plan.md`) mentions `usePathOptions` only in Phase 4 (ifm-4-1's deliverable list). Phases 5–7 do not reference it.
- `getPathOptions` is the canonical static-config walk and is independently tested (11 cases in `src/lib/migrations/pathOptions.test.ts`). It remains a public surface for future consumers.

### Notes on M1 contract change

The previous behaviour (`expectedValue === false → !fieldValue`) treated numeric `0` as falsy-matching, which the review flagged as latent risk for future `range`/`number`-typed siblings under `showWhen: { value: false }`. The new behaviour:

- `expectedValue === false`: matches only `false / '' / undefined / null` (uninitialised-or-explicit-false). Numeric `0` does NOT match.
- `expectedValue === true`: matches only strict `=== true`.
- String `expectedValue`: strict equality (unchanged).

The migrations editor's `showWhen: { field: 'delete', value: false }` still works correctly because `RepeaterField.addEntry` initialises switch sub-fields to `''`, which IS in the match set. The Playwright spec confirms this: all four scenarios still pass after the contract narrowing.

---

## Deferred Findings

Recorded for traceability; intentionally skipped per the human-decision handoff.

| ID | Severity | Reason for deferral |
|---|---|---|
| L1 | Low | `usePathOptions` is now deleted (M3), so L1 is moot — no longer an unused export. |
| L2 | Low | `Date.now()` fixture suffix is defensible at `1 worker`; spec runs serialised. Random suffix would future-proof against parallel workers but is not currently needed. |
| L3 | Low | Inline `description` text in AdminPages.php is consistent with file convention; out of scope for this phase. |
| L4 | Low | `valuesBox` module-level mock in `MigrationPathField.test.tsx` is functionally correct (each test calls `renderField()` after mutating, no mid-test updates); style preference. |

---

## Lesson Changes Applied

**None.** Section 2 of the review report recommended no new lessons and no weight adjustments. Human decision approved. No edits to `.context/praxis/lessons/index.yaml` or any detail file.

Note: while applying the M1 fix, I considered whether the contract-narrowing pattern ("when a sibling-comparison helper broadens, narrow it before the broadening becomes load-bearing for non-current callsites") could become a generalisable lesson. The current evidence is one occurrence (Phase 4) — not yet pattern-level. I have NOT authored a new lesson per the human's explicit scope.

---

## Template Catalogue Changes Applied

All six recommendations applied verbatim. Composition-diagram synced.

### T1 — PHP-form submit selector callout

- **File**: `.context/praxis/templates/generator/integration-sites.md` (new file)
- **Change**: New top-level template created. Contains a "Playwright readiness-guard selector callout" section codifying that PHP-rendered admin forms use `<input type="submit">` (not `<button type="submit">`); the CSS selector `button[type="submit"]` never matches; use `getByRole('button', { name: '<React-rendered label>' }).waitFor()` instead.
- **Rationale**: The review's Recommendation 1 named `templates/generator/integration-sites.md` as the target. The file did not exist as a global template prior to this fix (only per-task instances existed under `tasks/<id>/generator/`); the recommendation made most sense as creating a new template that codifies the shape and inlines the callout.

### T2 — `useConfig()` vs `useEditorState()` disambiguation

- **File**: `.context/praxis/templates/generator/integration-sites.md` (same new file as T1)
- **Change**: Added a "React-editor-context accessor disambiguation" section to the new template. `useConfig().config.fields` = editor form schema (label, handle, templatePath); `useEditorState().values['content']` = runtime user-defined fields. When the consumer needs user-defined field handles, read the latter.
- **Rationale**: Co-located with T1 in the integration-sites template since both apply to integration-site authoring.

### T3 — `stat -c "%y %n"` for bundle-freshness check

- **File**: `.context/praxis/templates/evaluator/prompt.md`
- **Change**: Added a fourth "Bundle-freshness check (Playwright + `.tsx` edits)" pre-dispatch check under "Pre-Dispatch Environmental Checks". Uses `stat -c "%y %n"` instead of `ls -lt` (which the user's `eza` alias breaks against file arguments). Cites the canonical `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5) and the ifm-4-2 evaluator's identical iter-1 + iter-2 friction.

### T4 — `wce_${SITE}_php_cli` (not `_wp_cli`) container reference

- **File**: `.context/praxis/templates/evaluator/prompt.md`
- **Change**: Updated the `<wp-cli-container>` placeholder in the permalink-structure pre-dispatch check to concrete container names (`wce_free_php_cli`, `wce_premium_php_cli`). Added a "Container-name reference (T4)" callout that explicitly names the trap (`wce_${SITE}_php_cli`, NOT `wce_${SITE}_wp_cli`) and the live-discovery fallback (`make ps SITE=<site>`).

### T5 — Wrapper-component bridging in `react-component.md`

- **File**: `.context/praxis/templates/generator/react-component.md`
- **Change**: Appended a "Wrapper-component bridging when the new field's component does NOT take `TextFieldProps`" sub-section to the "When introducing a new field type" five-touchpoint discipline. Names the failure mode (TS2322 in EAGER_FIELD_COMPONENTS), the five wrapper requirements (TextFieldProps shape, context not props, narrowest memo key, no nested portal provider, alongside test file), and cites `MigrationPathField` as the worked example.

### T6 — Per-field-type `Options` interface in `predecessor-output.md`

- **File**: `.context/praxis/templates/generator/predecessor-output.md`
- **Change**: Added a "Field-type Options interfaces" reference-shape section. When the predecessor task added a new field type to the `FieldType` union, the briefing must quote the per-field `Options` interface verbatim (e.g., `IconFieldOptions { svgPath, icons }`). Names the failure mode (one-time TS2353 when fixture is constructed with the wrong shape) and the ifm-4-1 worked example.

### Composition-diagram sync

`.context/praxis/templates/composition-diagram.md` updated to reflect:

- New H3 subsection for `generator/integration-sites.md` (positioned between `architectural-decision-context.md` and `discovery-checklist.md` — alphabetically adjacent and both are static-context-file templates).
- New entry in the `## Template Reference` list under Generator Templates.
- "As of ifm-4-review" update note appended to `generator/react-component.md`'s entry (T5).
- "As of ifm-4-review" update note appended to `generator/predecessor-output.md`'s entry (T6).
- "As of ifm-4-review (Recommendations 3 and 4)" update note appended to `evaluator/prompt.md`'s entry (T3, T4).

---

## Validation Results

| Check | Status | Notes |
|---|---|---|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests (Vitest) | PASS | 119 files, 1878 tests, 19.75 s |
| Schema freshness | PASS | `generate:schema` produces zero diff; `check:schema` "Schemas are up to date." |
| Build (free) | PASS | bundle `main-Dxiopvbs.js` 597.61 kB built in 2.60 s |
| PHP test | PASS | `make test` — 404 free + 166 premium (1925 assertions) |
| Playwright `migrations-editor.spec.ts` | PASS | 9/9 passed (4 scenarios × 2 projects + 1 setup) in 15.5 s |
| Post-run cleanup | PASS | `git status site/web/app/themes/` clean; `mu-plugins/` shows only baseline `bedrock-disallow-indexing` and `bedrock-autoloader.php` |

---

## Files Changed Summary

**Code (3 modified, 2 deleted)**:

- `src/hooks/useFieldVisibility.ts` — M1 contract narrowing
- `src/components/fields/MigrationPathField.tsx` — M2 memo-key narrowing + JSDoc note
- `src/hooks/__tests__/useFieldVisibility.test.tsx` — M4 boolean matrix
- `src/hooks/usePathOptions.ts` — DELETED (M3)
- `src/hooks/usePathOptions.test.tsx` — DELETED (M3)

**Templates (4 modified, 1 created)**:

- `.context/praxis/templates/generator/integration-sites.md` — NEW (T1, T2)
- `.context/praxis/templates/evaluator/prompt.md` — T3, T4
- `.context/praxis/templates/generator/react-component.md` — T5
- `.context/praxis/templates/generator/predecessor-output.md` — T6
- `.context/praxis/templates/composition-diagram.md` — sync for all six template-catalogue changes

**Handoff bookkeeping (1 modified)**:

- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-4-review/handoffs/index.yaml` — registers review-1 + human-decision-1 entries (pre-existing from prior steps, not a review-fix-time change)

---

## Re-Review Recommendation

The orchestrator may optionally schedule a Phase-4 re-review to confirm the M1 contract narrowing and the M4 matrix coverage. Recommendation: **no re-review required**.

Justification:
- The fixes are small (3 code files modified, 2 deleted), well-bounded, and each addresses a specific Medium-severity quality concern.
- All gates pass after the fixes, including the Playwright `migrations-editor.spec.ts` (the spec that would have caught any contract-narrowing regression).
- The M1 contract narrowing is more conservative than the iter-2 behaviour — strict equality with a narrowly-defined uninitialised set — so it cannot regress prior callsites that worked under the broad falsy match (except in the numeric-0 case, which had no current callsite).
- The M4 matrix coverage is purely additive; it pins the contract for the future, does not change any production code.
- The template-catalogue changes are documentation-only; no runtime impact.

If the orchestrator opts to re-review anyway, the re-review's burden is light (M-finding remediation verification only).
