# Finder Handoff — tests-e2e / test-quality

audit: "2026-06-11-1"
area: tests-e2e
category: test-quality
finder_agent: claude-sonnet-4-6
date: "2026-06-11"

---

## Pre-filter execution

Command run (scoped to `tests/e2e/`):

```
rg --files -g '**/*.test.{ts,tsx}' tests/e2e/
rg --files -g '**/*.spec.ts' tests/e2e/
```

Output — candidate set (19 files):

```
tests/e2e/shared/triage-summariser.test.ts
tests/e2e/__meta__/vitest-exclude-boundary.test.ts
tests/e2e/free/migrations-per-page.spec.ts
tests/e2e/free/inactive-fields.spec.ts
tests/e2e/free/spot-check-post-type-yaml-save.spec.ts
tests/e2e/free/migrations-editor.spec.ts
tests/e2e/free/spot-check-section-yaml-save.spec.ts
tests/e2e/free/spot-check-clipboard-between-pages.spec.ts
tests/e2e/free/migrations-section-top-of-page.spec.ts
tests/e2e/free/kitchen-sink.spec.ts
tests/e2e/premium/mass-migration-admin.spec.ts
tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts
tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
tests/e2e/premium/spot-check-section-yaml-save.spec.ts
tests/e2e/premium/migrations-content-type-tabs.spec.ts
tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts
tests/e2e/premium/migrations-recursive-descent.spec.ts
tests/e2e/premium/mass-migration-content-type-scope.spec.ts
tests/e2e/premium/kitchen-sink.spec.ts
```

All 19 files entered the judgment pass. The catalogue scope glob is `**/*.test.{ts,tsx}`; per the approved audit plan, `*.spec.ts` files in the area are treated as in scope.

---

## Judgment pass — summary

Each file was read in full or in sufficient depth to evaluate assertion quality, mock chain depth, and gap coverage. Findings are limited to cases where the quality threshold fails; all other files passed cleanly. Key observations per file group:

**`tests/e2e/shared/triage-summariser.test.ts`** — 11 `it()` blocks. Ten blocks carry specific per-field or per-shape assertions that constitute genuine contract coverage. One block (`'TypeScript type: returned value is assignable to TriageReport'`, line 153) carries only `expect(report).toBeDefined()` as its runtime assertion. The comment documents the intent as a TypeScript static-type check, but `toBeDefined()` adds no runtime signal: `summarise()` is already called and assigned; the structural assertion confirms only that the call returned something non-null. The claimed static-type guarantee is enforced by `tsc`, not by this assertion. → **Finding raised.**

**`tests/e2e/__meta__/vitest-exclude-boundary.test.ts`** — 2 `it()` blocks. Both carry specific contract assertions (string containment of exclude globs, file-count > 0). No structural-only assertions. Pass.

**`tests/e2e/free/kitchen-sink.spec.ts`** — Multi-chain, ~1300 lines. All `toBeDefined()` calls are warm-up assertions in multi-assertion blocks (e.g., line 544: `expect(fragBody.fragments).toBeDefined()` immediately followed by `.toBeDefined()` on a sub-key and `.toContain()` on HTML content). No assertion-free blocks. Error paths covered by IFM-M2 (target-missing failure) and Chain 4.4 (null-config-path) within the same file. Pass.

**`tests/e2e/free/migrations-per-page.spec.ts`** — 3 tests covering happy-path move (IFM-M1), source-missing no-op (IFM-M3), and target-missing failure (IFM-M2). Error path explicitly covered. Pass.

**`tests/e2e/free/inactive-fields.spec.ts`** — 3 tests: render check, copy + toast, delete + Layer 2 readback. `toBeDefined()` at line 432 is a warm-up in a multi-assertion block (followed by `.toBeGreaterThan(0)` and property assertions). Pass.

**`tests/e2e/free/spot-check-*.spec.ts`** (3 files) — Single-test spot-checks. Each is explicitly scoped to a happy-path round-trip, which is documented as the spec's purpose. No claim of comprehensive error coverage. Per catalogue: "Don't flag happy-path-only coverage in spec files that explicitly document their scope as happy-path." Pass.

**`tests/e2e/free/migrations-editor.spec.ts`** — Config-editor round-trip for the migrations UI surface. Structural assertions (`toMatch(/^fields:/m)`) are content-structural, not existence-only. Pass.

**`tests/e2e/free/migrations-section-top-of-page.spec.ts`** — Single happy-path test with Layer 1 + Layer 2 multi-assertion blocks. Explicitly a spot-check flavour spec. Pass.

**`tests/e2e/premium/kitchen-sink.spec.ts`** — Premium mirror of the free kitchen-sink, with Chain 3 (live preview) and Chain 5 (globals) added. Same multi-assertion discipline as free. `toBeDefined()` calls are warm-up assertions in multi-assertion blocks. Pass.

**`tests/e2e/premium/mass-migration-admin.spec.ts`** — 8+ tests, ~1300 lines. `toBeDefined()` at lines 787 and 790 are warm-up assertions immediately followed by `.toBeGreaterThan(0)` and `.toContain()`. At line 1035, `toBeDefined()` is followed by `.toContain('wce-preview-error')` and `.toMatch(...)`. All are multi-assertion blocks. Error path explicitly covered (Test 7: error template path returns `wce-preview-error` fragment). Pass.

**`tests/e2e/premium/spot-check-*.spec.ts`** (3 files) — Single-test spot-checks with documented scope. Pass.

**`tests/e2e/premium/migrations-content-type-tabs.spec.ts`** — Two tests (Test A: React reconcile; Test B: REST apply). Multi-layer assertions. Pass.

**`tests/e2e/premium/migrations-recursive-descent.spec.ts`** — Two tests (Test A: edit-time TS descent; Test B: mass-migration PHP descent). Multi-layer assertions. `toBeDefined()` at line 335 is a warm-up in a multi-assertion block. **Note on `execSync` usage**: the `beforeAll`/`afterAll` blocks use bare `execSync` (lines 204, 219, 232, 241, 253, 260, 267) despite the spec comment acknowledging the subprocess-injection-via-args-array lesson. This is a lesson-compliance violation, not a test-quality finding in this category — it belongs in the project-aware `lessons-compliance` finder. Test assertion quality is high. Pass (assertion quality).

**`tests/e2e/premium/mass-migration-content-type-scope.spec.ts`** — REST-side content-type scope coverage. Multi-assertion blocks throughout. Pass.

---

## Findings

```yaml
findings:
  - finding_id: "tests-e2e-test-quality-1"
    file: tests/e2e/shared/triage-summariser.test.ts
    line: 153-158
    category: test-quality
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg (pre-filter scope enumeration)
          command: "rg --files -g '**/*.test.{ts,tsx}' tests/e2e/"
          result: "tests/e2e/shared/triage-summariser.test.ts (included in candidate set)"
      cited_code: |
        it('TypeScript type: returned value is assignable to TriageReport', async () => {
          // This test exercises static type-checking: if TriageReport changes and
          // summarise() no longer satisfies it, tsc will flag this line.
          const report: TriageReport = await summarise(FIXTURE_PATH);
          expect(report).toBeDefined();
        });
      references:
        - "tests/e2e/shared/triage-summariser.test.ts:153-158 — full block read"
        - "tests/e2e/shared/triage-summariser.test.ts:1-159 — surrounding suite read for multi-assertion context"
    what: "The 'TypeScript type' test block's only runtime assertion is expect(report).toBeDefined(), which confirms the call returned something but not that it satisfied TriageReport's contract."
    why: "The static-type guarantee the comment claims is already enforced by tsc at compile time; the toBeDefined() runtime assertion adds no correctness signal — a refactor that broke the TriageReport shape (e.g., renamed header to meta) would leave this test green while the ten property-checking sibling tests caught the regression."
    suggested_direction: "Replace the structural toBeDefined() with one specific contract assertion from the TriageReport shape (e.g., assert report.header.status is one of the four valid literals) so the block provides runtime-observable correctness signal independent of tsc."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

- **`execSync` in `migrations-recursive-descent.spec.ts` `beforeAll`/`afterAll`**: Lines 204, 219, 232, 241, 253, 260, 267 use bare `execSync` for docker exec WP-CLI calls that construct shell command strings directly (e.g., the `wp eval` call at line 232 embeds PHP with `\\$wpdb` — a shell-injection surface). The spec comment at line 32-34 documents "Decision 4 — all suite-level setup uses `execSync`" but contradicts the subprocess-injection-via-args-array lesson (weight 2), which the same file partially honours in the test body via `execFileSync` with an args array (lines 212-215, 224-227). The mixed usage — `execSync` in beforeAll/afterAll, `execFileSync` in test bodies — is inconsistent. This is a lesson-compliance violation scoped to the project-aware `lessons-compliance` finder, not to test-quality.

- **`mass-migration-admin.spec.ts` `execSync` dynamic imports**: Tests 2, 4, 5, 6, 7, 8, 9 use `const { execSync } = await import('node:child_process')` inside test bodies. These are also lesson-compliance candidates for the project-aware finder.

- **`readHiddenInputWrapper` inline duplication**: `tests/e2e/free/inactive-fields.spec.ts` lines 400–429 re-implements the wrapper-shape discriminator inline (not using `parseHiddenInputWrapper`), with a note citing the `cross-spec-test-helper-duplication-silent-drift` lesson (weight 4). This is a pattern-drift finding in the inconsistent-patterns category, not test-quality.
