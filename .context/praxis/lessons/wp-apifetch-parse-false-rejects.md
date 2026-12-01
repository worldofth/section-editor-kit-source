# `wp.apiFetch({ parse: false })` rejects with the Response object on non-2xx

**What we learned**: WordPress's `wp.apiFetch` helper, when called with `{ parse: false }`, REJECTS the returned Promise with the raw Response object on any non-2xx status code — it does NOT resolve with `{ status, ... }` like a naive `fetch` wrapper would. Code that handles 409 / 404 / 422 responses must `try { ... } catch (err) { if (err instanceof Response) ... }` and parse `await err.json()` (or read `err.status`) inside the catch branch. Tests must mock the rejection branch with `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))` — using `mockResolvedValueOnce({ status, ... })` will pass a unit test but fail at runtime because the production code never reaches the success branch.

**Origin story**: pa-9-2 iter-1 (premium-architecture-and-section-tools Phase 9). `RowActions.tsx` was wired to handle the 409 "blocked" response by reading the parsed body and surfacing affected pages in `DeleteWithUsageDialogue`. Unit tests passed. In browser, the Delete button never opened the dialogue — the click hit the apiFetch call, the server returned 409 with the affected_pages list, but `wp.apiFetch({ parse: false })` rejected with the Response and the `.then()` branch silently never fired. pa-9-2.5 iter-1 caught this during browser testing (the missing dialogue was visible); iter-2 added rejection-path tests using real `Response` instances and rewrote `RowActions.tsx` to handle both branches via `try/catch (err instanceof Response)`. Three pa-9-2 iterations had passed unit tests on the wrong assertion shape; one iter-2 fix corrected both the production code and the test mocks.

**When it applies**:
- Any new code calling `wp.apiFetch({ parse: false })` and needing to handle non-2xx responses (409 conflict, 404 not-found, 422 unprocessable, etc.)
- Migrating existing apiFetch usage from `parse: true` (the default, which throws a `WP_Error`-shaped object) to `parse: false` (which gives raw Response access)
- Writing tests for any apiFetch consumer that depends on non-2xx response bodies — the mock shape MUST match the actual rejection contract

**Counter-examples**:
- `wp.apiFetch({ parse: true })` (the default) — this resolves with the parsed body on 2xx and throws a `WP_Error` shape on non-2xx. Different contract; `try/catch` works without `instanceof Response`.
- Plain `fetch()` calls — these always resolve with the Response object regardless of status; consumers must check `response.ok` themselves. Different again.
- Pure 2xx-only flows where a non-2xx is treated as an unhandled error (e.g., simple GET fetches without server-side conflict semantics) — the rejection still fires, but the code can let it bubble.

**Validation**: 1 validation — pa-9-2 / pa-9-2.5 (premium-architecture-and-section-tools Phase 9). Three failed iterations on pa-9-2 with passing unit tests but broken browser behaviour; pa-9-2.5 iter-2 fix corrected both the production catch-branch logic in `RowActions.tsx` and the test mocks in `RowActions.test.tsx` to use `mockRejectedValueOnce(new Response(...))`. Mechanical-check verification at HEAD: `RowActions.tsx` has explicit `catch (err)` with `err instanceof Response` discrimination; `RowActions.test.tsx` uses `mockRejectedValueOnce` with `Response` instances on the rejection-path tests.
