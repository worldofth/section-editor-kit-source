# Task Creation Result — ftc-9-1

## Task overview

ftc-9-1 authors a single new Playwright spot-check spec at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`. The deliverable regression-pins ftc-7-1's removal of the empty-search length-gate from `usePostSearch` and `useUserSearch`: the spec creates a deterministic `wce_e2e_test` post via REST, navigates to its edit screen, opens the post-object dropdown for the `referenced_post` field (which lives in the existing `kitchen-sink-premium` section already bound to the `wce_e2e_test` post type), and asserts the new post appears in the dropdown's options list without typing a search term (Layer 1) AND is server-side queryable via REST `/wp/v2/search?…&type=post` (Layer 2). An `afterEach` REST DELETE removes the test post. The regression-net invariant — verified empirically by the evaluator via revert + rebuild + dispatch + restore — is that the spec must fail if the length-gate is reintroduced to `usePostSearch.ts`. This task closes the Phase 9 deliverable in the spec; the only other Phase 9 task is `ftc-9-review`.

## Template catalogue patterns referenced

The project-plan named `coding/general.md` as the generator template, but `coding/general.md` does not exist in the catalogue and the plan predates the introduction of `generator/playwright-spec-multi-layer.md`. The latter is the canonical template for independent multi-layer Playwright test specs whose body asserts a downstream side effect (REST readback, postMessage emission, on-disk write). The composition diagram's selection guidance for that template (lines 529–546) explicitly names "Round-trip specs where the assertion contract is 'load → edit → save → reload → diff against original'" and "Specs whose stated guarantee is a side effect outside the rendered HTML — filesystem writes, DB inserts, REST-meta updates, message-queue publishes" — this spec's Layer 2 REST readback fits the second category byte-for-byte.

The prompt adapts the multi-layer template with two Phase 9-specific additions: (1) a **Regression-Net Invariant** section spelling out the single-chain shape and how the assertions must depend on the empty-search code path (no `.fill()` on the search input before Layer 1), and (2) a **Predecessor Output (ftc-7-1)** section that briefs the hook fix's file:line references at runtime rather than hardcoding them into the prompt — this is the cross-source-schema-parity-via-predecessor-read pattern from the lessons index applied at task-creation time.

The evaluator prompt adapts `evaluator/prompt.md` by adopting the Playwright-Dispatch Variant (spot-check flavour, 120s budget, `--project=spot-check-premium`, `--output=test-results/premium`), keeping the full TypeScript mechanical-check suite, stripping the PHP `make test` gate (no PHP changes), and adding a **Regression-Net Invariant Verification** phase that exercises the asset-hash transition discipline from `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — capture baseline hash → revert → rebuild → confirm new hash → re-dispatch → observe FAIL → restore → rebuild → confirm baseline hash → re-dispatch → observe PASS. The Cross-Spec Helper Divergence Audit applies because the spec defines REST helpers that may overlap with the two existing spot-checks.

The documentation prompt adapts `documentation/standard.md` with commit type pinned to `test` (pure spec authoring, no production-code changes), no diagram updates expected, and an Assumption Validation Log audit step that explicitly notes Phase 9 produces no new A-row evidence (A1 + A2 are Confirmed in Phase 7).

## Validations rationale

The task's validations array is `[type-check, lint, test, build, browser]`, matching the global `tasks/index.yaml` entry. Each is justified:

- **type-check** — the spec is a `.ts` file under `tests/e2e/`. Configured at `npm run type-check`; the project's tsconfig includes tests in its coverage.
- **lint** — ESLint is configured for the project (per `commands.json`); the spec must pass `npm run lint`.
- **test** — Vitest runs unit tests; the spec file itself is a Playwright spec, not a Vitest test, but the global `npm run test --` is included so the suite remains green (no regressions introduced by transitive imports). The project's Vitest config excludes `tests/e2e/` from its discovery, so the spec's existence does not trigger Vitest runs.
- **build** — `npm run build` (premium profile) confirms the bundle compiles cleanly. Although this task does not edit `.ts`/`.tsx` sources, the bundle-freshness check in the evaluator's Playwright-Dispatch Variant depends on a recent build artefact.
- **browser** — the spec deliverable IS a Playwright spec. Per `commands.json`'s `validation` block, this maps to the Playwright dispatch under the `browser` validation type.

`php-test` is omitted (no PHP changes); `lint-config` and `lint-config-field-types` are omitted (no YAML config changes).

## Prompt design choices

The generator prompt is optimised for an agent that (a) understands the multi-layer Playwright shape conceptually but needs a sharp regression-net framing, (b) must NOT re-derive Phase 7's hook fix from memory (line numbers drift; the file IS the authoritative source), and (c) must avoid the canonical "wrong tool" failure mode — burning iterations on Playwright fixture mechanics when the validation surface looks like a live-user repro.

Three context files are placed in the task folder:

- `generator/predecessor-output.md` — verbatim file:line refs for ftc-7-1's hook fix, the SearchCombobox `data-testid` selectors, the existing fixture entries the spec consumes, and a cross-source schema parity count expectations table. The agent reads this once to understand the regression target, then reads the actual source at runtime for byte-current details. Without this static context, the agent's first instinct is to grep + read + paraphrase, which is slower and lossier.
- `generator/spec-patterns.md` — distilled excerpts from the two existing spot-check specs (clipboard-free, live-preview-premium): page.request + nonce extraction, REST POST + REST GET + REST DELETE patterns, the `Spot Check Post ${Date.now()}` timestamp convention, the `wpApiSettings.nonce` discipline. Full spot-check files are referenced for runtime read; this static context is the load-bearing distillation that prevents re-derivation.

The generator prompt itself emphasises eight sections — Deliverable, Predecessor Output, Multi-Layer Shape, Regression-Net Invariant + Reachability Pre-Flight, Fixture-Isolation, page.request + Nonce, apiFetch Rejection-Shape, Cross-Source Schema Parity — plus Bundle Rebuild and Live-vs-Synthetic Pre-Check. This layering mirrors the template's adaptation discipline: the inherited Multi-Layer Assertion Shape + Independent-Spec Discipline + Carry-forward Reality Check stay; Phase 9-specific Regression-Net Invariant layers on top.

The evaluator prompt is optimised for an evaluator who has not run a Playwright dispatch before in this project — every step that requires a specific container name, project name, or command is named verbatim (`wce_premium_php_cli`, `--project=spot-check-premium`, `--output=test-results/premium`, the `wp-component-editor-pro/dist/assets/main-*.js` hash check). The Phase 2 regression-net invariant verification is the single most novel piece: it is the load-bearing evidence that the spec works as designed, and a generic Playwright dispatch alone is not sufficient — the empirical revert + rebuild + observe cycle is required.

The documentation prompt is minimally adapted from the standard template — the only domain-specific notes are the lessons-applied list (5 lessons), the Phase 9-specific Assumption Log audit guidance (walk the table; no updates expected), and the commit type pinned to `test` with a worked example.

## Concerns and risks

The two-fold risk in this task is:

1. **The Layer 1 locator pattern may need adaptation at runtime.** The SearchCombobox renders the option list inside a Radix-portalled popover; the exact `getByRole('option', …)` or alternative locator depends on SearchCombobox's render output, which the agent reads at runtime. The prompt names this as an adaptation point and points at the component source for the read. If the locator pattern doesn't resolve cleanly, the agent has freedom to use `page.locator` with a CSS selector or `page.getByText` — but the load-bearing assertion is "newly-created post visible in the dropdown surface", not a specific role. This is the most likely source of an iter-1 → iter-2 cycle.

2. **The regression-net invariant verification depends on the evaluator's discipline.** If the evaluator skips the temporary-revert step or doesn't capture the asset-hash transitions, the spec could be CAUGHT (passing) for the wrong reason — e.g., it might pass against both the fix-intact AND fix-reverted bundle if the assertion shape is too lenient. The evaluator prompt names the three asset hashes explicitly and requires recording them in the handoff; the human review can verify the discipline held by reading the evaluator handoff at phase-review time.

A third minor risk: the spec creates posts via REST POST against `wce_e2e_test`. If the existing mu-plugin (or fixture registration mechanism) doesn't expose REST POST capability for `wce_e2e_test`, the spec will fail at the POST step. The premium live-preview spec already creates `wce_e2e_test` posts via REST POST (lines 65–93), so this is a low risk — but if it surfaces, it's a precondition gap to escalate, not a task-internal failure.

The validation coverage feels appropriate: the spec IS its own validation surface (the Playwright dispatch validates the deliverable directly), and the mechanical checks catch the transitive-import regressions. No qualitative coverage gap is apparent.
