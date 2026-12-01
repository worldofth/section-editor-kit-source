# Coverage target — ifm-7.6-3

## Matrix cell (the canonical gap)

|                                  | Free / React reconcile | Premium / Mass-migration REST | Cross-runner parity (fixture) |
|----------------------------------|:----------------------:|:-----------------------------:|:-----------------------------:|
| Top-level post-type field        | ✅                     | ✅ ifm-7.6-1                  | ✅ cases 1–5                  |
| Section field (no tabs)          | ❌ ifm-7.6-2          | ✅ partial                    | ⚠️ implicit via descent       |
| Section field (in tabs)          | ✅                     | ✅                            | ⚠️ implicit via descent       |
| **Content-type field IN A TAB**  | ❌ **THIS TASK**       | ❌ **THIS TASK**              | ❌ **THIS TASK**              |

ifm-7.6-3 closes three cells in one go because the underlying mechanism — the runner's own dotted-path traversal into tabs — is the same for all three. The Vitest + PHPUnit fixture coverage pins the parity contract; the Playwright spec pins the end-to-end pipeline.

## Why this is the canonical gap

The 16 existing parity cases all use flat field handles. None exercises a rule whose `from` or `to` is a dotted path like `tabs.seo.meta_desc`. The FR-5 spec section claims the contract works; no test pins it; the architectural anchor lesson (`section-callsites-must-mirror-reconciliations-recursive-descent`) says descent must mirror reconciliation — which raises the question of whether the runner's own descent (NOT the section-walker's descent) is symmetric across TS and PHP for this case.

If you find:

- **Both runners pass the new fixture cases**: gap was coverage-only, no architectural finding. The fix is the test extension; the assertion is the deliverable.
- **One runner passes, the other fails**: cross-source parity violation. Fix the failing runner; the assertion stays as regression coverage.
- **Both runners fail**: the FR-5 contract is aspirational, not implemented. The fix is bigger — both runners need the traversal logic for tabs. This would be a non-trivial Phase 7.6 deviation requiring human review (the task index already has `requires_human_review: true`).

The verification discipline (see `generator/architectural-question.md`) is: write the fixture cases FIRST, run the test gates BEFORE assuming, then act on the result.

## Assertion shape (multi-layer, cross-runner)

**Fixture layer (Vitest + PHPUnit)**:
- 2+ new cases in `parity-cases.json` with tabs-dotted paths
- Vitest's `runner.test.ts` iterates and asserts each case's expected output matches actual
- PHPUnit's `RunnerTest::test_fixture_case_parity` does the same
- Both pass with byte-identical results

**Layer 1 (REST / UI)**:
- Free side: editor renders the post-migration value at the tabs-nested path
- Premium side: REST `/wce/v1/migrations/preview?content-type=<handle>` returns a `PendingChange` with `pathFrom: "tabs.seo.meta_desc"`, `pathTo: "tabs.seo.description"`, `currentValue: "<seeded>"`

**Layer 2 (post-meta / hidden-input readback)**:
- Free side: `parsed.values.tabs.seo.description` carries migrated value; `parsed.values.tabs.seo.meta_desc` absent; nothing in `parsed.lostValues` for that path
- Premium side: post meta or response-envelope readback shows the same nested-path migration

## Distinguishing characteristic

This task tests the **runner's own dotted-path traversal**, NOT the section-walker's descent. Section migrations happen INSIDE a section instance's local values; content-type migrations happen at the POST-TYPE level over `values.tabs.<tab>.<field>` structures. The two paths are independent.

## Non-assertions (out of scope)

- Section-level migrations (covered by ifm-7.5-1 + ifm-7.5-2 + ifm-7.6-2)
- Top-level flat field migrations (covered by existing parity cases + ifm-7.6-1)
- Missing-source-field silent-skip (ifm-7.6-4)
- Orphaned section instance robustness (ifm-7.6-5)
- Compound paths into array-typed fields (`tabs.seo.repeater.subfield`) — out of FR-5 scope; the runner correctly emits `target-is-array` failures
