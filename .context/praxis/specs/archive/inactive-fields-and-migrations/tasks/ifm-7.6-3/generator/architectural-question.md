# Architectural question — ifm-7.6-3

## The question

The FR-5 path-traversal contract states that both `from` and `to` paths in migration rules can address nested values inside a tabs-shaped branch (e.g., `tabs.seo.meta_desc`). The 16 existing parity cases do NOT include a single rule using this shape. **Is the FR-5 contract actually exercised end-to-end, or is it aspirational?**

Three possible outcomes after the new fixture cases land:

### Outcome A — Both runners pass

The traversal helpers (`getNestedAtPath` / `pathExists` etc.) descend through tabs nodes correctly in both TS and PHP. The gap was coverage-only; FR-5 is intact. The test additions are the deliverable; no production code changes.

### Outcome B — One runner passes, the other fails

Cross-source parity violation. One runner's traversal handles tabs descent; the other does not (or handles it differently). The PHPUnit + Vitest fixture pair surface the divergence immediately as a byte-identical comparison failure. The fix lands in whichever runner is broken; the assertion stays. This is `cross-source-schema-parity` (weight 5) catching a latent drift.

### Outcome C — Both runners fail

The FR-5 contract is aspirational, not implemented. Neither runner descends through tabs nodes in path traversal — they only support flat handle lookups. The fix would extend both runners' path-helpers to mirror the descent that `migrateFieldsLevel` / `SectionDescent` use for section instances. This is a non-trivial Phase 7.6 deviation; it requires human review (`requires_human_review: true` is already set on the task).

## Verification discipline

Write the fixture cases BEFORE inspecting the runner source code to predict the outcome. Reading the source might bias you toward "it looks like it should work; let me match the test to what the code does" — which would defeat the point. The contract test is FR-5; if the code doesn't honour it, that's the finding.

**Sequence**:

1. Add the new cases to `tests/fixtures/migrations/parity-cases.json` (the simplest possible: a move rule with `from: "tabs.seo.meta_desc"` and `to: "tabs.seo.description"`, with input `values: {tabs: {seo: {meta_desc: "x"}}}` and expected output `values: {tabs: {seo: {description: "x"}}}`).
2. Add a `fieldConfigs` for the new case matching the tabs shape.
3. Run `npm run test --` and observe Vitest's verdict on the new cases.
4. Run `make test` (after `make up`) and observe PHPUnit's verdict.
5. Categorise the outcome (A, B, or C).
6. Act:
   - Outcome A: write the Playwright spec, document the path-traversal contract is verified.
   - Outcome B: fix the failing runner (likely in the path-helper); ensure byte-identical output post-fix; the failing assertion turns green.
   - Outcome C: STOP. Surface the finding clearly in the handoff and pause for human review. The fix here is substantial enough that it deserves a deliberate Phase 7.6 sub-task or a Phase 7.6-fix branch.

## What "byte-identical" means here

The Vitest assertion uses `toEqual` (deep structural equality). The PHPUnit assertion uses `assertSame` (strict comparison including type/order). For the cross-source comparison to pass:

- The `values` and `lostValues` objects must have the same keys
- The keys must be in the same order (PHPUnit's `assertSame` is order-sensitive)
- The values at each key must be type-identical (`"x"` vs `"x"` — not `"x"` vs the same value via a different path)
- The `failures` array must be identical in length and content

ifm-5-2 deviation #2 ("Case-2 fixture key-order correction") documented that early TS tests masked key-order issues via `toEqual`; PHP's `assertSame` is the stricter check. Mirror that discipline — if you find ordering mismatches in the new cases, fix the runner that produces the wrong order rather than relaxing the assertion.

## What "FR-5 contract" actually requires (boundaries)

- ✅ Tabs traversal supported: `tabs.<tab>.<field>` where `field` is a primitive or tabs branch
- ✅ Either direction allowed: `tabs.seo.meta_desc → title` (tab to flat), `title → tabs.seo.description` (flat to tab), `tabs.seo.a → tabs.seo.b` (within same tab)
- ❌ Array-typed field traversal NOT supported: `repeater.subfield`, `sections.item`, `children.item` — emit `target-is-array` failures. Do NOT extend the runner to descend into array-typed fields; that's outside FR-5 and would be a contract widening.

## Why this matters beyond ifm-7.6-3

If outcome C surfaces (both runners broken), the spec's FR-5 was unimplemented for the entire spec history. Every config in the project that declares a tabs-dotted migration rule has been silently no-op. ifm-7.6-3's finding would retroactively clarify a load-bearing capability gap. The fix scope might exceed Phase 7.6's intended size; that's why human review is required.
