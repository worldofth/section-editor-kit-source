# Evaluator Prompt — e2e-7.5-3: Globals Fixture + Chain 5.1 Premium Body

You are an evaluator. The generator's deliverable is three-layered: a new fixture `tests/e2e/fixtures/post-types/global.yaml`, an unchanged premium PHPUnit suite (regression check), and a rewritten Chain 5 block in `tests/e2e/premium/kitchen-sink.spec.ts`. The task's `validations` array is `[php-test, browser]` per the global tasks index.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter searches.

## Phase 1 — Mechanical Checks

The task's validations array includes `php-test`. Run only that mechanical check; type-check, lint, test (Vitest), and build are `not-applicable`.

### php-test

Run the canonical command from `.context/praxis/config/commands.json`:

```bash
cd /data/projects/wp-component-editor/ && make test 2>&1 | tee /tmp/e2e-7.5-3-php-test.txt
```

This runs both the free and premium PHPUnit suites unconditionally per `lessons/premium-suite-default-test`. Capture the full output verbatim.

**Expected**: both suites green with the same test counts as the Phase 7 baseline (377 free + 166 premium = 543 total per A3's confirmed outcome). Significant test count drift — even green — is a finding worth investigating.

If either suite fails, capture the error verbatim per the evaluator template's Error Capture rule. Per `lessons/test-failures-never-out-of-scope` (weight 5): a baseline-failing PHPUnit suite is fail-eligible. The pa-9.5-5 mysql-temporary-table-reopen lesson + premium-suite-default-test lesson predict that "premium suite silently failed for three sessions"; a failure here that aligns with that pattern is highly suspect.

The most likely failure modes specific to this task:

- A PHPUnit test consumes the new fixture file because some test-bootstrap inadvertently picks up `tests/e2e/fixtures/` paths. Confirm via `rg -F "tests/e2e/fixtures" site/web/app/plugins/wp-component-editor-pro/tests/`. If hits exist, the leak is a hard finding (the fixture was supposed to be invisible to PHPUnit).
- A test expectation about the production global.yaml's section handle list got broken by an accidental modification to the production file. Confirm via `git diff site/web/app/themes/sage/config/post-types/global.yaml`. If the diff is non-empty, the generator violated scope — hard finding.

If both suites are green, proceed to Phase 2.

## Phase 2 — Browser / Runtime Verification (Playwright-Dispatch Variant — Kitchen-Sink Flavour)

This phase runs only if Phase 1 passed.

### Pre-Dispatch Environmental Checks

Per the evaluator template's Pre-Dispatch Environmental Checks section:

1. **Permalink structure** (both Docker sites):

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp option get permalink_structure
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp option get permalink_structure
```

Expected: non-empty string on both. Empty = hard precondition gap.

2. **Container env-var propagation**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_fpm sh -c 'env | rg -F "WCE_E2E"'
```

Expected: WCE_E2E_FIXTURES + WCE_E2E_FIXTURES_PATH visible (may be empty pre-dispatch — runner sets at globalSetup).

3. **Leftover mu-plugin check**:

```bash
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null | rg -F "wce-e2e-fixtures" && echo "LEFTOVER" || echo "clean"
```

Expected: `clean`.

### Fixture Authoring Probes (Pre-Dispatch)

Verify the fixture deliverable is structurally correct BEFORE dispatching the kitchen-sink:

1. **File exists and is parseable YAML**:

```bash
cd /data/projects/wp-component-editor/ && cat tests/e2e/fixtures/post-types/global.yaml
cd /data/projects/wp-component-editor/ && python3 -c "import yaml; print(yaml.safe_load(open('tests/e2e/fixtures/post-types/global.yaml')))" 2>&1
```

Expected: file present; Python yaml parses without error; output dict matches the canonical shape.

2. **Cross-source-schema-parity check** against production:

```bash
cd /data/projects/wp-component-editor/ && rg -F "handle: content" site/web/app/themes/sage/config/post-types/global.yaml tests/e2e/fixtures/post-types/global.yaml
cd /data/projects/wp-component-editor/ && rg -F "type: sections" site/web/app/themes/sage/config/post-types/global.yaml tests/e2e/fixtures/post-types/global.yaml
```

Both files must match on `handle: content` and `type: sections`. The fixture's section list will differ (kitchen-sink-* vs production handles); that is the only intentional divergence.

3. **No `preview:` key** (matches production):

```bash
cd /data/projects/wp-component-editor/ && rg -F "preview:" tests/e2e/fixtures/post-types/global.yaml && echo "FOUND_PREVIEW_KEY" || echo "no_preview_key_correct"
```

Expected: `no_preview_key_correct`. The Globals post-type doesn't preview; the production global.yaml has no `preview:` key, and the fixture must match.

4. **Production file is byte-identical to HEAD**:

```bash
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/sage/config/post-types/global.yaml
```

Expected: empty diff. Any modification to production global.yaml is a hard scope-containment finding.

5. **Globals admin class registration** (with WCE_E2E_FIXTURES set):

```bash
cd /data/projects/wp-component-editor/ && docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures wce_premium_php_cli wp eval 'echo class_exists("\\WCE\\Pro\\Admin\\GlobalsListPage") ? "registered" : "missing";'
```

The exact class name may differ (the generator's handoff documents which class was confirmed). Read the generator's Coordination notes section before running this probe — it should name the class. If the class is `missing`, the fixture didn't activate the admin pages — hard finding.

### Pre-Dispatch Build Check

The deliverable does not modify any `src/` file. Confirm:

```bash
cd /data/projects/wp-component-editor/ && git diff --stat src/
```

Expected: empty. Non-empty = scope violation.

### Kitchen-Sink Dispatch

Sequential dispatch with separate output dirs per the Sequential-Dispatch Artefact Preservation rule:

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/ks-free-e2e-7.5-3.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END - START)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/ks-premium-e2e-7.5-3.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END - START)) ms"
```

Per-environment wall-clock budget: 300,000 ms. Phase 7 baseline: ~15,400 ms per environment.

### Catch-Verdict Expectations

After dispatches:

- **Free**: Chain 5.1 still skips (scope-skip — Globals premium-only). Phase 7 baseline counts: "10 passed + 2 skipped"; e2e-7.5-2 should have shifted this to "11 passed + 1 skipped" (Chain 4.2 Layer 3 un-skipped). After this task no further shift on free — still "11 passed + 1 skipped" (Chain 5.1 free remains scope-skipped).
- **Premium**: Chain 5.1 must now PASS with the canonical save round-trip body (Layer 1 REST POST + Layer 2a GET readback + Layer 2b CMS-mode re-save round-trip). Phase 7 baseline: "11 passed + 2 skipped"; e2e-7.5-2 shifted to "12 passed + 1 skipped" (Chain 4.2 Layer 3 un-skipped). After this task: "13 passed" (or similar — 0 skips remain on premium).

If premium Chain 5.1 fails:

- **REST 401/403/404**: route slug is wrong (the generator's Coordination notes should name the route they verified). Investigate the premium plugin's REST registration via `rg -F "wce_global" site/web/app/plugins/wp-component-editor-pro/`.
- **Layer 2a fails (data not preserved on initial GET)**: the premium plugin's save handler is regressing — could be a real product bug or an existing e2e environment misconfiguration. Investigate before declaring iterate.
- **Layer 2b fails (data not preserved on re-save GET)**: this is the pa-8.5-2 regression class actually happening on the live tree. If pre-task code was clean (HEAD), this would mean the generator accidentally introduced the regression — investigate the diff carefully. If post-task code looks correct, there may be a different bug in the premium globals save path. Either way, hard finding.

### Post-Run Cleanup Verification

Per the evaluator template's Post-Run Cleanup Verification section, four checks:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

All four must be clean. The fourth (`git diff tests/e2e/fixtures/`) is task-specific: the kitchen-sink dispatch reads the new fixture global.yaml but must not write to it (the global REST POST creates a `wp_posts` row, not a YAML file — the fixture is configuration, not write target).

## Phase 3 — Qualitative Code Review

This phase runs only if Phase 1 + Phase 2 are fully clean.

Run `cd /data/projects/wp-component-editor/ && git diff` and assess:

### Fixture file (`tests/e2e/fixtures/post-types/global.yaml`)

1. **Structural shape matches production exactly** (no `preview:`, single sections-type field, `handle: content`, `type: sections`).
2. **Section handle list contains only kitchen-sink handles** (`kitchen-sink-free`, `kitchen-sink-premium`); no production handles leaked.
3. **Indentation is two-space** (matches the existing `wce_e2e_test.yaml` convention).
4. **No trailing whitespace, no extra blank lines**.

### Premium spec file (`tests/e2e/premium/kitchen-sink.spec.ts`)

1. **Chain 5 block uses correct describe shape**: `test.describe('Chain 5 — Globals (premium)', ...)`, with `test.describe.configure({ mode: 'serial' })` immediately inside.
2. **Three layers present**:
   - Layer 1: REST POST creating the global.
   - Layer 2a: REST GET readback verifying data persistence.
   - Layer 2b: re-POST + re-GET (CMS-mode round-trip) — load-bearing for pa-8.5-2 catch.
3. **`afterAll` cleanup**: deletes the created global via REST DELETE; uses worker-scoped `request` (not `page.request`).
4. **Timestamp-suffixed handle**: the global's title or handle uses `Date.now()` so a failed cleanup leaves a uniquely-identifiable orphan.
5. **No `test.describe.serial(...)` regression**: `cd /data/projects/wp-component-editor/ && rg -F 'test.describe.serial' tests/e2e/` returns zero hits.
6. **Free spec untouched**: `cd /data/projects/wp-component-editor/ && git diff tests/e2e/free/kitchen-sink.spec.ts` is empty. Free Chain 5 remains scope-skipped per architecture.
7. **Other premium chains untouched**: only the Chain 5 describe block was modified. Chains 1, 2, 3, 4, 6 unchanged in the diff.

### Cross-Source Schema Parity audit table

The generator's handoff must include a parity audit table per the prescribed `cross-source-schema-parity` lesson. Verify:

- The table compares production `global.yaml` and fixture `global.yaml` on `fields[0].handle`, `fields[0].type`, structural shape.
- Identical for handle/type/structural-shape; section handle lists differ deliberately.
- The audit's existence is a non-negotiable handoff requirement; absence is a finding.

### Sweep table audit

Verify the four-row sweep table per the generator prompt's Sweep Table section. Key rows:

- Fixture file: author.
- Premium spec Chain 5 block: rewrite.
- Free spec Chain 5 block: skip (correctly scope-skipped).
- Production global.yaml: skip (must remain unchanged).

### Scope-containment check

`cd /data/projects/wp-component-editor/ && git status` — expected modified/new files:

- `tests/e2e/fixtures/post-types/global.yaml` (new)
- `tests/e2e/premium/kitchen-sink.spec.ts` (modified)

Plus task-folder bookkeeping. Any other modified file is a hard scope-containment finding. In particular, `site/web/app/themes/sage/config/post-types/global.yaml`, `tests/e2e/free/kitchen-sink.spec.ts`, and the mu-plugin must all be byte-identical to HEAD.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 (php-test) green + Phase 2 + qualitative review clean | `pass` |
| php-test fails (any suite), iter < 3 | `iterate` |
| php-test fails, iter = 3 | `fail` |
| Globals admin class missing pre-dispatch, iter < 3 | `iterate` |
| Premium Chain 5.1 fails (real assertion fail), iter < 3 | `iterate` (investigate root cause first) |
| Cleanup invariant violated, any iter | hard finding |
| Production global.yaml modified, any iter | hard scope-containment fail |
| Free Chain 5 block modified, any iter | hard scope-containment fail |
| Qualitative issues only, iter < 3 | `iterate` |
| Iter = 3 with any unresolved finding | `fail` |

A `pass` verdict requires ALL of: php-test green on both suites with no test count drift, fixture authored with correct shape, cross-source-schema-parity confirmed, premium Globals admin class registered when WCE_E2E_FIXTURES=1, kitchen-sink dispatches both green with premium Chain 5.1 passing, all four cleanup checks clean, qualitative review clean, scope-containment intact.

## Process Reflection

After writing the evaluator handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns: docker-exec env-passing complexity, REST-route slug confirmation, PHPUnit-suite count comparison. Do not describe what you checked.

## What You Do NOT Do

- Do not modify source code or project files. Report findings; let the generator iterate.
- Do not run git commands that mutate state (`git add`, `git commit`, `git stash`).
- Do not classify a real Chain 5.1 Layer 2b failure as a generator-fix-failure without investigating root cause — pa-8.5-2 regression class is genuinely possible in the codebase, and a correct test surfacing a real bug is the test working correctly.
- Do not mistake a green PHPUnit suite count drift for "fine" — even passing tests with shifted counts are a finding worth investigating (`make test` may have silently disabled a test the fixture leaked into).

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
