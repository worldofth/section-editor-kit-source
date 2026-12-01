# Task Creation Result — ifm-6-3

## Task overview

ifm-6-3 is the third and final implementation task in Phase 6. It replaces ifm-6-1's apply / apply-all handler `preview_only: true` envelope with FR-13's three-step write strategy:

1. `wp_save_post_revision($postId)` — revision precondition (rollback aid)
2. `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` — direct meta write that bypasses the save_post action chain
3. `UsageIndexer::index_post($postId)` — explicit index refresh to compensate for the bypassed save_post hook

The task also authors PHPUnit coverage pinning the strategy (revision created, meta written, index refreshed, save_post bypass verified, per-post failure handling, multi-post apply-all behaviour) and a scale-test class establishing a latency baseline at N=100 posts.

After this task lands, AC-8 ("Mass migration works end-to-end") and AC-11 ("Indexer refreshable") are closed. The React island authored in ifm-6-2 already handles both the `preview_only: true` and `applied: true` envelopes; no further UI work is needed in Phase 6.

The critical scope boundary at this task is the **no-`wp_update_post`** rule: the save_post bypass requires DIRECT `update_post_meta`. `wp_update_post` would fire the save_post action chain and defeat the bypass's purpose (third-party hooks firing 100+ times per mass migration; our own PostMeta::save handler no-opping due to missing nonce; UsageIndexer::on_save_post firing redundantly). The evaluator's `rg -F 'wp_update_post'` audit MUST return zero hits.

The critical ordering invariant is **index_post AFTER update_post_meta**: `UsageIndexer::index_post` reads `_wce_data` fresh from post meta. If the meta write hasn't committed when index_post fires, the indexer sees stale data and the section_usage table reflects the pre-migration state.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` for the PHP write-integration work. The combination point is the **refactor discipline** (lesson `refactors-replace`, weight 3, applied implicitly): the apply / apply-all handlers from ifm-6-1 had a `preview_only: true` envelope as a scaffold; this task replaces it with the production write strategy. Old approach is removed; the new approach is committed. No dual-path baggage.

The static-context file `generator/integration-sites.md` carries the three-step sequence with a code sketch (the actual sequence ordering and the per-step responsibilities — revision soft-fail, meta-write hard-fail, index-refresh as best-effort follow-up). The fixture creation pattern (factory->post->create + update_post_meta seed) is also documented inline so the generator doesn't have to derive the scale-test scaffolding from scratch.

The evaluator prompt adapts `templates/evaluator/prompt.md` to a **PHP-only profile**: php-test only; type-check/lint/test (Vitest)/build/browser stripped. The Docker Preflight is retained verbatim. The PHPUnit `--testdox` named-test verification is retained — the seven new write-path methods plus the scale baseline must show in test discovery. The qualitative review is tuned to FR-13-specific dimensions: three-step sequence presence + ordering, wp_update_post forbidden audit, save_post bypass test verification, MySQL TEMPORARY-table reopen audit (lesson `mysql-temporary-table-reopen` weight 2 — this is Phase 6's canonical trap), per-post atomicity discipline, revision soft-fail discipline.

The documentation prompt adapts `templates/documentation/deviation.md` because write-strategy integration routinely surfaces deviation candidates: revision return-value semantics, wp_slash double-slashing edges, helper-extraction refactor choices, scale-test fixture friction, transactional-rollback decisions. The deviation template's verbatim-quote discipline ensures these propagate cleanly into ifm-6-review.

## Validations rationale

Validations array is `[php-test]` per project-plan.

- **php-test** runs `make test`. Per `premium-suite-default-test` (weight 2), both PHPUnit suites run unconditionally. The new write-path test methods (7+) and the scale baseline (1) increase the premium suite count by approximately +8 from ifm-6-2's level.
- **type-check / lint / test (Vitest) / build / browser** are excluded — no TypeScript, no React, no UI changes. The React island (authored in ifm-6-2) already handles both response envelope shapes; ifm-6-3's response shape change (preview_only → applied) is API-compatible at the UI level.
- **lint-config** excluded — no YAML config edits.

## Prompt design choices

The generator prompt is optimised for **FR-13 three-step sequence fidelity** and **save_post bypass discipline**. The prompt's structure mirrors the integration-sites file: the three steps are quoted with their ordering rationale (index_post AFTER update_post_meta is load-bearing), the forbidden `wp_update_post` is called out twice (in Boundaries and in the closing audit), the per-post atomicity discipline is explicit (no transactional all-or-nothing — per-post results aggregate, not rollback).

The closing audit runs five `rg -F` queries:
- `wp_update_post` → zero hits (forbidden — would defeat bypass)
- `use WCEPro` in free plugin tree → zero hits (free→premium-imports-free direction preserved)
- `wp_save_post_revision` in RestController.php → ≥1 hit (FR-13 Step 1 present)
- `update_post_meta` in RestController.php → ≥1 hit (FR-13 Step 2 present)
- `index_post` in RestController.php → ≥1 hit (FR-13 Step 3 present)

The two "forbidden zero hits" and three "required ≥1 hit" greps form a complete FR-13 contract audit — the generator self-checks before submitting, and the evaluator re-runs the same checks. Two-layered defence.

Static context files chosen:

- **`generator/predecessor-output.md`** — quotes ifm-6-1's apply handler envelope shape verbatim (the preview_only structure that's being replaced); UsageIndexer::index_post signature and behaviour verbatim from UsageIndexer.php lines 149-217; the bypassed PostMeta::save handler from the free plugin verbatim (showing the nonce check that explains WHY bypass); WordPress core API contracts for wp_save_post_revision (return-value semantics) and update_post_meta + wp_slash + wp_json_encode (the canonical write idiom); FR-13 from spec.md verbatim. Without this file the generator would have to re-derive these contracts from 5+ source files; the briefing front-loads them.

- **`generator/integration-sites.md`** — the three-step sequence with code sketch (the actual ordering and per-step responsibilities); the refactor approach for the apply / apply-all handlers (replace preview_only envelope, preserve everything else); the seven required test method shapes with assertion patterns; the scale-test fixture pattern using factory->post->create; the MySQL TEMPORARY-table reopen avoidance with concrete safe vs unsafe SQL examples; the host-vs-container path discipline reminder; the premium-suite-default-test discipline reminder.

Context files considered but excluded:

- A full quoted copy of RestController.php — too large; the prompt instructs runtime read.
- A separate `php-fr13-write-pattern.md` — the pattern is short enough (3 steps + error handling) to live in integration-sites inline.
- A separate `scale-test-fixture-helper.md` — the fixture-creation pattern is similarly short (5-10 lines).

## Concerns and risks

- **Per-post atomicity vs transactional rollback**: the spec doesn't require all-or-nothing. If rule N succeeds and rule N+1 fails for the same post (within a single apply call with multiple rules — which the spec FR-12 supports), the post is partially-migrated. The handler captures both states in `results[].failures` but does NOT roll back the partial success. This is the spec's intended shape — if a future stakeholder wants transactional semantics, that's a new spec, not a regression here. The deviation template captures the choice; ifm-6-review may flag for confirmation.

- **`wp_save_post_revision` failure modes**: returns int|WP_Error|null|0. If revisions are disabled for the post type (via `wp_revisions_to_keep` filter returning 0), the function returns 0 without error. Treating this as fatal would block all writes for that post type — too strict. The integration-sites prescribes soft handling: 0 → success (revision_id: null in response); WP_Error → log + continue. The risk: if revisions are silently disabled site-wide, the rollback aid doesn't exist and a future "rollback" request has nothing to revert. The mitigation is acceptable for v1 — explicit revision creation is the best-effort contract; stakeholders who depend on rollback can verify revision settings before running mass migrations. Document the soft-handling decision in the handoff.

- **`wp_slash` double-slashing risk**: if `$transformedData` somehow contains already-slashed strings, `wp_slash(wp_json_encode($data))` may produce double-slashed output. The risk is low because `_wce_data`'s shape is the editor's data envelope, not arbitrary user input. The Runner returns plain associative arrays; `wp_json_encode` serialises them cleanly; `wp_slash` wraps the result. If a deviation surfaces, document it.

- **Scale-test latency baseline as a flaky test**: setting `assertLessThan(60.0, $elapsed)` is a perf assertion that may fail on slow CI runners. The 60s threshold is intentionally loose; the test logs the actual elapsed time to STDERR for tracking. If the threshold proves flaky, the deviation may shift to `assertLessThan(120.0, ...)` or remove the assertion entirely (keeping just the elapsed-time log). The integration-sites prescribes 60s as the loose default; the generator may adjust if early runs show the test harness is reliably slower.

- **`UsageIndexer::index_post` ordering invariant**: Step 3 reads `_wce_data` from post meta. If Step 2 (`update_post_meta`) hasn't committed when Step 3 fires, the indexer sees stale data. WordPress's `update_post_meta` is synchronous (commits before returning), so the ordering is safe in practice — but the test class should pin the post-condition (`assert wce_section_usage rows match post-migration state`) so a future refactor that reverses the order is caught immediately.

- **MySQL TEMPORARY-table reopen as Phase 6's canonical trap**: the lesson is prescribed (weight 2). The scale test's queries are mostly single-table (factory->post->create wraps SQL internally; counting revisions is a single-table COUNT; counting usage rows is a single-table COUNT). Low risk of triggering the trap directly. But if the generator authors a Layer 2 query that joins wp_posts with wp_postmeta to verify the meta-write effect, and uses the same alias on both sides (`p.meta_value` and `p.post_id`), the trap fires silently. Mitigation: read the integration-sites' safe/unsafe SQL examples before writing any Layer 2 query.

- **Test class file location**: the test methods can go in the existing `RestEndpointsTest.php` (added in ifm-6-1) OR a new `RestEndpointsWriteTest.php` (separation by concern). The integration-sites defaults to extending the existing file. The scale test typically goes in a separate `RestEndpointsScaleTest.php` because the scale fixture is heavy (100 posts) and shouldn't be created for every test method in the larger class. The generator picks based on the test count and the setUp/tearDown overhead; document the choice.

- **Helper extraction refactor**: if the three-step block becomes 30+ lines (with error handling), extracting `applyMigrationToPost(int $postId, array $runnerResult, array $existingData): array` is cleaner. Both `handleMigrationsApply` and `handleMigrationsApplyAll` call the helper. The deviation captures the choice. Default: extract when the block exceeds 20 lines.

- **`value_override` + write strategy composition**: ifm-6-1's value_override handling may have been applied either before Runner (substituting the source value) or after Runner (writing the override at the destination). This task's three-step write strategy commits whatever shape Runner returned. If the override happens AFTER Runner, the override write happens BEFORE Step 1 of this task's three-step sequence — meaning the override is part of the transformed shape that Step 2 commits. The generator should preserve ifm-6-1's value_override handling unchanged; verify the composition is correct via a dedicated test method (e.g., `test_apply_writes_value_override_to_post_meta`).

- **Response shape change is a breaking contract**: changing apply's response from `{ preview_only: true, ... }` to `{ applied: true, ... }` is a breaking change at the HTTP API level. ifm-6-2's React island already handles both shapes (per ifm-6-2's prompt instruction: render banner for preview_only, success toast for applied). External API consumers (if any) would need updating. Since Phase 6 is internal-only (the admin page is the sole consumer), the breaking change is contained. Document this.

No predecessor task is missing. ifm-6-1 (REST endpoints) and ifm-6-2 (admin page + React island) both land before this task in execution sequence. The validation suite (`php-test` only) is adequate for the task's complexity (the React island already exists and handles the response shape change; no UI re-verification needed at the unit level — Playwright in ifm-6-2 already exercised the end-to-end flow with the preview_only shape, and ifm-6-2's Playwright spec may need a minor update after this task to reflect the applied: true shape — but that's a test-pin update, not a re-implementation).

The risk profile is medium-high: write-strategy integration touches state in a way that side-effects (revisions, meta, index) ripple outside the diff. The deviation budget should accommodate 1-3 deviations comfortably within the spec's 4-6 plan budget. Phase 6 closes after ifm-6-review — at which point AC-7 (parity from Phase 5), AC-8 (mass migration end-to-end from Phase 6), AC-11 (indexer refreshable from Phase 6), and AC-12 (free build excludes premium code, verified throughout Phase 6) are all closed. Only Phase 7's per-change interactive surface remains before the spec is implementation-complete.
