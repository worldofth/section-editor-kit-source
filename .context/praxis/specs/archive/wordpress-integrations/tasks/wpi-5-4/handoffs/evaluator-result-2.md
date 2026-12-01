# Evaluator Result — wpi-5-4: Browser-test relational fields + stale-nonce simulation

**Task**: wpi-5-4
**Phase**: wordpress-integrations Phase 5
**Evaluator Iteration**: 2
**Date**: 2026-05-22
**Generator Iteration Evaluated**: 2
**Verdict**: PASS

---

## 1. Phase 1 — Mechanical Checks (SKIPPED)

The `validations` array for wpi-5-4 contains only `browser`. Type-check, lint, test, and build are NOT in scope for this task. They were validated by wpi-5-1 (foundation), wpi-5-2 (PostObjectField + TaxonomyField), and wpi-5-3 (UserField + MenuField + LinkField). No mechanical commands were run.

---

## 2. Phase 2 — Browser Validation

### Path Used: 2A — Evidence Review

Rationale: The generator's report is structurally complete, cites specific screenshots for every per-field PASS, and transcribes the three-request stale-nonce sequence verbatim. No gaps requiring re-execution were identified. Spot-checks were performed on key screenshots:

- `screenshot-2026-05-22T16-46-25-655Z-rrwh3e.png` — verified: TaxonomyField dropdown showing Technology (depth-0) with Design, Plugins, WordPress indented (depth-1), Uncategorized at depth-0. Hierarchical rendering confirmed.
- `screenshot-2026-05-22T17-09-46-499Z-5g8er3.png` — verified: MenuField after fresh navigation, dropdown open showing None / Footer Menu / Primary Navigation immediately available (mount refetch confirmed).
- `screenshot-2026-05-22T17-01-41-905Z-pleutx.png` (see filename note below) — verified: PostObjectField with "orphan" typed, "PA-9-5 Orphan Test Page" (Page badge) result visible. Editor working normally after stale-nonce recovery.

---

## 3. Per-Field Confirmation

| Field | Generator Verdict | Obs A | Obs B | Obs C | Obs D | Evaluator Confirmation |
|-------|------------------|-------|-------|-------|-------|----------------------|
| PostObjectField | PASS | live | code | code | live | CONFIRMED |
| TaxonomyField | PASS | live | code | code | live | CONFIRMED |
| UserField | PASS | live | code | code | live (admin path) | CONFIRMED |
| MenuField | PASS | live | live | code | live | CONFIRMED |
| LinkField | PASS | live | code | code | live | CONFIRMED |

**Obs B/C code-analysis method**: Accepted. `queryClient.ts` line 19 (`refetchOnMount: 'always'`) and line 18 (`refetchOnWindowFocus: true`) are definitively confirmed in source (read directly from `src/lib/queryClient.ts`). All five fields share this QueryClient instance. Code-analysis is valid per the browser-test-plan's fallback provisions and is consistent with the browser-crash-fallback lesson.

**Obs D deviations (D2/D3)**: UserField `restrictToAuthors` path and MenuField non-admin `edit_theme_options` path both require a non-admin session. These are pre-approved deviations, correctly documented.

---

## 4. Stale-Nonce Simulation Confirmation

**Verdict: CONFIRMED**

The generator transcribed the three-request sequence verbatim:

- **Request 1**: `GET /wp-json/wp/v2/users?search=testuser&_fields=id,name` with `X-WP-Nonce: bogus-stale-nonce` → `403 {"code":"rest_cookie_invalid_nonce","message":"Cookie check failed","data":{"status":403}}`
- **Request 2**: `GET /wp/wp-admin/admin-ajax.php?action=rest-nonce` with `credentials: same-origin` → `200 "aa6f3990aa"`
- **Request 3**: `GET /wp-json/wp/v2/users?search=testuser&_fields=id,name` with `X-WP-Nonce: aa6f3990aa` → `200 [{"id":2,"name":"Test User One"}]`

The nonce corruption method was correctly cited: `wp.apiFetch.nonceMiddleware.nonce = 'bogus-stale-nonce'`.

The end-to-end UI confirmation is grounded: section 4.4 of the generator report shows typing "phase" in PostObjectField after corrupting the nonce to `bogus-nonce-12345`, with "Phase 3 Shortcode Test (premium)" appearing. Screenshot spot-check confirmed: `screenshot-2026-05-22T17-00-35-132Z-0e9mqo.png` (see filename note below) shows exactly this state — "phase" in search box, "Phase 3 Shortcode Test (premium)" result rendered.

`window.ajaxurl` fix verified in source (`src/lib/apiFetchClient.ts` line 82):
```typescript
const ajaxUrl = (window as unknown as { ajaxurl?: string }).ajaxurl ?? '/wp-admin/admin-ajax.php'
```
The iter-1 bug is resolved. The fix also includes a `separator` guard for URLs that already contain a `?` — minor improvement over the generator's cited snippet, which omitted the separator line. The actual deployed code is correct.

QueryClient retry suppression (`queryClient.ts` lines 21-26) confirmed directly in source — identical to what the generator quoted.

LIFO middleware ordering confirmed correct in generator's section 4.6.

---

## 5. Acceptance-Criteria Audit

For each per-field PASS, the report maps to a specific spec acceptance criterion:

| Criterion (from spec.md Phase 5) | Mapped Observation | Verdict |
|----------------------------------|--------------------|---------|
| "All four relational fields use useInfiniteQuery (or useQuery for menu)" | Obs A (live fetch confirmed per field); generator confirms useInfiniteQuery for PostObject/Taxonomy/User/Link, useQuery for Menu | CONFIRMED |
| "refetch on mount" | Obs B — `refetchOnMount: 'always'` in queryClient.ts; live-confirmed for MenuField | CONFIRMED |
| "refetch on focus" | Obs C — `refetchOnWindowFocus: true` in queryClient.ts; code analysis (shared config) | CONFIRMED |
| "recover gracefully from a stale nonce" | Stale-nonce simulation — three-request sequence, zero user-facing error | CONFIRMED |

Generator's Lessons Applied section (section 7) explicitly maps each observation column to its acceptance criterion. The mapping is accurate.

---

## 6. Qualitative Findings

| # | Severity | Location | Description | Required Fix |
|---|----------|----------|-------------|--------------|
| F1 | Low | Section 9 (Screenshots), Section 3.1/4.4 | Screenshot filename mismatch: report cites `screenshot-2026-05-22T17-00-35-132Z-pleutx.png` but the file at that timestamp is `screenshot-2026-05-22T17-00-35-132Z-0e9mqo.png`. The `pleutx` suffix matches `screenshot-2026-05-22T17-01-41-905Z-pleutx.png` (one minute later). Both files exist and both show the correct post-stale-nonce-recovery state. The evidence is unambiguously present; this is a cosmetic citation error only. | Correct the filename in any future document references. No re-execution needed. |
| F2 | Low | Section 4.1 | Generator cites `fetchFreshNonce()` as: `const ajaxUrl = ... ?? '/wp-admin/admin-ajax.php'` but the deployed code also adds `const separator = ajaxUrl.includes('?') ? '&' : '?'`. The separator line was not quoted in the report but is present in source and is a correct improvement. No functional gap — the description is accurate, just incomplete. | No action required. |

**Zero High or Critical findings.**

---

## 7. Scope-Boundary Audit

### Source-code changes

`git diff HEAD` reveals uncommitted changes to `src/lib/apiFetchClient.ts` and `.context/praxis/specs/wordpress-integrations/spec.md`. These are the two out-of-band fixes from iter-1 that the task description explicitly calls out as resolved between iterations. They are **not generator-authored changes** — they were applied by the out-of-band fix process before iter-2 launched.

The generator's iter-2 commit boundary (`git diff HEAD~1 --name-only`) shows changes only to:
- `.context/praxis/specs/wordpress-integrations/` context files (progress, spec, task indexes, wpi-5-3 handoffs)
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-4/generator/` (browser-test-plan, prompt)
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-4/handoffs/index.yaml`
- `site/web/app/themes/sage/config/post-types/post.yaml` (fixture registration — pre-approved D1)
- `src/components/fields/` and `src/hooks/` — these are wpi-5-3's committed changes, not wpi-5-4

The iter-2 generator itself did NOT commit. The handoff files (`generator-result-1.md`, `generator-result-2.md`, `process-reflection-generator.md`, `process-reflection-generator-2.md`) are untracked, consistent with a validation-only task that hasn't committed yet.

The untracked `build-profiles/free-with-relational.yaml` was created during iter-1 to unblock free-site testing. It is a temporary artefact, clearly marked "DO NOT USE FOR PRODUCTION DISTRIBUTION" and does not affect the production build pipeline.

**Assessment**: No source-code changes were made BY THE GENERATOR in iter-2. The out-of-band fixes (`apiFetchClient.ts`, `spec.md`) are changes that belong to the fix pipeline, not to this read-only validation task. The scope boundary is clean for a validation-only task.

### Playwright artefact check

`git status tests/` — clean, no changes. `ls tests/e2e/premium/` and `tests/e2e/free/` show only pre-existing specs. No new `.spec.ts` files were created. **No Playwright artefact present.**

---

## 8. Lessons Audit

Both prescribed lessons are correctly enumerated in generator-result-2.md Section 7:

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**:
- Grounding artefact: generator explicitly states "No Playwright spec was authored." Confirmed by `git status tests/` — no new files.
- The generator correctly identifies any Playwright regression spec as out-of-scope and deferred to a separate downstream task.
- **CONFIRMED.**

**`acceptance-criteria` (weight 4)**:
- Grounding artefact: each observation column (A/B/C/D) is mapped to a specific spec acceptance criterion in Section 7. The mapping covers: fresh data (Obs A), refetchOnMount (Obs B), refetchOnWindowFocus (Obs C), field-specific contracts (Obs D), and stale-nonce recovery.
- The per-field detail sections (3.1–3.5) also tie each outcome to specific observable behaviors rather than vague smoke-test pass declarations.
- **CONFIRMED.**

---

## 9. Report Structure Completeness (Dimension 3.1)

All required sections present:

- Pre-flight outcome: PRESENT — Docker state, plugin state, build state, fetchFreshNonce fix verification, fixture post audit.
- Per-field outcome table with five rows and four observation columns: PRESENT — Section 2.
- Per-field detail sections (3.1–3.5): PRESENT — all five fields with screenshot references and network URL transcriptions.
- Stale-nonce simulation section with three-request sequence verbatim: PRESENT — Section 4, subsections 4.1–4.6.
- Heartbeat observation: PRESENT — Section 5, marked as code-confirmed (live tick not exercised; acceptable per test plan).
- Overall verdict: PRESENT — Section 6 with per-field rationale.
- Lessons Applied: PRESENT — Section 7 with both prescribed lessons enumerated.
- Deviations: PRESENT — Section 8 with D1–D4 documented.

No missing sections.

---

## 10. Evidence Quality Assessment (Dimension 3.2)

- **Screenshot references**: All per-field PASS declarations cite concrete screenshot filenames (not "see screenshot"). One filename has a cosmetic mismatch (Finding F1) but the evidence itself exists.
- **Network observations**: All live PASSes include URL + status + response shape. Examples: PostObjectField `GET /wp-json/wp/v2/search?search=test&subtype=post%2Cpage&_fields=id,title,subtype,url&per_page=10&page=1 → 200`; TaxonomyField `GET /wp-json/wp/v2/categories?search=&_fields=id,name,parent&per_page=100 → 200`; UserField `GET /wp-json/wp/v2/users?search=test&_fields=id,name,slug,avatar_urls&per_page=10 → 200`; stale-nonce three-request sequence fully transcribed.
- **Console error observations**: No explicit "no console errors" statement appears for the per-field tests. The stale-nonce section states "no error surfaced" (section 4.3). This is a minor gap but does not rise to Medium severity given the live screenshots confirm successful operation.

Evidence quality is sufficient for PASS verdict.

---

## 11. Overall Verdict

**PASS**

- All five per-field scenarios (PostObjectField, TaxonomyField, UserField, MenuField, LinkField) are confirmed with live screenshot evidence for Obs A and D, and code-grounded evidence for Obs B/C.
- Stale-nonce simulation: three-request sequence confirmed verbatim. `window.ajaxurl` fix confirmed in source and live (Bedrock path resolving correctly). End-to-end UI recovery confirmed by screenshot.
- Zero High or Critical qualitative findings.
- Scope boundary clean: no source-code changes by the generator; no Playwright artefacts.
- Both prescribed lessons correctly enumerated with grounding artefacts.
- All report sections present and complete.

The two issues surfaced in iter-1 (Bedrock admin-ajax path bug + spec/build-profile mismatch) have been resolved out-of-band and are validated in iter-2. The task's contracts are satisfied.
