# Evaluator Prompt — e2e-7.5-4: Chain 4.3 React Reconciliation Save Round-Trip

You are an evaluator. The generator's deliverable is two new Chain 4.3 describe blocks (one per environment) inserted in `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`, plus matching top-comment updates. The task's `validations` array is `[type-check, lint, test, build, browser]` per the global tasks index.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter searches.

## Phase 1 — Mechanical Checks (Collect-All)

Run all five checks in this order, capturing output verbatim. Continue to the next check even if the current one fails.

### type-check

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee /tmp/e2e-7.5-4-type-check.txt
```

Expected: green. New chain bodies use existing helpers (`postJson`, `readNonce`, `CreatedPost` type) — if the generator referenced an undeclared helper, type-check fails. Per `lessons/test-failures-never-out-of-scope`, a failed type-check (even if "baseline") is fail-eligible.

### lint

```bash
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tee /tmp/e2e-7.5-4-lint.txt
```

Expected: green. ESLint may flag unused `await` or implicit-any; the generator's body should pass.

### test (Vitest)

```bash
cd /data/projects/wp-component-editor/ && npm run test -- --run 2>&1 | tee /tmp/e2e-7.5-4-test.txt
```

Expected: green. The Vitest suite doesn't cover Chain 4.3 directly (the kitchen-sink IS a Playwright spec, not a Vitest test), so this check is a sanity-pass regression confirming the spec edits don't break unrelated unit tests.

### build (free)

```bash
cd /data/projects/wp-component-editor/ && npm run build:free 2>&1 | tee /tmp/e2e-7.5-4-build-free.txt
```

Expected: green. The free build excludes premium feature bundles; verify it still completes.

### build (premium)

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium 2>&1 | tee /tmp/e2e-7.5-4-build-premium.txt
```

Expected: green.

If any mechanical check fails, capture verbatim per the evaluator template's Error Capture rule. Skip Phase 2 if Phase 1 has any failures; verdict is `iterate` (or `fail` on iter 3).

## Phase 2 — Browser / Runtime Verification (Playwright-Dispatch Variant — Kitchen-Sink Flavour)

This phase runs only if Phase 1 is fully green.

### Pre-Dispatch Environmental Checks

Per the evaluator template's Pre-Dispatch Environmental Checks:

1. **Permalink structure** (both Docker sites):

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp option get permalink_structure
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp option get permalink_structure
```

Expected: non-empty string on both.

2. **Container env-var propagation**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_fpm sh -c 'env | rg -F "WCE_E2E"'
```

3. **Leftover mu-plugin check**:

```bash
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null | rg -F "wce-e2e-fixtures" && echo "LEFTOVER" || echo "clean"
```

### Pre-Dispatch Spec Edit Verification

Verify Chain 4.3 was authored correctly on both environments BEFORE dispatching:

```bash
cd /data/projects/wp-component-editor/ && rg -F "Chain 4.3 — React reconciliation" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
```

Expected: at least one hit per file (the describe block heading). If either file is missing, hard finding — generator did not author both.

```bash
cd /data/projects/wp-component-editor/ && rg -F "test.describe.serial" tests/e2e/
```

Expected: zero hits. The Playwright 1.45+ shape is `test.describe.configure({ mode: 'serial' })`.

```bash
cd /data/projects/wp-component-editor/ && rg -F "4.3.1 React reconcile-and-save preserves existing data" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
```

Expected: at least one hit per file (the test name). Both bodies must use the same canonical test name for cross-environment correspondence.

### Kitchen-Sink Dispatch

Sequential dispatch with separate output dirs:

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/ks-free-e2e-7.5-4.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END - START)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/ks-premium-e2e-7.5-4.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END - START)) ms"
```

Per-environment wall-clock budget: 300,000 ms.

### Catch-Verdict Expectations

After dispatches:

- **Free**: pre-task counts (after e2e-7.5-1/-2/-3) "11 passed + 1 skipped" → post-task "12 passed + 1 skipped" (Chain 4.3.1 added; Chain 5.1 free still scope-skipped).
- **Premium**: pre-task counts (after e2e-7.5-1/-2/-3) "13 passed + 0 skipped" → post-task "14 passed + 0 skipped" (Chain 4.3.1 added).

If Chain 4.3.1 fails on either environment, this is informative — pa-8.5-2's regression class would surface here, and a Layer 2 assertion failure means either:

- The pa-8.5-2 fix has somehow regressed in current HEAD (real bug — investigate the diff carefully). Hard finding either way; the right next step is to confirm the regression is real (via `git log src/lib/sectionsDataLayer.ts`).
- The chain body has a bug (wrong selector, wrong assertion, wrong setup). Investigate the diff and the failing assertion's verbatim error message.

The discriminator is whether the failing assertion is `expect(wceData.sections).toHaveLength(1)` (the load-bearing pa-8.5-2 catch — likely a real bug if it fails on clean HEAD) versus a structural failure (e.g., `#publish` selector not found — generator authoring bug).

### Per-Chain Wall-Clock Check

Chain 4.3 should run < 60s wall-clock on each environment per the kitchen-sink template's chain-split heuristic. Extract from the dispatch output:

```bash
cd /data/projects/wp-component-editor/ && rg -F "4.3.1" /tmp/ks-free-e2e-7.5-4.txt
cd /data/projects/wp-component-editor/ && rg -F "4.3.1" /tmp/ks-premium-e2e-7.5-4.txt
```

Playwright reports per-test duration. If Chain 4.3.1's duration approaches 60s, this is a finding worth investigating (the chain may have a slow selector or unnecessary wait) but not pass-blocking.

### Post-Run Cleanup Verification (Four Checks)

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

All four must be clean.

Plus a Chain 4.3-specific check: the chain creates posts via REST and deletes them via afterAll. Database orphans don't show in `git status`, but verify by querying:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test --field=ID 2>&1
```

Expected: empty (or only IDs from concurrent test runs). Significant orphan accumulation indicates afterAll cleanup is failing — finding worth investigating.

## Phase 3 — Qualitative Code Review

Run `cd /data/projects/wp-component-editor/ && git diff tests/e2e/` and assess:

### Cross-environment correspondence

Both spec files have a Chain 4.3 describe block. Confirm via structural comparison:

```bash
cd /data/projects/wp-component-editor/ && diff <(rg -F "Chain 4.3" tests/e2e/free/kitchen-sink.spec.ts) <(rg -F "Chain 4.3" tests/e2e/premium/kitchen-sink.spec.ts)
```

The diff should show ONLY the environment-specific differences (kitchen-sink-free vs kitchen-sink-premium section handle, free vs premium body title, three-text-fields vs cta_link compound). Structural shape (test.describe + beforeAll + afterAll + 4.3.1 test) must be identical.

### Chain placement

Chain 4.3 is inserted AFTER Chain 4 and BEFORE Chain 5 in both files:

```bash
cd /data/projects/wp-component-editor/ && rg -n -F "Chain 4 " tests/e2e/premium/kitchen-sink.spec.ts | head -3
cd /data/projects/wp-component-editor/ && rg -n -F "Chain 4.3" tests/e2e/premium/kitchen-sink.spec.ts | head -3
cd /data/projects/wp-component-editor/ && rg -n -F "Chain 5 " tests/e2e/premium/kitchen-sink.spec.ts | head -3
```

Line numbers should be in order: Chain 4 < Chain 4.3 < Chain 5.

### Multi-layer shape

Chain 4.3.1 has Layer 1 (UI save + redirect verification) and Layer 2 (REST GET readback with sections-not-empty assertion). Verify by reading the body:

```bash
cd /data/projects/wp-component-editor/ && rg -F "expect(wceData.sections" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
```

Expected: at least one hit per file. The `toHaveLength(1)` (or equivalent) assertion is the load-bearing pa-8.5-2 catch.

### Top-comment update

```bash
cd /data/projects/wp-component-editor/ && rg -F "Chain 4.3" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts | head -8
```

Should report the describe heading AND a comment-block entry referring to "Chain 4.3" in the spec's introductory comment.

### Sweep table audit

Generator handoff's sweep table must enumerate:
- Both spec file edits (author)
- Both spec top-comment updates (edit)
- Existing chains (skip — out of scope)

### Latitudinal decisions audit

Generator handoff must record three latitudinal decisions per the kitchen-sink template:
- POM extraction: inline
- Chain split: no split (with wall-clock measurement)
- Environmental omit-vs-skip: both authored

If any decision is missing or contradicts Phase 7 precedent (e.g., POMs extracted, chain skipped on one environment), finding.

### Helper imports

Chain 4.3's bodies use `postJson`, `readNonce`, `CreatedPost` (and possibly other helpers) defined at the top of each spec file. Verify the helpers are available where used:

```bash
cd /data/projects/wp-component-editor/ && rg -F "function postJson" tests/e2e/premium/kitchen-sink.spec.ts
cd /data/projects/wp-component-editor/ && rg -F "function postJson" tests/e2e/free/kitchen-sink.spec.ts
```

Existing helpers should be in scope. If Chain 4.3's body references an undefined helper, type-check would fail (Phase 1) — but verify here too as a redundant check.

### Scope-containment check

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected modified files:
- `tests/e2e/free/kitchen-sink.spec.ts`
- `tests/e2e/premium/kitchen-sink.spec.ts`

Plus task-folder bookkeeping. Any other modified file is a hard scope-containment finding (production plugin code, fixture YAMLs, mu-plugin, etc.).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + Phase 2 + qualitative review all clean | `pass` |
| Any mechanical check fails, iter < 3 | `iterate` |
| Any mechanical check fails, iter = 3 | `fail` |
| Chain 4.3.1 fails on either environment, iter < 3 | `iterate` (with root-cause investigation) |
| Cleanup invariant violated, any iter | hard finding |
| Chain 4.3 missing from one or both spec files, any iter | hard finding |
| `test.describe.serial(...)` regression introduced | hard finding |
| Latitudinal decisions not recorded in handoff | finding (iterate) |
| Iter = 3 with any unresolved finding | `fail` |

## Process Reflection

After writing the evaluator handoff, write `handoffs/process-reflection-evaluator.md` per the standard template. Focus on friction patterns: structural-marker location across two spec files, JSON reporter parsing for cross-environment counts, dispatch artefact collisions. Do not describe what you checked.

## What You Do NOT Do

- Do not modify source code or project files. Report findings; let the generator iterate.
- Do not run git commands that mutate state.
- Do not classify a real Chain 4.3.1 Layer 2 failure as a generator authoring bug without first inspecting `git log src/lib/sectionsDataLayer.ts` to confirm the pa-8.5-2 fix is intact in current HEAD. If the fix is intact, the failure is a chain-body bug; if the fix has somehow regressed, the failure is the regression-net working as designed (and that's a separate finding worth escalating).

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per the standard template.
