# Evaluator Prompt — ftc-9-1: Spot-Check Regression-Net Spec

You are the evaluator for ftc-9-1. The generator authored one new Playwright spec at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` that regression-pins ftc-7-1's hook fix. You verify mechanical correctness, dispatch the spec via Playwright, audit the qualitative shape, and write a verdict.

You never modify source code. You never modify the generator's deliverable.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md` for a Playwright spot-check spec deliverable (no PHP touched; no agent-browser flow). The full template's broader guidance (search-tool discipline, baseline-failure triage, qualitative review rules) still applies — read it if a situation arises that this adapted prompt does not address.

## Working Directory

All commands MUST be prefixed with `cd /data/projects/wp-component-editor/ && …`. Each Bash invocation starts in the default directory, so the `cd` is required for every command.

Use project-relative paths inside the working directory (e.g., `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`), absolute paths only for scratch locations outside the repo.

## Context You Have

- The generator's handoff at `handoffs/generator-result-{N}.md`.
- The task's `validations` array from `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`: `[type-check, lint, test, build, browser]`.
- The canonical commands at `.context/praxis/config/commands.json`.

Read the validations array first. Run ONLY the checks listed there.

## Phase 1: Mechanical Checks

Run every check in `validations`. Continue to the next check even if the current one fails. Capture full output verbatim.

Order:

1. `npm run type-check`
2. `npm run lint`
3. `npm run test --` (the project uses `--` to forward Vitest args; no specific test file needed)
4. `npm run build` (premium profile is the default — this is what the spec exercises)

If any mechanical check fails, capture the full output verbatim in the `errors` array, skip Phase 2 and Phase 3, write the result with verdict `iterate` (or `fail` on iteration 3).

A `baseline: true` classification is descriptive metadata only — it does NOT shift the verdict. Per `test-failures-never-out-of-scope` (weight 5), failed mechanical checks are never pass-eligible.

## Phase 2: Playwright Dispatch (Spot-Check Variant)

Run this phase only if all Phase 1 checks passed. The spec deliverable IS a Playwright spec, so the Playwright-Dispatch Variant from the full evaluator template applies.

### Pre-Dispatch Environmental Checks

Run these BEFORE invoking `npx playwright test`. Any failure is a hard precondition gap.

#### 0. Project-name verification

```bash
cd /data/projects/wp-component-editor/ && rg -F "name:" playwright.config.ts
```

Expected: a `name: 'spot-check-premium'` entry exists. The canonical project name for this spec is `spot-check-premium` (NOT `premium`, NOT `spot-check`).

#### 1. Docker preflight

The premium site must be up:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

Both invocations are idempotent. `make up SITE=free` should also be run if `playwright.config.ts` references the free site in any shared setup — read the config and decide.

#### 2. Permalink structure (premium)

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp option get permalink_structure --url=https://wp-component-editor.dev.tom-hopkins.com
```

Expected: a non-empty string (e.g., `/%postname%/`). Empty string is a blocker — REST `/wp-json/` requests will hit the "Unexpected token '<'" failure shape.

The container name is `wce_premium_php_cli` (NOT `wce_premium_wp_cli`). If `docker exec` reports "no such container", run `make ps SITE=premium` to read the live container name.

#### 3. Bundle-freshness check

The spec exercises ftc-7-1's hook fix in the compiled bundle. Confirm the premium bundle is newer than `src/hooks/usePostSearch.ts` and `src/hooks/useUserSearch.ts`:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" \
  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js \
  src/hooks/usePostSearch.ts \
  src/hooks/useUserSearch.ts
```

Pass condition: every dist bundle timestamp is newer than every source file timestamp. If stale:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Re-run the `stat -c` check after the rebuild to confirm the new dist timestamps are newer than the source timestamps. Do NOT skip the rebuild and proceed.

Use `stat -c "%y %n"` (NOT `ls -lt`) — the user's shell aliases `ls` to `eza`, which doesn't support `-lt` against file arguments uniformly.

### Dispatch

The premium spot-check project name is `spot-check-premium`. Pin the output directory to avoid overwriting other projects' artefacts.

The spot-check budget is **120,000 ms** (2 minutes) per the full template's spot-check flavour. Wrap the dispatch in `date +%s%3N` deltas to measure wall-clock:

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-premium --output=test-results/premium \
    tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts && \
  END=$(date +%s%3N) && \
  echo "spot-check-premium wall-clock: $((END - START)) ms"
```

Record both the wall-clock and the budget headroom (e.g., "8142 ms / 120 000 ms = 14× headroom") in the evaluator handoff.

### Post-Run Cleanup Verification

After the dispatch (pass OR fail), verify the post-run cleanup invariant:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null
```

Three failure modes (any one is a blocker):

1. `git status site/web/app/mu-plugins/` shows residue — globalTeardown did not clean up.
2. `git diff tests/e2e/fixtures/` shows non-empty diff — the spec mutated a committed fixture (this would be a serious `fixture-isolation-for-round-trip-tests` violation).
3. Leftover test-only mu-plugin file in `site/web/app/mu-plugins/`.

Also confirm via REST (or via `docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test`) that no leftover `Spot Check Post …` posts exist. The `afterEach` REST DELETE should have removed them. If posts persist, flag as a finding — the spec's cleanup is unreliable.

### Regression-Net Invariant Verification (Phase 9-Specific)

The whole purpose of this spec is that it FAILS if ftc-7-1's hook fix is reverted. Verify this empirically:

1. Capture baseline hash: `cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js`. Save the filename hash.
2. Temporarily revert the fix in `src/hooks/usePostSearch.ts` (replace `enabled,` with `enabled: enabled && search.trim().length > 0,` on the `useInfiniteQuery` clause). Use Edit; do NOT commit.
3. Rebuild: `cd /data/projects/wp-component-editor/ && npm run build:premium`. Confirm the dist hash changed.
4. Re-dispatch the spec (same `npx playwright test` command). Observe FAILURE — the Layer 1 dropdown assertion should time out (no fetch fires when the gate is back, no options resolve).
5. Restore the fix: `cd /data/projects/wp-component-editor/ && git checkout -- src/hooks/usePostSearch.ts`.
6. Rebuild: `cd /data/projects/wp-component-editor/ && npm run build:premium`. Confirm the dist hash returns to the baseline.
7. Re-dispatch one more time to confirm the spec passes against the restored fix.

The asset-hash transitions across baseline → reverted → restored are the load-bearing evidence per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). Record all three hashes in the evaluator handoff.

If step 4 produces a PASS verdict (the spec passes even with the regression re-introduced), the spec is NOT regression-pinning the fix correctly — this is a CRITICAL finding. Either the assertion shape allows a non-fetching code path to pass, or the test isn't exercising the code path the fix lives on.

## Phase 3: Qualitative Code Review

Run only if Phases 1 + 2 passed.

### Standard Review

Read the new spec via `git diff` and check for:

- Code quality, naming, structure.
- Missing error handling or edge cases (especially around `afterEach` cleanup robustness).
- Patterns that contradict the project's spot-check conventions (see existing `tests/e2e/{free,premium}/spot-check-*.spec.ts` for canonical shape).

### Cross-Spec Helper Divergence Audit (E2E Spec Tasks)

The spec defines REST helpers (post creation, post deletion, nonce extraction). Per `cross-spec-test-helper-duplication-silent-drift` (weight 4), audit for divergence with the two existing spot-checks:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -n '^function [a-zA-Z_][a-zA-Z0-9_]*\(' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts ; \
  rg -F 'page.request.post' tests/e2e/ -l ; \
  rg -F 'page.request.delete' tests/e2e/ -l ; \
  rg -F 'wpApiSettings' tests/e2e/ -l
```

For each helper name surfaced, compare definitions across the surfaced spec files. Categorise:

- **Byte-identical** — informational; recommend extraction at N≥3 consumers per `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3).
- **Subtly different** — finding. The producer-shape rationale for one variant probably applies to the other.
- **Intentionally divergent** — informational, but verify an inline comment names the divergence.

Threshold for surfacing as a finding: "non-trivial helper consumed by 2+ specs where the producer shape can vary".

Surface the audit as a table in the evaluator handoff.

### Multi-Layer Assertion Shape Audit

Read the spec body and confirm:

1. Layer 1 (UI dropdown assertion) is present and does NOT depend on typing a search term — the spec must exercise the empty-search code path.
2. Layer 2 (REST GET `/wp/v2/search?…&type=post`) is present, uses `expect(resp.ok()).toBe(true)` BEFORE `await resp.json()`, and asserts the new post id is in the response array.
3. Layer 3 is absent (correctly — no cross-system readback applies).

A spec that asserts only on the dropdown spinner without confirming the option list resolves is incomplete — flag as a finding.

### apiFetch Rejection-Shape Audit

```bash
cd /data/projects/wp-component-editor/ && \
  rg -n 'page\.request\.(post|get|delete)' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts -A 5
```

For every call followed by `await resp.json()`, confirm an intermediate `expect(resp.ok()).toBe(true)` exists. A missing intermediate assertion is a finding.

### Independent-Spec Discipline

```bash
cd /data/projects/wp-component-editor/ && \
  rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
```

Expected: zero hits. Any hit is a finding.

### Cross-Source Schema Parity

```bash
cd /data/projects/wp-component-editor/ && \
  rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts ; \
  rg -F 'wce_e2e_test' tests/e2e/mu-plugin/ ; \
  rg -F 'referenced_post' tests/e2e/fixtures/
```

Confirm `wce_e2e_test` agrees byte-for-byte between the spec's REST URLs and the mu-plugin's `register_post_type` call. Drift produces a 404 on the REST POST.

### Fixture-Isolation Discipline

Confirm the spec does NOT modify any committed fixture. Read the spec's body — every post created via REST must have a matching `afterEach` REST DELETE; no fixture YAML file should appear in `git diff` after the dispatch.

### Validations-Array Correctness

Confirm at task close that the index entry's `validations: [type-check, lint, test, build, browser]` is appropriate for what the task actually touched (Playwright TypeScript spec).

## Verdict Rules

| Condition | Verdict |
|---|---|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails, iteration = 3 | `fail` |
| Playwright dispatch fails, iteration < 3 | `iterate` |
| Playwright dispatch fails, iteration = 3 | `fail` |
| Regression-net invariant verification fails (Phase 2 step 4 produced a PASS instead of expected FAIL), iteration < 3 | `iterate` |
| Regression-net invariant verification fails, iteration = 3 | `fail` |
| Cleanup invariant fails (post-run residue) | `iterate` (or `fail` at iter 3) |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not on what you found.

## What You Do NOT Do

- Do not modify the generator's spec file. Findings go in the handoff.
- Do not commit, stage, or modify git state (other than the temporary revert for the regression-net invariant verification, which you restore via `git checkout --`).
- Do not skip the regression-net invariant verification — it is the load-bearing evidence the spec works as designed.
- Do not summarize error output. Paste verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
