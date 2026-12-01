# Evaluator Prompt — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix + Chain 4.2 Layer 3 Un-Skip

You are an evaluator. The generator's deliverable is two-layered: a singleton-binding fix to `tests/e2e/mu-plugin/wce-e2e-fixtures.php` and matching un-skip edits to both `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`. The task's `validations` array is `[browser]` only — no type-check, lint, test, or build are run.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter searches.

## Phase 1 — Mechanical Checks

**Skipped.** The task's `validations` array is `[browser]` only. Set their statuses to `not-applicable` in the evaluator result handoff.

## Phase 2 — Browser / Runtime Verification (Playwright-Dispatch Variant — Kitchen-Sink Flavour)

The deliverable's correctness is verified by a kitchen-sink dispatch against both environments plus a singleton-binding probe. Read `templates/evaluator/prompt.md`'s "Playwright-Dispatch Variant" section for the canonical procedure; this prompt's adaptations are layered on top.

### Pre-Dispatch Environmental Checks

Per the evaluator template's Pre-Dispatch Environmental Checks section, run all three:

1. **Permalink structure (both Docker sites)**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp option get permalink_structure
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp option get permalink_structure
```

Expected: non-empty string on both (e.g., `/%postname%/`). Empty string is a hard precondition gap — STOP and report rather than dispatch.

2. **Container env-var propagation**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_fpm sh -c 'env | rg -F "WCE_E2E"'
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_fpm sh -c 'env | rg -F "WCE_E2E"'
```

Expected: WCE_E2E_FIXTURES + WCE_E2E_FIXTURES_PATH visible (may be empty values if not currently set; that is fine pre-dispatch — the runner's globalSetup sets them at dispatch time).

3. **Leftover mu-plugin check**:

```bash
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null | rg -F "wce-e2e-fixtures" && echo "LEFTOVER" || echo "clean"
```

Expected: `clean`. A `LEFTOVER` is a hard precondition gap — clean it via `git checkout -- site/web/app/mu-plugins/` (only if the leftover is in the working tree, not committed).

### Singleton-Binding Probe (Pre-Dispatch)

Verify the generator's fix took effect by re-running the `spl_object_hash` probe BEFORE dispatching the kitchen-sink:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
```

Expected: both outputs are two **identical** hex hashes separated by `|`. Distinct hashes mean the singleton fix did not take effect — hard finding, no point dispatching the kitchen-sink.

If the FPM containers were not restarted by the generator and the binding code change requires it (some Acorn caches may persist between requests), restart now: `cd /data/projects/wp-component-editor/ && docker compose -f docker/free-site/docker-compose.yml restart php-fpm` and the equivalent for premium. Re-run the probe; if still distinct, fail.

### Pre-Dispatch Build Check

The deliverable does not modify any `src/` file. Skip the build step. Run `cd /data/projects/wp-component-editor/ && git diff --stat src/` and confirm it returns empty. If non-empty, the generator violated scope — hard finding.

### Kitchen-Sink Dispatch

Sequential dispatch with separate output dirs per the evaluator template's Sequential-Dispatch Artefact Preservation section. Wrap each in `date +%s%3N` deltas:

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/ks-free-e2e-7.5-2.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END - START)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/ks-premium-e2e-7.5-2.txt ; \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END - START)) ms"
```

Per-environment wall-clock budget: 300,000 ms (5 minutes). Phase 7 baseline was 15,356 ms free / 15,412 ms premium with 19.5× headroom. Significant regression (e.g., > 60,000 ms per chain) is a finding even if the run passes.

### Catch-Verdict Expectations

After both dispatches:

- **Premium**: Chain 4.2 Layer 3 must now PASS (not skip with `structural-gap`). The `expect(html).toContain('class="test-data-dump"')` and the JSON.parse + toMatchObject assertions must all pass against fixtures resolving correctly via the singleton-bound view.finder. Test counts should shift from "11 passed + 2 skipped" (Phase 7 baseline) to either "12 passed + 1 skipped" or "13 passed" depending on whether Chain 5's skip is also gone (it should NOT be — that's e2e-7.5-3's scope).
- **Free**: Chain 4.2 Layer 3 must now PASS on free as well (Sage active per e2e-7.5-1 + singleton fix per this task). Test counts should shift from "10 passed + 2 skipped" to "11 passed + 1 skipped" or similar (Chain 5 still skipped on free as it's premium-only).

If Chain 4.2 Layer 3 still skips on either environment, examine `test.info().annotations` in the JSON reporter output: a `structural-gap` annotation means the fix did not work; a `Layer 3 readback requires Chain 4.1 success` annotation is unrelated and acceptable (means Chain 4.1 didn't produce a postId/nonce — separate failure mode worth investigating but not this task's scope).

If Chain 4.2 Layer 3 FAILS (real assertion failure on the toMatchObject) on either environment, that is the most informative failure: the singleton fix is in place but the fixture render isn't matching the expected shape. Investigate before declaring iterate — could be a fixture-content drift, a JSON encoding issue, or a Blade template bug.

### Post-Run Cleanup Verification (Three Named Failure Modes)

Per the evaluator template's Post-Run Cleanup Verification section:

1. `cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/`

Expected: clean (no `wce-e2e-fixtures.php` residue in the mu-plugins directory). The mu-plugin is copy-mounted by globalSetup and removed by globalTeardown; a residue means the lifecycle was broken.

2. `cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/`

Expected: empty diff. No fixture content was saved through to a shipped theme during the dispatch.

3. `cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/`

Expected: original mu-plugin contents only (`bedrock-disallow-indexing/` directory). No `wce-e2e-fixtures.php` file.

Plus a check specific to this task — fixture views are byte-identical (per the prescribed `fixture-isolation-for-round-trip-tests` lesson):

4. `cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/`

Expected: empty diff. The kitchen-sink reads fixture views; it must not write to them.

All four checks must be clean for a pass-eligible verdict.

## Phase 3 — Qualitative Code Review

This phase runs only if Phase 2 is fully clean.

Run `cd /data/projects/wp-component-editor/ && git diff` and assess:

### Mu-plugin file (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`)

1. **Env-gate ordering preserved**: the `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` block is the first executable statement after the plugin header. No new code was injected before it.
2. **`function_exists('app')` guard preserved**: the wp_loaded callback still checks `function_exists('app')` before calling `app()`. Removing this guard would crash the file under WP-CLI invocations with `--skip-themes`.
3. **Singleton binding is correct shape**: the new code resolves `view.finder` once, mutates it, and rebinds via `instance()` (or equivalent per the option chosen). The mutation persists across subsequent `app('view.finder')` calls — this is what the spl_object_hash probe verifies.
4. **No accidental `$_ENV` use**: the file uses `getenv()` per `generator/mu-plugin.md` discipline. A regression to `$_ENV[...]` would be a finding.
5. **No accidental namespace addition**: mu-plugins must have no `namespace` declaration.
6. **`getenv()` empty-string defence preserved**: the `WCE_E2E_FIXTURES_PATH` resolution still uses the `!== false && !== ''` check (e2e-3-3's defence against the `${VAR:-}` empty-default form).

### Spec files (`tests/e2e/{free,premium}/kitchen-sink.spec.ts`)

1. **Skip blocks removed cleanly**: the conditional `if (html.includes('class="wce-preview-error"')) { ... return; }` blocks AND their preceding multi-line comment blocks are removed in both files. No partial removal (comment without block, or block without comment).
2. **Layer 3 assertions intact**: the `expect(html).toContain('class="test-data-dump"');` and the JSON.parse + toMatchObject blocks that follow the now-removed skip blocks are unchanged.
3. **Chain 4.1-precondition skip intact**: the OTHER skip block (gating on `createdPostId === null || nonce === null`) is unchanged. It guards a different failure mode.
4. **Chain 5 skips intact**: e2e-7.5-2's scope is Chain 4.2 only. Any Chain 5 skip removal would be scope creep.
5. **No `test.describe.serial(...)` regressions**: the canonical Playwright 1.45+ shape is `test.describe.configure({ mode: 'serial' })`. Running `cd /data/projects/wp-component-editor/ && rg -F 'test.describe.serial' tests/e2e/` should return zero hits.

### Singleton-binding option disclosure (required)

The generator's handoff Deviations section MUST explicitly name which fix option was used: Option (a) singleton-instance rebind, Option (b) config-based path extension, or Option (c) full singleton constructor rebind. The disclosure is non-optional per the generator prompt's Output Format clause; absence of the named option is a hard finding.

The named option also informs the evaluator's downstream-coordination check — if the handoff says Option (b) or (c), confirm the empirical reason (which Option-(a) probe failed) is recorded; if the handoff says Option (a), no further reasoning is needed but the explicit naming is.

### Sweep table audit

The generator's handoff must include a sweep table per `coordinated-fix.md` discipline. Verify:

- Every `app('view.finder')->addLocation(` invocation found by `rg -F` is accounted for in the table (with `decision: fix | skip | already-guarded` and a `reason`).
- The mu-plugin file is the only fix-decision row (or, if other call sites were found, they have justifying reason).

### Scope-containment check

`cd /data/projects/wp-component-editor/ && git status` — expected modified files:

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
- `tests/e2e/free/kitchen-sink.spec.ts`
- `tests/e2e/premium/kitchen-sink.spec.ts`

Plus the task-folder bookkeeping (handoffs, progress entry once documentation runs). Any other modified file is a hard scope-containment finding.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All Phase 2 checks pass + qualitative review clean | `pass` |
| Singleton probe shows distinct hashes post-fix, iter < 3 | `iterate` |
| Singleton probe shows distinct hashes post-fix, iter = 3 | `fail` |
| Chain 4.2 Layer 3 still skips with structural-gap annotation, iter < 3 | `iterate` |
| Chain 4.2 Layer 3 still skips with structural-gap annotation, iter = 3 | `fail` |
| Chain 4.2 Layer 3 fails (real assertion failure), iter < 3 | `iterate` |
| Cleanup invariant violated, any iter | hard finding (iterate or fail per iter) |
| Qualitative issues only, iter < 3 | `iterate` |
| Qualitative issues only, iter = 3 | `fail` |

A `pass` verdict requires ALL of: pre-dispatch probes clean, singleton fix verified via spl_object_hash on both environments, kitchen-sink dispatches both green with Chain 4.2 Layer 3 passing on both, cleanup invariant clean across all four post-run checks, and a qualitative-clean diff.

## Process Reflection

After writing the evaluator handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns: docker-exec retries, wp-eval quoting, FPM-restart requirements, JSON-reporter parsing for skip/fail discrimination. Do not describe what you checked.

## What You Do NOT Do

- Do not modify source code or project files. Do not fix the singleton binding if it is wrong; report the finding and let the generator iterate.
- Do not run git commands that mutate state (`git add`, `git commit`, `git stash`).
- Do not classify a real Layer 3 assertion failure as a singleton-fix failure. The two are distinct: distinct hashes = singleton fix didn't apply; identical hashes + Layer 3 fail = singleton fix applied but fixture render is broken (different bug).

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
