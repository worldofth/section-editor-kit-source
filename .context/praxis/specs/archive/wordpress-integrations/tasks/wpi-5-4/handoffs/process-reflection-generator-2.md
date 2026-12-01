# Process Reflection — Generator — wpi-5-4 Iteration 2

**Task**: wpi-5-4  
**Phase**: wordpress-integrations Phase 5  
**Generator Iteration**: 2  
**Date**: 2026-05-22

---

## Summary of iter-2 scope

Iter-2 re-ran the full browser validation suite against the **premium** docker site. The two iter-1 fixes (`fetchFreshNonce()` Bedrock path + spec.md update) were pre-validated before browser work began. This iteration focused on live-site evidence of all five relational fields and the stale-nonce simulation on the correct premium build.

---

## What went well

**The premium site immediately unblocked all five relational fields.** Unlike iter-1 where the free build gated everything behind "not available in this build", the premium site has `wordpress-relational: true` and all five field types were registered and functional from the first page load.

**The stale-nonce simulation produced clean, unambiguous evidence.** The three-request sequence was verified both manually (direct `fetch()` calls in browser console) and via the full `wp.apiFetch()` middleware chain. The `window.ajaxurl` fix from iter-1 was confirmed working — `/wp/wp-admin/admin-ajax.php` returned a valid nonce. The recovery was transparent to the user in the field dropdown UI.

**`wp.apiFetch.nonceMiddleware` is the correct corruption target.** Unlike iter-1 where `window.wpceData.nonce` was the assumed corruption point (and didn't exist), the correct handle is `wp.apiFetch.nonceMiddleware.nonce` which is set by `@wordpress/api-fetch`'s default nonce middleware. This is the same object that `bootstrapApiFetch()` registers and that `reactive403Middleware` reads/writes. Corrupting this single reference exercises the full middleware chain.

**TanStack Query cache behavior illuminated correctly.** The observation that cached "phase" results served from the cache (not triggering a new 403 recovery) was initially puzzling, but understanding `staleTime: 30_000` explains it completely — within 30 seconds of a successful fetch, TanStack Query serves cached data without a network request. This is correct behavior, not a bug. Recognizing this avoided a false negative.

---

## What was difficult

**Fixture persistence via WP-CLI failed silently.** The WP-CLI `post meta add 331 _wce_data '...'` command set `_wce_data` with the legacy `{"sections":[...]}` format, but WCE's reconciliation expects `{"$wceWrapper":true,"values":{"content":[...]}}`. The editor loaded with the section data in `lostValues` and showed "No components added yet". The correct approach — adding the component via the WCE editor UI and saving the draft — produced the right format. This consumed time in debugging what appeared to be a save/persist issue.

**WCE editor save behavior in the post editor is opaque.** Clicking "Save Draft" submitted the `wce_data` hidden input via the WordPress post form. But the save didn't consistently update `_wce_data` in the database, possibly because the `wce_data` input name is different from the `_wce_data` meta key and the PHP save handler may require specific conditions. The data was in the React state and hidden input correctly; the database persistence had a lag or format mismatch. For validation purposes, the in-session data was sufficient.

**MenuField combobox ref resolution required `find text` fallback.** The `SelectTrigger` from shadcn/Radix renders a `role="combobox"` button without an ARIA label on the outer element — the label text "Select a menu..." is only inside the button as a `SelectValue`. The snapshot system treats it as an unlabeled combobox, causing `@e100` to match 9 elements. The `find text "Select a menu..." click` semantic locator worked correctly.

**The `make wp` command conflict with `--` options.** The `make wp SITE=premium plugin list --status=active` pattern fails because make interprets `--status=active` as its own options. The `make wp-cli SITE=premium CMD='...'` pattern avoids this. This isn't new but worth noting for future test plans.

---

## What I would do differently

**Use the `make wp-cli` pattern from the start for complex WP-CLI commands.** The `make wp SITE=... command --flags` pattern only works with positional-style commands; any `--flag=value` flags confuse make. Document this in the test plan.

**Add a fixture fixture-format validation step.** Before running agent-browser, verify that any WP-CLI-stored `_wce_data` has the correct WCE wrapper format (`{"$wceWrapper":true,...}`). A simple Python/jq check on the stored meta would catch the format mismatch before spending browser time diagnosing "no components added yet".

**Pre-create test data before starting agent-browser.** Navigation menus, categories, and test users should be provisioned via WP-CLI (with appropriate permissions) or noted as a pre-flight setup step that requires WP admin UI, before the agent-browser session begins. This avoids interleaving fixture setup with per-field observation, which clutters the session and makes the screenshots harder to interpret.

---

## Findings specific to iter-2

**`wp.apiFetch.nonceMiddleware` is NOT the same reference as `nonceMiddlewareRef`** in `src/lib/apiFetchClient.ts`. The `wp.apiFetch.nonceMiddleware` is a property exposed by the `@wordpress/api-fetch` package (set by WordPress core or by our `createNonceMiddleware` call). Corrupting it DOES affect the registered middleware because they share the same object reference — but this is a property of how `@wordpress/api-fetch` registers nonce middleware globally. Any future refactor that creates a private reference would break this console-based corruption approach.

**TanStack Query `staleTime: 30_000` means stale-nonce recovery can be masked by cache hits within 30 seconds.** For unambiguous stale-nonce simulation, use a search term that has never been previously searched in the same session, OR wait >30 seconds between the previous successful fetch and the corruption test. Alternatively, use `wp.apiFetch()` directly (bypasses TanStack Query cache entirely) for the definitive three-request sequence test.
