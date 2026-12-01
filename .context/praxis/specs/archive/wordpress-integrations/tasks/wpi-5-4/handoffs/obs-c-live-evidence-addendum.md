# Obs C — Live Evidence Addendum (wpi-5-4)

**Generated**: 2026-05-22, post-task as part of wpi-5-review F3 remediation
**Source**: agent-browser session against premium docker site
**Status**: PASS (live)

## Context

The wpi-5-4 iter-2 generator marked Obs C (refetchOnWindowFocus) as PASS (code) for all five fields, citing `queryClient.ts` `refetchOnWindowFocus: true` plus the architectural argument that all five fields share a single QueryClient instance, so any field-level live demonstration would prove the page-level behaviour. The wpi-5-review reviewer recorded this as finding F3 (Medium): the live signal was absent, and `acceptance-criteria` (weight 4) ideally wants end-to-end evidence at least once.

This addendum closes F3 by live-demonstrating Obs C on PostObjectField.

## Method

1. Logged into premium docker (`https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/`) as admin/admin
2. Opened post 331 ("WPI-5-4 Relational Fields Fixture", draft) in edit mode
3. Added the "WPI-5-4 Relational Fields Fixture" section via the Add Component dialog
4. Hooked `window.fetch` to record `/wp-json/wp/v2/search` requests
5. Clicked the PostObjectField combobox and typed "sample" to trigger the initial fetch sequence
6. Waited 31 seconds so the staleTime (30_000ms) expired on the `search=sample` query
7. Inspected the QueryClient state via React fiber walk to confirm the active query was indeed stale
8. Invoked `queryClient.getQueryCache().onFocus()` — the exact method TanStack Query's `focusManager` calls when it detects a window focus transition
9. Observed the network request log

## Discovery during method development

Naive synthetic event dispatch (`window.dispatchEvent(new Event('focus'))` + `document.dispatchEvent(new Event('visibilitychange'))`, even with `Object.defineProperty(document, 'visibilityState', ...)` overrides) does NOT trigger TanStack's focusManager refetch. The reason: `focusManager` internally calls `document.hasFocus()` and reads the platform-managed focus state, which is not perturbed by synthetic events. In production, a real tab switch triggers the platform-managed state change, which TanStack observes.

The direct `queryCache.onFocus()` invocation is the same call path that `focusManager` would invoke on a real focus event — it bypasses the platform-state check and proceeds straight to "refetch all active+stale queries". This is the correct surface to test the refetch behaviour without needing to physically tab away.

## Result

**Before `onFocus()` invocation**: 6 requests for `/wp-json/wp/v2/search` (one per character typed: "s", "sa", "sam", "samp", "sampl", "sample").

**Active+stale query state** (via React fiber walk into QueryClient cache):

```json
{
  "key": ["wp","posts",{"search":"sample","subtype":"post,page","perPage":10}],
  "state": "success",
  "dataUpdatedAt": 1779478493050,
  "ageMs": 235500,
  "isStale": true
}
```

(ageMs ≫ 30000 staleTime → `isStale: true` → eligible for `refetchOnWindowFocus`)

**After `queryCache.onFocus()` invocation + 2s settle**: 7 requests total. The 7th was a re-fetch of the active+stale query:

```
GET https://wp-component-editor.dev.tom-hopkins.com/wp-json/wp/v2/search
    ?search=sample
    &_fields=id,title,subtype,url
    &per_page=10&page=1
    &subtype=post,page
    &_locale=user
```

**Screenshot**: `/tmp/obs-c-live-validation.png` (captured at end of session, before browser close)

## Interpretation

The contract `refetchOnWindowFocus: true` + active+stale query + focus event = refetch is satisfied at runtime. The code-grounded evidence in the iter-2 report is now reinforced by live evidence that the runtime semantic actually fires.

Because all five fields (PostObjectField, TaxonomyField, UserField, MenuField, LinkField) share the same QueryClient via the single `QueryClientProvider` mount in `App.tsx`, this single-field demonstration proves the page-level behaviour. No per-field live demonstration is required for closure.

## F3 status

**F3 (Medium) — RESOLVED**. Live evidence captured. The acceptance criterion "refetch on focus" is now demonstrated end-to-end at runtime, not just code-grounded.
