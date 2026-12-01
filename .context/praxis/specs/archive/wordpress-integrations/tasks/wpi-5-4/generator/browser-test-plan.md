# Browser Test Plan — wpi-5-4

This file pre-resolves the per-scenario browser-test contract for Phase 5's validation gate. Read it fully before launching agent-browser; it names every observation point so iter-1 lands clean.

## Setup

### Site

**Premium** docker site at `https://wp-component-editor.dev.tom-hopkins.com/`. Credentials and login flow in `.context/praxis/config/commands.json` under `browser-testing.wp-login-flow`.

Use the **premium** site (`SITE=premium`) — relational fields (`post-object`, `taxonomy`, `user`, `menu`, `link`) are gated to the premium build via `wordpress-relational: true` / `compound-fields: true` in `build-profiles/premium.yaml`. The free build does not register these field types, so browser-testing them on the free site is impossible.

If the docker stack is down, bring it up first:

```bash
make up SITE=premium
make isAccessible
```

### Required posts / fixture state

You need at least one published or draft post that exposes EACH relational field type. Do a structured pre-flight audit BEFORE launching agent-browser — this shifts post-discovery friction out of agent-browser iterations and into a single one-time read.

**Pre-flight post audit** (run all four commands and save output to `handoffs/pre-flight-post-audit.txt`):

```bash
# 1) Enumerate every published/draft post with _wce_data, with title, post_type, modified date:
cd /data/projects/wp-component-editor/ && make wp SITE=premium post list --meta_key=_wce_data --format=table --fields=ID,post_title,post_type,post_status,post_modified --posts_per_page=50

# 2) For each candidate post, peek at the _wce_data shape to see which field types are present.
# Run this against the most-promising post IDs from step 1 (typically the kitchen-sink demo posts named "Test", "Demo", "All Fields", "Yoast WCE Test ..." etc):
cd /data/projects/wp-component-editor/ && make wp SITE=premium post meta get <POST_ID> _wce_data | python3 -c "import json, sys; d = json.loads(sys.stdin.read()); print(json.dumps(d, indent=2)[:3000])"

# 3) Identify which field types each candidate exposes by greping for the field-type discriminator (post-object, taxonomy, user, menu, link):
cd /data/projects/wp-component-editor/ && make wp SITE=premium post meta get <POST_ID> _wce_data | rg -o '"type":"(post-object|taxonomy|user|menu|link)"' --no-filename | sort -u
```

**Selection rule**: pick the post that has the MOST field-type coverage. Ideal: a single post exposes all five field types. Acceptable: two or three posts that collectively cover all five (test each scenario on whichever post exposes that field).

**Record the chosen post(s)** in your handoff's Pre-flight section: post ID, post title, URL slug, field-types exposed.

**If no suitable post exists**, create a minimal demonstrator:

```bash
cd /data/projects/wp-component-editor/ && make wp SITE=premium post create --post_type=page --post_title="WPI-5-4 fixture" --post_status=draft --porcelain
# Then add _wce_data via meta update referencing a section with the four relational fields.
# The simplest path: clone an existing post's _wce_data and edit to ensure each relational field type appears at least once.
```

Record fixture provisioning as a pre-approved deviation.

**Skipped-on-fallback path**: if WP-CLI is unreachable (docker stack issue), skip steps 1–3 of the audit and ask the orchestrator (or human) for a known kitchen-sink post URL. Note the fallback in the handoff. Do NOT proceed without identifying a fixture post — landing on a random admin screen and hoping for the best burns iterations.

### Pre-flight checks

Before launching agent-browser:

1. **Plugin state**: `make wp SITE=premium plugin list --status=active --fields=name,version` — confirm `wp-component-editor` and `contact-form-7` are active. (Yoast/wordpress-seo doesn't matter for this task.)
2. **Build state**: confirm `dist/assets/main-*.js` exists. If absent, run `npm run build:premium` first (relational fields are registered only in the premium build).
3. **Login**: log in via agent-browser per `commands.json`'s wp-login-flow.

## Per-field scenarios (4 fields × 4 observations = 16 base observations)

For EACH of the four relational fields (PostObjectField, TaxonomyField, UserField, MenuField):

### Observation A — Open dropdown, confirm fresh fetch

1. Navigate to the post-edit screen for your fixture post.
2. `snapshot -i` to identify the field's combobox/dropdown trigger.
3. Click the trigger via `@ref`.
4. Open the network panel (or capture pre-click + post-click `snapshot -i` deltas) and confirm:
   - A fetch fires against the expected `/wp/v2/...` endpoint.
   - The response is 200.
   - The dropdown renders the response data.
5. For PostObjectField and UserField (search-driven), type a query and confirm the second fetch fires with the search term in the URL.

### Observation B — Refetch on mount (page reload)

1. With the dropdown closed, reload the post-edit screen (Ctrl+R / Cmd+R).
2. Open the same dropdown again.
3. Confirm a NEW fetch fires (not a cache hit from before reload). The QueryClient config has `refetchOnMount: 'always'`; the first dropdown-open after reload MUST fire a request.

### Observation C — Refetch on focus (tab-blur-refocus)

1. With the dropdown open or just-closed, switch the browser to a different tab for >5 seconds.
2. Return focus to the editor tab.
3. Within 1-2 seconds, observe a refetch in the network panel.

   The QueryClient config has `refetchOnWindowFocus: true`; window-blur followed by refocus must trigger a refetch on currently-mounted queries.

   For MenuField specifically: MenuField's `useMenuList` is mounted on render (no explicit dropdown-open requirement). The refetch should fire as soon as the editor tab refocuses, regardless of dropdown state.

### Observation D — Field-specific contract

- **PostObjectField**: confirm subtypes filtering works (if the field config has `subtypes: ['page']`, the response items have `subtype: 'page'`). Confirm pagination via `fetchNextPage`: the SearchCombobox should support "load more" or infinite-scroll; verify a second-page fetch fires when scrolling or paging.

- **TaxonomyField**: confirm hierarchical rendering. If the taxonomy has parent-child terms (e.g., Category > Subcategory), confirm the dropdown displays them in hierarchical order with indentation.

- **UserField**: confirm capability-gated endpoint. As `admin` you have `list_users`; the request should go to `/wp/v2/users` (no `?who=authors`). To test the alternate path, you'd need a user without `list_users` cap — note this as a follow-up rather than block on it. Confirm avatar URLs render in the dropdown.

- **MenuField**: confirm fetch-on-mount (no search required). The dropdown should populate immediately when the field renders. Confirm all menus appear in the dropdown.

### LinkField (cross-cut from wpi-5-3)

LinkField is a fifth relational field (consumes `usePostSearch` with `postType: 'page'`). Run the same A-D observations against it:

- Open dropdown → page search fires against `/wp/v2/search?subtype=page`.
- Reload page → refetch on next open.
- Tab-blur-refocus → refetch.
- Pick a page → confirm the link composition (page-ID stored, page title cached in field state, URL field auto-populated).

## Stale-nonce simulation (the architecture-anchor validation)

This is the most important scenario in this task — it exercises the wpi-5-1 reactive 403 middleware end-to-end.

### Steps

1. Navigate to the post-edit screen. Open the network panel and clear it.
2. Open DevTools console. Run:

   ```js
   window.wpceData.nonce = 'bogus-nonce-12345'
   ```

   (If `wpceData` has been frozen, alternative: clear the `wordpress_logged_in_*` cookie via `document.cookie = 'wordpress_logged_in_HASH=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'` — you'll need the actual cookie hash from inspection.)

3. Open one of the relational field dropdowns (any of the four).
4. Observe the network panel:
   - **First request** to `/wp/v2/...`: 403 response with body containing `"code":"rest_cookie_invalid_nonce"`.
   - **Second request** to `/wp-admin/admin-ajax.php?action=rest-nonce`: 200 response with a fresh nonce in the body.
   - **Third request** to `/wp/v2/...` (replay): 200 response with the actual data.
   - The dropdown should populate with data despite the initial 403 — the user sees no error.

5. After successful replay, confirm `window.wpceData.nonce` is now the fresh nonce (the middleware mutated `nonceMiddlewareRef.nonce`, but `window.wpceData.nonce` may or may not be updated depending on the wpi-5-1 implementation — read the foundation code to confirm whether the middleware syncs back to the global).

### Expected outcome

The dropdown populates within ~1-2 seconds despite the bogus initial nonce. The user-visible UX is identical to a normal open (just slightly delayed). The console shows no error.

### Failure modes to report

- **No replay** — first 403 surfaces as a user-facing error. The reactive middleware was not wired correctly.
- **Replay loop** — the request retries indefinitely (more than two 403s). The QueryClient's retry predicate isn't suppressing replay on `rest_cookie_invalid_nonce` correctly.
- **Wrong endpoint for fresh nonce** — admin-ajax.php returns 0 or 404. The `fetchFreshNonce()` helper has the wrong path.

## Heartbeat-driven proactive refresh (lightweight observation)

Optional but valuable: with the editor open for >60 seconds, observe the WP Heartbeat tick in the network panel (a POST to `/wp-admin/admin-ajax.php?action=heartbeat`). If the response payload contains a `rest_nonce` field, confirm `window.wpceData.nonce` (or `nonceMiddlewareRef.nonce` via DevTools inspection if the foundation exposes it) updates within 1-2 seconds.

If the WP install does NOT return `rest_nonce` in Heartbeat ticks (because the PHP filter from wpi-5-1 was not added, or Heartbeat doesn't include it by default), note this as an observation. The reactive 403 middleware still covers the failure case; Heartbeat is the proactive layer.

## Evidence capture

For EACH observation, capture:

- A screenshot (saved to `/run/user/1000/agent-browser/tmp/screenshots/`). Reference by filename in your report.
- The relevant network-panel entries transcribed verbatim (request URL, method, status, response excerpt). Do NOT paraphrase — paste the URL and status as recorded.
- Any console errors or warnings.

Per the project memory's agent-browser patterns: always `snapshot -i` first then `@ref`; never pass label text to click/fill; close agent-browser before restart to avoid stale sessions.

## Reporting

Write a structured report at `handoffs/generator-result-{N}.md` with one section per field + a section for the stale-nonce scenario + a section for the Heartbeat observation. Each section's outcome is one of: `PASS`, `FAIL`, or `PARTIAL` with rationale.

The overall task verdict is `pass` only when ALL four field scenarios pass AND the stale-nonce simulation passes (Heartbeat observation is optional/informational).

## Browser-crash fallback (per lesson browser-crash-fallback-via-analysis, weight 4)

If agent-browser becomes unresponsive or crashes mid-scenario:

1. Close and restart agent-browser.
2. If the failure persists, fall back to code-analysis evidence:
   - Read `src/lib/apiFetchClient.ts` and trace the reactive 403 middleware logic. Quote the relevant code excerpts in the report.
   - Read each migrated field component and trace its hook-consumption path. Confirm `useInfiniteQuery` (or `useQuery` for menu) is correctly bound.
   - Read `src/lib/queryClient.ts` and confirm the retry predicate is correct.
   - For the network-evidence-equivalent: use `curl -b cookiejar.txt` to issue a manual `/wp/v2/users` request with a deliberately bogus `X-WP-Nonce` header and confirm the 403 response shape matches what the middleware expects.

Fallback verdicts grounded in code + curl evidence are valid. Note the fallback path was used in the report.
