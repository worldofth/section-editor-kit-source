# Review-Fix Result — wpi-5-review

**Executed by**: orchestrator (in main conversation, per human approval)
**Timestamp**: 2026-05-22
**Source decisions**: `human-decision-result.md`

## Fixes Applied

### M1 (F1): `bootstrapApiFetch` inside `initSectionEditors()` — RESOLVED

**File**: `src/main.tsx`
**Change**: Extracted a dedicated top-level `bootstrap(containers)` function called explicitly before the `containers.forEach(...)` loop. The function carries a doc-comment naming the invariant: "Must run synchronously before any `createRoot(...).render(...)` call so the first apiFetch() invocation from a useQuery hook finds the middleware chain populated. Do NOT wrap this call in a Promise/async/event handler — registration order is the load-bearing invariant." Page-scoped `QueryClient` is now constructed in `bootstrap()` and stored in a module-level `let pageQueryClient` for `initSectionEditors()` to consume.

**Validation**: `npm run type-check` PASS, `npm run lint` PASS.

### M3 (F3): wpi-5-4 Obs C never live-demonstrated — RESOLVED

**Method**: Live-demonstrated on PostObjectField against the premium docker site (https://wp-component-editor.dev.tom-hopkins.com/) via agent-browser session run directly from the main conversation per project memory ("prefer running agent-browser commands directly from main conversation").

**Sequence**:
1. Logged into premium admin as admin/admin.
2. Opened post 331 ("WPI-5-4 Relational Fields Fixture") in the editor.
3. Added the wpi-5-4-fixture section via the Add Component dialog (the fixture YAML is registered).
4. Hooked `window.fetch` to record `/wp-json/wp/v2/search` requests.
5. Typed "sample" in the PostObjectField combobox to trigger the initial fetch sequence (6 requests, one per character).
6. Waited 31s for the staleTime (30_000) to expire.
7. Walked the React fiber tree to retrieve the QueryClient instance and confirmed via `getQueryCache().findAll()` that the active query `["wp","posts",{"search":"sample",...}]` had `state: "success"`, `ageMs: 235500`, `isStale: true`.
8. Invoked `queryClient.getQueryCache().onFocus()` — the exact method TanStack's `focusManager` calls on a real window focus event. Synthetic `dispatchEvent('focus')` does NOT work because `focusManager` internally calls `document.hasFocus()` which reads platform-managed focus state.
9. Observed a 7th request fire: `GET /wp-json/wp/v2/search?search=sample&...` — the active+stale query refetched, exactly as `refetchOnWindowFocus: true` contracts.

**Evidence file**: `tasks/wpi-5-4/handoffs/obs-c-live-evidence-addendum.md` (method, results, screenshot reference)

### Lesson recommendations — APPLIED

- **`wp-apifetch-parse-false-rejects` weight 2 → 3** in `lessons/index.yaml`. Two-task application (wpi-5-1 middleware module + wpi-5-2/5-3 hooks — five hook implementations apply the lesson identically).
- **`mock-referential-stability` weight 2 → 3** in `lessons/index.yaml`. Two-task application (9 test files across wpi-5-2 + wpi-5-3).
- **New lesson `vi-hoisted-for-vi-mock-factory` (weight 2)** authored as `lessons/vi-hoisted-for-vi-mock-factory.md` and registered in `lessons/index.yaml`. `total_lessons` incremented 58 → 59.

### Template recommendations — APPLIED

- **`templates/generator/react-component.md`**: added `vi.hoisted` canonical pattern with WRONG/CORRECT code excerpts and pointer to the new lesson, inserted after the "Write tests alongside implementation" guidance.
- **`tasks/wpi-5-1/generator/bootstrap-architecture.md`** (task-local context): replaced the `import { createNonceMiddleware }` named-import form with `apiFetch.createNonceMiddleware(...)` property-access form, with an in-line TS2614 note.
- **`templates/review/phase-review.md`**: added two new top-level enforcement clauses — "Pre-Spine Headers — Also Non-Negotiable" naming the four required pre-Section-1 headers (Summary / Changes Overview / Validation Results / What's Good) and the C/H/M/L severity-prefix-and-number scheme; "Sub-Header Enforcement Inside Sections 2 and 3" naming the two required sub-headers in Section 2 and the four required sub-headers in Section 3. Both clauses cite phase-4 + phase-5 iter-1 as the historical drift instances.

### Phase-5-review.md format rewrite — APPLIED

The phase-5-review.md file was rewritten from scratch to match the canonical template format:
- Added the four pre-spine headers (Summary, Changes Overview, Validation Results, What's Good).
- Added a Re-Review Status table tracking the six findings from iter-1 with post-fix status (M1 RESOLVED, M2 ACCEPTED, M3 RESOLVED, L1/L2/L3 ACCEPTED).
- Renumbered findings from `F-1..F-6` to severity-prefix-numbered (M1, M2, M3, L1, L2, L3).
- Expanded Section 2 to include explicit `### Prescribed vs Applied Analysis` and `### Suggested Actions` sub-headers.
- Expanded Section 3 to include `### Task Design Assessment`, `### Manifest Summary` (with table), `### Pattern Observations`, and `### Specific Recommendations` sub-headers.
- Preserved all nine Phase 5-Specific Analysis appendices (A–I) unchanged in structure; their content was carried forward, with tweaks to reference the renumbered findings.

## Validation after all fixes

- `npm run type-check`: PASS
- `npm run lint`: PASS

(Tests not re-run — M1 is a pure refactor with no test changes; M3 is documentation-only; lesson/template/review changes are non-code.)

## Status

All approved review actions complete. Ready for documentation step and commit.
