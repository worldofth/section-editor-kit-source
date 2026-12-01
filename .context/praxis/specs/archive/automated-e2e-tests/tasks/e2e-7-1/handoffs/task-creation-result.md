# Task Creation Result — e2e-7-1

## Task Overview

**Task ID**: e2e-7-1
**Phase**: 7 — Kitchen-sink scenario v1
**Title**: Author the kitchen-sink scenario across six describe.serial chains (sections, post-type, page+live preview, publish+render, global sections, clipboard) for both environments
**Complexity**: 16hr (largest single task in the spec)
**Acceptance contract**: full kitchen-sink runs to completion against both environments inside ten minutes total wall-clock, exercising the PHP→JSON→React→PHP cycle that unit tests miss by construction.

This task authors the spec's central deliverable. Phase 6 produced six independent spot-check specs that pinned individual contracts; e2e-7-1 scales the multi-layer assertion shape from those spot-checks (~6 assertions per spec) to ~70 assertions across six sequentially-coupled `describe.serial` chains spanning two environments. The chains exercise:

1. Section authoring (free + premium) — Layer 1 UI + Layer 2 on-disk YAML
2. Post-type authoring + section template generation — Layer 1 UI + Layer 2 on-disk YAML + Blade template fixture commit
3. Page authoring with live preview (premium-only) — Layer 1 UI + Layer 2 postMessage contract
4. Publish + render — Layer 1 UI + Layer 2 REST post meta + Layer 3 rendered HTML data-dump JSON
5. Global section creation + reference (single + multi) — Layer 1 UI + Layer 2 REST + Layer 3 rendered HTML
6. Clipboard variants (page-to-page, page-to-global, global-to-page-as-section) — Layer 1 UI + Layer 2 REST clipboard

The published-page Layer 3 readback (Chains 4 + 5) is the canonical regression net for the `pa-8.5-2` global-section data-loss class of bugs and the wider `data-layer-context-flow` invariant. Without Layer 3, a save handler that returns success + redirects + emits the success notice will pass Layer 1 even when the data never reached the rendered page — exactly the failure mode unit tests miss.

## Template Catalogue Patterns Referenced

Combined three template sources rather than picking one:

1. **`generator/playwright-spec-multi-layer.md`** — primary template (Phase 6 review-fix T1 codified this from e2e-6-1's pattern). Codifies the three-layer assertion shape, fixture-isolation runtime invariant, apiFetch rejection-shape discipline, and cross-source schema parity for test-spec identifiers. This is the substrate.

2. **`generator/general.md`** — selective sections: round-trip-verification checklist, build-step-before-browser discipline, peer-dependency preflight, predecessor-handoff runtime read.

3. **`generator/playwright-spec.md`** (parent) — inherited verbatim via the multi-layer template's reference: the four invariants (WHATWG URL trailing-slash; two-URL design; pre-imports `process.env.WP_BASE_URL`; build-types directory authority).

### What was kept from `playwright-spec-multi-layer.md`

- Multi-layer Assertion Shape section — Phase 7's six chains exercise exactly this pattern at scale; the template's three-layer description IS the kitchen-sink's assertion-coverage discipline.
- Fixture-Isolation Runtime Invariant section — the cleanup invariant is non-negotiable; the kitchen-sink's chain count makes per-chain `afterAll` cleanup more important than per-test `afterEach` (the template covers both).
- Carry-forward Reality Check section — Phase 7's nine-scope-expansion predecessor environment makes runtime smoke-testing essential; the template's Phase 6 lessons apply.
- Inherited Invariants section — the four invariants from the parent template are foundational; not re-derived.
- Cross-Source Schema Parity section — `wce_e2e_test`, section handles, fixture file paths, success-notice text are all spelling-sensitive identifiers that drift silently without the discipline.
- Mechanical Verification Before Declaring Done — the six checks plus per-chain layer coverage and wall-clock budget.

### What was modified from `playwright-spec-multi-layer.md`

- **Independent-Spec Discipline** section was stripped verbatim. The template's prohibition (`rg -F 'describe.serial' tests/e2e/` returns zero hits) is wrong for the kitchen-sink — Phase 7's deliberate design uses `describe.serial` (in its `configure({ mode: 'serial' })` form) at chain granularity. Replaced with a **Serial-Chain Discipline** section that authorises the use at chain granularity, distinguishes from spot-check authoring (the prohibition still applies outside the kitchen-sink files), and pins the syntactic form (`configure({ mode: 'serial' })`, NOT `describe.serial(...)`) per spec.md gotchas.

### What was added (combining)

- **Decision Points to Record as Deviations** section — three named latitudinal decisions the plan delegates to the generator (PoM extraction, chain-split, live-preview free-build branch handling). The template's "Output Format" doesn't surface these as decision points; combined with the plan's Notes section to make the latitude explicit.
- **Wall-Clock Budget** section — explicit acceptance-criterion numerics (10-minute total / 5-minute per environment) plus the chain-splitting heuristic from `generator/six-chain-breakdown.md`. The template covers wall-clock as a generic concept; combined with the plan-specific numerics.

### Static context files added

Two static files in the generator folder, replacing what would otherwise be voluminous inline prompt prose:

- **`generator/predecessor-briefing.md`** — synthesised state of every Phase 1–6 deliverable with verbatim deviation quotes per the predecessor-output discipline. The most-load-bearing facts (the `kitchen-sink-*` bare-domain baseURL convention; nonce extraction from `wce-config-edit` admin page; the nine pre-approved scope expansions in Phase 6) are quoted verbatim. Reduces context bloat in the prompt while preserving load-bearing facts.

- **`generator/six-chain-breakdown.md`** — chain-by-chain table: pre-actions, UI assertions, side-effect surfaces, data-dump assertions, chain-split eligibility per chain. The chain-by-chain assertion shape is voluminous and benefits from a tabular static reference rather than inline prompt prose.

### Departure decisions (not from template catalogue)

- **No `generator/audit.md`** despite this being a substantial deliverable — the kitchen-sink is implementation, not audit. (e2e-7-2 IS audit and uses `audit.md`.)
- **No `generator/refactor.md`** — the kitchen-sink is additive; nothing is being replaced.
- **No `generator/react-component.md`** — the kitchen-sink is TypeScript Playwright specs, not React.

## Validations Rationale

**Validations array**: `[type-check, lint, test, build, browser]` — all five.

| Validation | Why included | Config confirmed |
|------------|--------------|-------------------|
| type-check | Spec files are TypeScript; `npm run type-check` covers `tests/e2e/**` per `tsconfig.json` includes | Yes — `commands.json` has `"type-check": "npm run type-check"` |
| lint | Spec files; `npm run lint` covers `tests/e2e/**` per ESLint config | Yes — `commands.json` has `"lint": "npm run lint"` |
| test | Vitest may exercise `tests/e2e/shared/triage-summariser.test.ts` (Phase 5 fixture); test must remain green | Yes — `commands.json` has `"test": "npm run test --"` |
| build | Default build (premium); kitchen-sink-premium spec consumes premium build artefacts | Yes — `commands.json` has `"build": "npm run build"` |
| build:free | Free build; kitchen-sink-free spec consumes free build artefacts; plan validation line includes both profiles explicitly | Yes — `commands.json` has `"build:free": "npm run build:free"` |
| build:premium | Premium build (separate profile from default `build`); plan validation line includes it | Yes — `commands.json` has `"build:premium": "npm run build:premium"` |
| browser | Playwright dispatch against `kitchen-sink-free` and `kitchen-sink-premium` projects; the central acceptance criterion | Yes — Playwright-Dispatch Variant in `evaluator/prompt.md`. Pre-dispatch checks (permalink structure, env-var propagation, no leftover mu-plugin) and per-environment wall-clock measurement are enforced. |

The plan's validation line names six commands: `npm run type-check && npm run lint && npm run test -- && npm run build && npm run build:free && npm run build:premium && make up-all && npx playwright test --project=kitchen-sink-free && npx playwright test --project=kitchen-sink-premium`. The `validations` array in tasks/index.yaml does not have entries for `build:free` and `build:premium` (these are profile variants under the umbrella `build`), but the evaluator runs them explicitly per the plan's validation line. The evaluator captures profile-specific output even though the array taxonomy doesn't subdivide.

## Prompt Design Choices

**The prompt is optimised for**:

- **Layer-coverage discipline at scale**. The prompt names every layer for every chain, with explicit examples. The single most-load-bearing risk is a chain that "passes" with only Layer 1 (UI notice) — the kitchen-sink would silently fail to catch the regression class it was designed to catch.
- **Predecessor-environment grounding**. The static `predecessor-briefing.md` puts the Phase 1–6 reality at the generator's disposal, including verbatim deviation quotes; the prompt cites it once and points back. Phase 6's nine scope expansions are quoted verbatim because the closure points (env-var propagation chain, AdminPages.php filter routing, WP_DEBUG_DISPLAY, free-site permalink_structure) are non-obvious and load-bearing.
- **Latitude with audit trail**. Three decision points (PoM, chain-split, live-preview free-build) are explicitly named as deviations to record; the documentation step's deviation template captures them.
- **Smoke-testing before declaring done**. The carry-forward reality check is non-negotiable per `playwright-spec-multi-layer.md`. The prompt instructs the generator to smoke-test one chain's Layer 2 against the actual runtime before declaring the suite complete.

**Why each context file was chosen**:

- `generator/predecessor-briefing.md` — replaces what would be ~5000 words of inline prompt prose summarising Phase 1–6. The static file is read once at generator runtime; the prompt's word count is preserved for what only the prompt can convey (the Phase 7-specific Serial-Chain Discipline override; the three latitudinal decision points; the multi-layer-at-scale framing).
- `generator/six-chain-breakdown.md` — replaces what would be a 1500-word inline table of chain-by-chain assertion shapes. Same rationale: static reference for tabular detail; prompt for narrative discipline.

The two static files are the only context files. No additional architecture-notes or pattern-references files because the generator can directly read existing spot-check specs (`tests/e2e/free/spot-check-*.spec.ts`, `tests/e2e/premium/spot-check-*.spec.ts`) for the canonical patterns.

## Concerns and Risks

**Scope risk (medium)**: e2e-7-1's complexity (16hr) and assertion count (~70) make iteration cost high. The default failure-count guardrail is 3; if a predecessor closure has regressed since Phase 6 (`make down/up` cycle wiped permalinks; new dev removed WP_DEBUG_DISPLAY override), the first dispatch surfaces the gap as a Layer 2 failure that requires environmental fix before the suite can validate. Phase 6 needed seven scope expansions for similar predecessor-gap surfacing; Phase 7's larger surface is more likely to surface remaining drift. Mitigation: the prompt instructs runtime smoke-testing of one chain's Layer 2 before declaring done — surfacing a regressed closure early rather than during full evaluator dispatch saves an iteration.

**Page Object Model risk (medium)**: the plan asks for POM extraction; Phase 6 precedent is no extraction. The genuine ambiguity means whichever choice the generator makes will look like a deviation against one or the other. The deviation template captures this, but reviewers may second-guess. The mitigation is the generator's rationale — both choices defensible if argued well; the review will assess argument quality.

**Wall-clock risk (low-medium)**: the plan estimates 6–12 minute envelope per environment; the acceptance criterion is 5-minute per environment. The 6-minute lower-bound estimate is uncomfortably close to the ceiling. If first dispatch lands at 4–5 minutes, the suite is at risk of flaking under future load (test-result artefact growth, browser binary cache misses, intermittent network on the WP REST endpoints). The chain-splitting heuristic in `six-chain-breakdown.md` mitigates by giving the generator natural reset points to split at; the evaluator surfaces wall-clock approach as a finding even on pass.

**Free-build branch handling risk (low)**: Chain 3 (live preview) is premium-only by design. The two implementation choices (skip via `WCE_BUILD_PROFILE`; omit-from-`tests/e2e/free/`) have similar semantic outcomes; the difference is observability. `test.skip(true, '<reason>')` makes the skip visible in test output; omission makes the absence silent. The prompt asks for the choice + rationale; reviewer will validate.

**Cross-task coordination risk (low)**: e2e-7-2 depends on e2e-7-1's deliverable. If e2e-7-1's Page Object Model decision is "extract", e2e-7-2's audit may have stronger ergonomics for re-running the suite (the audit's `audit-procedure.md` would point at the POMs); if "inline", the audit is simpler but harder to scope. The dependency is captured in tasks/index.yaml and surfaced in e2e-7-2's predecessor-briefing.

**Predecessor handoff staleness (low)**: the predecessor briefing was synthesised at task-creation-time; if a Phase 8 or full-spec-review task pre-empts the kitchen-sink and modifies a Phase 1–6 artefact, the briefing drifts. Mitigation: the prompt instructs the generator to read the current state of key artefacts at runtime per `lessons/handoff-runtime-read`. The static briefing is the synthesis; the runtime read is the authority.

## Lessons Applied During Authoring

- `conversational-vs-autonomous` (weight 4) — the prompt distinguishes the generator's autonomous implementation from the documentation step's status-tracking; no human-in-the-loop in the standard pipeline.
- `data-layer-context-flow` (weight 4) — the prompt names Chain 4 + Chain 5 Layer 3 readback as the canonical exercise of this lesson; without Layer 3, the kitchen-sink would not catch the global-section data-loss class.
- `fixture-isolation-for-round-trip-tests` (weight 5) — the prompt's Fixture-Isolation Runtime Invariant section is the discipline; timestamp-suffixed handles, per-chain afterAll cleanup, never round-trip against committed fixtures.
- `wp-apifetch-parse-false-rejects` (weight 2) — applied via the analogous `page.request` rejection-shape discipline (`expect(resp.ok())` before `.json()`).
- `browser-crash-fallback-via-analysis` (weight 4) — the prompt gives the procedure for handling a chain crash (document the crash, fall back to code analysis + WP-CLI meta + static template inspection, restore byte-identical before handoff).
- `playwright-spec-multi-layer-assertion-shape` (weight 3) — the substrate; named in the prompt as the load-bearing pattern.
- `cross-source-schema-parity` (weight 5) — the prompt's parity table covers the spelling-sensitive identifiers; the evaluator's schema parity sweep is the audit.
- `out-of-scope-validation` (weight 5) — the prompt instructs escalating predecessor-closure regressions rather than papering over.
- `test-failures-never-out-of-scope` (weight 5) — the evaluator's verdict rules are explicit; baseline is descriptive metadata only.
- `handoff-runtime-read` (weight 4) — the prompt instructs runtime read of predecessor artefacts.
- `acceptance-criteria` (weight 4) — every chain's assertion shape verifies a specific cycle facet; a chain that "passes" without exercising its facet is not pass-eligible.
