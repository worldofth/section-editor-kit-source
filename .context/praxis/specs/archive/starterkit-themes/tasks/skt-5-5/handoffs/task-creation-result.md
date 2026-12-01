# Task Creation Result — skt-5-5

## Task overview

skt-5-5 authors event, faq, and related-articles (vocabulary sections 8-10) in the Fieldwork theme. It carries the `tabs` nesting (faq's `detailTabs`, accessed under tab-handle keys) and the four relational field types (post-object/taxonomy/user/menu in related-articles) whose stored shapes are absent from kitchen-sink and traced instead to the React field components per the vocabulary's provenance ledger.

## Template catalogue patterns referenced

Generator adapts `generator/general.md`. Backbone: three-source read + threading rules + the sweep-table discipline, weighted toward the tabs-nesting (which parallels skt-5-4's children-nesting) and the four relational shapes that must be verified against `.tsx` components rather than kitchen-sink. Evaluator adapts `evaluator/prompt.md` with a stored-shape-parity dimension keyed to tabs + relational shapes and explicit null-guard checks. Documentation uses `documentation/deviation.md`.

## Validations rationale

`[lint-config, browser]` — index-corrected from `[browser]`, matching the plan. `lint-config` gates the three section YAMLs; `browser` gates the live add + preview + render, with faq's active-tab-panel render and related-articles' null-guarded relational fields as load-bearing checks. No TypeScript checks.

## Prompt design choices

Optimised to prevent the tabs-nesting bug and to route relational-shape verification to the right source. The prompt names `$data['detailTabs']['process']['heading']` explicitly and points each relational field at its `.tsx` component (`PostObjectField`/`TaxonomyField`/`UserField`/`MenuField`), because the vocabulary marks those five shapes "inferred from source" — the generator must verify against the components, not the kitchen-sink block. Null-guards are named because all four relational fields can be null. Date/time formatting is flagged as a theme choice (opaque scalar strings) so the generator doesn't invent a false "stored format". No static context staged — runtime reads of vocabulary, `.astro` designs, and the predecessor handoff.

## Post-review revisions (Phase 5 prompt review)

Added a "Section registration & demo values" note (three handles pre-declared in skt-5-1's allowlist; no baked ids for media or relational entities; vocabulary JSON recorded for test-time entry) and dropped the stray "`icon()` for icon fields" threading line — event, faq, and related-articles have no icon fields.

## Concerns and risks

Two nesting patterns (tabs) plus four relational shapes in one cluster is the phase's densest verification load. If a `.tsx`-traced shape differs from the vocabulary's inferred shape, the generator should thread against the live component and flag the vocabulary discrepancy as a coordination note (the vocabulary doc is outside this task's edit scope). Real relational data is synthetic (the importer is Phase 7), so the browser check verifies structure + null-guarding, not real post/term/user resolution — related-articles' teaser cards are structurally verified against RelatedArticles.astro, not populated with live references.
