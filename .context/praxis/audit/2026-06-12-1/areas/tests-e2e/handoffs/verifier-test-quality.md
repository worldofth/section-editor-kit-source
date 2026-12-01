# Verifier Handoff — tests-e2e / test-quality

audit: "2026-06-12-1"
area: tests-e2e
category: test-quality
verifier_agent: claude-sonnet-4-6
date: "2026-06-12"

---

## Pre-filter re-execution

Command re-run (scoped to `tests/e2e/`):

```
rg --files -g '**/*.test.{ts,tsx}' tests/e2e/
rg --files -g '**/*.spec.ts' tests/e2e/
```

Output matches the finder's candidate set exactly — 2 `.test.ts` files and 17 `.spec.ts` files (19 total). No discrepancy.

---

## LSP re-verification

**`report` at triage-summariser.test.ts:157:14**

Re-run: `findReferences tests/e2e/shared/triage-summariser.test.ts:157:14`

Result:
```
Found 2 references across 1 files:
  tests/e2e/shared/triage-summariser.test.ts:
    Line 156:11
    Line 157:12
```

Matches the finder's reported result exactly (assignment at line 156, `toBeDefined()` at line 157; no further usage sites). The block closes at line 158 with no additional assertions on `report`.

**`parseHiddenInputWrapper` rg fallback re-verification**

Re-run: `rg -F 'parseHiddenInputWrapper' tests/e2e/ -l`

Result:
```
tests/e2e/utils/parseHiddenInputWrapper.ts
tests/e2e/premium/migrations-content-type-tabs.spec.ts
tests/e2e/premium/migrations-recursive-descent.spec.ts
tests/e2e/premium/mass-migration-content-type-scope.spec.ts
tests/e2e/free/migrations-section-top-of-page.spec.ts
tests/e2e/free/migrations-per-page.spec.ts
```

Import line numbers verified:
- `migrations-content-type-tabs.spec.ts:68` — confirmed import
- `migrations-recursive-descent.spec.ts:45` — confirmed import
- `mass-migration-content-type-scope.spec.ts:53` — confirmed import
- `migrations-section-top-of-page.spec.ts:69` — confirmed import
- `migrations-per-page.spec.ts` — confirmed comment only (line 142: `* extracting from parseHiddenInputWrapper.ts`)

All 4 import usages and the comment-only mention are exactly as the finder reported.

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
    verifier_status: verified
    verifier_notes: "LSP re-run at 157:14 returned identical 2-reference result (declaration + toBeDefined call only); cited_code matches live file at lines 153-158 exactly; pre-filter re-run confirms the file is in the candidate set; finding is byte-identical to the verified finding from 2026-06-11-1 — no source changes have landed since that audit."
```

---

## Coverage gaps

No coverage gaps. The pre-filter re-run produced the same 19-file candidate set as the finder. The finder evaluated all 19 files and produced one finding. No file in the candidate set was unaddressed by the finder's judgment pass.
