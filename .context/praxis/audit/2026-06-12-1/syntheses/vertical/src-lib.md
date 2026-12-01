# Vertical Synthesis — src-lib
## Area: src/lib/ | Audit: 2026-06-12-1

**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area: src-lib, path: src/lib/)
**Categories in scope:** dead-code, premature-abstraction-and-overengineering, error-handling-theater
**Total verified findings (all categories):** 9
**Severity distribution:** 0 critical, 0 high, 4 medium, 5 low

---

## Per-Category Sections

### dead-code

**Verified finding count:** 4 | **Severity distribution:** 0 critical, 0 high, 4 medium, 0 low
**Verifier file:** `areas/src-lib/handoffs/verifier-dead-code.md`

All four findings survived the verifier pass with high confidence. The most structurally notable are `src-lib-dead-code-3` and `src-lib-dead-code-4` (`areas/src-lib/handoffs/verifier-dead-code.md`), which identify `ResolveResponseEntry` and `ResolveResponseMissing` as exported interfaces whose sole usage is as internal constituents of the `ResolveResponse` union type alias within the same file — no external consumer imports either type directly. Finding `src-lib-dead-code-1` (`areas/src-lib/handoffs/verifier-dead-code.md`) surfaces `MULTI_VALUE_ARRAY_TYPES` as a superseded export in `sectionsDataLayer.ts`, carrying a now-misleading doc-comment claiming it is shared between the data layer and `FieldRenderer`; `isMultiValueField()` has displaced it. Finding `src-lib-dead-code-2` (`areas/src-lib/handoffs/verifier-dead-code.md`) flags `HistoryState` in `historyManager.ts` as an internal implementation-detail interface leaked through an unnecessary export keyword.

**Coverage gaps noted:** None. The verifier confirmed all remaining exported symbols in `src/lib/` have occurrence counts well above the dead-export threshold.

---

### premature-abstraction-and-overengineering

**Verified finding count:** 5 | **Severity distribution:** 0 critical, 0 high, 0 medium, 5 low
**Verifier file:** `areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`

All five findings survived the verifier pass. Confidence ranges from high (findings 1, 3) through medium (findings 2, 5) to low (finding 4). The highest-signal findings are `src-lib-premature-abstraction-and-overengineering-3` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`), which overlaps with the dead-code cluster in `globalSectionsApi.ts` — `ResolveResponseEntry` and `ResolveResponseMissing` are named discriminated-union arms that provide no cross-module contract value since consumers narrow via the `.exists` discriminant rather than importing the named arm types. Finding `src-lib-premature-abstraction-and-overengineering-5` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) surfaces `HistoryManager` as an interface-with-one-implementation pattern: a single concrete implementation inside `createHistoryManager`, imported only by `HistoryContext.tsx` as a `useRef` type annotation, with the test suite never importing the interface type at all. Findings `src-lib-premature-abstraction-and-overengineering-1` and `src-lib-premature-abstraction-and-overengineering-2` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) reinforce the `historyManager.ts` concentration: `HistoryState` and `HistoryConfig` are both exported interfaces with zero or no meaningful external consumers. Finding `src-lib-premature-abstraction-and-overengineering-4` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) flags `createQueryClient` in `queryClient.ts` as a factory-of-one (single call site at `main.tsx:60`) with documented but stable rationale (StrictMode double-render avoidance); confidence is low given that rationale.

**Coverage gaps noted:** None. Pre-filter re-run produced the same candidate set as the finder; all non-flagged candidates were confirmed to have adequate external usage counts.

---

### error-handling-theater

**Verified finding count:** 0
**Verifier file:** `areas/src-lib/handoffs/verifier-error-handling-theater.md`

Category error-handling-theater: no verified findings. The finder evaluated all three catch-block candidates in `apiFetchClient.ts` (the only file in the area containing `catch` keywords) and the verifier confirmed all three exclusions via independent LSP re-runs. The `isStaleNonceError` JSON-parse catch correctly returns `false` to route to a re-throw; the `attachHeartbeatListener` catch is a documented fire-and-forget side effect with a named fallback; `reactive403Middleware` rethrows on the non-stale-nonce path without swallowing diagnostic information. A supplementary `return null` / `return undefined` scan found only precondition guard returns in `historyManager.ts` and a fallback after a loop-throw in `sectionsDataLayer.ts`, neither of which constitutes theater.

**Coverage gaps noted:** None.

---

## Structural Patterns

**Pattern 1 — Leaky public API surface in `globalSectionsApi.ts`**

`globalSectionsApi.ts` appears in both the dead-code and premature-abstraction categories simultaneously. Findings `src-lib-dead-code-3` and `src-lib-dead-code-4` (`areas/src-lib/handoffs/verifier-dead-code.md`) confirm that `ResolveResponseEntry` and `ResolveResponseMissing` have zero external callers in the TypeScript import graph. Finding `src-lib-premature-abstraction-and-overengineering-3` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) independently surfaces the same pair as named union arms with no cross-module contract value. The co-occurrence across two categories from independent passes strengthens the signal: this file's public API surface exports implementation details that consumers do not and should not need to name directly.

**Pattern 2 — `historyManager.ts` as the area's highest-density maintenance cluster**

`historyManager.ts` appears in four of the nine verified findings across both categories: `src-lib-dead-code-2` (`areas/src-lib/handoffs/verifier-dead-code.md`), and `src-lib-premature-abstraction-and-overengineering-1`, `src-lib-premature-abstraction-and-overengineering-2`, `src-lib-premature-abstraction-and-overengineering-5` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`). The pattern is consistent: the module exports `HistoryState` (unused externally), `HistoryConfig` (no external importer), and `HistoryManager` (single external usage site, as a `useRef` type annotation). The dead-code and premature-abstraction categories independently reached `historyManager.ts` via different pre-filters (LSP findReferences vs. factory/interface enumeration), which means this is not an artefact of a shared detection heuristic. The baseline git-stat shows `historyManager.ts` has no recent churn entries — the file has been stable while its export surface accumulated over earlier spec cycles.

**Pattern 3 — Export-visibility as the dominant failure mode, not runtime behavior**

All nine verified findings are export-visibility issues: symbols declared `export` whose external caller count is zero or one. None of the findings indicate runtime defects, logic errors, or behavioral problems. The error-handling-theater category returned zero findings, confirming the runtime error surfaces in `apiFetchClient.ts` are correctly structured. The concentration in export-visibility suggests the area's implementation logic is sound; the issue is that the public API surface of several modules over-exposes internal type shapes that accumulated across spec cycles without being pruned.

**Pattern 4 — Severity ceiling at medium; no critical or high findings**

All four dead-code findings are medium severity; all five premature-abstraction findings are low severity. The absence of high or critical findings, corroborated by a clean type-check baseline (empty tsc output, exit 0) and zero error-handling-theater findings, indicates that `src/lib/` carries no systemic health risk. The verified findings are a surface-cleanup backlog, not evidence of structural debt or pending breakage.

---

## Area-Level Narrative

The `src/lib/` area is structurally healthy: the error-handling surface in `apiFetchClient.ts` is correctly implemented, the type-check baseline is clean, and all nine verified findings are export-visibility issues with no runtime component. The dominant pattern is over-exposition of internal type shapes — `historyManager.ts` alone contributes four findings (dead `HistoryState` and `HistoryConfig` exports, the interface-of-one `HistoryManager`, and the leaked `HistoryState` export flagged by both categories independently), while `globalSectionsApi.ts` contributes three findings that two independent category passes converged on: `ResolveResponseEntry` and `ResolveResponseMissing` are exported discriminated-union arms with zero external consumers. The severity ceiling is medium across the board, and the absence of high or critical findings positions this area's backlog as a targeted API-surface cleanup rather than a structural remediation. The pattern correlates with module stability: both `historyManager.ts` and `globalSectionsApi.ts` show no recent churn in the baseline git-stat, suggesting their export surfaces were set during earlier spec cycles and have not been revisited as consumers evolved to use higher-level abstractions.

---

## Out-of-Scope Observations

None. No candidates were encountered during synthesis that exceeded the scope of the verifier files' inputs. No errors or inconsistencies were detected in the verifier files' content.
