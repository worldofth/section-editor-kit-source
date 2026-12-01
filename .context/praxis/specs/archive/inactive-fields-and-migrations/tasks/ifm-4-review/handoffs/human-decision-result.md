# Human Decision Result — Phase 4 Review

## Decision 1: Code Findings

**Verdict**: REQUEST_CHANGES

Scope:

- Critical: none.
- High: none.
- Medium: fix all four (M1, M2, M3, M4).
- Low: skip all.

The user explicitly scoped severity: "M1 a fix, M2 fix, M3 a fix, M4 fix, skip all low." This is a permitted partial-scope choice per the human-decision prompt.

### M-findings to fix

- **M1** — Broaden / narrow the `useFieldVisibility` falsy-match contract so the boolean-`showWhen` behaviour is correct AND does not silently false-match against number-typed siblings. Apply the fix in `src/hooks/useFieldVisibility.ts`.
- **M2** — Narrow `MigrationPathField`'s memo dependency from `[values]` (top-level) to `[values['content']]` in `src/components/fields/MigrationPathField.tsx`.
- **M3** — `usePathOptions` (and its test) are now an unused public export because `MigrationPathField` inlines its walk against a different data source. Resolve: either delete `src/hooks/usePathOptions.ts` + `src/hooks/usePathOptions.test.tsx` (cleanest), or, if a future Phase 4/5 task is known to need it, leave a one-line comment in the file naming the consumer. Choose deletion unless review-fix surfaces a planned consumer.
- **M4** — Forward-looking: add a unit-test matrix for `useFieldVisibility` covering boolean-`showWhen` against string / number / boolean / undefined / null sibling values. Place in `src/hooks/useFieldVisibility.test.ts` (create if missing).

### Low findings skipped (recorded for traceability)

The 4 Low findings in Section 1 are intentionally deferred per user scope. They are not blocking and can be picked up in a future task or audit pass if they recur.

## Decision 2: Lessons

**Verdict**: Approve all recommended changes.

Section 2 of the review report explicitly records **no new lessons recommended** and **no weight adjustments** (each candidate weight is recommended to stay at its current value). "Approve" here is therefore a no-op — there is nothing for review-fix to write into `lessons/index.yaml` or the lesson detail files.

If review-fix discovers a latent lesson candidate while applying the M-finding fixes (e.g., the M1 falsy-match contract being a generalisable rule), it should surface it as a process-reflection note rather than silently authoring a new lesson, since the human decision was "approve the recommendations in the report," not "author new lessons during fixing."

## Decision 3: Template Catalogue

**Verdict**: Approve all six recommendations.

Apply all six template-catalogue changes from Section 3:

- **T1 / Recommendation 1** (medium) — Add a "PHP-form submit selector" callout to `templates/generator/integration-sites.md`'s Playwright-readiness-guard section. Use `getByRole('button', { name: '<React-rendered label>' }).waitFor()` instead of `waitForSelector('button[type="submit"]')`.
- **T2 / Recommendation 2** (medium) — Disambiguate `useConfig()` (editor form schema) vs `useEditorState().values` (runtime field values) in `templates/generator/integration-sites.md` and any prompt that references an editor context accessor. When the consumer needs user-defined field handles, read from `EditorStateContext.values['content']`.
- **T3 / Recommendation 3** (low) — In `templates/evaluator/prompt.md` (or wherever the bundle-freshness-check command is templated), use `stat -c "%y %n" <path>` instead of `ls -lt <path>` for the bundle timestamp check. (Reason: the user's shell aliases `ls` to `eza`.)
- **T4 / Recommendation 4** (low) — In `templates/evaluator/prompt.md` Docker section, reference the wp-cli container as `wce_${SITE}_php_cli` (not `wce_${SITE}_wp_cli`), or instruct the evaluator to read the container name from `make ps SITE=free` first.
- **T5 / Recommendation 5** (medium) — Add a "wrapper-component bridging" sub-section to `templates/generator/react-component.md`'s five-touchpoint discipline. Cite `MigrationPathField` as the worked example: when the field-type component does NOT have the `TextFieldProps` shape, the correct integration is a thin wrapper that conforms to `TextFieldProps` and bridges to the richer component.
- **T6 / Recommendation 6** (low) — Update `templates/generator/predecessor-output.md`'s reference-shape guidance: when the predecessor task added a new field type to the `FieldType` union, include the field type's `Options` interface (e.g., `IconFieldOptions`) verbatim.

## Combined Routing Instructions for review-fix

1. **Code remediation scope** — apply fixes for M1, M2, M3, M4. Skip all four Low findings. Run the standard gate set after the fix: `type-check`, `lint`, `test`, `php-test`, `build:free`, plus the Playwright e2e migrations-editor spec (4 scenarios) since the fixes touch `useFieldVisibility` and `MigrationPathField` which the spec exercises.

2. **Lessons scope** — no edits to `lessons/index.yaml` or detail files (Section 2 recommended no changes).

3. **Template scope** — apply T1–T6 verbatim to the named template files in `templates/` and update `templates/index.yaml` (or the catalogue index) if it tracks per-template metadata. If a recommendation cannot be applied cleanly (e.g., the targeted heading does not exist in the template), surface the discrepancy in the review-fix handoff rather than silently dropping the change.

4. **Out-of-scope test failures** — if the gate set surfaces a pre-existing failure unrelated to the M-finding fixes, fix it within scope per `test-failures-never-out-of-scope` (Memory rule).
