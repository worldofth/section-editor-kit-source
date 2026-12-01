# Code Review: rest-security-hardening - Phase 1: Authorization hardening

## Summary

Phase 1 closes the spec's single broken-access-control vector: the three site-wide global-section **write** routes (`create` POST `/global-sections`, `update` PATCH `/global-sections/{id}`, `delete` DELETE `/global-sections/{id}`) in the pro plugin's `SEKPro\RestController` are raised from `edit_posts` to `manage_options`, while the four global-section **reads** (list, `resolve`, single-GET, `usage`) are deliberately held at `edit_posts` so the in-editor React app keeps working at Author/Editor level. The raise is implemented behind a single shared `manageOptionsPermission()` seam method (mirroring the existing `editPostsPermission()`), the class-level docblock and the section-header comment are updated to describe the read/write split, and a ten-test PHPUnit acceptance gate pins both halves of the raise for all three writes plus a positive non-regression test for each of the four reads. The generator also fixed a genuine, pre-existing test-isolation defect in `RestControllerTest::tearDown()` (leaked `wp_rest_server` / `rest_api_init` state) that its own new tests exposed — in scope per `test-failures-never-out-of-scope`, test-infrastructure only. The change is server-only PHP (no `.ts`/`.tsx`), the free plugin's `RestController.php` is untouched, and both PHPUnit suites are green.

The implementation is exactly on-scope: exactly three routes raised, four untouched, both halves tested, migrations/apply defense-in-depth decision explicitly recorded, and AVL rows A4 and A5 advanced to Confirmed. This is a clean phase with one non-blocking, out-of-scope Low observation (a dual `manage_options` idiom now coexists in the file).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` | +38/-11 | PASS — 3 write `permission_callback`s → `manageOptionsPermission`; new shared method mirrors `editPostsPermission`; docblock + section-header + 3 inline guard comments updated; 4 reads byte-unchanged |
| `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` | +267/-0 | PASS — 10 new capability tests (3 reject/accept write pairs + 4 positive read tests); `tearDown()` REST-server reset (test-infra fix) |
| `.context/praxis/specs/rest-security-hardening/spec.md` | +2/-2 | PASS — AVL rows A4, A5 → Confirmed with Phase 1 evidence |
| progress/ index + session-001.md, tasks/index.yaml, handoffs/* | (docs) | PASS — session narrative, status transitions, handoff artifacts |

Free plugin `RestController.php` (clipboard routes, `render-content`): **not present in the diff** — confirmed via `git diff --name-only`. No `.ts`/`.tsx` in the diff — confirmed.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript touched (A5); `validations: [php-test, browser]` |
| Lint | N/A | Same rationale |
| Tests | PASS | **Re-run first-hand this review**: free 607 tests / 3190 assertions (1 pre-existing skip), premium 291 tests / 1549 assertions, both green (`make test`, exit 0). Matches evaluator's report and `--testdox` discovery of all ten new tests by name. |
| Build | N/A | PHP-only change; PHP-FPM reads source at request time |
| Browser | PASS | Evaluator ran the full 6-checkpoint admin/editor role matrix live (theme temporarily switched to `sage` to open the config gate, then restored to `starterkit`; site left as found), plus a live nonce'd editor `POST` returning a true `rest_forbidden` 403 |

## What's Good

- **Surgical least-privilege correctness.** Independently re-mapped every `global-sections` route to its `permission_callback` by line (`register_rest_route` @ 469/489/546/569/584/631/653; methods @ 470/490/547/570/585/632/654; callbacks @ 472/492/549/572/587/634/656). Exactly the three writes (489 create, 584 update, 631 delete) point at `manageOptionsPermission`; the four reads (list 469, resolve 546, single-GET 569, usage 653) remain on `editPostsPermission`. The load-bearing risk — a read accidentally raised — did not occur.
- **The non-regression half is real, not decorative.** Four positive reads-still-accept tests (editor → 200) sit alongside the three reject/accept write pairs. This is precisely the `acceptance-criteria` discipline the phase demanded: a 403-only write set would have "passed" while a broken raise on a read went unseen. `resolve` (a POST that is semantically a read) is explicitly pinned positive — the single most likely misclassification, tested.
- **One greppable seam.** `manageOptionsPermission()` is a single shared method, not three inline closures, and mirrors `editPostsPermission()` in signature, docblock shape, and the `MUST be manage_options` contrast-note idiom. Each of the three raised registrations also carries an inline `⚠ manage_options — site-wide write, not edit_posts (rsh-1-1)` marker, so both the seam and the callsites are greppable.
- **The `tearDown()` fix is a genuine, well-diagnosed catch.** The generator's own new tests exposed a latent first-registered-route-wins state leak (`test_delete_..._succeeds_for_administrator` dispatched into the H1c throwing-repo stub, 500 instead of 204). Root-caused, fixed in `tearDown()` (reset `$GLOBALS['wp_rest_server']` + `remove_all_actions('rest_api_init')`), and both full suites confirmed green afterward — a determinism improvement for the whole class, correctly kept to test infrastructure with no production code change.
- **Migrations/apply decision is documented, not silently skipped.** The handoff records an explicit no-change decision with sound rationale (the route-level `manage_options` gate already forecloses any sub-`manage_options` caller; an admin's `edit_others_posts` makes a per-object `edit_post($id)` check a no-op), corroborated by research §4.
- **AVL hygiene.** Rows A4 and A5 are advanced from Assumed → Confirmed with substantive, specific validation methods and outcomes — not boilerplate.

---

## Section 1: Code Findings

Exactly-three-raised / four-untouched, both test halves present, free plugin untouched, no TS, migrations decision recorded, AVL updated. No Critical, High, or Medium findings. One Low observation, out of scope for this task and non-blocking.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None. (The two Medium tripwires the phase prompt named — a silent migrations/apply skip, and an un-updated AVL row for a now-validated assumption — both check out: the migrations decision is explicitly documented, and AVL rows A4/A5 were flipped to Confirmed in the same diff.)

### Low (L)

**L1 — Two `manage_options` permission idioms now coexist in `RestController.php` (consolidation opportunity, out of scope).**
`site/web/app/plugins/section-editor-kit-pro/includes/RestController.php:266` and `:701`. The migrations/rebuild routes gate `manage_options` through a pre-existing inline static closure `$manageOptionsPermission` (line 266, used by `/migrations/preview`, `/migrations/apply`, `/migrations/apply-all`), while this task adds a shared `manageOptionsPermission()` **method** (line 701, used by the three global-section writes). Both are correct and both carry the `MUST be manage_options` guard note, but a reader grepping for "the manage_options seam" now finds two mechanisms rather than one. The task's own scope — a single greppable method for the three writes — is fully satisfied; unifying the migrations closure onto the shared method was legitimately outside this task's edit surface (the migrations block was not otherwise touched). **Failure scenario:** none at runtime; this is a maintainability/consistency observation. **Disposition:** non-blocking; a natural candidate to fold into Phase 3 (which edits the migrations handlers for pagination) or the Phase 6 full-surface review, where pointing the three migrations routes at the shared `manageOptionsPermission()` method would collapse the seam to one. Not a reason to withhold approval.

### Process Observations

#### Common Friction Points

Single implementation task, so "across multiple tasks" does not apply; the three reflections (generator, evaluator, documentation) surface two friction points worth carrying forward:

- **Config-gate state didn't match the evaluator prompt's fallback assumption (evaluator reflection).** The active premium theme (`starterkit`) ships no `global.yaml`, so the `global-sections` routes were unregistered and *all three* browser checkpoints were untestable — not just the negative branch the prompt's fallback covered. The evaluator correctly inferred the only production-available fix (temporarily activate `sage`, run live, restore `starterkit`) but paid a full research round-trip to get there. This is a real gap in the evaluator prompt's config-gate guidance (see Section 3, Recommendation 1).
- **Direct-fetch negative-role REST check produced a false-positive-shaped 403 (evaluator reflection).** The first live editor `POST` returned 403 with body `rest_cookie_invalid_nonce` (a nonce failure, not a capability failure), because `window.wpApiSettings` wasn't localized on the page the editor could reach. The evaluator caught it, fetched a real nonce via `admin-ajax.php?action=rest-nonce`, and re-ran to get a true `rest_forbidden` 403. Correct handling, but the trap (a nonce 403 masquerading as a capability pass) deserves to be codified (Section 3, Recommendation 2).

#### Effective Patterns

- **Structural-marker re-location over quoted line numbers (generator reflection).** The generator relocated every edit site by route path + HTTP-method const rather than the advisory line numbers (which had drifted), and each of the three `permission_callback` swaps landed first-try. general.md's Mode-B canonical-file guidance worked exactly as intended for a 2400-line file.
- **`--testdox` named-test discovery (evaluator reflection).** Running `RestControllerTest.php` in isolation with `--testdox` confirmed all ten new tests present *by name* and passing — proof of discovery, not just an aggregate `OK`, which is exactly what `premium-suite-default-test` verification should look like.

#### Prompt Improvement Recommendations

Both recommendations below are routed to Section 3 (the evaluator template) with concrete edit sites and supporting reflection citations; they would remove the two friction round-trips above for every subsequent config-gated / negative-role-REST phase in this spec (Phases 2, 5, 6 all carry `browser` validations).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Two lessons were prescribed on rsh-1-1 (`premium-suite-default-test`, `acceptance-criteria`); a third (`test-failures-never-out-of-scope`) was applied unprescribed during validation. All three are confirmed by code/validation evidence — no self-report/code discrepancies.

- **`premium-suite-default-test` (weight 2) — CONFIRMED applied.** Prescribed. Progress session and both handoffs report running plain `make test` (no manual `WP_TESTS_LOAD_SEK_PRO` opt-in), with the Makefile invoking both suites unconditionally. **Code/validation evidence:** re-run first-hand this review — the `make test` log shows both the free-plugin suite (607/3190) *and* the premium-plugin suite (291/1549) executing in one invocation; the divergence tests are pro-side and were discovered by `--testdox`. The lesson's failure mode (premium suite silently gated behind an opt-in) is absent.
- **`acceptance-criteria` (weight 4) — CONFIRMED applied, and demonstrably effective.** Prescribed. The self-report claims both halves for the three writes plus positive reads. **Code evidence:** the diff contains all ten tests — `test_{create,update,delete}_global_section_rejects_editor_with_only_edit_posts` (403), `test_{create,update,delete}_global_section_succeeds_for_administrator` (201/200/204), and `test_{list,get_one,resolve,get_global_section_usage}_..._still_accepts_editor_with_edit_posts_only` (200). The positive read tests are exactly what would catch an accidental raise on a read — the lesson's core discipline, applied precisely to its load-bearing case. The delete-reject test also asserts the row survives the 403 (no state mutation on rejection), a nice extra.
- **`test-failures-never-out-of-scope` (weight 5) — CONFIRMED applied (unprescribed).** Not in the task's `lessons` array, but load-bearing during validation. When the new tests surfaced a 500, the generator fixed the underlying `tearDown()` state leak in scope rather than reordering tests to hide it or classifying it as baseline. **Code evidence:** the `tearDown()` diff resets `wp_rest_server`/`rest_api_init`; both suites are green post-fix (re-confirmed this review). Textbook application.

### Suggested Actions

- **No new lessons recommended.** The phase produced no novel, reusable pattern not already captured. The tearDown state-leak was a file-local defect, not a generalizable trap warranting a lesson (the generator's own reflection suggests instead flagging it in the *task prompt's static-context* for future `RestControllerTest.php` edits — a task-authoring note, not a lesson).
- **No weight adjustments recommended.** `acceptance-criteria` (4) and `premium-suite-default-test` (2) both performed exactly at their current weight; neither over- nor under-fired. `test-failures-never-out-of-scope` (5) applied correctly at its anchor weight.
- **No summary rewrites, deprecations, or merges recommended.** All three lesson summaries guided implementation accurately as written.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**rsh-1-1** (has `task-creation-result.md`):

- **Prompt effectiveness:** High. The task-creation reasoning optimised the prompt against its single dominant failure mode (raising a route that must stay at `edit_posts`) by stating the scope boundary first and in full, and by writing the test contract to `acceptance-criteria` (both halves + positive reads). The generator produced exactly that — three raised, four untouched, ten-test gate — with the three callback swaps landing first-try. The prompt's two post-authoring precision corrections (clipboard/`render-content` framed as free-plugin, out-of-scope-by-construction; positive read tests widened from three to four to include `usage`) both show up correctly in the delivered work.
- **Prompt issues:** No generator-side friction traceable to the prompt. One evaluator-side gap: the prompt's config-gate fallback covered only the negative checkpoint, but the gate was closed for all three (see Recommendation 1).
- **Template catalogue usage:** `generator/general.md` Mode-B (empty `context[]` + annotated runtime-read list keyed to structural markers) was the right fit for two large line-drift-prone canonical files; the generator's structural-marker relocation confirms it. `evaluator/prompt.md` correctly stripped type-check/lint/build (A5) and retained php-test + browser. `documentation/standard.md` fit a well-specified implementation with an AVL note.
- **Validations accuracy:** `[php-test, browser]` was correct and complete. php-test caught the tearDown regression (the divergence tests exposed it); browser caught what unit tests can't (React editor still works from admin screens; lower role blocked live). Nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-1-1 | `templates/base/standard-pipeline.yaml` | 4 (generator Mode-B runtime-read; evaluator stripped TS checks, kept php-test+browser; generator embeds `acceptance-criteria`; generator embeds `premium-suite-default-test`) | None structural — all handoffs followed expected shape; one in-scope deviation (tearDown fix) correctly recorded in the generator's Deviations section |

### Pattern Observations

Single-task phase, so the 2+-task thresholds for customisation / context-removal / optional-step / handoff-format candidates cannot be met by this phase alone. Nothing to promote or prune on the basis of one task.

- **Customisation candidates:** none (threshold not reachable with one task).
- **Context removal candidates:** none — the runtime-read list (RestController.php, RestControllerTest.php, research §4, commands.json) was fully used.
- **Optional step candidates:** none skipped.
- **Handoff format candidates:** none — every handoff parsed cleanly for the downstream step (documentation reflection reports zero friction).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § the config-gated-premium-screen browser pre-navigation guidance (the section resolving reachability of config-gated admin screens before the role matrix).
- **Change**: State explicitly what to do when the config gate is closed for the **positive** checkpoints too, not just the negative branch: "If no currently-active theme ships the required config (e.g. `global.yaml`), the gate is closed for *all* checkpoints. Temporarily activate a theme that does ship it, run the full matrix live, then restore the original theme and re-run `make isAccessible` to confirm the site is left as found — this is the expected move, not a fallback to PHPUnit-only." Name the theme-switch + restore + re-check sequence as the canonical recovery.
- **Evidence**: rsh-1-1 evaluator reflection tool_friction #1 — the active `starterkit` theme shipped no `global.yaml`, closing the gate for all three checkpoints; the prompt's fallback covered only the negative branch, so the evaluator spent a full research round-trip inferring the theme-switch approach that the prompt should have prescribed.
- **Rationale**: Phases 2, 5, and 6 of this spec all carry `browser` validations against the same config-gated global-sections screens; codifying the recovery once removes the round-trip from each.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § the browser/live-REST checkpoint guidance (or the `browser` note in `commands.json`'s wordpress block).
- **Change**: Add a one-line rule for direct-fetch negative-role REST checks: "Obtain the nonce via `admin-ajax.php?action=rest-nonce` (not `window.wpApiSettings`, which is not localized on all pages a lower role can reach), and assert the response body `code` is `rest_forbidden` — a bare status-403 assertion silently accepts a `rest_cookie_invalid_nonce` (nonce-validation) 403 as if it were a capability rejection."
- **Evidence**: rsh-1-1 evaluator reflection tool_friction #2 — the first live editor POST returned a 403 whose body was `rest_cookie_invalid_nonce`, a false-positive-shaped result the evaluator had to detect and redo with a real nonce.
- **Rationale**: Every subsequent phase that live-tests a raised capability at the HTTP layer faces the same trap; the distinction between a nonce 403 and a capability 403 is exactly what a capability review must not conflate.

---

## Phase 1-Specific Analyses

### Authorization Surface Audit

All seven `sek/v1` `global-sections` routes, in registration order. Capabilities and callback line numbers verified independently against the post-edit `RestController.php` (`register_rest_route`/`methods`/`permission_callback` grep); tests verified against the `RestControllerTest.php` diff and re-confirmed green via first-hand `make test` + the evaluator's `--testdox` name discovery. Browser checkpoints per the evaluator handoff.

| # | Route | HTTP method | Cap BEFORE | Cap AFTER | In-scope to raise? | Callback line | Pinned by |
|---|-------|-------------|-----------|-----------|--------------------|--------------|-----------|
| 1 | `/global-sections` (list) | GET (READABLE) | `edit_posts` | `edit_posts` | No | 472 | `test_list_global_sections_still_accepts_editor_with_edit_posts_only` (200); browser checkpoints 1–2 (admin list renders) |
| 2 | `/global-sections` (create) | POST (CREATABLE) | `edit_posts` | **`manage_options`** | **Yes** | 492 | `test_create_..._rejects_editor_with_only_edit_posts` (403) + `test_create_..._succeeds_for_administrator` (201); browser checkpoint 1–2; live nonce'd editor POST → `rest_forbidden` 403 |
| 3 | `/global-sections/resolve` | POST (CREATABLE — semantically a read) | `edit_posts` | `edit_posts` | No | 549 | `test_resolve_global_sections_still_accepts_editor_with_edit_posts_only` (200) |
| 4 | `/global-sections/{id}` (single-GET) | GET (READABLE) | `edit_posts` | `edit_posts` | No | 572 | `test_get_one_global_section_still_accepts_editor_with_edit_posts_only` (200) |
| 5 | `/global-sections/{id}` (update) | PATCH (EDITABLE) | `edit_posts` | **`manage_options`** | **Yes** | 587 | `test_update_..._rejects_editor_with_only_edit_posts` (403) + `test_update_..._succeeds_for_administrator` (200); browser checkpoint 3 |
| 6 | `/global-sections/{id}` (delete) | DELETE (DELETABLE) | `edit_posts` | **`manage_options`** | **Yes** | 634 | `test_delete_..._rejects_editor_with_only_edit_posts` (403, + asserts row survives) + `test_delete_..._succeeds_for_administrator` (204); browser checkpoint 4 |
| 7 | `/global-sections/{id}/usage` | GET (READABLE) | `edit_posts` | `edit_posts` | No | 656 | `test_get_global_section_usage_still_accepts_editor_with_edit_posts_only` (200) |

**Result:** exactly three routes raised (2, 5, 6), four untouched (1, 3, 4, 7); every raised route has both a reject (403) and an accept (2xx) half; every untouched route has a positive edit_posts-accepts test. **No route's after-state or test coverage was unconfirmable** from the diff and handoffs — every cell above was independently verified. Out-of-family routes in the same file (`/usage/rebuild`, `/usage/sections-ranked`, `/usage/content-types-ranked`, `/sections/{handle}/usage`, the three `/migrations/*`) were never in scope and are byte-unchanged. The clipboard routes and `render-content` live in the free plugin's `RestController.php`, which does not appear in the diff.

---

## Recommendation: APPROVE

Phase 1 is sound and exactly on-scope. The load-bearing risk — accidentally raising a read that the in-editor app depends on — did not occur and is guarded by four positive non-regression tests; the three writes are raised behind one greppable shared seam; both PHPUnit suites are green (re-confirmed first-hand); the live browser role matrix and a live nonce'd `rest_forbidden` 403 corroborate the capability change end-to-end; the migrations/apply defense-in-depth decision is explicitly documented; AVL rows A4 and A5 are correctly advanced to Confirmed; and the in-scope `tearDown()` fix is a legitimate, well-diagnosed determinism improvement. No open coordination notes exist for the spec. The single Low finding (L1, dual `manage_options` idiom) is a maintainability observation that was legitimately outside this task's edit surface and is best folded into Phase 3 or the Phase 6 full-surface review — it does not gate approval. The two prompt-improvement recommendations (Section 3) target the evaluator template and will smooth every subsequent config-gated / live-REST phase in this spec; they are enhancements, not remediation of this phase's work.

No changes required before proceeding to Phase 2.
