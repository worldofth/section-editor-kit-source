# Vertical Synthesis — src-lib

**Area path:** `src/lib/`
**Audit:** 2026-06-11-1
**Recon plan reference:** `.context/praxis/audit/2026-06-11-1/recon-plan.yaml`
**Total verified findings across all categories:** 4
**Severity distribution:** 0 critical, 0 high, 0 medium, 4 low

---

## Per-Category Sections

### dead-code

**Verified findings:** 0
**Severity distribution:** n/a

Category dead-code: no verified findings.

The verifier independently re-ran both deterministic pre-filters (ts-prune and `tsc --noUnusedLocals --noUnusedParameters`) and confirmed the finder's clean result. The project's `tsconfig.app.json` enforces `noUnusedLocals` and `noUnusedParameters` as permanent compiler constraints, providing structural protection that corroborates both tool results. No coverage gaps were identified.

Source verifier file: `areas/src-lib/handoffs/verifier-dead-code.md`

### premature-abstraction-and-overengineering

**Verified findings:** 4
**Severity distribution:** 0 critical, 0 high, 0 medium, 4 low

All four findings are confirmed low-severity, with three at high confidence and one at low confidence. Two findings (`src-lib-premature-abstraction-and-overengineering-1` and `src-lib-premature-abstraction-and-overengineering-2`) concentrate in `src/lib/historyManager.ts` — an exported `HistoryState` interface with zero import sites, and an exported `HistoryConfig` interface never imported externally despite being used internally four times. Finding `src-lib-premature-abstraction-and-overengineering-3` identifies `ResolveResponseEntry` and `ResolveResponseMissing` in `src/lib/globalSectionsApi.ts` as named discriminated-union arms exported with no external consumers beyond their same-file union assembly. Finding `src-lib-premature-abstraction-and-overengineering-4` flags `createQueryClient` in `src/lib/queryClient.ts` as a factory-of-one with a single call site (`main.tsx`), though confidence is appropriately low given the documented StrictMode rationale.

No coverage gaps were noted. The verifier's pre-filter re-run reproduced an identical candidate set to the finder's.

Source verifier file: `areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`

### error-handling-theater

**Verified findings:** 0
**Severity distribution:** n/a

Category error-handling-theater: no verified findings.

The finder examined all 18 non-test `.ts` files under `src/lib/` (including `migrations/`) and produced three candidates, all of which the verifier confirmed as correctly excluded. The `catch { return false }` in `apiFetchClient.ts` is a classification return that rethrows the original error; the empty catch on `attachHeartbeatListener` is a fire-and-forget with an explicit fallback comment; the `return undefined` in `sectionsDataLayer.ts` is a declared return variant handled by a domain throw in the caller. Spot-checks of `historyManager.ts`, `queryClient.ts`, and `migrations/runner.ts` confirmed the finder's exclusion rationale for each. No coverage gaps were identified.

Source verifier file: `areas/src-lib/handoffs/verifier-error-handling-theater.md`

---

## Structural Patterns

**Pattern 1 — Single-module export surface inflation in support modules**

`src/lib/historyManager.ts` is the only file in `src/lib/` with multiple verified findings, each representing an exported type that provides no cross-module contract value. `src-lib-premature-abstraction-and-overengineering-1` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) identifies `HistoryState` as exported with zero import sites; `src-lib-premature-abstraction-and-overengineering-2` identifies `HistoryConfig` as exported but never imported by any consumer. The pattern suggests that when `historyManager.ts` was authored, its API surface was widened by default rather than by demand — a minor but systematic discipline gap in a utility module that has seen no churn since its initial wpi-phase introduction.

**Pattern 2 — Named type decomposition without external contract requirement**

Two findings in separate files share the same structural shape: an exported type or interface is declared to aid internal composition but is never consumed by an external module. `src-lib-premature-abstraction-and-overengineering-3` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) shows `ResolveResponseEntry` and `ResolveResponseMissing` in `globalSectionsApi.ts` exported as named discriminated-union arms that serve only the same-file union definition. The single external caller (`useGlobalSectionOrphanReconciliation.ts`) does not import either name. This pattern — export added at authoring time for the benefit of potential consumers who never materialise — appears in both `historyManager.ts` and `globalSectionsApi.ts`, suggesting it is a recurring stance across `src/lib/` rather than an isolated incident.

**Pattern 3 — Borderline factory-of-one with documented rationale**

`src-lib-premature-abstraction-and-overengineering-4` (`areas/src-lib/handoffs/verifier-premature-abstraction-and-overengineering.md`) flags `createQueryClient` in `queryClient.ts` as a factory function with a single call site. The verifier correctly preserved low confidence because the module's JSDoc documents a concrete StrictMode double-render rationale for the factory shape. This finding does not share the clean "no rationale" profile of the historyManager and globalSectionsApi findings; it is a boundary-case that the downstream review phase should evaluate against the actual StrictMode mount pattern in `main.tsx` before scheduling any change.

**Pattern 4 — Strong error-handling discipline throughout the area**

The clean result across error-handling-theater is a positive structural signal that reinforces the abstraction findings' limited scope. The three candidates the finder evaluated (across `apiFetchClient.ts` and `sectionsDataLayer.ts`) each exhibited deliberate error-path design: classification returns that preserve the original error, fire-and-forget catches with explicit fallback documentation, and declared `undefined` returns handled by domain throws in callers. The absence of any theater finding across 18 non-test files — including the moderately complex `isStaleNonceError` / `reactive403Middleware` / Heartbeat listener chain — indicates that error handling in `src/lib/` follows a consistent and intentional discipline.

---

## Area-Level Narrative

`src/lib/` is a structurally healthy area with a narrow, well-characterised finding profile. The four verified findings are all low-severity, all in the premature-abstraction-and-overengineering category, and all reduce to the same pattern: exported types whose visibility outstrips their actual cross-module contract — `HistoryState` and `HistoryConfig` in `historyManager.ts`, `ResolveResponseEntry`/`ResolveResponseMissing` in `globalSectionsApi.ts`, and the factory-of-one `createQueryClient` in `queryClient.ts` (low confidence). Dead-code and error-handling-theater both returned clean results: the compiler-enforced `noUnusedLocals`/`noUnusedParameters` constraints eliminate the dead-export risk at build time, and the area's error-handling paths show a consistent and intentional discipline across all 18 examined files. The finding pattern does not cluster in high-churn files; `historyManager.ts` and `globalSectionsApi.ts` appear to have received minimal churn since their initial authoring phase (neither surfaces in the baseline's git-stat output for recent commits), which is consistent with low-severity speculative-abstraction findings that were never revisited after the initial feature was delivered. The area presents no critical or high-severity risk, and its dominant signal for downstream phases is a minor export-hygiene pattern rather than any architectural or safety concern.

---

## Out-of-Scope Observations

None. All candidates surfaced during synthesis are grounded in verified findings from the verifier files.
