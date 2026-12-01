# Session 13 — Phase 4 Review Documentation

**Task**: ifm-4-review (Phase 4 review)
**Status**: Passed
**Timestamp**: 2026-05-15T14:30:00Z

## Summary

Phase 4 review completed with REQUEST_CHANGES + inline remediation path. The human-decision step approved fixes for four Medium findings (M1–M4) and all six template-catalogue recommendations. Review-fix executed cleanly, applying M1–M4 code changes, all six template updates (T1–T6), and achieving all validation gates. Phase 4 is now closed; next task is ifm-5-1 (Phase 5, shared parity fixture file).

## Review Findings

The Phase 4 review identified four critical appendices' deliverables:

### Appendix A: Five-Touchpoint Completeness (PASS)
All five touchpoints for the new `'migration-path'` field type are registered and verified:
- (a) FieldType union `src/types/index.ts:64` ✓
- (b) SectionConfigField variant `src/types/index.ts:1079` ✓
- (c) EAGER_FIELD_COMPONENTS (wrapper registration) `src/components/fields/FieldRenderer.tsx:52` ✓
- (d) ALL_KNOWN_FIELD_TYPES `src/components/fields/FieldRenderer.tsx:154` ✓
- (e) Schema regenerated, zero-diff, `check:schema` clean ✓

### Appendix B: AdminPages.php Two-Branch Parity (PASS)
Both content-type (`AdminPages.php:327–342`) and section (`AdminPages.php:368–383`) branches carry structurally-identical `migrations` repeater entries with identical handles (`from`, `delete`, `to`), `showWhen` clauses, and descriptions. Parity is exact.

### Appendix C: Wrapper-Component Correctness (PASS with M2–M3 flagged)
`MigrationPathField` correctly accepts `TextFieldProps`, reads context values (`useEditorState().values['content']`), memoises options, and renders `PathPickerDropdown` with the correct props. No nested `PortalContainerProvider`. Test coverage includes renders, disabled-when-empty, ARRAY_TYPES filtering, and onChange forwarding. Two Medium findings annotated:
- M2: Memo key `[values]` (top-level) is wider than necessary; narrowed in review-fix to `[content]`.
- M3: `usePathOptions` hook is now unused after the wrapper's inlined walk; deleted in review-fix.

### Appendix D: Playwright Multi-Layer-and-Fixture-Isolation (PASS)
All four scenarios (section round-trip, content-type round-trip, delete-rule shape, reload round-trip) have Layer 1 (UI save toast), Layer 2 (on-disk YAML verification), and Layer 3 (reload + UI assertion). Iteration-1 gap (Layer 3 missing on scenarios 1–3) was closed in iteration-2. Cloned fixtures use `Date.now()`-suffixed names with `try/finally` cleanup; post-run `git status` is clean.

### Appendix E: Schema Freshness (PASS)
`npm run generate:schema` produces zero diff; `check:schema` returns "Schemas are up to date." Migration-path and widened showWhen.value (`"type": ["string", "boolean"]`) both verified in both schemas. Post-processor (`post-process-schema.js`) unchanged.

## Code Findings — Human Decision & Remediation

### Critical findings: 0
### High findings: 0

### Medium findings: 4 (all fixed)

**M1** — `useFieldVisibility` falsy/truthy matching for boolean `showWhen.value`
- **Behavior fixed**: Narrowed `matchesCondition` from "all falsy values" to "uninitialised-or-explicit-false" only. Boolean `false` now matches `false / '' / undefined / null` (not numeric `0`); boolean `true` requires strict `=== true`. Added expanded JSDoc clarifying the contract.
- **Files**: `src/hooks/useFieldVisibility.ts`
- **Validation**: New M4 unit-test matrix (24 cells) exercises the entire contract; existing reactive tests still pass.

**M2** — `MigrationPathField` memo-key breadth
- **Behavior fixed**: Narrowed `useMemo` dependency from `[values]` (top-level) to `[content]` (destructured `values['content']`). Added JSDoc naming the runtime-`values`-vs-static-`config` data-source choice.
- **Files**: `src/components/fields/MigrationPathField.tsx`
- **Validation**: Existing four Vitest cases pass; Playwright migrations-editor spec (9/9) passes.

**M3** — `usePathOptions` hook is now unused
- **Behavior fixed**: Deleted `src/hooks/usePathOptions.ts` and `src/hooks/usePathOptions.test.tsx` (no planned Phase 5–7 consumer per project-plan audit). The canonical `getPathOptions` walk remains as the tested public surface for future static-config consumers.
- **Files deleted**: `src/hooks/usePathOptions.ts`, `src/hooks/usePathOptions.test.tsx`
- **Validation**: Test-file count 120 → 119; test count 1857 → 1878 (net +21 from M4 matrix minus deleted usePathOptions tests). Type-check + lint clean.

**M4** — Iteration-1 boolean-`showWhen` failure mode lacked unit-test coverage
- **Behavior fixed**: Added comprehensive unit-test matrix for `useFieldVisibility` covering 24 cells: expectedValue ∈ {true, false, 'enabled'} × fieldValue ∈ {true, false, '', 'non-empty/matching/non-matching', undefined, null, 0, 1}. Critical case `expectedValue=false, fieldValue=0` asserts non-match, preserving number-typed siblings per M1's contract narrowing.
- **Files**: `src/hooks/__tests__/useFieldVisibility.test.tsx`
- **Validation**: All 24 new cases pass alongside 11 existing tests (35 total).

### Low findings: 4 (intentionally deferred)

**L1** — `usePathOptions` unused export (now moot due to M3 deletion)
**L2** — Fixture suffix uses 1-ms `Date.now()` precision (defensible at 1-worker; random suffix future-proofs)
**L3** — AdminPages.php inline descriptions not localised (consistent with file convention)
**L4** — `MigrationPathField.test.tsx` module-level `valuesBox` mock (functionally correct; style preference)

These Low findings were intentionally skipped per the human-decision scope. L1 is now moot after M3's deletion.

## Lessons Applied

Section 2 of the review report recommended **no new lessons**. All applied lessons from Phase 4 task sessions (`test-failures-never-out-of-scope`, `bundle-rebuild-precondition-for-typescript-regressions`, `schema-generation-invariant`, `fixture-isolation-for-round-trip-tests`, `playwright-spec-multi-layer-assertion-shape`, `dnd-kit-accessible-name-scope-hazard`) were already cited by the phase-4-1 and phase-4-2 task sessions. No new patterns emerged warranting new lesson entries; no weight adjustments recommended. Review-fix did not author a new lesson despite the M1 contract-narrowing pattern being a potential generalisable rule — the human decision explicitly scoped "approve the recommendations in the report," and the evidence of one occurrence is not yet pattern-level.

## Template Catalogue Changes

All six recommendations applied verbatim:

**T1 — PHP-form submit selector callout**
- File: `.context/praxis/templates/generator/integration-sites.md` (newly created)
- Change: New template documenting that PHP-rendered admin forms use `<input type="submit">` (not `<button type="submit">`); CSS selector `button[type="submit"]` never matches. Instructs use of `getByRole('button', { name: '<React-rendered label>' }).waitFor()` instead. Cites the ifm-4-2 evaluator friction pattern (4 tests × 30 s wall-clock lost to the selector trap).

**T2 — `useConfig()` vs `useEditorState()` disambiguation**
- File: `.context/praxis/templates/generator/integration-sites.md` (same new template)
- Change: Added "React-editor-context accessor disambiguation" section. `useConfig().config.fields` = editor form schema (label, handle, templatePath); `useEditorState().values['content']` = runtime user-defined fields. Cites the ifm-4-2 generator iter-1 friction (full-component rewrite required to fix the context accessor mismatch).

**T3 — `stat -c "%y %n"` for bundle-freshness check**
- File: `.context/praxis/templates/evaluator/prompt.md`
- Change: Updated bundle-freshness-check command from `ls -lt` to `stat -c "%y %n"` (repo's `eza` alias breaks `-lt` on file arguments). Added to pre-dispatch environmental checks. Cites `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5) and ifm-4-2 evaluator identical friction in iter-1 and iter-2.

**T4 — `wce_${SITE}_php_cli` (not `_wp_cli`) container reference**
- File: `.context/praxis/templates/evaluator/prompt.md`
- Change: Updated `<wp-cli-container>` placeholder to concrete names (`wce_free_php_cli`, `wce_premium_php_cli`). Added callout naming the trap (`wce_${SITE}_php_cli`, NOT `wce_${SITE}_wp_cli`) and fallback discovery (`make ps SITE=<site>`). Cites ifm-4-2 evaluator friction (iter-1 and iter-2 container-name discovery loop).

**T5 — Wrapper-component bridging in `react-component.md`**
- File: `.context/praxis/templates/generator/react-component.md`
- Change: Appended "Wrapper-component bridging when the new field's component does NOT take `TextFieldProps`" sub-section to the five-touchpoint discipline. Names the failure mode (TS2322 in EAGER_FIELD_COMPONENTS), the five wrapper requirements (TextFieldProps shape, context not props, narrowest memo key, no nested portal provider, alongside test file), and cites `MigrationPathField` as the worked example.

**T6 — Per-field-type `Options` interface in `predecessor-output.md`**
- File: `.context/praxis/templates/generator/predecessor-output.md`
- Change: Added "Field-type Options interfaces" reference-shape section. When the predecessor task added a new field type to the `FieldType` union, the briefing must quote the per-field `Options` interface verbatim (e.g., `IconFieldOptions { svgPath, icons }`). Names the failure mode (one-time TS2353 when fixture is constructed with the wrong shape) and cites ifm-4-1 worked example.

### Composition-diagram sync
`.context/praxis/templates/composition-diagram.md` updated:
- New H3 subsection for `generator/integration-sites.md` (positioned alphabetically between `architectural-decision-context.md` and `discovery-checklist.md`).
- New entry in the "Template Reference" list under Generator Templates.
- "As of ifm-4-review" update notes appended to `generator/react-component.md`, `generator/predecessor-output.md`, and `evaluator/prompt.md` entries.

## Validation

All gates passed after review-fix remediation:

| Check | Status | Notes |
|---|---|---|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests (Vitest) | PASS | 119 files, 1878 tests, 19.75 s |
| Schema freshness | PASS | `generate:schema` produces zero diff; `check:schema` "Schemas are up to date." |
| Build (free) | PASS | bundle `main-Dxiopvbs.js` 597.61 kB built in 2.60 s |
| PHP test | PASS | 404 free + 166 premium (1925 assertions) |
| Playwright `migrations-editor.spec.ts` | PASS | 9/9 passed (4 scenarios × 2 projects + 1 setup) in 15.5 s |

## Assumption Validation Log (A3 — Dropdown path picker UX)

A3 shifted **Pending → Confirmed** in the spec.md at the ifm-4-2 documentation step (session-012). The shift is well-qualified, citing the four Playwright scenarios and the validated scale (10–40 path options per scenario). Deferral path is explicitly recorded: searchable tree picker beyond ~50 options, Phase 7 timeframe. Audit trail is complete; no gap in A3 state tracking.

## Next Action

Phase 4 complete. All three Phase 4 tasks (ifm-4-1, ifm-4-2, ifm-4-review) are now `passed`. The next task is **ifm-5-1** (Phase 5, first task — shared parity fixture file). Phase 5's dependency (ifm-3-1) is passed; Phase 5 was unblocked since Phase 3 closed. Sequential-execution-only discipline kept Phase 4 running first; Phase 4 close now unblocks Phase 5.

## Deferred to Future Phases

- **L2 improvement**: Random fixture-suffix generation (parallel-worker future-proofing). Deferred to maintenance pass or Phase 5 if scale warrants.
- **L3 & L4**: Localisation of AdminPages.php descriptions and `MigrationPathField` test mock refactoring. Out of scope per intentional Low-finding deferral.
- **Phase 5 scope**: Per the human decision, M-findings were in-scope; the Low findings remain deferred. No follow-on task created beyond the natural Phase 5 progression.
