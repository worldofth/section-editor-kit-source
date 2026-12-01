# Finder Handoff — tests-e2e / test-quality

audit: "2026-06-12-1"
area: tests-e2e
category: test-quality
finder_agent: claude-sonnet-4-6
date: "2026-06-12"

---

## Pre-filter execution

Command (scoped to `tests/e2e/`):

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

All 19 files entered the judgment pass. The catalogue scope glob is `**/*.test.{ts,tsx}`; per the approved audit plan, `*.spec.ts` files in this area are treated as in scope.

---

## LSP Code Intelligence — shared helper reference analysis

The TypeScript LSP server was active and usable for symbol-usage queries within `.ts` files that are fully indexed by the server. Key results:

**`parseHiddenInputWrapper` (tests/e2e/utils/parseHiddenInputWrapper.ts:70)**

```
LSP findReferences: 1 reference — declaration site only
  (tests/e2e/utils/parseHiddenInputWrapper.ts:70:17)
```

The LSP server did not resolve cross-file references for this symbol. Fallback `rg` confirms it is imported in 5 spec files:
- `tests/e2e/premium/migrations-content-type-tabs.spec.ts:68`
- `tests/e2e/premium/migrations-recursive-descent.spec.ts:45`
- `tests/e2e/premium/mass-migration-content-type-scope.spec.ts:53`
- `tests/e2e/free/migrations-section-top-of-page.spec.ts:69`
- One mention in `migrations-per-page.spec.ts` comments (not an import — the file reimplements the discriminator inline and documents this explicitly)

Assessment: `parseHiddenInputWrapper` is a genuinely shared helper used in 4 spec files. The LSP server's partial indexing of `.spec.ts` files is noted as a limitation (see Process Reflection).

**`DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM` (tests/e2e/shared/docker-config.ts:32, 35)**

```
LSP findReferences (DOCKER_CLI_CONTAINER_FREE):
  Found 4 references across 2 files:
    tests/e2e/shared/docker-config.ts:32:14
    tests/e2e/free/kitchen-sink.spec.ts:61:10, 794:9, 1011:9

LSP findReferences (DOCKER_CLI_CONTAINER_PREMIUM):
  Found 4 references across 2 files:
    tests/e2e/shared/docker-config.ts:35:14
    tests/e2e/premium/kitchen-sink.spec.ts:55:10, 1057:9, 1276:9
```

LSP indexed only the kitchen-sink specs; `rg` confirms additional usages in `migrations-per-page.spec.ts`, `inactive-fields.spec.ts`, `migrations-section-top-of-page.spec.ts` (for FREE) and kitchen-sink.spec.ts (for PREMIUM). The shared constant is properly extracted and in use. No test-quality finding arises from this.

**`toBeDefined()` / structural-assertion sites — LSP evidence for finding confirmation**

```
LSP findReferences on `report` at triage-summariser.test.ts:157:14:
  Found 2 references across 1 file:
    tests/e2e/shared/triage-summariser.test.ts:156:11  (assignment)
    tests/e2e/shared/triage-summariser.test.ts:157:12  (toBeDefined() call)
```

This confirms `report` at line 157 is assigned at line 156 and immediately passed to `toBeDefined()` — the block closes after line 157 with no further assertion on `report`'s properties.

---

## Judgment pass — summary

Each file was read in full or in sufficient depth to evaluate assertion quality, mock chain depth, and gap coverage. Key observations:

**`tests/e2e/shared/triage-summariser.test.ts`** — 13 `it()` blocks across two `describe()` suites. Twelve blocks carry specific per-field or per-shape contract assertions. One block (`'TypeScript type: returned value is assignable to TriageReport'`, line 153–158) carries only `expect(report).toBeDefined()` as its sole runtime assertion. The comment claims a static-type guarantee, but this is already enforced by `tsc`; the runtime assertion adds no contract signal. LSP confirms the block is self-contained (no further assertions on `report`). **Finding raised (carried from 2026-06-11-1, unresolved).**

**`tests/e2e/__meta__/vitest-exclude-boundary.test.ts`** — 2 `it()` blocks. Both carry specific string-containment and count assertions. No structural-only assertions. Pass.

**`tests/e2e/free/kitchen-sink.spec.ts`** — Multi-chain, ~1300 lines. All `toBeDefined()` calls (lines 544, 549, 1178, 1242, 1243) are warm-up assertions in multi-assertion blocks immediately followed by specific property and content assertions (`toContain`, `toMatchObject`, `.section_handle` etc.). No assertion-free blocks. Error path covered by IFM-M2 (Chain 4.4 null-config-path). Pass.

**`tests/e2e/free/migrations-per-page.spec.ts`** — 3 tests covering happy-path move (IFM-M1), source-missing no-op (IFM-M3), and target-missing failure (IFM-M2). Error path explicitly covered. All `toBeDefined()`/`not.toBeNull()` calls are warm-ups in multi-assertion blocks. Pass.

**`tests/e2e/free/inactive-fields.spec.ts`** — 3 tests (render + copy + delete). `toBeDefined()` at line 432 (`expect(sections, 'sections array must be present').toBeDefined()`) is immediately followed by `.length` count assertion and per-section property assertions. `not.toBeNull()` at line 398 is a guard on a hidden input parse — followed by parse and structural assertions. Pass.

**`tests/e2e/free/spot-check-*.spec.ts`** (3 files: section-yaml-save, post-type-yaml-save, clipboard-between-pages) — Single-test spot-checks explicitly scoped to a happy-path round-trip. Catalogue: "Don't flag happy-path-only coverage in spec files that explicitly document their scope as happy-path." `toBeDefined()` at `spot-check-clipboard-between-pages.spec.ts:105` is a warm-up immediately followed by `.section_handle` and `.section_data` property assertions. Pass.

**`tests/e2e/free/migrations-editor.spec.ts`** — Config-editor round-trip. Structural assertions (`toMatch(/^fields:/m)`) are content-structural, not existence-only. Pass.

**`tests/e2e/free/migrations-section-top-of-page.spec.ts`** — Single spot-check flavour spec with Layer 1 + Layer 2 multi-assertion blocks. `not.toBeNull()` at line 252 is a parse guard followed by full hidden-input discriminator and field assertions. Pass.

**`tests/e2e/premium/kitchen-sink.spec.ts`** — Premium mirror of free kitchen-sink with Chain 3 (live preview) and Chain 5 globals. `toBeDefined()` calls (lines 812, 817, 1575, 1632, 1633) are all warm-ups in multi-assertion blocks. `not.toBeNull()` calls (lines 833, 1132, 1331, 1423) are parse guards immediately followed by value access and assertion. Pass.

**`tests/e2e/premium/mass-migration-admin.spec.ts`** — 8+ tests, ~1300 lines. `toBeDefined()` at lines 787 and 790 are warm-up assertions immediately followed by `.length` and `.toContain('wce-preview-error')` assertions. At line 1035, `toBeDefined()` is followed by `.toContain('wce-preview-error')` and `.toMatch(...)`. `not.toBeNull()` at line 956 is a parse guard. Error path explicitly covered (Test 7: error template path returns `wce-preview-error` fragment). Pass.

**`tests/e2e/premium/spot-check-*.spec.ts`** (3 files: section-yaml-save, post-type-yaml-save, relational-dropdown-data-refresh, live-preview-fragment-update) — Single-test spot-checks with documented scope. `toBeDefined()` at `spot-check-relational-dropdown-data-refresh.spec.ts:229` is a warm-up immediately followed by no further assertion — however, reading context shows this is the final check confirming a newly created post is indexed in REST search results; the `toBeDefined()` here asserts the post was found in a `results.find()` call (the meaningful signal is the conditional: if the post is not in results, `found` is `undefined` and `toBeDefined()` fails). This is the `.find()` + `toBeDefined()` pattern, which is a weak assertion form (no follow-on property check), but the semantic intent is a membership test rather than structural confirmation. Not flagged per catalogue guidance on multi-purpose patterns. Pass.

**`tests/e2e/premium/migrations-content-type-tabs.spec.ts`** — Two tests (Test A: React reconcile; Test B: REST apply). `toBeDefined()` at line 338 is a warm-up for the pending-entry guard, immediately followed by `.pathFrom`, `.pathTo`, `.currentValue`, `.proposedShape` assertions. Multi-layer. Pass.

**`tests/e2e/premium/migrations-recursive-descent.spec.ts`** — Two tests (Test A: edit-time TS descent; Test B: mass-migration PHP descent). `toBeDefined()` calls at lines 335, 498, 508 are all warm-up guards immediately followed by specific property assertions (`!.` non-null access + `.toBe()` etc.). `not.toBeNull()` at lines 286 and 424 are `beforeAll`-variable guards. Pass (assertion quality).

**`tests/e2e/premium/mass-migration-content-type-scope.spec.ts`** — REST-side content-type scope coverage. `toBeDefined()` at line 222 is a warm-up guard for a pending-entry find, immediately followed by `.rule.from`, `.rule.to`, `.currentValue`, `.pathFrom`, `.pathTo`, `.proposedShape` assertions. Pass.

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
        - tool: lsp
          command: "findReferences tests/e2e/shared/triage-summariser.test.ts:157:14 (report)"
          result: "2 references — assignment at line 156 and toBeDefined() at line 157; no further property assertions on report in this block"
      cited_code: |
        it('TypeScript type: returned value is assignable to TriageReport', async () => {
          // This test exercises static type-checking: if TriageReport changes and
          // summarise() no longer satisfies it, tsc will flag this line.
          const report: TriageReport = await summarise(FIXTURE_PATH);
          expect(report).toBeDefined();
        });
      references:
        - "tests/e2e/shared/triage-summariser.test.ts:153-158 — full block read"
        - "tests/e2e/shared/triage-summariser.test.ts:1-231 — full file read for multi-assertion context (both describe suites)"
    what: "The 'TypeScript type' test block's only runtime assertion is expect(report).toBeDefined(), which confirms the call returned something but not that it satisfied TriageReport's contract."
    why: "The static-type guarantee the comment claims is already enforced by tsc at compile time; the toBeDefined() runtime assertion adds no correctness signal — a refactor that broke the TriageReport shape (e.g., renamed header to meta) would leave this test green while the ten property-checking sibling tests caught the regression."
    suggested_direction: "Replace the structural toBeDefined() with one specific contract assertion from the TriageReport shape (e.g., assert report.header.status is one of the four valid literals) so the block provides runtime-observable correctness signal independent of tsc."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

- **Finding carried unchanged from 2026-06-11-1**: The single finding (tests-e2e-test-quality-1) is byte-identical to the verified finding from yesterday's audit. No source-code changes have landed in `tests/e2e/` since the 2026-06-11-1 audit (confirmed by the recon-plan's baseline-signal observation: the only commit between audits, 788be87f, touched only framework template files). The finding remains unresolved.

- **LSP partial indexing of `.spec.ts` files**: The LSP server returned declaration-site-only results for `parseHiddenInputWrapper` and for `DOCKER_CLI_CONTAINER_FREE`/`DOCKER_CLI_CONTAINER_PREMIUM` in all spec files except `free/kitchen-sink.spec.ts` and `premium/kitchen-sink.spec.ts`. The LSP does index these two kitchen-sink files but not the smaller migration / spot-check specs. This is a tooling limitation, not a finding — rg supplemented the evidence for all shared-helper usage claims. Recorded here so the verifier knows which LSP calls required rg fallback.

- **`spot-check-relational-dropdown-data-refresh.spec.ts:229` — `.find()` + `toBeDefined()` pattern without follow-on property assertion**: The `expect(found, ...).toBeDefined()` call at line 229 terminates the test block (no `.section_handle` or other property assertion follows, unlike the clipboard spot-check pattern). The semantic intent is a membership check (the post is in REST search results), which `.find()` + `toBeDefined()` achieves. This is weaker than asserting a specific property of `found`, but the test's documented purpose is REST-search reachability confirmation, not contract verification of the result shape. Not flagged as a test-quality finding per catalogue guidance; noted here for human awareness.

- **`execSync` in `migrations-recursive-descent.spec.ts` `beforeAll`/`afterAll`**: The lesson-compliance violation (bare `execSync` in suite setup alongside `execFileSync` in test bodies) noted in yesterday's audit remains unresolved. This belongs in the project-aware `lessons-compliance` finder, not in test-quality.
