# Code Review: field-type-coverage-audit - Phase 9: Data-Refresh Dropdown Spot-Check

## Summary

Phase 9 is a single-task phase (`ftc-9-1` + `ftc-9-review`) whose deliverable is one new Playwright spot-check spec at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`. The spec regression-pins ftc-7-1's removal of the empty-search length-gate from `usePostSearch.ts` (the `enabled && search.trim().length > 0` clause that previously disabled the `useInfiniteQuery` when the user opened a dropdown without typing). The spec creates a deterministic `wce_e2e_test` post via REST, opens the post-object dropdown for the `referenced_post` field on the post's edit screen WITHOUT typing, and asserts (Layer 1) that the new post surfaces as a `getByRole('option', …)` in the dropdown list and (Layer 2) that REST `/wp/v2/search?search=&type=post` returns the post id. An `afterEach` REST DELETE removes the test post on teardown. The phase landed in a single commit (`d1aaf698`) on top of Phase 8's end (`ae69fc21`).

The load-bearing structural contract for Phase 9 is the **regression-net invariant** — the spec must fail under a reverted hook fix and pass under the intact fix, with asset-hash transitions captured as empirical evidence of bundle integrity. The iter-6 evaluator (the passing iteration) ran the full baseline → reverted → restored cycle and recorded: `main-ZP979-eQ.js` (baseline, PASS, 10,814 ms) → `main-BVxLFSn8.js` (reverted, FAIL with `toBeVisible` timeout on Layer 1 `getByRole('option', …)` after 15s) → `main-ZP979-eQ.js` (restored, PASS, 10,650 ms). Per Appendix A, this is the **PASS** verdict for the regression-net invariant — the spec catches the regression it was designed to catch, the failure shape under revert is diagnosable as "dropdown options did not resolve" (the exact Layer 1 timeout the prompt's Regression-Net Invariant section predicted), and the hash transitions confirm the build pipeline is integral.

The spec went through 6 iterations. Iters 1–5 surfaced and absorbed five distinct infrastructure issues: (1) section-picker label regex mismatch (`/kitchen-sink-premium/i` did not match the space-separated human label "Kitchen Sink Premium"); (2) `referenced_post` fixture lacked `options.post_type: wce_e2e_test`, causing the SearchCombobox to query `subtype=post` rather than `wce_e2e_test`; (3) mu-plugin `wce_e2e_test` post-type registration lacked `exclude_from_search => false`; (4) WP 6.9.1's `WP_REST_Post_Search_Handler` only accepts public post types in its subtype list, requiring a `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter; (5) the generic `[role="combobox"]` locator matched the LinkField's Radix `SelectTrigger` button (rendered above PostObjectField in field order) rather than the SearchCombobox `<input>`. The iter-6 fix anchored the locator to the "Referenced Post" label and traversed up to the `space-y-2` wrapper, then selected `input[role="combobox"]`.

The fix discipline across all six iterations honoured `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3): every surfaced failure was resolved before pass, no failure was passed through as baseline. The mu-plugin extensions (iter-4 `exclude_from_search` flag + iter-5 search-handler subclass) are recorded as a single `implementation_approach` deviation with `pre_approved: true, budget_counted: false` per user in-conversation approval ("the change needed to get this to work is always in scope").

The phase's fixture-isolation discipline is honoured at runtime — `git diff tests/e2e/fixtures/` at review time is clean (no leftover working-tree mutations); the iter-2 fixture edit to `kitchen-sink-premium.yaml` (`options.post_type: wce_e2e_test`) was committed as part of the phase deliverable, not a stash-leak from spec execution. The cross-source schema parity counts re-run at review time match the iter-6 evaluator: 11 hits for `wce_e2e_test` in spec / 17 in mu-plugin / 1 in fixture, byte-identical.

The substantive findings are: one Medium (M1) on the predecessor-output.md scope-boundary statement ("No edits to committed fixtures" + "No new fixtures") not matching the eventual deliverable scope (one fixture edit + two mu-plugin extensions), all approved in-conversation but not reflected back into the static context's "What's NOT in scope" section as an authoring-time correction; one Medium (M2) on the deviation record's grouping (a single deviation entry covers two distinct mu-plugin fixes spanning iter-4 and iter-5 — defensible but the audit-trail visibility could be sharper); one Low (L1) on the iteration cost (5 iterations of infrastructure surface area for a single-task phase — characteristic of "Playwright as a deeply-coupled discovery surface" friction); one Low (L2) on the fixture edit absent from the predecessor-output.md "Existing fixture surface" section. No Critical findings; no High findings.

All five mechanical validation gates re-run at review time pass clean exit 0 (type-check, lint, full Vitest 2037 tests / 130 files, lint:config, lint:config:field-types, premium build). The Playwright dispatch result is inherited from iter-6 evaluator's handoff (re-dispatch not feasible in this review session without the user's Docker context).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` | +231/-0 (new) | PASS — Layer 1 + Layer 2 shape correct; empty-search code path exercised (no `.fill()`/`.type()` before Layer 1); afterEach REST DELETE with `force=true`; timestamp-suffixed title; nonce extraction discipline; apiFetch rejection-shape guard on Layer 2 GET |
| `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | +2/-0 | PASS (with M1 attribution) — adds `options: { post_type: wce_e2e_test }` to `referenced_post` field; this is a committed fixture edit not declared in the predecessor-output's scope statement, approved in-conversation per user guidance |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +56/-0 | PASS (with M1 attribution) — adds `exclude_from_search => false` to wce_e2e_test registration; adds `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter; both inside the env-gate, idempotent class declaration via `class_exists` guard, inline rationale for the WP-version-specific workaround |

The progress-tracking churn (task index, progress session, handoffs across 6 iterations, task folders) is large but routine pipeline bookkeeping; the load-bearing source-tree changes are the three files above.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` — `tsc -b --noEmit` exit 0 |
| Lint | PASS | `npm run lint` — `eslint .` exit 0 |
| Tests | PASS | `npm run test` — 2037 passed / 130 files / 21.97s |
| Build | PASS | `npm run build` — premium profile built in 2.84s; emitted `main-ZP979-eQ.js` (matches the iter-6 baseline hash, confirming bundle integrity) |
| lint:config | PASS | 11 section YAMLs + 3 post-type YAMLs checked, 0 failed |
| lint:config:field-types | PASS | 29 free + 10 pro field-type YAMLs checked, 0 failed |
| Playwright `spot-check-premium` (iter-6) | PASS (per evaluator) | 2 tests (setup-premium + spec), 10,814 ms wall-clock, 120s budget, ~11× headroom |

All mechanical gates from `.context/praxis/config/commands.json` re-run at review time pass. The Playwright dispatch result is inherited from the iter-6 evaluator handoff (re-dispatch not feasible in this sandbox without the user's docker compose context); the asset-hash chain captured there is the authoritative regression-net evidence (see Appendix A).

## What's Good

- **The regression-net invariant verification ran cleanly and produced PASS.** Per Appendix A: baseline `main-ZP979-eQ.js` PASS → reverted `main-BVxLFSn8.js` FAIL with the exact failure shape predicted ("Layer 1 toBeVisible timeout on getByRole('option', …) after 15s — element not found") → restored `main-ZP979-eQ.js` PASS. The hash chain confirms the build pipeline rebuilt the bundle on each revert/restore (no stale-bundle false positives), and the failure shape is unambiguously attributable to the length-gate reintroduction (not a syntax error, not a different code path). The spec is correctly wired as a regression-net per the Phase 9 acceptance contract.
- **Multi-layer assertion shape is correctly applied per `playwright-spec-multi-layer-assertion-shape` (weight 4).** Layer 1 (spec lines 191–203) focuses then clicks the SearchCombobox input WITHOUT any preceding `.fill()` or `.type()` call — verified independently by reading the spec source. The Layer 1 trigger is the empty-search code path, exactly what the regression-net invariant requires. Layer 2 (spec lines 215–229) issues `page.request.get('/wp-json/wp/v2/search?search=…&type=post')` with `expect(searchResp.ok()).toBe(true)` at line 220–223 immediately preceding `await searchResp.json()` at line 224 — the apiFetch rejection-shape discipline is honoured. Layer 3 is correctly absent (no cross-system readback required for a UI + REST regression).
- **Fixture isolation is upheld at runtime.** Per Focus area F3: `git diff tests/e2e/fixtures/` at review time returns clean — the iter-2 fixture edit to `kitchen-sink-premium.yaml` was committed as part of the phase deliverable, not a stash-leak from spec execution. The afterEach REST DELETE with `force=true` cleanly removes the created post; the iter-6 evaluator confirmed `wp post list --post_type=wce_e2e_test` after the dispatch shows only the permanent fixture post (id=346). The created post title is timestamp-suffixed (`Spot Check Post ${Date.now()}`) preventing collision on retry.
- **Cross-source schema parity is byte-for-byte across all consumers.** Per Focus area F4: re-running the grep tabulation at review time confirms 11 hits for `wce_e2e_test` in the spec, 17 in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, 1 in `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. Spec REST URLs (`/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true` at line 43; `/wp-json/wp/v2/wce_e2e_test` at line 87; `/wp-json/wp/v2/search?search=&type=post` at line 217) match the mu-plugin's `register_post_type('wce_e2e_test', …)` byte-for-byte.
- **Test-failures-never-out-of-scope (weight 5) was honoured across all six iterations.** Every surfaced failure was resolved before pass; no failure was passed through as `baseline: true`. Five distinct infrastructure issues (iter-1 selector regex; iter-2 fixture options; iter-3 evaluator-side diagnosis; iter-4 exclude_from_search; iter-5 search-handler subclass; iter-6 ancestor-scoped locator) were each absorbed in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral` with explicit user approval recorded ("the change needed to get this to work is always in scope"). The discipline is honoured even though the iteration cost was high — the failures were real production-or-infrastructure issues, not flakes.
- **Live-vs-synthetic browser-gate discipline was correctly applied per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — applied inversely.** The spec creates a synthetic `wce_e2e_test` post via REST against the existing committed mu-plugin-registered post type — exactly the right surface for Playwright. The spec does NOT reference live-site post ids (e.g., 222, 224), DO-NOT-REVERT markers, or live-fixture context files. This confirms the spec-design choice is correct (the task-creation-result's "Live-vs-Synthetic Browser-Gate Pre-Check" section was load-bearing in scope).
- **The bundle-rebuild precondition was honoured at every iteration with mtime-and-hash verification.** Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): the iter-6 evaluator captured bundle (`2026-05-28 12:12:38 main-ZP979-eQ.js`) vs source files (`2026-05-27 10:37:29 src/hooks/usePostSearch.ts` + `2026-05-27 10:37:30 src/hooks/useUserSearch.ts`); bundle is ~26 hours newer than source. Re-running `npm run build` at review time produces `main-ZP979-eQ.js` — the same hash the iter-6 baseline expected, confirming bundle integrity end-to-end.
- **Apifetch rejection-shape discipline is correctly applied.** The Layer 2 GET at line 216 is followed by `expect(searchResp.ok(), ...).toBe(true)` at line 220–223 before `await searchResp.json()` at line 224. The Layer 0 REST POST at line 87 uses try/catch with `resp.ok()` check at line 95 before `await resp.json()` at line 96. The afterEach DELETE at line 42 is intentionally unguarded (best-effort cleanup pattern — a cleanup failure must not mask the test result), and this is annotated as a cleanup-warning via `test.info().annotations.push` when it throws.
- **The locator solution for the SearchCombobox is robust against field-ordering hazards.** The iter-6 fix anchors to the "Referenced Post" label text, traverses up to the `space-y-2` wrapper (the PostObjectField root per `PostObjectField.tsx` line 114), then locates `input[role="combobox"]` — discriminating against the Radix `SelectTrigger` button (`role="combobox"` rendered as a `<button>`) from the LinkField above. This is a stronger pattern than `input[role="combobox"]` alone, which would only be safe while `linkData.type === 'url'` (the LinkField's SearchCombobox only renders for the `page` type).
- **No `describe.serial` invocations introduced; the spec is independently runnable.** Per the evaluator's iter-6 check: `rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` returns zero hits. The afterEach pattern guards the cleanup against partial-failure cases (createdPostId is null-checked before DELETE).
- **Cross-spec helper divergence was correctly evaluated against the existing two spot-checks.** The iter-6 evaluator's three-pattern audit (wpApiSettings.nonce extraction, REST POST create wce_e2e_test, afterEach REST DELETE) confirmed byte-identical shape with `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` and `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`. The extract threshold (N ≥ 3) is now met for the REST POST + afterEach DELETE patterns; the helpers are not yet extracted, which is defensible per `cross-spec-test-helper-duplication-silent-drift` (weight 4) — the threshold has just been reached, the three implementations are byte-identical (no drift to consolidate), and a future fourth spot-check would tip the balance toward extraction. This is correctly recorded in the evaluator's qualitative-audit table as informational, not as a finding.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `predecessor-output.md` scope-boundary statement diverged silently from the eventual scope; not corrected in the static context after the in-conversation approval.**

The `tasks/ftc-9-1/generator/predecessor-output.md` "What's NOT in scope for this task" section (lines 105–111) explicitly states:

> - No edits to `src/hooks/usePostSearch.ts` (or any production source).
> - **No edits to committed fixtures.**
> - **No new fixtures.**
> - No agent-browser orchestration …
> - No coverage of UserField or LinkField …

The deliverable diverged from these scope boundaries:

- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` received a committed edit (`options: { post_type: wce_e2e_test }` on the `referenced_post` field) — this is a "committed fixture edit", contradicting the predecessor-output's "No edits to committed fixtures" line.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` received two committed extensions (`exclude_from_search => false` flag, and the `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter). The predecessor-output did not explicitly enumerate mu-plugin extensions as out-of-scope; the omission is plausibly an implicit allowance, but the deliverable shape was not anticipated at task-authoring time.

The scope expansion was approved in-conversation per the user's guidance ("the change needed to get this to work is always in scope") and recorded as a single `implementation_approach` deviation with `pre_approved: true, budget_counted: false` per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3). The deliverable is correct and the discipline is honoured. The friction is that the predecessor-output.md static context file — which is meant to be the canonical authoring-time reference for the task's scope — does not reflect the in-conversation correction. A future re-read of this static context (e.g., during a Phase 10 audit, or by a future generator that uses this task as a template) would surface a contradictory scope statement against the committed deliverable.

The fix shape is one of:
- (a) Update `predecessor-output.md` lines 106–108 inline with a note: *"Originally scoped out at task-authoring time; in-conversation user approval during iter-4/iter-5 expanded scope to include one fixture edit (kitchen-sink-premium.yaml options.post_type) and two mu-plugin extensions (exclude_from_search flag + WCE_E2E_Post_Search_Handler subclass). See `tasks/index.yaml`'s ftc-9-1 deviation entry."*
- (b) Leave the static context as-is (preserving the original authoring-time intent) but add a "Scope Expansion Record" appendix at the bottom that points at the deviation entry.

Option (a) is recommended — the static context is the canonical source future readers consult; the in-conversation amendment is otherwise invisible to anyone who doesn't read the iteration handoffs. Option (b) is the lighter-touch alternative if option (a) is felt to rewrite history.

This finding is Medium because it affects the auditability of the deviation trail. The deliverable is correct; the documentation gap is the issue. The Section 2 / Section 3 disciplines for "static-context-briefing inaccuracy" (now formalised as Phase 8's queued Section 2 Action 3 from `phase-8-review.md` — `recipe-file-staleness-vs-runtime-read-canonical-source`) apply here at the scope-statement level, not just the shape-statement level.

**M2 — Deviation record groups two independent mu-plugin fixes under a single entry; audit-trail visibility could be sharper.**

The `tasks/index.yaml` ftc-9-1 deviation entry (lines 443–447) groups iter-4's `exclude_from_search => false` flag addition and iter-5's `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter into a single `implementation_approach` deviation with `budget_counted: false, pre_approved: true`. The rationale ("Both changes are latent infrastructure necessary for the spec's REST POST and REST GET calls to succeed") groups them by purpose — and that grouping is defensible.

However, the two fixes are independently surfaceable and the iter-4 → iter-5 chain illustrates two distinct WordPress-internal contracts:
- **iter-4** addresses the `exclude_from_search` default for `public => false` post types (a WP-core behaviour stable since WP 4.7) — the fix mirrors the pattern in `wce_descent_test` and `wce_e2e_test_tabs`.
- **iter-5** addresses the WP 6.9.1-specific limitation that `WP_REST_Post_Search_Handler::__construct()` builds its subtype list from `get_post_types(['public' => true, 'show_in_rest' => true])` — `exclude_from_search` has no effect on this path; the only mechanism is the `wp_rest_search_handlers` filter (no `rest_post_search_subtypes` filter exists in WP 6.9.1).

Splitting the deviation into two entries (one per WP-contract layer) would make the audit trail tighter — a future maintainer hitting the same problem could grep the deviations for either contract independently. The current grouping is not wrong, but it conflates two findings under a single description; the iter-5 finding is harder to surface without reading the iter-5 evaluator handoff in full.

The fix shape is to split the deviation into two entries in `tasks/index.yaml` ftc-9-1 deviations array, with the descriptions pointing at the respective root-cause WordPress contracts (one for `exclude_from_search` default, one for `WP_REST_Post_Search_Handler::__construct()` subtype gate). Priority is Medium because the deviation budget treatment (both `budget_counted: false, pre_approved: true`) remains unchanged — this is purely an audit-trail readability improvement. If the user prefers the current grouping for narrative coherence, this finding can be downgraded to Low.

### Low (L)

**L1 — Five-iteration infrastructure cost is characteristic of "Playwright as a deeply-coupled discovery surface" friction.**

The iteration history (iter-1 selector regex; iter-2 fixture options; iter-3 evaluator diagnosis; iter-4 exclude_from_search; iter-5 search-handler subclass; iter-6 ancestor-scoped locator) shows that of the six iterations, five were structural-precondition discoveries that the Playwright dispatch surface revealed only at runtime. The process-reflection-generator.md and process-reflection-evaluator.md collectively flag this pattern with several iter-N+1 suggestions:

- iter-3 suggestion: add a "subtype routing pre-flight" step to the generator prompt directing it to read `getSubtypes()` in PostObjectField.tsx and verify the fixture's `options.post_type` aligns with the spec's created post type.
- iter-4 suggestion: add a check that any `public=false` post type queried via `/wp/v2/search?subtype=<type>` has `exclude_from_search => false` in the mu-plugin.
- iter-5 suggestion: when an evaluator recommends a specific WordPress filter hook name, verify the filter exists in the installed WP version via `rg -rn '<filter_name>' site/web/wp/wp-includes/` before naming it.
- iter-5 suggestion (Phase 3 selector-type audit): for specs using `[role="combobox"]` as a locator, verify the locator discriminates between `input[role="combobox"]` (SearchCombobox) and `button[role="combobox"]` (Radix Select).

Each of these is a one-shot pre-flight that would have moved a discovery from a 60-90 second Playwright dispatch cycle to a 1-second grep at authoring time. The cumulative iteration cost (5 real iterations × Playwright dispatch wall-clock + bundle rebuild + Docker preflight) is bounded but characteristic of a friction pattern that recurs in any Playwright-touching task. Recording as Low (informational) — the iteration discipline held (every failure was real, every fix was correct), and the cost was absorbed via in-conversation user approval; the friction is the right shape to codify in template improvements rather than a finding against the deliverable. See Section 3 Recommendation R1 for the structural fix.

**L2 — `predecessor-output.md` "Existing fixture surface" section did not anticipate the `subtype` routing requirement.**

The predecessor-output's "Existing fixture surface" section (lines 53–87) reproduces the `kitchen-sink-premium.yaml` `referenced_post` field declaration but does not include `options.post_type`. The section concludes (line 87): *"Opening it on a freshly-created `wce_e2e_test` post drives the empty-search code path"* — which assumes the dropdown will surface `wce_e2e_test` posts. The assumption is not borne out by the production code: `PostObjectField` calls `getSubtypes(config)` and passes the result to `usePostSearch`, and without `options.post_type` configured, the subtype defaults to `post` (or the field's parent post type), not `wce_e2e_test`. The iter-2 fix (adding `options.post_type: wce_e2e_test` to the fixture) addressed this gap.

The fix shape is a one-line addition to the predecessor-output's "Existing fixture surface" section: *"Note: The `referenced_post` field requires `options.post_type: wce_e2e_test` for the SearchCombobox to query the `wce_e2e_test` subtype. Without it, the empty-search fetch returns regular `post` results, not the newly-created test post."* Priority is Low because (a) the iter-2 fix landed cleanly, (b) the deliverable is correct, and (c) the fix path mirrors the M1 recommendation (update the static context to reflect the in-conversation-discovered shape).

### Process Observations

#### Common Friction Points

- **Playwright dispatch is a deeply-coupled discovery surface for fixture/mu-plugin/WP-core preconditions.** Across iter-1 through iter-5, the dispatch surface revealed: a section-picker label-regex mismatch, a fixture subtype-routing omission, a `exclude_from_search` flag absence, a WP-core REST handler subtype gate, and a Radix `SelectTrigger` vs SearchCombobox locator ambiguity. Each was a real discovery; each cost a Playwright dispatch cycle to surface; none could have been caught by the mechanical type-check/lint/build chain. The discipline (`discovery-first-scope-expansion-vs-phase-boundary-deferral`) is the right shape — fixes-in-scope, deviations recorded — but the cumulative cost is the friction.
- **Static context briefing inaccuracy is a recurring iter-1 → iter-2 trigger.** Per the same pattern as Phase 8: `predecessor-output.md` briefed `kitchen-sink-premium.yaml` referenced_post without `options.post_type` (caught at iter-2); briefed "no committed fixture edits" (overridden by in-conversation approval but not corrected in the static context). Both fired the `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) pattern correctly — the iter-1 → iter-2 cycle was a low-cost course correction, not a generator defect — but the prevention shape (don't duplicate canonical shapes into static contexts; reference instead) per Phase 8's queued Section 2 Action 3 lesson would have caught both at authoring time.
- **`docker exec` blocked by sandbox permissions for non-orchestrator agents.** The iter-3 evaluator could not run `docker exec wce_premium_php_cli wp option get permalink_structure` due to sandbox restrictions; resolved via `curl -s https://<domain>/wp-json/` returning valid JSON as a proxy. The iter-4 evaluator similarly had to fall back to `docker exec wce_premium_php_cli wp eval` (CLI container) for PHP introspection after `docker exec wce_premium_php_fpm php -r …` returned exit 255 (FPM container has a restricted shell). Both flagged in the evaluator process reflection as prompt-improvement candidates.
- **Bash output truncation (~45 KB) on `npm run test` recurred across all six iterations.** Every evaluator iteration required a follow-up `tail -N` on the persisted file to confirm the pass/fail summary. Cumulative time cost is bounded but the friction is consistent.

#### Effective Patterns

- **Iter-1 to iter-5 each absorbed a real failure in scope.** No iteration passed through a flaky failure or a `baseline: true` failure — every failure was diagnosed and fixed before pass. The `test-failures-never-out-of-scope` (weight 5) discipline held even with the high iteration count, and the user's in-conversation scope-expansion approval was the canonical mechanism for absorbing the latent infrastructure cost.
- **Bundle-freshness verification via `stat -c` + hash check was load-bearing.** The evaluator's iter-6 regression-net invariant verification (baseline `main-ZP979-eQ.js` → reverted `main-BVxLFSn8.js` → restored `main-ZP979-eQ.js`) is the empirical evidence that the spec catches the regression it was designed to catch. The hash transitions confirm the bundle rebuilt on each revert/restore cycle (no stale-bundle false positives). This is the `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) discipline at its load-bearing application — the Phase 9 acceptance contract IS this verification.
- **Predecessor-output runtime-read discipline held.** Every iteration's generator process-reflection records reading the prior iteration's handoff at runtime. The iter-2 read of evaluator-result-1 (F1/F2 findings), iter-3 read of evaluator-result-2 (subtype mismatch root-cause), iter-4 read of evaluator-result-3 (exclude_from_search path), iter-5 read of evaluator-result-4 (subtype gate root-cause), iter-6 read of evaluator-result-5 (locator-resolution bug) all fired the `handoff-runtime-read` (weight 5) discipline correctly.
- **The reachability pre-flight at iter-6 was load-bearing for the locator fix.** The iter-6 generator read `PostObjectField.tsx` (wrapper class), `search-combobox.tsx` (input tag), `select.tsx` (button tag) to confirm the input-vs-button discrimination before authoring the locator. This is the `regression-net-chain-pair-and-reachability` (weight 4) discipline at its production application — walk the data flow / DOM topology before authoring, not after.

#### Prompt Improvement Recommendations

See Section 3 R1–R4.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

ftc-9-1's prescribed lessons (from `tasks/index.yaml`):

| Lesson | Weight | Prescribed | Self-Reported | Code Verdict | Status |
|---|---|---|---|---|---|
| `playwright-spec-multi-layer-assertion-shape` | 4 | Yes | Yes (Layer 1 UI option visible in dropdown + Layer 2 REST /wp/v2/search readback) | Confirmed — spec lines 199–203 (Layer 1) + lines 215–229 (Layer 2); no `.fill()`/`.type()` before Layer 1; `ok()` guard before `json()` | EFFECTIVE |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | 4 | Yes (inversely) | Yes (synthetic Playwright fixture via REST POST against committed mu-plugin-registered post type; no live-site post ids or DO-NOT-REVERT markers) | Confirmed — spec creates timestamp-suffixed `Spot Check Post ${Date.now()}` via REST POST `/wp-json/wp/v2/wce_e2e_test`; no live-site post id references | EFFECTIVE |
| `fixture-isolation-for-round-trip-tests` | 5 | Yes | Yes (per-test REST POST + REST DELETE in afterEach; timestamp-suffixed title; no committed-fixture mutation at runtime) | Confirmed — afterEach at spec lines 39–55 with `force=true` DELETE; `git diff tests/e2e/fixtures/` at review time is clean | EFFECTIVE |
| `bundle-rebuild-precondition-for-typescript-regressions` | 5 | Yes | Yes (iter-6 evaluator captured baseline → reverted → restored asset-hash transitions: `main-ZP979-eQ.js` → `main-BVxLFSn8.js` → `main-ZP979-eQ.js`) | Confirmed — review-time `npm run build` produces `main-ZP979-eQ.js` matching baseline | EFFECTIVE |
| `regression-net-chain-pair-and-reachability` | 4 | Yes | Yes (single-branch regression-net with explicit reachability pre-flight — bundle freshness verified before dispatch; no chain-pair needed for a single-branch regression target) | Confirmed — iter-6 reachability pre-flight read PostObjectField.tsx, search-combobox.tsx, select.tsx, LinkField.tsx, kitchen-sink-premium.yaml to verify the data flow before authoring the locator | EFFECTIVE |

Additional lessons applied not in the prescribed list but firing correctly:

- `handoff-runtime-read` (weight 5) — iter-2 through iter-6 each read the prior iteration's evaluator-result at runtime; iter-5 additionally runtime-read WP core's `class-wp-rest-post-search-handler.php` to verify the filter hook name (rather than naming `rest_post_search_subtypes` which evaluator-result-4 had recommended but does not exist in WP 6.9.1).
- `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) — iter-2's fixture options.post_type addition was a clean low-cost briefing correction; not a generator defect.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — iter-4 exclude_from_search + iter-5 search-handler subclass absorbed in scope per user in-conversation approval; recorded as a single deviation entry.
- `test-failures-never-out-of-scope` (weight 5) — five distinct infrastructure failures absorbed in scope; zero `baseline: true` passed through.
- `cross-source-schema-parity` (weight 5) — 11 / 17 / 1 spec/mu-plugin/fixture parity confirmed byte-identical.
- `cross-spec-test-helper-duplication-silent-drift` (weight 4) — three patterns (wpApiSettings.nonce extraction, REST POST create, afterEach DELETE) confirmed byte-identical against live-preview + clipboard spot-checks; extract threshold N≥3 just reached, no drift to consolidate.

Summary: all five prescribed lessons demonstrably fired in the diffs and handoffs. No prescribed lesson was claimed-but-not-applied. No non-prescribed lesson was clearly violated. The prescription quality is high — the prescribed set covered the disciplines that were load-bearing during execution. Six additional lessons fired correctly across the iteration cycle, all consistent with prior phases' patterns.

### Suggested Actions

**Action 1: Promote `playwright-spec-multi-layer-assertion-shape` from weight 4 → 5.** The lesson is queued for compact-lessons weight bump per its own lesson body's tail ("queue for compact-lessons weight bump 4 → 5"). Phase 8 made this candidate; Phase 9's clean application is the second consecutive successful application in this spec. The two-layer shape (Layer 1 UI + Layer 2 REST readback) was load-bearing for the regression-net invariant verification — Layer 1 alone would not have caught a server-side regression where the post is fetched but not server-indexed (e.g., the iter-4 `exclude_from_search` discovery). Recommend the bump be applied at the next compact-lessons cycle.

**Action 2: Promote `regression-net-chain-pair-and-reachability` from weight 4 → 5.** Same rationale: Phase 8's review queued this candidate, Phase 9's application is the second consecutive demonstration of the discipline's load-bearing nature. The iter-6 reachability pre-flight (reading PostObjectField.tsx, search-combobox.tsx, select.tsx, LinkField.tsx, kitchen-sink-premium.yaml to verify the data flow before authoring the locator) is the canonical shape — walk the DOM topology and the data flow before authoring, not after. The two consecutive successful applications across Phase 8 and Phase 9 in this spec are the established precedent the weight bump anchors against.

**Action 3: Sharpen `cross-spec-test-helper-duplication-silent-drift` (weight 4) — add a sub-discipline for "extract threshold just reached, byte-identical, no drift to consolidate".** The iter-6 evaluator's three-pattern audit confirmed all three REST patterns are byte-identical across the three spot-check specs. The lesson's current shape recommends extraction when N≥3 + non-trivial + producer-shape can vary. The Phase 9 application surfaces a sub-pattern: **N has just reached 3 and all three implementations are byte-identical (no drift to consolidate)**. Extraction at this point is defensible but optional; the load-bearing trigger for extraction is the first observed drift, not the N=3 threshold itself. The sub-discipline would prevent over-extraction (extracting for the sake of meeting N=3 when there is no actual drift signal to act on).

Proposed wording (delta to current lesson body):

> Extract-threshold refinement (Phase 9 of field-type-coverage-audit): when N reaches 3 and all three implementations are byte-identical (no drift signal), extraction is optional rather than mandatory — the load-bearing trigger for extraction is the first observed drift, not the N=3 threshold. The N=3 threshold is necessary but not sufficient.

Cost is a small lesson-body addition; benefit is preventing over-extraction churn.

**Action 4: Validate Phase 8's queued Section 2 Action 3 lesson `recipe-file-staleness-vs-runtime-read-canonical-source` against the Phase 9 fixture-edit scope-statement drift.**

Phase 8's review queued a new lesson on static-context-briefing-staleness vs runtime-read-canonical-source. Phase 9 surfaces a related shape: `predecessor-output.md` carried a "No edits to committed fixtures" / "No new fixtures" scope statement that did not survive the iter-3 → iter-5 in-conversation scope expansion. This is not a shape-statement drift (the type of drift Phase 8's lesson targets) but a scope-statement drift — the static context's authoring-time scope claim was correct at authoring time but became stale at deliverable time.

The two drifts share a shape: **a static context file's claim about scope or shape goes stale at runtime, the runtime-read discipline recovers it, but the static context itself remains stale and silently misleads future readers**. The Phase 8 queued lesson should be authored at the next compact-lessons cycle with both the shape-drift (Phase 8) and scope-drift (Phase 9) applications cited — the lesson's prevention discipline (reference, don't duplicate) generalises to scope statements ("scope boundaries that can shift via in-conversation approval should be recorded as 'subject to in-conversation amendment' rather than declared absolute").

**No new lessons authored inline.** All findings in Phase 9 are downstream applications of existing lessons or candidate sharpenings of existing lessons (Actions 1–4). No novel pattern emerges that isn't already captured or queued for the next compact-lessons cycle.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**ftc-9-1** (`tasks/ftc-9-1/handoffs/task-creation-result.md`):

- **Prompt effectiveness**: HIGH at the regression-net invariant framing; HIGH at the multi-layer shape; HIGH at the fixture-isolation discipline; the deliverable's load-bearing parts (Layer 1 empty-search code path, Layer 2 REST readback, afterEach DELETE, timestamp-suffixed title, nonce extraction, apiFetch rejection-shape) all played out as the task author intended. The evaluator's Phase 9-specific Regression-Net Invariant Verification phase ran cleanly and produced the PASS verdict.
- **Prompt issues**: The task-creation-result identified two risks at line 46–52:
  - Risk 1 (Layer 1 locator pattern may need runtime adaptation) — this materialised across two iterations (iter-5 wrong-element selection + iter-6 ancestor-scoped fix). Bounded; consistent with the task author's anticipation; the prompt's "the agent has freedom to use page.locator with a CSS selector" framing held.
  - Risk 2 (regression-net invariant verification depends on the evaluator's discipline) — this materialised cleanly at iter-6 with all three asset-hash transitions captured and the failure shape correctly classified.
  
  A third risk surfaced that was NOT anticipated: the WP-core REST search-handler subtype gate (iter-4 → iter-5). The task author wrote (line 52): *"if the existing mu-plugin doesn't expose REST POST capability for wce_e2e_test, the spec will fail at the POST step. The premium live-preview spec already creates wce_e2e_test posts via REST POST (lines 65–93), so this is a low risk."* This was correct for REST POST (which uses the per-post-type REST controller path), but did not anticipate the separate REST `/wp/v2/search` subtype gate (a different code path with a different precondition: `public => true` in the subtypes constructor). The iter-4/iter-5 discovery surfaced this gap empirically. The task author's risk-classification was reasonable at authoring time — the gap is downstream of WP-core internals that are hard to anticipate from documentation alone — but the discovery cost is real.
  
- **Template catalogue usage**: GOOD. Pipeline base `templates/base/standard-pipeline.yaml`. Generator template: `templates/generator/playwright-spec-multi-layer.md` (per manifest.yaml). This is the canonical template for independent multi-layer Playwright test specs; the manifest correctly notes that the project-plan named `coding/general.md` (which does not exist) and the multi-layer template was the correct catalogue replacement. The nine customisation entries in manifest.yaml (Predecessor Output section, Regression-Net Invariant section, Bundle Rebuild Precondition section, Live-vs-Synthetic Browser-Gate Pre-Check section, two static context files, evaluator Playwright-Dispatch Variant adoption, Cross-Spec Helper Divergence Audit, Phase 9-specific A.1/A.2/A.3 audits, documentation A-row + test commit-type pin) are well-scoped phase-specific adaptations of the inherited multi-layer template.
- **Validations accuracy**: GOOD. `[type-check, lint, test, build, browser]` is correct and complete. `php-test` correctly omitted at task-authoring time — the mu-plugin extension was not anticipated, but the mu-plugin is loaded by WP under Playwright (not under PHPUnit coverage), so even with the iter-4/iter-5 mu-plugin extensions the `php-test` validation gate would not have surfaced the issues. `lint-config` and `lint-config-field-types` correctly omitted (no field-type YAML changes anticipated; the iter-2 `kitchen-sink-premium.yaml` edit was a section YAML which lint:config covers — at review time the gate passes clean, so the runtime addition is consistent with the lint:config validation invariant).

**ftc-9-review** (`tasks/ftc-9-review/handoffs/task-creation-result.md`): The review task itself is what this report is conducting; deviation assessment N/A. The review prompt's Phase 9-specific focus areas F1–F6 + the single appendix (Regression-Net Invariant Verification Audit) are well-targeted at the single load-bearing concern of Phase 9 and produced an unambiguous PASS verdict in Appendix A.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| `ftc-9-1` | `templates/base/standard-pipeline.yaml` | Generator: `templates/generator/playwright-spec-multi-layer.md` with 9 phase-specific customisation entries (Predecessor Output; Regression-Net Invariant; Bundle Rebuild Precondition; Live-vs-Synthetic Browser-Gate Pre-Check; two static context files; evaluator Playwright-Dispatch Variant; Cross-Spec Helper Divergence Audit; Phase 9-specific A.1/A.2/A.3 audits; documentation A-row + test commit type pin). | None at the template-shape level; the M1 finding (scope-statement drift in predecessor-output.md) is a prompt-content issue, not a template-shape deviation. The L1 finding (5-iteration infrastructure cost) is downstream of the template's "Playwright as discovery surface" property, not a template shape issue per se. |
| `ftc-9-review` | `templates/base/review-pipeline.yaml` | 1 customisation (review/phase-review.md adapted with Phase 9-specific focus areas F1–F6 + the single Regression-Net Invariant Verification Audit appendix). | This task is the review currently in progress; deviation assessment N/A. |

### Pattern Observations

- **Customisation candidates** (templates that needed customisation in 2+ tasks): N/A — Phase 9 is a single-task phase, no cross-task pattern to surface. Cross-spec observations against Phase 8: both phases combined the `playwright-spec-multi-layer.md`-derived shape with at least one structural fixture/mu-plugin edit. The Phase 8 review recommended (R3) extracting a `playwright-kitchen-sink-with-fixture.md` or `playwright-kitchen-sink-with-mu-plugin.md`. Phase 9's spot-check-with-mu-plugin shape is a third instance (after ftc-8-1's fixture-only and ftc-8-2's fixture + mu-plugin) of the "Playwright spec + structural-precondition fixture and/or mu-plugin edit landed in the same task" pattern. The cumulative weight of evidence supports R3's extraction recommendation; the priority remains low (the current composition shape is self-documenting via the task-creation-result handoffs).
- **Context removal candidates** (context files unused by generator in 2+ tasks): None. `generator/predecessor-output.md` was load-bearing at every iteration (runtime-read at iter-1; runtime-re-read at iter-2 for delta; etc.). `generator/spec-patterns.md` was load-bearing at iter-1 (REST POST + nonce extraction + afterEach DELETE patterns). Both static context files were used; the M1 + L2 findings are about content gaps in `predecessor-output.md`, not unused-file drift.
- **Optional step candidates** (pipeline steps skipped in 2+ tasks): None. Every prescribed step in the ftc-9-1 pipeline fired and produced its expected handoff across all six iterations. The evaluator fired six times; the generator fired six times; the documentation step fired once at the end. This is normal evaluator-triggered re-iteration, not a skipped step.
- **Handoff format candidates** (handoff formats that caused downstream problems): None. All handoffs are well-structured, parseable, and produce sufficient context for downstream steps. The cross-iteration handoff chain (each iter-N evaluator handoff was load-bearing for iter-N+1 generator's runtime read) worked exactly as the `handoff-runtime-read` (weight 5) discipline intends.

**Cross-phase pattern (informational)**: The static-context-briefing-inaccuracy pattern recurs in Phase 9 with two distinct shape-flavours that Phase 8 also exhibited: (a) shape-statement drift (the fixture's `referenced_post` shape briefed without `options.post_type` — L2 finding) and (b) scope-statement drift (the "No edits to committed fixtures" scope claim that the iter-3 → iter-5 in-conversation approval invalidated — M1 finding). Both flavours share the same prevention shape (reference, don't duplicate; reflect runtime amendments back into the static context). Section 2 Action 4 covers this cross-phase pattern.

### Specific Recommendations

**Recommendation R1** (priority: high)

- **Template**: `templates/generator/playwright-spec-multi-layer.md` (Reachability Pre-Flight section) AND `templates/evaluator/prompt.md` (Phase 2 Pre-Dispatch Checks)
- **Change**: Add four "pre-flight discovery" sub-disciplines to the Reachability Pre-Flight section (and mirror them in the evaluator's Phase 2 pre-dispatch checks):
  1. **Subtype-routing pre-flight**: When the spec creates a post via REST POST against a custom post type AND opens a `post-object` dropdown that queries `/wp/v2/search?subtype=…`, runtime-read `getSubtypes()` in `src/components/fields/PostObjectField.tsx` and verify the fixture's `options.post_type` aligns with the spec's created post type. The friction surfaces at iter-2 of any spec missing this alignment (Phase 9 L2 finding).
  2. **`exclude_from_search` pre-flight**: When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin's `register_post_type` call has `exclude_from_search => false` (WP defaults to `true` for non-public post types). `rg -F "register_post_type('<post_type>'" tests/e2e/mu-plugin/wce-e2e-fixtures.php` and confirm `exclude_from_search` is present in the args (Phase 9 iter-4 finding).
  3. **WP-core REST search-handler subtype-gate pre-flight**: When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin extends `WP_REST_Post_Search_Handler`'s subtype list via the `wp_rest_search_handlers` filter. WP 6.9.1 does NOT expose `rest_post_search_subtypes` as a filter; the only path is the search-handler subclass + filter pattern. `rg -F "wp_rest_search_handlers" tests/e2e/mu-plugin/` (Phase 9 iter-5 finding).
  4. **Combobox-locator discrimination pre-flight**: When the spec uses `[role="combobox"]` as a locator, verify the locator discriminates between `input[role="combobox"]` (SearchCombobox) and `button[role="combobox"]` (Radix `SelectTrigger`). `.filter({ hasText: '' })` is a no-op (empty string matches any element). The robust pattern is ancestor-scoping via the field label (Phase 9 iter-5 → iter-6 finding).
- **Evidence**: All four sub-disciplines surfaced in Phase 9's iter-1 → iter-6 cycle. Each cost a Playwright dispatch cycle to discover; each could have been a 1-second grep at authoring time. The cumulative iteration cost (5 of 6 iterations were structural-precondition discoveries) is the friction.
- **Rationale**: Phase 9 demonstrates "Playwright as a deeply-coupled discovery surface" friction; the template-level pre-flight checks are the prevention mechanism that scales across any future Playwright spec touching a similar set of WP / WCE primitives. Priority is high because (a) the friction is recurring (Phase 8 also had analogous pre-flight gaps — see Phase 8 review R2), and (b) the fix shape is mechanical (grep + read + verify, no judgment-call ambiguity).

**Recommendation R2** (priority: medium)

- **Template**: `templates/generator/playwright-spec-multi-layer.md` (or a shared task-creation template) + `templates/skills/create-next-tasks` (predecessor-output authoring discipline)
- **Change**: Add an explicit "Scope-statement amendment protocol" sub-section to the predecessor-output / static-context authoring discipline. When the task's scope is amended in-conversation during iteration (e.g., a "No edits to X" boundary is overridden by user approval), the static context file must be updated inline to reflect the amendment with a forward-pointer to the deviation entry. The amendment should appear as a "Scope Expansion Record" at the bottom of the predecessor-output.md file (or as inline annotations on the affected lines) — the goal is that a future reader of the static context (e.g., for a Phase 10 audit or a future template re-use) sees the amendment without having to cross-reference the iteration handoffs.
- **Evidence**: Phase 9 M1 finding (predecessor-output.md lines 106–108 carried "No edits to committed fixtures" / "No new fixtures" scope claims that the iter-3 → iter-5 in-conversation approval invalidated). The deliverable is correct; the audit trail in the static context is silently misleading.
- **Rationale**: The static context is the canonical source future readers consult; the in-conversation amendment is otherwise invisible to anyone who doesn't read the iteration handoffs. The fix shape is mechanical (one paragraph added to predecessor-output.md, or a small inline annotation per affected line). Priority is medium because the deliverable's correctness is unaffected and the M1 finding is bounded; the value compounds across the spec's lifetime as the static context becomes a template for future similar tasks.

**Recommendation R3** (priority: low)

- **Template**: New catalogue addition — `templates/generator/playwright-spot-check-with-mu-plugin.md` (or extend the Phase 8 R3 recommendation's `-with-mu-plugin.md` variant to cover spot-check shape)
- **Change**: Extract the "Playwright spec + structural-precondition mu-plugin extension landed in the same task" pattern into a single catalogue entry that codifies the joint-deliverable shape (Playwright spec + mu-plugin precondition fix). Cite the three observed applications: ftc-8-2 (fixture + mu-plugin extension), ftc-9-1 (fixture + mu-plugin extension), and the future shape this would extract for.
- **Evidence**: Phase 8 (ftc-8-2) extracted a `playwright-kitchen-sink-with-mu-plugin.md` candidate; Phase 9 (ftc-9-1) confirms the spot-check variant of the same pattern. Both deliveries combined a Playwright spec with mu-plugin extensions to expose latent WP / WCE infrastructure (relational REST endpoints, search subtype routing). The pattern recurs and is a candidate for canonicalisation.
- **Rationale**: Future tasks that combine a Playwright spec with mu-plugin precondition fixes would benefit from a pre-composed template. Priority is low because the current combination shape is self-documenting via the task-creation-result handoffs; the catalogue extraction is a productivity improvement, not a correctness fix. Combines with Phase 8 R3.

**Recommendation R4** (priority: low)

- **Template**: `templates/evaluator/prompt.md` (Playwright-Dispatch Variant section)
- **Change**: Promote three iter-N reflection suggestions to first-class evaluator prompt rules:
  1. **Baseline-failure skip rule**: "If the baseline Playwright dispatch fails (non-zero exit code), skip the regression-net invariant verification steps 2-7 entirely. Record the skip rationale in the evaluator handoff. The invariant verification requires a passing baseline — running the reverted build against a failing baseline produces misleading results." (Surfaced across iter-2, iter-3, iter-5 process reflections.)
  2. **Permalink-check fallback rule**: "If `docker exec <container> wp option get permalink_structure` is sandbox-blocked, fall back to `curl -s -o /dev/null -w '%{http_code}' https://<DOMAIN>/wp-json/` — a 200 response with JSON body is sufficient evidence of a non-empty permalink_structure." (Surfaced in iter-3 evaluator reflection.)
  3. **Test-output truncation rule**: "If `npm run test --` output is truncated (>~45 KB), run `tail -20` on the persisted file path shown in the tool response to confirm the pass/fail summary line." (Recurring across all six evaluator iterations.)
- **Evidence**: All three patterns recur in the process reflections (iter-1 through iter-6 evaluator); none are blocking but each adds friction.
- **Rationale**: Codifying these in the template prevents the friction from re-surfacing on the next evaluator's first iteration. Priority is low because the friction is bounded and self-resolving; the value is in evaluator-cycle-time savings.

---

## Phase 9-Specific Analyses

### Appendix A — Regression-Net Invariant Verification Audit

The load-bearing audit for Phase 9 — the spec must demonstrably fail under the reverted-fix state.

Read from `tasks/ftc-9-1/handoffs/evaluator-result-6.md` (iter-6, the passing evaluator iteration) `regression_net_invariant_verification` block:

| Asset-hash state | Filename | Dispatch verdict | Failure shape (if FAIL) |
|---|---|---|---|
| Baseline (fix intact) | `main-ZP979-eQ.js` | PASS (10,814 ms wall-clock) | — |
| Reverted (length-gate reintroduced via `enabled: enabled && search.trim().length > 0`) | `main-BVxLFSn8.js` (hash changed) | FAIL (26,826 ms wall-clock) | `toBeVisible` timeout after 15,000 ms on Layer 1 `getByRole('option', { name: testPostTitle })` assertion — "element(s) not found". Failure line: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:203:7`. The Layer 1 message ("Newly-created post `${testPostTitle}` must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out") correctly diagnoses the cause. |
| Restored (fix back via `git checkout -- src/hooks/usePostSearch.ts`) | `main-ZP979-eQ.js` (hash returned to baseline) | PASS (10,650 ms wall-clock) | — |

The asset-hash chain `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js` confirms three independent properties:

1. **The build pipeline rebuilt the bundle on the revert** — the new hash `main-BVxLFSn8.js` is materially different from baseline, confirming the source edit propagated through `npm run build:premium` into the bundle. The Layer 1 timeout under revert is therefore attributable to the source-level length-gate reintroduction, not to a stale-bundle artefact.
2. **The build pipeline restored the baseline bundle on restore** — `main-ZP979-eQ.js` reappears exactly, confirming the source restore propagated. The restored PASS is reproducible and matches the original baseline state.
3. **The failure shape under revert is unambiguous and diagnosable.** The Layer 1 `getByRole('option', …)` timeout is the exact failure shape the prompt's Regression-Net Invariant section predicted — not a syntax error, not a different code path failing, not a Playwright-infrastructure flake. The error message points at line 203 and names the length-gate as the suspected cause; this is the canonical diagnosability shape per `playwright-spec-multi-layer-assertion-shape` (weight 4).

Independent verification at review time: re-running `npm run build` produces `main-ZP979-eQ.js` matching the baseline hash. The bundle is the same artefact the iter-6 baseline dispatch ran against; the regression-net invariant verification is reproducible from this point.

**Verdict for the invariant as a whole: PASS.** Baseline=PASS, Reverted=FAIL with diagnosable failure shape (Layer 1 timeout on `getByRole('option', …)` at line 203, error message naming the length-gate as cause), Restored=PASS. The spec catches the regression it was designed to catch.

The appendix is short (single load-bearing concern, single regression target) but carries the full closure weight for Phase 9 — Phase 9's acceptance contract IS this verification, and it is empirically confirmed.

---

## Recommendation: APPROVE

Phase 9 successfully delivered the single Playwright spot-check spec that regression-pins ftc-7-1's removal of the empty-search length-gate. The load-bearing concern of Phase 9 — the regression-net invariant — is empirically confirmed via the baseline → reverted → restored asset-hash chain, with the reverted-state failure shape correctly diagnosable as the Layer 1 timeout on the empty-search code path. The multi-layer assertion shape, fixture-isolation discipline, cross-source schema parity, and live-vs-synthetic browser-gate discipline are all honoured. The iteration cost (6 iterations, 5 of which surfaced real infrastructure preconditions) was high but discipline-clean — every failure was diagnosed and absorbed in scope per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), with explicit in-conversation user approval recorded as a single `implementation_approach` deviation entry.

Two Medium findings surface — M1 (predecessor-output.md scope-statement drift unmaintained after in-conversation approval) and M2 (deviation entry groups two distinct WP-internal contracts under a single description). Both are bounded audit-trail and documentation issues, not deliverable defects. Two Low findings surface — L1 (5-iteration infrastructure cost characteristic of "Playwright as discovery surface" friction) and L2 (predecessor-output.md "Existing fixture surface" section missing `options.post_type` requirement). None affect the regression-net invariant or the deliverable's correctness; all are aspirational template/static-context improvements for future tasks.

All five mechanical validation gates re-run at review time pass clean exit 0 (type-check, lint, full Vitest 2037 / 130, lint:config, lint:config:field-types, premium build with bundle hash matching the iter-6 baseline). The Playwright regression-net invariant verification is reproducible from this review session's bundle state.

Phase 9 is APPROVE-ready. Phase 10 (`ftc-10-1`: two-pass audit + update coverage table to final state) has every dependency met (`ftc-5-1`, `ftc-6-1`, `ftc-7-1`, `ftc-7.5-1`, `ftc-8-1`, `ftc-8-2`, and now `ftc-9-1` all PASSED) and can begin.
