# Session 17 — wpi-5-review: Phase 5 boundary review

**Task**: wpi-5-review  
**Phase**: 5  
**Type**: review-fix  
**Date**: 2026-05-22  
**Final Verdict**: APPROVE  

---

## Summary

Phase 5 reviewed the TanStack Query migration for relational fields across all four implementation tasks (wpi-5-1 foundation, wpi-5-2 PostObjectField + TaxonomyField, wpi-5-3 UserField + MenuField + LinkField with useContentSearch deletion, wpi-5-4 browser validation). The review examined the reactive 403 middleware architecture, QueryClient configuration, useContentSearch deletion-completeness, LinkField scope-expansion discipline, and stale-nonce browser-test evidence across five phase-specific appendices (A–E), plus process observations aggregated from twelve per-task reflection files and twelve process-reflection artefacts.

The human-decision step received the initial APPROVE verdict with six findings (M1–M3, L1–L3), approved M1 and M3 fixes, all lesson and template recommendations, and surfaced a process observation: phase-5 and phase-4 reviews had drifted from the canonical phase-review template format, propagating drift because phase-5's prompt cited phase-4 as a worked example. The review-fix step applied all approved changes: M1 extracted a top-level `bootstrap()` function in `src/main.tsx` with explicit invariant documentation; M3 live-demonstrated Obs C `refetchOnWindowFocus` via direct `queryCache.onFocus()` invocation on the premium site; lesson weight bumps and new lesson authored; template updates applied; phase-5-review.md rewritten in canonical template format with Summary, Changes Overview, Validation Results, What's Good headers, C/H/M/L severity-prefixed findings, required Section 2 and Section 3 sub-headers; phase-review.md template updated with two new enforcement clauses preventing future drift.

---

## Decisions Captured

**Decision 1 (Code Findings)**
- M1 (`bootstrapApiFetch` inside `initSectionEditors()`): FIXED (extracted to top-level function with invariant doc-comment)
- M2 (useContentSearch + LinkField not in spec Requirements): ACCEPTED (documentation-only; deferred to full-spec review)
- M3 (Obs C refetchOnWindowFocus not live-demonstrated): FIXED (live-demonstrated via direct `queryCache.onFocus()` invocation)
- L1 (`wp.apiFetch.nonceMiddleware` global): ACCEPTED (observation only; no action)
- L2 (screenshot filename mismatch): ACCEPTED (cosmetic citation typo; both files exist)
- L3 (LinkField pre-existing pattern): ACCEPTED (pre-existing, flagged for reader awareness)

**Decision 2 (Lessons)**
- `wp-apifetch-parse-false-rejects` weight 2 → 3: APPROVED and APPLIED
- `mock-referential-stability` weight 2 → 3: APPROVED and APPLIED
- `vi-hoisted-for-vi-mock-factory` new lesson (weight 2): APPROVED and APPLIED (`lessons/vi-hoisted-for-vi-mock-factory.md` authored; `lessons/index.yaml` updated; total_lessons 58 → 59)

**Decision 3 (Templates)**
- `templates/generator/react-component.md` vi.hoisted canonical pattern: APPROVED and APPLIED
- Task-local `tasks/wpi-5-1/generator/bootstrap-architecture.md` api-fetch property-access form: APPROVED and APPLIED
- `templates/review/phase-review.md` enforcement clauses (pre-spine headers, Section 2/3 sub-headers): APPROVED and APPLIED

---

## Appendix Outcomes

| Appendix | Title | Verdict |
|----------|-------|---------|
| A | Reactive 403 middleware architecture audit | PASS |
| B | QueryClient configuration audit | PASS |
| C | useContentSearch deletion-completeness audit | CLEAN |
| D | LinkField scope-expansion discipline audit | WELL-HANDLED |
| E | Stale-nonce browser-test evidence assessment | STRONG |
| F | Boundary discipline across tasks | PASS |
| G | Lessons enumeration discipline | PASS |
| H | Bundle-growth measurement | ACCEPTABLE |
| I | Spec acceptance-criteria mapping | PASS |

---

## Review-Fix Outcome

### Approved Findings Remediated

- **M1** (`bootstrapApiFetch` registration timing): Extracted to dedicated top-level `bootstrap(containers)` function in `src/main.tsx` before the `containers.forEach(...)` loop. Function carries doc-comment: "Must run synchronously before any `createRoot(...).render(...)` call so the first apiFetch() invocation from a useQuery hook finds the middleware chain populated. Do NOT wrap this call in a Promise/async/event handler — registration order is the load-bearing invariant." Page-scoped `QueryClient` constructed in `bootstrap()` and stored in module-level `let pageQueryClient`. Type-check + lint PASS after fix.

- **M3** (Obs C `refetchOnWindowFocus` acceptance criterion): Live-demonstrated on PostObjectField via direct agent-browser session against premium docker site. Method: (1) logged into premium admin, (2) opened post 331 with fixture block, (3) typed "sample" to trigger initial search requests, (4) waited 31s for `staleTime: 30_000` to expire, (5) confirmed via React fiber walk that active query was `isStale: true`, (6) invoked `queryClient.getQueryCache().onFocus()` (the exact method TanStack's focusManager calls internally; synthetic `dispatchEvent('focus')` insufficient because focusManager calls `document.hasFocus()` internally), (7) observed 7th request fire for the active+stale query confirming refetch on focus. Evidence recorded at `tasks/wpi-5-4/handoffs/obs-c-live-evidence-addendum.md`.

### Approved Lessons Drafted

- **`wp-apifetch-parse-false-rejects` weight 2 → 3**: Updated in `lessons/index.yaml`. Grounding: two-task application (wpi-5-1 middleware module + wpi-5-2/5-3 four hooks — five implementations apply the lesson identically). Discipline held consistently across two task boundaries.

- **`mock-referential-stability` weight 2 → 3**: Updated in `lessons/index.yaml`. Grounding: two-task application (wpi-5-2 + wpi-5-3; nine test files apply module-level-constant pattern). Discipline held across both task boundaries with no rediscovery cost.

- **`vi-hoisted-for-vi-mock-factory` new lesson (weight 2)**: Authored as `lessons/vi-hoisted-for-vi-mock-factory.md` with explicit Vitest `vi.mock` hoist-collision pattern and canonical `vi.hoisted(() => ({ mockFn: vi.fn() }))` fix. Registered in `lessons/index.yaml`. Two-task application: wpi-5-2 generator discovered the collision (one iter cost), wpi-5-3 inherited the pattern cleanly via predecessor-output handoff. `total_lessons` incremented 58 → 59.

### Approved Catalogue Changes Applied

- **`templates/generator/react-component.md`**: Added `vi.hoisted` canonical pattern to testing-pattern section with explicit WRONG/CORRECT code excerpts and pointer to the new `vi-hoisted-for-vi-mock-factory` lesson. Prevents re-discovery for the next React + TanStack Query task.

- **`tasks/wpi-5-1/generator/bootstrap-architecture.md`** (task-local context file): Replaced the `import { createNonceMiddleware }` named-import form with property-access form `apiFetch.createNonceMiddleware(...)`. Added one-line TS2614 note. This task-local file is the canonical context for any future apiFetch-bootstrapping tasks; fixing it prevents the named-import trap recurring.

- **`templates/review/phase-review.md`**: Added two new top-level enforcement clauses — "Pre-Spine Headers — Also Non-Negotiable" (names the four required pre-Section-1 headers: Summary, Changes Overview, Validation Results, What's Good; names the C/H/M/L severity-prefix-and-number scheme) and "Sub-Header Enforcement Inside Sections 2 and 3" (names the two required sub-headers in Section 2 and four required in Section 3). Both clauses cite phase-4 + phase-5 iter-1 as historical drift instances. Prevents the next phase's prompt from propagating format drift.

- **Phase-5-review.md format rewrite**: The `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md` file was rewritten from scratch to match canonical template format. Added four pre-spine headers (Summary, Changes Overview, Validation Results, What's Good). Added Re-Review Status table tracking six findings with post-fix status. Renumbered findings from `F-1..F-6` to severity-prefix form (M1–M3, L1–L3). Expanded Section 2 with explicit `### Prescribed vs Applied Analysis` and `### Suggested Actions` sub-headers. Expanded Section 3 with `### Task Design Assessment`, `### Manifest Summary` (with table), `### Pattern Observations`, and `### Specific Recommendations` sub-headers. Preserved all nine Phase 5-Specific Analysis appendices (A–I) in structure; content carried forward with tweaks to reference the renumbered findings.

---

## Mechanical Checks at Review-Fix Close

- `npm run type-check`: PASS (clean output after M1 fix)
- `npm run lint`: PASS (clean output after M1 fix)
- `rg useContentSearch src/`: zero matches (deletion proof)
- `ls src/hooks/useContentSearch.ts`: no such file
- `git diff e5bf10ac~1..HEAD --name-only -- 'tests/e2e/**/*.spec.ts'`: empty (no Playwright spec added)

---

## Phase 5 Closure Signal

Phase 5 is fully complete. All implementation tasks (`wpi-5-1`, `wpi-5-2`, `wpi-5-3`, `wpi-5-4`) have passed and the phase review has approved. The TanStack Query migration achieves its architectural anchor: relational fields (PostObjectField, TaxonomyField, UserField, MenuField, LinkField) all consume typed hooks on a shared `@wordpress/api-fetch` + `@tanstack/react-query` substrate. The reactive 403 middleware + WP Heartbeat tick listener + QueryClient retry-suppression form a defensible three-layer nonce-refresh architecture validated end-to-end. All eleven Phase 5 spec acceptance criteria are met, plus the LinkField cross-cut extension. Assumption A5 ("Heartbeat-based proactive nonce refresh handles the common case; reactive fallback is rare") is confirmed at the spec level.

The next pending task is `wpi-6-1` (Phase 6: Premium shortcode field — feature-flag plumbing).

---

## Review Process Reflection

**What went well:**

- The predecessor-output handoff pattern (wpi-5-1 → 5-2 → 5-3 → 5-4) eliminated foundation-surface ambiguity. The wpi-5-1 public API surface was documented once and reused cleanly across four tasks without backtracking.
- Four parallel implementation handoffs synthesized cleanly because each task's scope was named loud and early in its own task-creation result. The cross-task scaffolding-cleanup discipline at wpi-5-2 → wpi-5-3 was visible by reading two task-creation results: wpi-5-2 named "useContentSearch must remain", wpi-5-3 named "deletion is the task's signature."
- Deletion sweep mechanical checks gave instant `useContentSearch` discipline signal. `ls src/hooks/useContentSearch.ts` returning "no such file" and `rg useContentSearch src/` returning zero matches are byte-symmetric proofs. Both cheap to run; both close the audit dimension definitively.
- Stale-nonce three-request sequence transcribed verbatim was unambiguous. The wpi-5-4 generator's Section 4.2 quotes the URL, method, status, body excerpt, and X-WP-Nonce header for each of the three requests. Confidence in architecture-anchor validation comes from this verbatim shape. No re-execution was needed; spot-checking screenshots against the report's claims was sufficient.
- Cross-task validation of latent foundation bugs is the canonical signal. wpi-5-4's iter-1 surfaced two bugs silently in place since wpi-5-1 (Bedrock admin-ajax path, free/premium build profile mismatch). Both fixed out-of-band before iter-2 confirmed PASS. The "browser test catches what unit test misses" pattern executed cleanly.

**What was difficult:**

- Twelve process-reflection files synthesized into one Process Observations subsection. Aggregating friction patterns across twelve reflections required careful reading, not skimming. Clustering into 6 friction items and 5 effective patterns took cognitive effort but the Process Observations subsection is now load-bearing for the next phase's prompt design.
- The architectural-anchor depth gradient was subtle for M1. `bootstrapApiFetch` is inside `initSectionEditors()` which is called at module bottom. Today this is safe (defer attribute, synchronous order); tomorrow it could break silently with a single async wrapper. Walking the gradient between "correct today" and "fragile to refactor" is exactly the place where a phase-review reviewer adds value beyond per-task evaluation.

**What I would do differently next time:**

- Run mechanical checks earlier. `npm run type-check`, `npm run lint`, and deletion sweeps are cheap and gate the verdict. If either had failed it would have shifted the review-fix scope materially.
- Read lesson-detail files for prescribed lessons being weight-bumped. This would have surfaced existing application-grounding precedent to cite in the recommendations, making them more precise.
- Compose Section 2 and Section 3 before the appendices, not after. The canonical structure puts them as second and third primary sections; their priority should be reflected in composition order.

---

## Process Observation: Phase Review Format Drift

The original phase-5-review (iter-1 before rewrite) drifted from the canonical template format that phase-1, phase-2, and phase-3 followed. Specifically: opened directly at Section 1 with no Summary / Changes Overview / Validation Results / What's Good headers, used `F-N` continuous numbering instead of `C/H/M/L` severity prefixes, and collapsed Section 2 + Section 3 sub-headers into running prose. Phase-4 had the same drift. Both inherited the format from each other rather than from the canonical template.

This drift propagated because the wpi-5-review task prompt cited "Phase 4's wpi-4-review/review/prompt.md as the worked example" — propagating drift forward. The human-decision step flagged this as a root-cause observation requiring template enforcement to prevent Phase 6 inheritance.

Resolution (Review-Fix): Updated `templates/review/phase-review.md` with two new top-level enforcement clauses naming the pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) and the C/H/M/L severity-prefix scheme as "Non-Negotiable", and the required sub-headers inside Section 2 and Section 3 as explicitly enforced. These clauses cite phase-4 + phase-5 iter-1 as the historical drift instances. The template is now the only protection against format drift across phases — future phase-review prompts cannot inherit drift if the template's structural contract is explicit and enforceable.
