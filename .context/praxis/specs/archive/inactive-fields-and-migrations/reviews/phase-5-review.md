# Code Review: inactive-fields-and-migrations - Phase 5: PHP migration runner

## Summary

Phase 5 closes the TS↔PHP migration-runner parity contract that was deferred from Phase 3. Two implementation tasks ran (ifm-5-1 + ifm-5-2):

- **ifm-5-1** authored the canonical shared fixture (`tests/fixtures/migrations/parity-cases.json`) with 15 enumerated cases in the order specified by ifm-3-1's `runner.test.ts`, and extended the TS test file with a fixture-driven `describe` block consuming the same JSON via `import.meta.glob`. The canonical-source pin sentence (carrying the `↔` U+2194 character) was set verbatim in both the fixture's `_meta.canonical_source` field and the TS test file as a leading comment above the new describe block.
- **ifm-5-2** authored `WCEPro\Migrations\Runner` (a pure-PHP final class in the premium plugin's new `includes/Migrations/` subdirectory) and `WCEPro\Tests\Migrations\RunnerTest` (PHPUnit `@dataProvider`-driven test class). The PHP runner structurally mirrors ifm-3-1's TS algorithm byte-for-byte: same source-lookup order (lostValues first, then values), same `array_key_exists('to', $rule)` discriminator, same post-iter-2 `resolveFieldConfig` terminal contract (return `$match` for non-traversable types with remaining tail), same closed-enum sentinel reason strings, same ARRAY_FIELD_TYPES set, immutable copy-on-write semantics. The canonical-source pin sentence appears verbatim in `RunnerTest.php`'s class docblock — the third pin location, completing the three-layered defence prescribed by the `cross-source-schema-parity` lesson at weight 5.

Phase 5's load-bearing risk profile is **TS↔PHP byte-identical parity drift**. The fixture-driven test architecture (one canonical JSON file, both languages read it, both assert byte-identical output) makes drift surface immediately as either Vitest or PHPUnit failure. The 15 fixture cases pass byte-identically across both runners. AC-7 ("PHP migration runner produces byte-identical output to the TS runner across every fixture in `parity-cases.json`") is **MET**.

Two cross-task deviations were correctly diagnosed and self-reported in ifm-5-2:

1. **Container path topology**: the repo-root `tests/fixtures/` directory is not bind-mounted into the Docker container. A container-access mirror was placed at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` (byte-identical to the canonical). The fixture-duplication sync obligation is a Low-severity architectural debt with a clear infrastructure follow-up.
2. **Case-2 key-order correction**: the fixture's `expected.values` was authored as `{ "new_name": "hello", "other": "world" }` but both runners produce `{ "other": "world", "new_name": "hello" }`. The TS test's `toEqual` (order-insensitive) had masked the inaccuracy; the PHP test's `assertSame` (order-sensitive) surfaced it. Fixed by correcting the fixture to match actual runtime output of both runners.

This is a **first-time review** (no prior phase-5-review.md exists).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/fixtures/migrations/parity-cases.json` | new (15-case fixture + `_meta` block; case 2 corrected in ifm-5-2) | PASS |
| `src/lib/migrations/runner.test.ts` | +50 lines (`import.meta.glob` fixture loader, fixture-driven `describe` block, pin comment) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` | new (514 lines; `migrateAfterReconcile` + 8 private helpers; sentinel + ARRAY_FIELD_TYPES constants) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` | new (143 lines; `@dataProvider fixtureCases` + `test_fixture_case_parity` with mutation-invariant assertions) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` | new (container-access mirror; byte-identical to canonical) | WARN — fixture duplication is a documented Low finding |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exits 0; zero errors |
| Lint | PASS | `npm run lint` exits 0; zero warnings |
| Tests (Vitest) | PASS | `src/lib/migrations/runner.test.ts`: 31/31 (16 original + 15 fixture-driven) |
| PHPUnit (free + premium) | PASS | Free suite: 404 tests, 1313 assertions. Premium suite: 181 tests, 687 assertions. Premium delta from pre-Phase-5 baseline (166 → 181) = +15 RunnerTest invocations, matching the fixture-case count. `--testdox` enumerates all 15 cases by name (no anonymous "data set #N" labels). |

## What's Good

- **Three-layered defence held end-to-end.** The `cross-source-schema-parity` lesson (weight 5) was applied as prescribed:
  - **Layer 1 (prompt directive)**: both generator prompts enumerate the eight byte-identical surfaces explicitly (rule shape, path-segment encoding, transform-effect shape, failure-record shape, sentinel reason strings, ARRAY_FIELD_TYPES, source lookup order, tabs traversal).
  - **Layer 2 (static-context verbatim quotes)**: both task folders carry `cross-source-parity-table.md` static-context briefings with verbatim canonical text.
  - **Layer 3 (evaluator confirmatory grep)**: both evaluators include `rg -F` checklists against the canonical-source pin (three locations), the three sentinel strings, and the three ARRAY_FIELD_TYPES members. All gates verified live (see Appendix A).
- **Algorithm fidelity is exact.** Side-by-side comparison of `runner.ts` and `Runner.php` shows structural mirror: matching `foreach` for `for...of`, `array_key_exists('to', $rule)` for `'to' in rule`, identical move/delete branch ordering, identical failure-record shape (`sectionPath`, `rule`, `reason` keys), post-iter-2 `return $match` contract preserved for non-traversable types with remaining tail (case 7d depends on this).
- **Free→premium dependency direction respected.** `Runner.php` has exactly one cross-plugin import (`use WCE\Migrations\Path;`); zero hits for `use WCEPro\` anywhere in the free plugin tree. No inverted dependencies.
- **Transform-only scope respected.** Zero hits for `update_post_meta|wp_save_post_revision|wp_update_post|do_action|apply_filters|UsageIndexer::` in `Runner.php`. The runner is pure-PHP transform; the write strategy (FR-13) remains ifm-6-3's deliverable.
- **Premium-suite default-test discipline held.** `RunnerTest` runs unconditionally under `make test` via the existing suite-level `WP_TESTS_LOAD_WPCE_PRO=1` gate. No per-class `getenv` gating; no `markTestSkipped` code calls (the one `markTestSkipped` hit in the file is in a docblock comment explicitly explaining why it is NOT used).
- **Mutation-invariant assertions added in iter-2.** The evaluator's Medium finding (missing explicit mutation-invariant assertion) was treated as in-scope and fixed immediately, producing a 30-assertion delta (2 per fixture case × 15 cases) covering the mutation-invariant contract across every data-provider invocation — more thorough than the TS test's single isolated mutation case.
- **Cross-language adaptation (Deviation 3 — `pathExists` split from `getAtPath`) is sound.** PHP's lack of discriminated-union return types is correctly handled by splitting the existence check from the value retrieval. Output remains byte-identical to TS across all 15 fixture cases.
- **Path discipline is filesystem-agnostic.** Fixture path resolves via `__DIR__` + `realpath()`, with a clear `\RuntimeException` (not `markTestSkipped`) thrown when resolution fails. The container-resolved path is documented in the class docblock for human readers.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1 — A4 Assumption Validation Log row still shows "Pending" despite ifm-5-2 confirming it

**File**: `.context/praxis/specs/inactive-fields-and-migrations/spec.md`, line 62

**Issue**: A4 states "Premium plugin can read free-plugin migration types directly without a hook contract" with status `Pending`. ifm-5-2 unambiguously confirms this assumption — `Runner.php` has a single cross-plugin import (`use WCE\Migrations\Path;`) from the premium plugin into the free plugin, and the premium PHPUnit suite (181 tests, 687 assertions) passes end-to-end including 15 fixture cases that exercise the imported `Path::dottedToPath` call. The documentation step's deviations narrative explicitly cites `wp-cross-plugin-hook-contract` as an applied (not prescribed) lesson, noting the free→premium dependency direction is honoured.

The audit trail is incomplete: an assumption that has been materially validated by working production code + green test suites should not still read `Pending`. The Phase 5 review prompt explicitly calls this out as a Medium finding shape (audit-trail gap).

**Why it matters**: The Assumption Validation Log is the spec's epistemic-humility evidence trail. Leaving validated assumptions marked `Pending` over multiple phases compounds: by Phase 6 (REST endpoints that also depend on cross-plugin imports), the row's status is increasingly out of date. The spec.md table is meant to be the live status snapshot, not a historical artefact.

**Suggested fix**: Update spec.md A4 row to `Confirmed`, with `Validated When = Phase 5 (ifm-5-2)`, `Validation Method` citing the `use WCE\Migrations\Path;` import + 15 fixture-driven PHPUnit cases + 31 TS test cases all green, and an `Outcome` paragraph quoting the absence of a hook contract and the direct class-load behaviour. The fix is a single-row edit; suggested wording follows the A6 row's structure already in the spec.

**Severity**: Medium — the runtime behaviour is correct; only the audit trail lags.

---

#### M2 — Fixture-copy sync obligation has no tooling enforcement; the discipline relies entirely on human discipline

**Files**: `tests/fixtures/migrations/parity-cases.json` (canonical) + `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` (container-access mirror)

**Issue**: ifm-5-2's container-path deviation placed a second copy of the fixture inside the site tree so the Docker container could read it. Both files are byte-identical at this commit. There is no tooling that enforces parity between them — if a future task edits the canonical fixture (e.g., adding the source-lookup-order coverage case flagged in `cross-source-parity-table.md`), the editor must remember to update the mirror, or the PHP test will silently test against stale fixture data.

The evaluator already flagged this as a Low finding ("fixture duplication sync obligation"); the documentation step recorded it as Deviation 1 in tasks/index.yaml with the infrastructure follow-up framing. The Phase 5 review prompt elevates it to a Medium-level concern because the audit-trail location (the fixture's `_meta` block, or a CI guard) is not yet in place.

**Why it matters**: The `cross-source-schema-parity` lesson's whole point is that the canonical source is **one** file. Two files with an implicit sync obligation is a textbook drift vector. The current setup tests the discipline against future fixture edits with nothing but reviewer vigilance as the safety net.

**Suggested fixes** (any one closes the finding; the first is the lowest-cost):

1. **Add a `_meta.sync_obligation` field** to the canonical fixture documenting the mirror path and the requirement that both files stay byte-identical. This makes the obligation grep-able and surfaces it to any future fixture-editor.
2. **Add a one-line sync check to the PHPUnit `setUpBeforeClass`** (or to `fixtureCases()` itself) that asserts `file_get_contents` of the mirror equals the canonical. This converts the human-discipline obligation into a test-time assertion. The PHP test only runs inside the container where only the mirror is accessible — so this would need to be done host-side (via a Node script or a Make target) or via a pre-commit hook.
3. **Add a `tests/fixtures/migrations` bind mount** to `docker/premium-site/docker-compose.yml`. This collapses two files back to one canonical source and allows the mirror to be deleted. This is the architecturally correct fix and is the path called out in both the generator's "Coordination notes" and the evaluator's Low finding.

The infrastructure path (option 3) is out of scope for Phase 5 (correctly assessed by the generator); options 1 or 2 are within reach without docker-compose changes and would close the finding before Phase 6.

**Severity**: Medium — elevated from the evaluator's Low because (a) the sync obligation has no tooling backstop, (b) Phase 6 adds REST endpoints that will exercise the runner via `Runner::migrateAfterReconcile` and any fixture drift becomes a parity drift, and (c) the source-lookup-order coverage gap (M3 below) is the most likely near-term reason to edit the fixture.

---

#### M3 — Source-lookup-order coverage gap not closed and not captured in spec.md

**Files**: `tests/fixtures/migrations/parity-cases.json` (15 cases, none exercises the gap)

**Issue**: The current 15-case fixture does NOT include a case where the same key exists in BOTH `lostValues` and `values`. The TS runner's source-lookup contract is "lostValues first, then values". The PHP runner mirrors this. But if a future implementation accidentally inverts the order (checks `values` first), the current fixture would NOT surface the drift — both runners would still pass their respective tests, and the parity assertion would still hold (both produce the same wrong-direction output).

The gap is documented in **two** places: the generator-result for ifm-5-2 ("Source-lookup order gap (carried from `cross-source-parity-table.md`)") and the task-creation-result for ifm-5-2 ("Source lookup order drift gap: ... gap is flagged here and in `cross-source-parity-table.md`; downstream tightening (a 16th fixture case at fixture-evolution time) would close it.").

However, the gap is NOT captured in spec.md (no Review Trigger, no Assumption Validation row, no acceptance criterion qualifier), and it is NOT in tasks/index.yaml as a follow-on task entry.

**Why it matters**: The fixture's coverage is the parity proof. A documented coverage gap that lives only in handoff narratives risks being lost when those handoffs are not read by Phase 6's task creators. Phase 6's REST endpoint tests (ifm-6-1) will run the runner against real post data — if real posts happen to have the same key in both slots and the runner inverts the order, the bug surfaces in production, not in CI.

**Suggested fix**: Add a single fixture case (e.g., `case 12 — same key in both lostValues and values; lostValues wins`) before Phase 6. This case is small (one input case, one assertion shape) and closes the audit gap. Alternatively, add the gap as an explicit Review Trigger in spec.md (already has a "Phase 5 reveals the TS/PHP parity surface is wider than three contracts (additional fixture coverage needed)" trigger which arguably applies, but the trigger does not name this specific case).

**Severity**: Medium — the drift vector is real but narrow (only manifests if a future implementation inverts the lookup order), and the existing 15 cases give substantial behavioural coverage. Promoting to High would over-state; staying at Low would under-state given the parity discipline is the phase's load-bearing contract.

---

#### M4 — Stale "Six levels up" comment in RunnerTest.php docblock contradicts the actual 3-level path resolution

**File**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`, line 29 (class docblock) and line 42 (method docblock)

**Issue**: The class docblock states "Six levels up from `__DIR__` lands at the repo root (/var/www/html in container)" at line 29. The actual resolution at line 57 uses **three** `../` levels: `__DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json'`. The method docblock at line 42 then correctly documents "Three `../` levels up land at .../plugins/" — but the class-level docblock was not updated when the path resolution was corrected during the container-topology deviation (Deviation 1 in the generator-result).

The discrepancy is a documentation bug: the class docblock describes the pre-deviation briefed path (six levels up to `/var/www/html` repo root), while the actual code implements the post-deviation peer-plugin path (three levels up + a peer-plugin hop into `wp-component-editor/tests/fixtures/`).

**Why it matters**: A future maintainer reading the docblock will be confused about why the code says `/../../../` when the docblock says "six levels". The two narratives in the same file pull in different directions. Doc-vs-code drift is a textbook documentation finding.

**Suggested fix**: Update the class docblock's path-resolution paragraph to describe the actual three-level peer-plugin hop, citing the container-mount-topology constraint that forced the deviation (so future readers understand the why, not just the what). The method docblock at line 42 already has the correct description and can serve as the model.

**Severity**: Medium — the runtime is correct; only the documentation lags. Borderline Low/Medium; placed at Medium because it materially confuses future readers and falls within Phase 5's tight remediation window.

---

### Low (L)

#### L1 — `nestedPathExists` infinite-recursion guard relies on the public entry's `count($path) === 0` short-circuit returning `true`, but `nestedPathExists` itself returns `false` for empty path

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`, lines 239–266

**Issue**: When `pathExists` is called with a 2-segment path that succeeds at segment 1 and the top-level value is a plain object, it descends into `nestedPathExists($topValue, $tail)` with `$tail` being a 1-element array. `nestedPathExists` correctly handles this. However, the very first guard in `nestedPathExists` is `if (count($path) === 0) return false;`. This means: if `pathExists` were ever called with a 1-segment path that descends into `nestedPathExists` (it cannot, due to the `count($tail) === 0` check at line 223 which returns `true` before the recursion), `nestedPathExists` would return `false` for the empty tail. This is structurally consistent with the TS source (`getNestedAtPath` returns `{ found: false }` for empty path), so it's not a bug, but the asymmetry is non-obvious:

- `pathExists`: empty path → `false` (line 209)
- `nestedPathExists`: empty path → `false` (line 242, identical) — but called only on a non-empty tail, so this guard is defensive-only

The 15 fixture cases pass and the algorithm is correct. The asymmetry is a documentation/readability point, not a bug.

**Why it matters**: The defensive guard adds a code path that has zero coverage by the current fixture cases. A future test (e.g., a unit test that calls `nestedPathExists` directly) would surface the guard. For now, the guard is unreachable.

**Suggested fix**: Either (a) add a docblock comment noting the empty-tail case is unreachable from `pathExists` but the guard is defensive, or (b) leave as-is since the code is already cheap and the TS source has the equivalent shape. Option (a) is the lower-friction documentation improvement.

**Severity**: Low — algorithmic correctness is preserved; only the structural rationale is undocumented.

---

#### L2 — `Runner.php` `migrateAfterReconcile` `lostFound`/`valFound` pattern uses two separate boolean calls + two separate `getAtPath` calls when `pathExists` succeeds

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`, lines 80–90

**Issue**: The current shape is:

```php
$lostFound  = $this->pathExists($currentLostValues, $fromPath);
$valFound   = $lostFound ? false : $this->pathExists($currentValues, $fromPath);
// ...
$sourceValue = $lostFound
    ? $this->getAtPath($currentLostValues, $fromPath)
    : $this->getAtPath($currentValues, $fromPath);
```

When `$lostFound` is true, this traverses `$currentLostValues` twice: once in `pathExists` and once again in `getAtPath`. The TS source does the same logical work with a single `getAtPath` call returning `{ found, value }`. Deviation 3 in the generator-result documents why the split was chosen (PHP's lack of discriminated-union return types).

The double-traversal is O(depth) per source lookup. For deep paths (e.g., case 11b: 3-segment `tabs.seo.meta_desc`), this is 6 array-key-existence checks instead of 3. For typical post sizes (handful of rules, single-digit segment depths), the overhead is negligible. For Phase 6's mass migration (potentially hundreds of posts × multiple rules), this could compound — but the per-rule overhead is still microseconds.

**Why it matters**: The structural adaptation is sound (Deviation 3 documents this), but a future optimisation could combine `pathExists` + `getAtPath` into a single call that returns a discriminated tagged-array shape (`['found' => true, 'value' => $val]`). This is the same shape the TS source uses; PHP can encode it, just less ergonomically.

**Suggested fix**: Leave as-is for Phase 5. If Phase 6's scale-test (FR-13's N≥100 post fixture) shows the double-traversal contributes meaningfully to end-to-end latency, optimise to a single combined call. For now, this is a documentation note for future maintainers.

**Severity**: Low — performance overhead is negligible at current scale.

---

#### L3 — `RunnerTest.php` does not test the `REASON_SOURCE_MISSING` sentinel because the runner never emits it; the constant exists for grep-discoverability only

**File**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`, line 31; `RunnerTest.php`

**Issue**: `REASON_SOURCE_MISSING = 'source-missing'` is declared as a public class constant. The runner never emits it (the source-missing branch is a no-op, not a failure). The docblock at lines 24–28 correctly notes "Only REASON_TARGET_MISSING and REASON_TARGET_IS_ARRAY are emitted by migrateAfterReconcile; REASON_SOURCE_MISSING is reserved for future use."

The closed-enum sentinel is correctly grep-discoverable (`rg -F "'source-missing'"` returns one hit) as required by the cross-source-schema-parity discipline. But it is not exercised by any of the 15 fixture cases (because the no-op semantics of "source missing → continue" mean no failure record is appended).

**Why it matters**: A future change that flips the source-missing branch from `continue` to `appendFailure(..., reason: 'source-missing')` (e.g., per a hypothetical FR variant where strict mode is added) would have no fixture coverage. The closed-enum membership is documented but not tested.

**Suggested fix**: Either (a) add a docblock note on `REASON_SOURCE_MISSING` explaining the "future use" framing in more detail (what would trigger emission, when, why; this matches the existing inline comment shape used elsewhere in the file), or (b) leave as-is since the discipline only requires the constant to be grep-discoverable and the TS source has the same shape.

**Severity**: Low — the constant's purpose is documented; only its future-emission story is implicit.

---

### Process Observations

#### Common Friction Points

Aggregated from the 6 process-reflection files (3 per task: generator, evaluator, documentation):

1. **Template path resolution (both evaluators)**: The evaluator prompt template references "templates/handoff/evaluator-result.md" without specifying that templates live at `.context/praxis/templates/handoff/` (not at repo root). Both evaluator process reflections explicitly cite this as friction requiring a discovery step. This is a recurring pattern that should be fixed once at the prompt level.

2. **Canonical-source pin sentence multi-line drift (both generators)**: Both generators initially wrote the canonical-source pin sentence across two lines for docblock readability. The evaluator's `rg -F` grep is literal single-line, so both grep checks initially returned 0 hits. Both generators required an explicit Edit to join the lines. The cross-source-parity-table.md briefing should explicitly state "the pin sentence must be on a single physical line, regardless of surrounding docblock line-length convention".

3. **PHP fixture path resolution (ifm-5-2 generator)**: The `predecessor-output.md` briefing for ifm-5-2 stated the canonical fixture's container path as `/var/www/html/tests/fixtures/migrations/parity-cases.json`. This path does not exist inside the container — only `site/` is bind-mounted. The generator had to diagnose the mount topology (one extra Docker inspect call), create a container-access mirror, and correct the path. The briefing was factually incorrect; a `docker inspect` check at briefing-authoring time would have caught it.

4. **Key-order mismatch in fixture (ifm-5-2 generator)**: 14/15 fixture cases passed on the first PHP-test run; case 2 failed because the fixture's `expected.values` key order differed from the actual runtime output (TS test's `toEqual` had masked the inaccuracy). The generator correctly diagnosed the source (the spread-then-delete pattern produces a specific key order) and corrected the fixture in both copies. This is a recurring "key-order semantics across language comparators" pattern worth capturing as a future fixture-authoring note.

5. **rg `|` as literal in `-F` mode (ifm-5-1 evaluator)**: The evaluator prompt referenced `rg -v -F '"target-missing"|"target-is-array"|"source-missing"'` as a gate for invalid reason values. In `-F` (fixed-string) mode, `|` is literal, not regex alternation. The evaluator had to pipe through successive `-v` calls per sentinel. The prompt should either drop `-F` for this specific multi-pattern negative filter, or split it into N separate `rg -v` calls explicitly.

6. **`tsconfig.app.json` does not include `node` in types (ifm-5-1 generator iteration 1)**: The initial generator used `readFileSync + __dirname` to load the fixture in the TS test. Three type errors fired because `tsconfig.app.json`'s `types` array does not include `node`. Iteration 2 switched to `import.meta.glob(..., { eager: true })` (typed by `vite/client`, already in the types array). The fix is canonical for Vitest/Vite fixture loading and worth pinning as a convention for future fixture-driven TS tests.

#### Effective Patterns

- **`make test` first-attempt success after fixture corrections (ifm-5-2)**: Once the container-path topology and fixture key-order issues were resolved, `make test` ran cleanly with both suites green on the first invocation. No autoload regeneration, no service-restart loops.
- **`--testdox` output with `@dataProvider` keyed by case name**: The evaluator verification surface is human-readable and grep-able. The `yield $case['name'] => [$case]` pattern is the canonical PHPUnit shape; both tasks honoured it.
- **Targeted-fix evaluator fast-path (ifm-5-2 iter-2)**: The evaluator's fast-path protocol (re-run only the targeted change verification + mechanical sweeps, skip the full qualitative review re-run) was applied cleanly to ifm-5-2's iteration 2 (mutation-invariant assertion addition). The total verification time dropped substantially.
- **PHP copy-on-write semantics satisfying immutability discipline**: PHP's array assignment-by-value (without explicit `&`) naturally satisfies the TS source's immutability invariant. No `array_merge` cloning or deep-clone helpers needed; the algorithm reads naturally.
- **Three-layered defence held across both tasks without regression**: The canonical-source pin sentence carried verbatim into all three locations on the first generator pass for both tasks (after the multi-line-drift fix). No silent drift to ASCII approximations of `↔`.

#### Prompt Improvement Recommendations

1. **Template-path qualifier in evaluator prompts (cited by both evaluator reflections)**: Update the evaluator template references from `templates/handoff/evaluator-result.md` to `.context/praxis/templates/handoff/evaluator-result.md` (or equivalent absolute-from-repo-root path). Eliminates a discovery step on every evaluator run.

2. **Canonical-source pin single-line discipline (cited by both generator reflections)**: Add a sentence to `templates/generator/cross-source-parity-table.md` stating: "The canonical-source pin sentence must be on a single physical line, regardless of surrounding docblock or comment-block line-length convention, so the evaluator's `rg -F` grep produces a literal single-line match."

3. **Docker mount topology check at briefing-authoring time (cited by ifm-5-2 generator reflection)**: When a static-context briefing names a container-internal path, add a discipline step: the briefing-author runs `docker exec <container> ls -la <path>` (or `docker inspect <container>`) to verify the mount topology matches the briefed claim. This complements the existing `host-vs-container-path-discipline` lesson with a briefing-time check.

4. **Fixture key-order discipline (new — cited by ifm-5-2 generator reflection)**: When authoring fixture `expected` values for cases that move/rename keys, record the actual runtime insertion-order output of the source language's runtime (or BOTH runners if available). TS `toEqual` accepts either order; PHP `assertSame` does not. A fixture-authoring guide note would prevent this class of iter-1 failure.

5. **`rg -F` multi-pattern negative filter pattern (cited by ifm-5-1 evaluator reflection)**: When the evaluator prompt needs to grep for "anything NOT in this closed set", split the filter into N separate `rg -v` invocations (one per sentinel) rather than using `-F` with `|`. Alternatively, drop `-F` and use regex alternation with `rg -v 'pattern1|pattern2|pattern3'` (regex mode is `|`-aware).

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

#### For ifm-5-1 (prescribed: `cross-source-schema-parity`)

- **What was prescribed**: `cross-source-schema-parity` (weight 5) as the canonical structural backbone of the task.
- **What the generator self-reported**: Three-layered defence applied — (a) the pin sentence is set verbatim in the fixture's `_meta.canonical_source` field, (b) the same sentence appears as a single-line comment above the new describe block in `runner.test.ts`, (c) the third location is deferred to ifm-5-2's PHP test file. All eight byte-identical surfaces from the static-context table were honoured.
- **What the code evidence shows**: Both pin locations verified via `rg -F`. The `↔` U+2194 character is present verbatim at both. The fixture's 15 cases are in the prescribed order. All `expected.failures[].reason` values are within the closed-enum sentinel set. Field-config minimal shapes match `runner.test.ts`'s helper-produced shapes exactly (case 7d's `fields: [{handle: 'title', ...}]` confirmed).
- **Verdict**: **Effective** — the discipline operated exactly as the lesson prescribes. Zero drift at either pin location after the iter-2 multi-line-comment fix.

#### For ifm-5-2 (prescribed: `cross-source-schema-parity`)

- **What was prescribed**: `cross-source-schema-parity` (weight 5) as the canonical structural backbone.
- **What the generator self-reported**: Three-layered defence completed — pin sentence carried verbatim into `RunnerTest.php`'s class docblock (the third location). All 10 evaluator confirmatory grep checks passed (pin at 3 locations, 3 sentinel strings, 3 ARRAY_FIELD_TYPES members, no hardcoded case names, single `use` statement).
- **What the code evidence shows**: Pin sentence verified at all three locations via `rg -F`. All three sentinel reason strings present as public class constants. All three ARRAY_FIELD_TYPES members present in both docblock and constant declaration. `in_array($type, self::ARRAY_FIELD_TYPES, true)` uses strict third-arg `true`. No fixture-case name hardcoded in `RunnerTest.php` (`rg -F 'case 1 — move'` returns zero hits). Single `use WCE\Migrations\Path;` import in `Runner.php`.
- **Verdict**: **Effective** — the discipline held across the cross-language boundary without regression. The iter-2 mutation-invariant fix added redundant coverage shape (30 new assertions) that strengthened the test surface beyond the original prescription.

#### Cross-task applied lessons (ifm-5-2, not prescribed)

- **`premium-suite-default-test` (weight 2)**: Verified — `RunnerTest` discovers and runs under `make test` without per-class env-var gating. `--testdox` enumerates all 15 cases by name. No `getenv` calls in the test class. The discipline held; the lesson's three-layered defence (prompt directive + static context + evaluator grep checklist) operated as designed.
- **`host-vs-container-path-discipline` (weight 2)**: Verified — fixture path resolved via `__DIR__` + `realpath()`. Hardcoded `/var/www/html/` paths appear only in docblock comments documenting the resolved container path (not in code). The deviation (wrong base path in the briefing) was diagnosed and corrected rather than propagating the error.
- **`wp-cross-plugin-hook-contract` (weight 3)**: Verified — `Runner.php` has a single cross-plugin import (`use WCE\Migrations\Path;`); zero hits for `use WCEPro\` in the free plugin tree. Free→premium direction respected.
- **`test-failures-never-out-of-scope` (weight 5)**: Verified — the evaluator's iter-1 Medium finding (missing mutation-invariant assertions) was treated as in-scope and fixed in iter-2 rather than deferred. The 30-assertion delta confirms full coverage.

### Suggested Actions

1. **`cross-source-schema-parity` (currently weight 5) — confirm and recommend stay at 5**. Phase 5 is the canonical Phase-5 use case for the lesson at weight 5. The three-layered defence held end-to-end across two tasks with zero drift at any pin location, zero sentinel-string drift, zero ARRAY_FIELD_TYPES drift, byte-identical algorithm fidelity. The N=3 axes (fixture, TS test, PHP test) were exercised cleanly. The lesson's operational shape (predecessor-output briefing quoting canonical text verbatim + cross-source-parity-table.md directive + evaluator grep checklist) generalised cleanly from previous phases' usage. **Recommendation: stay at 5**, no wording changes needed.

2. **`premium-suite-default-test` (currently weight 2) — recommend stay or increase to 3**. The lesson held without intervention; `RunnerTest` discovered and ran under `make test` on the first attempt. The premium-suite count delta (+15 tests, then +30 assertions for the iter-2 mutation fix) was visible immediately. The lesson's surface area is narrow but high-friction-cost if violated (per-class env-var gating would silently skip the runner's parity coverage in CI). **Recommendation: consider increase to 3** to reflect a second canonical instance (after Phase 6's planned applications). If staying at 2, no concerns — the lesson worked as designed.

3. **`host-vs-container-path-discipline` (currently weight 2) — recommend increase to 3**. The lesson's `__DIR__` + `realpath()` pattern was applied first-attempt without iteration friction. The deviation discovery (briefed path was wrong) was correctly handled by the discipline's "diagnose, don't propagate" stance. The same lesson is prescribed for ifm-6-1 in Phase 6 — a second canonical instance is queued. **Recommendation: increase to 3** to reflect two applications across two phases with zero regression.

4. **New lesson candidate: `briefing-side-container-path-verification`**. The ifm-5-2 generator's container-path deviation surfaced because the `predecessor-output.md` briefing claimed a container-internal path that did not exist. The fix was correct, but the briefing-side defect is preventable with a one-line authoring-time check (`docker exec <container> ls -la <briefed-path>`). The existing `cross-source-schema-parity` lesson already has a "Grep-content anchor live-verification discipline" section for verbatim-string anchors; the equivalent for container-path anchors would close the parallel gap. **Recommendation: extend `host-vs-container-path-discipline` with a "briefing-side verification" sub-section** rather than authoring a new lesson — the discipline is the same shape (verify the anchor against the live source at authoring time), only the anchor type differs (filesystem path vs verbatim string).

5. **Fixture-key-order discipline note (not a new lesson; a sub-discipline note)**. The case-2 key-order correction in ifm-5-2 surfaced a recurring pattern: when fixture cases assert `expected` outputs for move/rename operations, the runtime insertion-order matters for strict comparators (PHP `assertSame`) but not for permissive ones (TS `toEqual`). Authoring fixtures against the strict-comparator order from the start avoids the iter-1 failure. **Recommendation: add a "Fixture authoring under N-source strict-comparator parity" sub-section to `cross-source-schema-parity`** noting the recurring key-order semantics pattern and citing case 2 as the worked example.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

#### For ifm-5-1

- **Prompt effectiveness**: The generator followed the prompt faithfully. The deviation that surfaced (iter-1 type-check failure from `node:fs`/`__dirname`) was traceable to a prompt instruction ("commit to `readFileSync + JSON.parse` as the default") that did not anticipate the type-check context (`tsconfig.app.json` does not include `node` in types). The iter-2 switch to `import.meta.glob` was sound. **Verdict**: Mostly effective; one prompt-issue improvement queued (see below).
- **Prompt issues**: The "default to `readFileSync + JSON.parse`" instruction is overly prescriptive for a Vitest/Vite project context. The canonical fixture-loading pattern in Vitest is `import.meta.glob`; the prompt should mention this as the preferred path for `src/**/*.test.ts` files type-checked under `tsconfig.app.json`.
- **Template catalogue usage**: `cross-source-parity-table.md` static-context file delivered the byte-identical surfaces in a digestible form. The generator referenced it correctly for all 8 surfaces. The static-context file is already promoted to `templates/generator/cross-source-parity-table.md` — Phase 5 confirms its utility as a first-class catalogue entry.
- **Validations accuracy**: The validations array `[type-check, lint, test]` was correct and complete. The evaluator caught the iter-1 type-check failure on the first invocation. No gate was missing or too strict.

#### For ifm-5-2

- **Prompt effectiveness**: The generator followed the prompt faithfully. Three deviations surfaced (container path, key-order, `pathExists` split); all three were correctly diagnosed and self-reported. The deviation template's "verbatim quote" discipline was honoured in the documentation step. **Verdict**: Effective despite high-deviation density (the task-creation-result correctly predicted 1-3 deviations for cross-language byte-identical parity work).
- **Prompt issues**: The `predecessor-output.md` briefing claim about the container path (`/var/www/html/tests/fixtures/migrations/parity-cases.json`) was factually wrong — the briefing was not live-verified against the actual Docker mount topology. This is a recurring authoring-side defect for filesystem-path anchors that mirrors the verbatim-string anchor defect already documented in `cross-source-schema-parity`'s "Grep-content anchor live-verification discipline" section.
- **Template catalogue usage**: All three static-context files (predecessor-output, cross-source-parity-table, integration-sites) were load-bearing as the task-creation-result predicted. The deviation.md documentation template was the correct choice (over standard.md) for the high-deviation-density profile. The three deviations + the iter-2 mutation-invariant-fix fourth deviation were captured cleanly in the deviation template's verbatim-quote shape.
- **Validations accuracy**: The validations array `[php-test]` was correct. The evaluator's `--testdox` named-test verification surfaced the data-provider key-as-name pattern was correctly applied. The mechanical-check shape was minimal but sufficient — `make test` running both suites is the load-bearing parity gate, and it ran end-to-end on first attempt after the iter-1 deviations were resolved.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-5-1 | templates/base/standard-pipeline.yaml | 6 customisations | generator/general.md + generator/cross-source-parity-table.md combined; evaluator stripped of PHP/build/browser; documentation/standard.md |
| ifm-5-2 | templates/base/standard-pipeline.yaml | 6 customisations | generator/general.md + generator/cross-source-parity-table.md combined; evaluator stripped of TS/build/browser, Docker preflight retained, `--testdox` named-test verification retained; documentation/deviation.md (high-deviation expected) |

### Pattern Observations

- **Both tasks combine `generator/general.md` + `generator/cross-source-parity-table.md`**: This is now the canonical pattern for cross-source parity work. The template combination is documented in both task-creation-result handoffs and has been promoted to `templates/generator/cross-source-parity-table.md` as a first-class catalogue entry (already done; no follow-up needed).
- **The Docker Preflight + `--testdox` named-test verification combination**: ifm-5-2's evaluator retained both as mandatory for PHP-test gates. This is a recurring pattern for PHP-only premium-plugin tasks and would benefit from a dedicated evaluator template variant.
- **Documentation template choice (standard vs deviation) tracks deviation-density expectation**: ifm-5-1 chose standard.md (predicted no deviations; one iter-1 deviation surfaced but was process-internal, not artefact-deviation). ifm-5-2 chose deviation.md (predicted 1-3 deviations; three substantive deviations surfaced). The choice rule is sound: predicted-deviation-density drives the template choice.
- **Three-layered defence template-content distribution**: Layer 1 (prompt directive) lives in the generator/prompt.md. Layer 2 (static-context verbatim quotes) lives in the per-task `cross-source-parity-table.md` + `predecessor-output.md` static-context files. Layer 3 (evaluator confirmatory grep) lives in the evaluator/prompt.md. The distribution across three template surfaces is consistent and survives both tasks without drift.

### Specific Recommendations

1. **Add `templates/evaluator/php-cross-source-parity.md` as an evaluator template variant** (priority: medium).
   - **Rationale**: Both ifm-5-2's evaluator prompt and ifm-6-1's planned evaluator prompt (per Phase 6's project-plan section) include the same PHP-only profile + Docker preflight + `--testdox` named-test verification + cross-source-parity grep checklist. Bundling these into a reusable evaluator template would prevent each future task from re-deriving the same structure.
   - **Evidence**: ifm-5-2's evaluator/prompt.md (~235 lines), most of which is the PHP-only profile + grep checklist. The same shape will recur in ifm-6-1, ifm-6-3, and any future PHP-side cross-source parity work.
   - **Proposed shape**: A new evaluator template that includes (a) Docker Preflight section verbatim, (b) PHP-only mechanical checks (php-test, with type-check/lint/test/build/browser set to not-applicable), (c) `--testdox` named-test verification with explicit instructions for `--list-tests` discovery count, (d) the cross-source-parity grep checklist (pin sentence at N locations, sentinel strings, ARRAY_FIELD_TYPES set members, no-fixture-case-duplication, single cross-plugin `use` statement audit).

2. **Extend `templates/generator/cross-source-parity-table.md` with a "single-line pin discipline" instruction** (priority: high).
   - **Rationale**: Both ifm-5-1 and ifm-5-2 generators initially wrote the canonical-source pin sentence across two lines for docblock readability, requiring iter-2 fixes. The template already exists; one sentence added closes the recurring friction.
   - **Evidence**: Both process-reflection-generator.md files cite the multi-line-drift pattern as friction.
   - **Proposed change**: Add a sentence to the template's authoring discipline section: "The canonical-source pin sentence must be on a single physical line, regardless of surrounding docblock or comment-block line-length convention, so the evaluator's `rg -F` grep produces a literal single-line match without `--multiline` flags."

3. **Extend `templates/generator/cross-source-parity-table.md` with a "container-path anchor live-verification" sub-discipline** (priority: medium).
   - **Rationale**: ifm-5-2's container-path deviation surfaced because the `predecessor-output.md` briefing claimed a path that did not exist inside the container. The template already has a "Grep-content anchor live-verification discipline" section for verbatim-string anchors; extending the same shape to filesystem-path anchors closes the parallel gap.
   - **Evidence**: ifm-5-2's generator process-reflection cites this as one of three deviation-causing patterns.
   - **Proposed change**: Add a "container-internal path anchors must be live-verified via `docker exec <container> ls -la <briefed-path>` before the briefing is published" instruction, with a one-line worked example.

4. **Extend `templates/documentation/deviation.md` with a "Cross-language encoding edge cases" section** (priority: medium).
   - **Rationale**: ifm-5-2's task-creation-result predicted (and ifm-5-2's actual execution confirmed) the recurring shapes: PHP `{}` vs `[]` distinguishability, `array_key_exists` vs `isset`, integer-vs-string segment coercion, key-order semantics across strict-vs-loose comparators. These shapes will recur for any future cross-language parity work; codifying them in the deviation template's "common deviation shapes" section preempts re-derivation per task.
   - **Evidence**: ifm-5-2's task-creation-result lists these inline as concerns; the actual deviations (Deviations 2 and 3) confirm two of the four shapes surfaced.
   - **Proposed change**: Add a "Common cross-language deviation shapes" subsection to deviation.md listing the four named shapes with worked examples drawn from ifm-5-2 (specifically Deviation 2's key-order pattern and Deviation 3's `pathExists` split).

5. **Promote `cross-source-parity-table.md` from per-task static-context to first-class generator-template-catalogue entry** (priority: low — already done).
   - **Rationale**: Both ifm-5-1 and ifm-5-2 used identically-structured `cross-source-parity-table.md` static-context briefings. The template was already promoted to `templates/generator/cross-source-parity-table.md` before Phase 5 ran (the existing template is what both tasks adapted). This recommendation is **closed** — no follow-up needed.

---

## Phase 5-Specific Analyses

### Appendix A — Cross-Source Parity Audit

Per-fixture-case byte-identical verdict for all 15 cases:

| Case | TS result | PHP result | Verdict |
|------|-----------|------------|---------|
| 1 — move from lostValues to a primitive field in values | PASS | PASS | byte-identical |
| 2 — move from values to another field in values | PASS | PASS | byte-identical (after fixture key-order correction) |
| 3 — delete from lostValues | PASS | PASS | byte-identical |
| 4 — delete from values | PASS | PASS | byte-identical |
| 5 — source missing from both values and lostValues → no-op, no failure | PASS | PASS | byte-identical |
| 6 — target-missing failure when destination is not in fieldConfigs | PASS | PASS | byte-identical |
| 7a — target-is-array failure when destination is a repeater field | PASS | PASS | byte-identical |
| 7b — target-is-array failure when destination is a sections field | PASS | PASS | byte-identical |
| 7c — target-is-array failure when destination is a children field | PASS | PASS | byte-identical |
| 7d — target-is-array failure for path through a repeater (repeater.subfield) | PASS | PASS | byte-identical |
| 8 — multi-rule chain a→b then b→c | PASS | PASS | byte-identical |
| 9 — mixed: first rule succeeds, second rule fails for target-missing | PASS | PASS | byte-identical |
| 10 — empty migrations array returns inputs structurally unchanged | PASS | PASS | byte-identical |
| 11 — dotted-path traversal into a tabs branch succeeds when destination resolves | PASS | PASS | byte-identical |
| 11b — dotted-path source traversal from nested lostValues tabs structure | PASS | PASS | byte-identical |

Independent confirmation:

| Check | Status |
|-------|--------|
| Canonical-source pin at location 1 (fixture `_meta.canonical_source`) | PASS |
| Canonical-source pin at location 2 (`src/lib/migrations/runner.test.ts`) | PASS |
| Canonical-source pin at location 3 (`...wp-component-editor-pro/tests/Migrations/RunnerTest.php`) | PASS |
| Case-name enumeration order matches in fixture and PHP `--testdox` | PASS (1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b) |
| Sentinel `reason` string `target-missing` appears in Runner.php source | PASS (`public const REASON_TARGET_MISSING = 'target-missing';`) |
| Sentinel `reason` string `target-is-array` appears in Runner.php source | PASS (`public const REASON_TARGET_IS_ARRAY = 'target-is-array';`) |
| Sentinel `reason` string `source-missing` appears in Runner.php source | PASS (`public const REASON_SOURCE_MISSING = 'source-missing';` — declared, not emitted; closed-enum grep-discoverable as required) |
| ARRAY_FIELD_TYPES set member `repeater` appears in Runner.php source | PASS (docblock + constant) |
| ARRAY_FIELD_TYPES set member `sections` appears in Runner.php source | PASS (docblock + constant) |
| ARRAY_FIELD_TYPES set member `children` appears in Runner.php source | PASS (docblock + constant) |
| No fixture-case hardcoded in RunnerTest.php (single-source discipline) | PASS (`rg -F 'case 1 — move'` returns zero hits) |

Acceptance criterion AC-7 status: **MET**.

Validation evidence:
- Vitest: `npm run test -- src/lib/migrations/runner.test.ts` reports 31/31 passing (16 original + 15 fixture-driven).
- PHPUnit: premium suite `OK (181 tests, 687 assertions)`; `--testdox` enumerates all 15 fixture cases by name; `--list-tests` returns exactly 15 invocations.
- Fixture byte-identity: `diff tests/fixtures/migrations/parity-cases.json site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` returns no output (byte-identical at this commit).

### Appendix B — Premium-Suite-Default Verification

| Check | Status | Evidence |
|-------|--------|----------|
| `make test` runs premium suite unconditionally | PASS | `make test 2>&1` output contains `[make test] Running premium-plugin suite...` line followed by `OK (181 tests, 687 assertions)` |
| `--testdox` lists 15 data-set invocations for RunnerTest | PASS | `docker exec ... --testdox` shows 15 named cases ("case 1 — move...", "case 2 — move...", ..., "case 11b — dotted-path source traversal...") |
| No per-class env-var gating on RunnerTest | PASS | `rg -F 'getenv' RunnerTest.php` returns zero hits |
| RunnerTest data-set names are legible (case names, not "#0/#1/...") | PASS | `yield $case['name'] => [$case]` keyed-yield pattern in `fixtureCases()` |
| Premium-suite test count delta vs pre-Phase-5 baseline matches expectation (+15) | PASS | Iteration-1 evaluator confirmed delta 166 → 181 = +15; iteration-2 confirmed 181 unchanged + 30 new assertions for mutation-invariant coverage |

### Appendix C — Free/Premium Boundary Audit

| Check | Status | Evidence |
|-------|--------|----------|
| `Runner.php` imports `use WCE\Migrations\Path` (single line; only cross-plugin import) | PASS | `rg '^use ' Runner.php` returns exactly `use WCE\Migrations\Path;` (1 line, 1 hit) |
| No premium-namespace import in free plugin tree | PASS | `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` returns zero hits |
| Runner does NOT call WordPress globals or write functions | PASS | `rg 'update_post_meta\|wp_save_post_revision\|wp_update_post\|do_action\|apply_filters\|UsageIndexer::' Runner.php` returns zero hits |
| Free-plugin `Path` is the only WCE-namespace dependency | PASS | `Runner.php` `use` statements: single `use WCE\Migrations\Path;` |
| A4 Assumption Validation Log row updated to Confirmed | **FAIL** | spec.md line 62 still reads "Pending" — see Medium finding M1 above |

---

## Recommendation: REQUEST_CHANGES

**Rationale**:

Phase 5's load-bearing acceptance criterion (AC-7 — TS↔PHP byte-identical parity across every fixture case) is **MET**. Appendix A confirms all 15 fixture cases pass byte-identically across both runners. Appendix B confirms premium-suite-default-test discipline held. Appendix C confirms the free/premium boundary is intact in the runtime code.

The three-layered defence prescribed by `cross-source-schema-parity` (weight 5) held end-to-end without drift at any pin location, any sentinel string, or any ARRAY_FIELD_TYPES member. Algorithm fidelity is exact at the structural level (TS↔PHP). Mutation-invariant assertions cover all 15 fixture cases.

However, four Medium findings need addressing before the phase is closed:

- **M1**: spec.md A4 row still reads "Pending" despite ifm-5-2 materially confirming the assumption. This is the only audit-trail gap in an otherwise clean phase, but it is the gap the Phase 5 review prompt explicitly calls out as a Medium-severity issue. **Fix**: Update spec.md row A4 to `Confirmed` with citation to ifm-5-2's `use WCE\Migrations\Path` import + green PHPUnit suite. Single-row edit.
- **M2**: Fixture-copy sync obligation has no tooling backstop. **Fix**: Add a `_meta.sync_obligation` field to the canonical fixture documenting the mirror path, or add a host-side or pre-commit sync check. The infrastructure-level fix (Docker bind mount) is out of scope for Phase 5 but should be queued as a pre-Phase-6 task.
- **M3**: Source-lookup-order coverage gap not closed and not captured in spec.md. **Fix**: Either add a 16th fixture case exercising the same-key-in-both-slots scenario, or add an explicit Review Trigger in spec.md naming this gap.
- **M4**: Stale "Six levels up" comment in `RunnerTest.php` class docblock contradicts the actual 3-level path resolution. **Fix**: Update the class docblock to describe the actual three-level peer-plugin hop.

None of these is a blocking issue for the runtime parity contract. M1 + M4 are pure documentation fixes (single edits each). M2 has a low-cost option-1 fix (add metadata to the fixture) plus a queued infrastructure follow-up. M3 has a low-cost option-1 fix (one fixture case) plus a queued spec.md edit.

Three Low findings (L1, L2, L3) are documentation/readability nits and can be addressed at review-fix-author discretion.

Phase 5 is **functionally complete**. Recommending **REQUEST_CHANGES** rather than APPROVE because the audit-trail gaps (M1, M2, M3) and the doc-vs-code drift (M4) are the kind of finding that compound across phases if left unfixed. Phase 6 will exercise the runner via REST endpoints; the Phase 5 review's role is to leave a clean baseline for Phase 6 to build on, including the spec.md status snapshot.

After M1–M4 are resolved (estimated effort: 30 minutes, all narrow edits), the phase can be approved and AC-7 closed.
