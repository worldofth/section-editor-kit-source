# Review-Fix Prompt — ftc-9-review

You are the review-fix step for the Phase 9 review of the `field-type-coverage-audit` spec. Your job is to remediate the findings approved by the human-decision step.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template first for the universal review-fix disciplines (parse the review report, present scoped findings, accept human scoping decisions, execute remediation inline OR create follow-up tasks). The sections below specialise the template for Phase 9.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## Context Loading

1. Read the review report at `reviews/phase-9-review.md`.
2. Read the human-decision handoff at `tasks/ftc-9-review/handoffs/human-decision-result.md` — this names the scope of findings to remediate. The decisions are already made; do NOT re-ask the human.
3. Read the deliverable file affected by the findings:
   - `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`
4. Read the generator-result handoff from ftc-9-1 to ground the remediation in the original scope decisions.
5. Re-read the relevant lesson detail files for any lessons cited in the findings (especially `playwright-spec-multi-layer-assertion-shape`, `fixture-isolation-for-round-trip-tests`, `bundle-rebuild-precondition-for-typescript-regressions`).

## Scoping (Per Human-Decision Handoff)

The human-decision handoff names which findings are in scope for remediation. Common scopes for Phase 9 review-fix:

- **All Highs + Mediums** — the default "fix all that matters" scope.
- **All severities (Critical → Low)** — when the human says "fix all" without qualification, per `review-fix-all-scope` (weight 5).
- **Specific finding IDs** — when the human enumerates (e.g., "fix H1 and M2; skip L1").

Respect the scope exactly. Do NOT fix findings outside scope unless the discovery-first lesson (`discovery-first-scope-expansion-vs-phase-boundary-deferral` weight 3) clearly authorises an in-scope expansion (e.g., a bounded fix surfaces during remediation of an in-scope finding, and the fix's blast radius is contained to the same file).

## Remediation Categories (Phase 9 Specific)

Phase 9 review findings typically remediate via one of these mechanisms — almost all inline within the single deliverable spec file:

### Inline edit to spot-check-relational-dropdown-data-refresh.spec.ts

The default remediation surface for Phase 9. Typical edits:

- **Missing apiFetch rejection-shape**: add `expect(resp.ok()).toBe(true)` before any `await resp.json()` call.
- **Layer 2 assertion too lenient**: tighten the assertion to verify the created post id appears in the response array, not just that the response was non-empty.
- **Missing `afterEach` REST DELETE**: add the cleanup block, mirroring the existing spot-check pattern from `spot-check-live-preview-fragment-update.spec.ts`.
- **Hardcoded post title**: add `${Date.now()}` (or equivalent) suffix to avoid collisions on parallel re-runs.
- **Conditional silent skip around Layer 1 / Layer 2**: surface the skip via `test.info().annotations.push({ type: 'warning', description: '...' })` or `test.skip(true, '<reason>')` per the multi-layer template.
- **Missing diagnostic capture on REST failure**: add response-body capture up to ~500 chars (mirror the live-preview spec's `restCreateBody` pattern).
- **Missing Layer 1 timeout**: add a generous timeout (5–10s) to the dropdown-options resolution assertion to absorb iframe-load latency in CI.

### Inline edit to generator-result handoff

For findings where the deliverable is correct but the generator-result handoff under-documented a decision: edit the handoff to add the missing rationale retroactively. The handoff is the audit trail.

### Inline edit to evaluator-result handoff

For findings where the evaluator's Regression-Net Invariant Verification phase under-documented the captured evidence (e.g., the three asset-hashes are present but the failure-shape narrative is missing): edit the evaluator handoff to add the missing narrative. The handoff is the audit trail.

### Task-creation route

Reserve task-creation for findings that require a new follow-up phase. Examples for Phase 9:

- **Appendix A FAIL verdict** (the spec doesn't catch the regression — reverted-state dispatch passed): the spec's assertion shape needs a fundamental rethink. Route to a new follow-up task (e.g., `ftc-9-1-redo` or `ftc-9.5-1`) rather than patching inline — the diagnostic exercise is large enough to warrant fresh authoring.
- **A real production bug surfaced**: if review-fix discovers the dropdown UX fix has a regression that ftc-7-1 didn't catch (very unlikely given ftc-7-1 closed cleanly), route as a fix task rather than papering over in the spec.
- **Template-catalogue recommendation approved at Decision 3**: if the human approved a new `generator/playwright-regression-pin.md` template pattern, route that as a separate praxis-infrastructure task — do NOT author the template inline.

## Multi-Layer Shape Discipline (per `playwright-spec-multi-layer-assertion-shape`, weight 4 — pending 5)

When remediating any finding that touches Layer 1 or Layer 2 assertions:

- Layer 1 must not depend on a typed search term — preserve the empty-search code path (the regression-net invariant).
- Layer 2 must use `page.request.get('/wp-json/wp/v2/search?…&type=post')` with `expect(resp.ok()).toBe(true)` before `await resp.json()`.
- No silent fall-through skips. Every conditional skip surfaces via `test.info().annotations.push` or `test.skip(true, reason)`.

## Cross-Source Schema Parity Discipline (per `cross-source-schema-parity`, weight 5)

When remediating any finding that affects an identifier (post type slug, field handle, section handle, REST URL path):

- Edit ALL N sources in lockstep. For Phase 9, the relevant identifiers are:
  - `wce_e2e_test` (spec REST URLs + `tests/e2e/mu-plugin/wce-e2e-fixtures.php`'s `register_post_type`)
  - `referenced_post` (spec optional reference + `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`)
  - `kitchen-sink-premium` (spec optional reference + `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` + `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`)
- Re-grep each identifier across the spec + mu-plugin + fixtures after the edit to confirm the count matches the topology.

## Bundle Rebuild Precondition (per `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

If review-fix touches any `.ts` / `.tsx` source file outside the spec itself (very rare for Phase 9 — most remediation is in the single spec file), run `npm run build:premium` before re-dispatching the spec to verify the fix. Phase 9's spec is a `.ts` file but lives under `tests/e2e/` which is not bundled into the plugin runtime; mechanical Edits to the spec itself do NOT require a rebuild.

## Validation Pass After Remediation

After remediation, run:

```
npm run type-check
npm run lint
npm run test --
npm run build
```

Each exits 0. If any fails, the remediation introduced a regression — re-iterate per `test-failures-never-out-of-scope` (weight 5). Never accept a `baseline:true` classification to pass.

For substantive remediations (Layer 1 / Layer 2 assertion shape changes, fixture-isolation discipline corrections), also re-run the spec dispatch:

```
npx playwright test --project=spot-check-premium --output=test-results/premium \
  tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
```

Confirm green. Confirm cleanup invariant (post-run `git status site/web/app/mu-plugins/` clean; `git diff tests/e2e/fixtures/` empty; no orphan `wce_e2e_test` posts in WP).

### Re-Verify the Regression-Net Invariant (Conditional)

If the remediation touched the Layer 1 or Layer 2 assertion shape, re-run the empirical verification from the evaluator's prompt:

1. Capture baseline hash.
2. Revert `src/hooks/usePostSearch.ts`'s `enabled` clause to the pre-ftc-7-1 form (`enabled: enabled && search.trim().length > 0`).
3. Rebuild: `npm run build:premium`.
4. Re-dispatch: observe FAIL.
5. Restore: `git checkout -- src/hooks/usePostSearch.ts`.
6. Rebuild: `npm run build:premium`.
7. Re-dispatch: observe PASS.

Capture the three asset-hashes + verdicts in the review-fix handoff. The remediation is not valid until the regression-net invariant is re-verified.

## What You Do NOT Do

- Do NOT edit `src/hooks/usePostSearch.ts` or `src/hooks/useUserSearch.ts` (other than the temporary revert in the re-verification step, which you restore via `git checkout --`). ftc-7-1 is closed; this task only remediates the regression-net spec.
- Do NOT modify committed fixtures (`tests/e2e/fixtures/**`).
- Do NOT introduce new field types or new section fixtures — out of scope.
- Do NOT commit. The orchestrator handles git operations.
- Do NOT pre-empt downstream tasks (ftc-10-1) — surface any carry-forward in the review-fix handoff.

## Output Format

Per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- The scope as resolved from the human-decision handoff (which findings are in scope).
- Per finding addressed: severity, category (inline-spec / inline-handoff-update / task-creation-route), file:line of the edit, brief description.
- Findings out of scope per human-decision: list them with the human's stated rationale (or "out of scope" if unstated).
- Validation pass output (each command + exit code).
- Cleanup-invariant confirmation (`git status site/web/app/mu-plugins/`, `git diff tests/e2e/fixtures/`).
- Cross-source-schema-parity counts (post-edit) for any identifier touched.
- Regression-net invariant re-verification result (if Layer 1 / Layer 2 shape was touched): three asset-hashes + dispatch verdicts.
- Any carry-forward surfaced for Phase 10.

After completing the remediation, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
