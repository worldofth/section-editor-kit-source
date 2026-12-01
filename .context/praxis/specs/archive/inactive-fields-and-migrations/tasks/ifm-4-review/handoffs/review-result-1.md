# Review Result — ifm-4-review (Phase 4)

## Outcome

- **Recommendation**: APPROVE
- **Report**: `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-4-review.md`
- **Re-review?**: No — this is the first Phase 4 review.

## Summary

Phase 4 delivered the migrations editor surface end-to-end. ifm-4-1 produced the pure walk + memoised hook + Radix-Select dropdown triad; ifm-4-2 registered the new `'migration-path'` field type at all five touchpoints, wired the migrations repeater into both AdminPages.php branches symmetrically, regenerated schemas, and shipped a four-scenario Playwright spec with Layer 1 + 2 + 3 assertions on every save path. Iteration-2 retry fixed two iter-1 issues: a `showWhen: { value: false }` strict-equality mismatch (fixed via `matchesCondition` in `useFieldVisibility` with falsy/truthy matching) and missing Layer 3 reload assertions on scenarios 1–3.

All gates pass under this review run: type-check (0), lint (0), Vitest (120 files, 1857 tests), schema-freshness (zero diff after `generate:schema`), `build:free` (bundle built), `make test` (404 free + 166 premium PHP tests).

## Findings by Severity

| Severity | Count | IDs |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| Medium | 4 | M1, M2, M3, M4 |
| Low | 4 | L1, L2, L3, L4 |

### Medium findings

- **M1** — `useFieldVisibility`'s new `matchesCondition` does falsy/truthy matching for boolean `showWhen.value`. Correct in the migrations context (the `delete` switch initialises to `''`), but the contract has broadened: future `showWhen: { value: false }` callsites against number-typed siblings could surprise. Recommend JSDoc clarification or tightening the helper to "uninitialised-or-explicit-false" only.
- **M2** — `MigrationPathField` memoises options on `[values]` (the editor's top-level values object), not on `[values['content']]`. Re-renders unnecessarily on every keystroke in any editor field. Performance fine at validated scale, but the dependency is wider than necessary.
- **M3** — `MigrationPathField` inlines its walk instead of delegating to `usePathOptions` (the canonical API ifm-4-1 produced). Pre-approved deviation (different data source: runtime `values` vs static `config`), but `usePathOptions` is now an unused public export. Recommend a JSDoc note pointing to the deviation rationale.
- **M4** — Iteration-1 of ifm-4-2 was caught by Playwright, not by unit tests. The `showWhen` boolean failure mode would benefit from a `useFieldVisibility.test.ts` matrix covering `expectedValue × fieldValue` combinations. Forward-looking suggestion; not against this task.

### Low findings

- **L1** — `usePathOptions` is exported but only consumed by its own test. Acceptable for now.
- **L2** — Playwright fixture suffix uses 1-ms `Date.now()`. Defensible at `1 worker`, but a random suffix or test-info hash future-proofs against parallel-worker runs.
- **L3** — Inline `description` strings in AdminPages.php are not localised. Consistent with existing convention; out of scope.
- **L4** — `MigrationPathField.test.tsx` uses a mutable module-level `valuesBox` mock. Style preference; functionally correct.

## Section 2 outcome — Lesson Recommendations

**No new lessons recommended.** Phase 4 is application, not generation. The lessons that were load-bearing (`schema-generation-invariant`, `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, `fixture-isolation-for-round-trip-tests`, `test-failures-never-out-of-scope`, `handoff-runtime-read`, `portal-container-radix`, `premature-abstraction`, `barrel-files`) all held. No weight adjustments warranted. No deprecations or merges.

## Section 3 outcome — Template Catalogue Recommendations

Six specific recommendations recorded in the review report:

1. **(medium)** Add a "PHP-form submit selector" callout to `integration-sites.md` — the readiness guard should use `getByRole('button', { name: '...' })` against React-rendered buttons, not `button[type="submit"]` CSS against the PHP `<input type="submit">`.
2. **(medium)** Add a "`useConfig()` vs `useEditorState()` disambiguation" note to integration-sites and any prompt referencing an editor context accessor.
3. **(low)** Change the evaluator's bundle-freshness-check command from `ls -lt` to `stat -c "%y %n"` — the repo's `ls`→`eza` alias does not support `-lt` with a file argument.
4. **(low)** Reference `wce_${SITE}_php_cli` (not `wce_${SITE}_wp_cli`) for wp-cli docker exec calls in the evaluator template.
5. **(medium)** Add a "wrapper-component bridging" sub-section to `templates/generator/react-component.md`'s five-touchpoint discipline, citing `MigrationPathField` as the worked example for non-`TextFieldProps` field types.
6. **(low)** Enrich `templates/generator/predecessor-output.md` reference shape to quote per-field `Options` interfaces (e.g., `IconFieldOptions`) when the predecessor added a new field type — prevents one-time fixture-construction errors.

## Validation Results (this review run)

| Check | Status | Notes |
|---|---|---|
| Type-check | PASS | exit 0 |
| Lint | PASS | exit 0 |
| Tests (Vitest) | PASS | 120 files, 1857 tests, 20.53 s |
| Schema freshness | PASS | zero diff after `generate:schema`; `check:schema` clean |
| Build (free) | PASS | bundle `main-CKBfn4s1.js` 597.49 kB |
| PHP test | PASS | 404 free + 166 premium (1925 assertions) |
| Playwright | SKIP (already passed at iter-2; bundle unchanged) | iter-2 evaluator recorded 5/5 at 16.18 s (7.4× under budget) |

## Five-Touchpoint and Two-Branch Audit Snapshot

- (a) FieldType union — `src/types/index.ts:64` ✓
- (b) SectionConfigField variant — `src/types/index.ts:1079` ✓
- (c) EAGER_FIELD_COMPONENTS — `src/components/fields/FieldRenderer.tsx:52` (wrapper, not PathPickerDropdown directly) ✓
- (d) ALL_KNOWN_FIELD_TYPES — `src/components/fields/FieldRenderer.tsx:154` ✓
- (e) Schema regen — zero-diff, `check:schema` clean ✓
- AdminPages.php content-type branch — `:327–342` ✓
- AdminPages.php section branch — `:368–383` ✓
- Branches structurally identical (handle, type, fields, description, showWhen) ✓

## Scope-Hygiene Audit Snapshot

`git diff 8918f2fe..HEAD` shows:

- No changes to `site/web/app/plugins/wp-component-editor-pro/` ✓
- No changes to `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` ✓
- No changes to `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` ✓
- No changes to `scripts/post-process-schema.js` ✓
- No post-ifm-4-1 changes to `src/components/PathPickerDropdown.tsx`, `src/hooks/usePathOptions.ts`, `src/lib/migrations/pathOptions.ts`, `src/lib/migrations/path.ts` (`git diff d095ca02..HEAD` empty for all four) ✓

## A3 Audit (Assumption Validation Log)

A3 (Dropdown path picker is sufficient UX for v1 migrations editor) shifted **Pending → Confirmed** in `spec.md` at the ifm-4-2 documentation step. The shift is well-qualified: it cites the four Playwright scenarios, names the validated scale (10–40 path options per scenario), and acknowledges the deferral path (searchable tree picker beyond ~50 options, Phase 7 timeframe). No audit-trail gap; A3 is correctly recorded.

## Next action

Human reviewer decision via the review's `human-decision.md` flow. If APPROVE is accepted, orchestrator advances `next_task` past ifm-4-review and into Phase 5. If REQUEST_CHANGES is preferred (e.g., to address M1/M2 in this phase rather than as a maintenance pass), review-fix would route the Medium findings to a follow-up generator iteration.
