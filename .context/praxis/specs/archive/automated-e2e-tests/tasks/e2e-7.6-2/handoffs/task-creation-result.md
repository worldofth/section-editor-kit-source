# Task Creation Result — e2e-7.6-2

Task folder authored by `create-next-task` on 2026-05-09.

## Task summary

Author Chain 4.4 in both kitchen-sink spec files. Chain 4.4 is the null-config-path sibling of Chain 4.3 — it seeds a post with section handle `unresolvable-section-handle` (NOT in `wce_e2e_test.yaml`'s sections list), so `resolveSections()` returns `length=0` at request time and the regressed `else` branch in `src/lib/sectionsDataLayer.ts` is exercised. Closes C3 from the Phase 7.5 review.

## Pipeline shape

Standard task — three steps: generator (opus) → evaluator (sonnet) → documentation (haiku). Pipeline declared in `index.yaml`. Opus on the generator because Chain 4.4 is novel chain authoring (matches Chain 4.3's model + complexity profile from e2e-7.5-4).

## Templates selected

- **Generator**: `playwright-kitchen-sink.md` (adapting). Chain 4.4 is structurally a sibling of Chain 4.3 — same pipeline, same kitchen-sink spec file, same Layer 1 / Layer 2 assertion shape.
- **Evaluator**: `evaluator/prompt.md` (adapting). Full validations: type-check, lint, test, build, browser. Phase 2 browser dispatch is the load-bearing acceptance check.
- **Documentation**: `documentation/standard.md`. Standard flow.

## Context files

- `generator/c3-context-and-chain-4.4-spec.md` — verbatim C3 finding from `regression-test-evidence-rerun.md`, the Chain 4.4 design specification (single test, two layers, unresolvable handle), the three Chain 4.3 context corrections to apply directly (REST meta drop → WP-CLI shell-out; envelope keyed by `content`; `form#post.submit()`), and the reusable Chain 4.3 surface (helpers, container names, REST routes, hidden-input selector).

## Predecessor handoffs cited

- **e2e-7.5-4** (Chain 4.3 author): Chain 4.4 reuses helpers, selectors, and Layer 1/Layer 2 shape directly. The three context corrections from Chain 4.3's Deviations section are quoted verbatim in the static-context briefing — apply directly without rediscovery.
- **e2e-7.5-6** (audit re-run): surfaced the C3 finding that scopes Chain 4.4. The verbatim finding wording is in the static-context briefing.

## Decisions

- **Section handle**: `unresolvable-section-handle` (descriptive; cannot collide with existing `kitchen-sink-free` / `kitchen-sink-premium` handles).
- **Chain 4.4 placement**: immediately after Chain 4.3 in both spec files (Chain 4.x stays grouped).
- **Inline POMs**: per the e2e-7.5-4 convention; no Page Object extraction.
- **Cleanup discipline**: `afterAll` REST DELETE — same as Chain 4.3. The post itself is structurally valid (only the post-meta references a non-existent section); REST DELETE works the same regardless of section validity. No edge case.
- **Cross-environment correspondence**: free Chain 4.4 and premium Chain 4.4 must have parallel structure; only per-environment data values differ. This mirrors Chain 4.3's free + premium parallelism.
- **Validations array**: `[type-check, lint, test, build, browser]` — full suite. The build commands act as a regression check for incidental TypeScript breakage from Chain 4.4 imports.

## Out of scope

- Modifying `src/lib/sectionsDataLayer.ts` or any other source file (Chain 4.4 is a test, not a production-code change).
- Modifying `tests/e2e/fixtures/` (the WHOLE POINT of Chain 4.4 is to seed an unresolvable handle).
- Modifying Chain 4.3 or any other existing chain (Chain 4.4 is additive).
- Modifying templates (e2e-7.6-1's scope).
- Re-running the deliberate-regression audit (e2e-7.6-3's scope).

## Acceptance criteria (mirrored to manifest.yaml)

1. Both spec files have a Chain 4.4 describe block immediately after Chain 4.3.
2. Both Chain 4.4 blocks have the prescribed structure (Layer 0 + Layer 0.5 + Layer 1 + Layer 2 + load-bearing assertion).
3. Both blocks reuse Chain 4.3's helpers, container names, REST routes, field handle, and hidden-input selector — no duplication.
4. The seeded section handle is genuinely unresolvable (not in fixture sections list, no fixture file).
5. Chain 4.4 PASSES on both environments against current correct source.
6. All validations green: type-check, lint, test, build:free, build:premium. Cleanup invariant holds.
7. Top-of-file chain-list comment in both spec files updated to include Chain 4.4.

## Note for downstream

The audit re-run (`e2e-7.6-3`) is what verifies Chain 4.4 CATCHES the regression when source is regressed. e2e-7.6-2's responsibility ends at "Chain 4.4 passes on current correct source"; e2e-7.6-3 picks up from there with the surgical Edit + bundle rebuild + dispatch + verify CAUGHT verdict.
