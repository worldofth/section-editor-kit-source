# Architectural Question — ifm-7.7-2

Bug B has an unknown root cause at task-creation time. The fix shape depends on which of three legitimate outcomes the diagnostic phase identifies. This file frames the question and the three outcomes; the generator runs the diagnostic, picks one outcome with evidence, and applies the fix scoped to that outcome.

This is the three-outcome categorisation pattern (T-rec-1) promoted from ifm-7.6-3 / ifm-7.6-5 / ifm-7.6-6 to the shared catalogue in ifm-7.6-review. See `tasks/ifm-7.6-3/generator/architectural-question.md` for the canonical worked example.

## The bug — symptom statement

The user defined a content-type-level migration rule in `site/web/app/themes/sage/config/post-types/main.yaml`:

```yaml
migrations:
  - from: page_tabs.settings_tab.bg_color
    delete: true
```

The user reports:

- React app: opening a post that uses the `main` content-type and triggering reconciliation removes the orphaned `bg_color` value cleanly. The migration runs.
- Mass-migration admin: entering handle `main` into the content-type scope tab and clicking Preview returns "no migrations" — zero pending changes — when the same migration rule should produce a pending change per post.

The path is 3 segments (`page_tabs.settings_tab.bg_color`), not top-level, and traverses through a tabs-shaped intermediate config.

## Pre-flight diagnostic phase — required before deciding the outcome

Before drafting any fix, the generator MUST run the following diagnostic steps and record the findings in the generator handoff under a heading "Bug B diagnostic findings":

### Step 1 — Confirm the user's repro

Discover the current container name before running any wp-cli commands. The Docker topology may have changed since this prompt was authored; do NOT hardcode `wce_premium_php_cli` or similar.

```bash
cd /data/projects/wp-component-editor/ && make ps SITE=premium
```

That command lists running containers for the premium site. Identify the container that carries the wp-cli binary (typically a `*_php_cli` or `*_wp_cli` suffix). Then run discovery against the live posts using either `docker exec` directly or `docker compose exec` from the compose directory — both work:

```bash
# Option A: direct docker exec (preferred when container name is known)
docker exec <discovered-container-name> wp post list --post_type=main --allow-root

# Option B: docker compose exec from the compose directory
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T php-cli wp post list --post_type=main --allow-root
```

If `post_type=main` returns no results, that is itself diagnostic evidence (toward Outcome A). Try `wp post list --post_type=any --meta_key=_wce_data --allow-root` to find any posts carrying `_wce_data` for cross-checking.

Pick a post ID from the results. Read its `_wce_data`:

```bash
docker exec <discovered-container-name> wp post meta get <ID> _wce_data --allow-root
```

Record the container name discovered, the command form used, and the raw output verbatim in the "Bug B diagnostic findings" handoff section.

Confirm:

- Does the post exist for `post_type=main`? (Outcome A: if NOT — get_posts is returning empty for `main`.)
- Does the `_wce_data` payload contain a value at `values.page_tabs.settings_tab.bg_color`?
- Does it contain a value at `lostValues.page_tabs.settings_tab.bg_color`?
- Is `_wce_data` wrapped in the sentinel-discriminated values/lostValues envelope, or is it the legacy flat shape?

### Step 2 — Trace the REST controller's content-type branch at runtime

Re-read `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`:

- `handleMigrationsPreview` (around line 1373) — confirm the current code shape; the content-type branch at HEAD uses `extractValuesAndLostValues($data)` then calls `collectPreviewEntriesForPost` against the top-level extracted values
- `extractValuesAndLostValues($data)` — confirm the sentinel-first discriminator and what shape it returns for legacy / sentinel-wrapped / unwrapped data
- `collectPreviewEntriesForPost` — confirm the migration loop, the source-path resolution via `Path::dottedToPath`, the runner invocation

### Step 3 — Trace the React reconcile path

Re-read `src/main.tsx` and `src/lib/migrations/runner.ts`:

- Where does `migrateAfterReconcile` get called for a content-type-scope reconciliation?
- What `values` / `lostValues` does it receive?
- Does the runner's `getNestedAtPath` (or equivalent) traverse `page_tabs.settings_tab.bg_color` correctly?
- Is `getAtPathFromLostValues` (ifm-7.6-3 dual-strategy helper) invoked? Does its flat-key-first / nested-fallback behaviour apply?

### Step 4 — Manually invoke the REST preview against the working-tree config

```bash
curl -X POST 'https://wp-component-editor.dev.tom-hopkins.com/wp-json/wce/v1/migrations/preview' \
  -H 'X-WP-Nonce: <nonce>' \
  -H 'Content-Type: application/json' \
  -d '{"content-type": "main"}' | jq .
```

Record the response. If `pending_changes` is empty and `failures` is empty, the post-enumeration likely returned zero posts (Outcome A). If `pending_changes` is empty but the runner ran (no failures recorded, posts iterated), the path resolution diverged (Outcome C). If lostValues was empty but the rule expected to find data there (Outcome B), the React reconcile may have written the orphan elsewhere or not at all.

Capture the diagnostic output in the handoff verbatim.

## The three outcomes

Exactly one of these is the root cause. The generator picks based on the diagnostic evidence.

### Outcome A — Registry / post-enumeration gap

**Symptom**: `get_posts(['post_type' => 'main', ...])` returns zero post IDs. The post-enumeration finds no posts of the `main` content-type because `main` is NOT a registered WordPress post-type — it is a fields-based content-type that lives INSIDE a post-type (typically `page`).

**Root cause**: The REST controller's content-type branch (around `RestController.php:1222`) calls `get_posts(['post_type' => $scopeHandle, ...])` which works only when `$scopeHandle` matches a registered WordPress post-type. For fields-based content-types embedded inside another post-type (`main` lives inside `page`), the query returns empty.

**Fix shape**:

- Change the content-type post-enumeration to find posts of the OUTER post-type whose content-type-binding matches the requested handle
- Read `getConfigForPostType($outerPostType)` for each registered post-type and check whether it embeds the requested content-type
- Alternative: read a content-type → post-type mapping from `ConfigLoader` directly if such an API exists at HEAD (verify by reading `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`)

**Files affected**: `RestController.php` (content-type branch of `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`), plus the corresponding PHPUnit tests. Likely a new `findPostsForContentType($contentTypeHandle)` helper.

**Validation**: PHPUnit test that seeds a post with `_wce_data` carrying the content-type handle binding (e.g., a `main`-bound page); the preview endpoint must return non-empty pending_changes.

### Outcome B — lostValues persistence gap

**Symptom**: posts exist and are found by post-enumeration, but the rule's source path (`page_tabs.settings_tab.bg_color`) is not present in either `values` or `lostValues` for those posts. The data was lost (or written elsewhere) by an earlier reconciliation. The runner's silent-skip behaviour (source-missing → no failure, no pending change — ifm-7.6-4) is correct, but the underlying data flow is wrong.

**Root cause**: When the React app's reconcileFields encountered the renamed handle `bg_color → bg_color_2`, it should have moved the orphan into `lostValues['page_tabs']['settings_tab']['bg_color']` (or as a flat-dotted key `page_tabs.settings_tab.bg_color`). If it instead dropped the value, or wrote it to a different lostValues location, the migration rule's `from` path resolves to no source.

**Fix shape**:

- Trace the React reconcileFields path for tabs-nested fields-based content-types
- Verify the dual-strategy lookup `getAtPathFromLostValues` (ifm-7.6-3) is applied symmetrically in both runners — TS and PHP — for content-type-scope rules
- If the lostValues format differs between content-type and section scope, reconcile the format (likely a fix in `reconcileFields` or `migrateAfterReconcile`)
- May require a runner-level fix AND a fixture-driven parity test in `parity-cases.json`

**Files affected**: `src/lib/sectionsDataLayer.ts` (reconcileFields), `src/lib/migrations/runner.ts` (TS runner), `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` (PHP runner), `tests/fixtures/migrations/parity-cases.json` (new fixture case), the corresponding Vitest and PHPUnit suites.

**Validation**: Vitest + PHPUnit parity test covering the tabs-nested content-type-scope migration; agent-browser confirms the live post 222 / 224 (or whichever live posts the user identifies) shows the pending change on the mass-migration admin.

### Outcome C — Path-resolution / wrapper-discrimination divergence

**Symptom**: posts exist, data exists at the expected path, but the REST endpoint's preview returns empty because the wrapper-discriminator misreads the `_wce_data` envelope and the runner is invoked with the wrong `$values` / `$lostValues` references.

**Root cause**: `extractValuesAndLostValues($data)` (sentinel-first detection) may not handle the legacy/sentinel boundary correctly for content-type scope. For posts saved BEFORE the sentinel was introduced, the wrapper may be discriminated as legacy and return one shape; for posts saved AFTER, the sentinel form returns another shape. The runner expects one specific shape and the divergence produces zero results.

**Fix shape**:

- Audit `extractValuesAndLostValues` against the actual `_wce_data` shapes on the live posts
- Reconcile the discriminator so both legacy and sentinel-wrapped shapes return the canonical `{ values, lostValues }` form
- Likely a PHP-only fix (TS reconcile already handles this correctly)
- Add PHPUnit test cases for each wrapper variant (sentinel, legacy two-key, legacy flat, empty)

**Files affected**: `RestController.php` (or wherever `extractValuesAndLostValues` lives), the corresponding PHPUnit tests.

**Validation**: PHPUnit test cases for each `_wce_data` wrapper variant; agent-browser confirms the live mass-migration admin shows pending changes for at least one affected post.

## Decision discipline

The generator MUST:

1. Run all four diagnostic steps before deciding
2. Pick one outcome and name it explicitly in the generator handoff under "Outcome decision: A / B / C"
3. Provide concrete evidence for the choice (e.g., "`get_posts(['post_type' => 'main'])` returns `[]`; the `main` post-type is not registered. Outcome A applies.")
4. Name the two rejected outcomes with one-sentence rationale per rejection (e.g., "Outcome B rejected: `_wce_data.values.page_tabs.settings_tab.bg_color` IS present on the test post, so the data flow is intact.")
5. Implement the fix scoped EXACTLY to the chosen outcome — do not opportunistically fix all three
6. Record the architectural decision in `deviations` as `pre_approved: true, budget_counted: false`

If the diagnostic suggests TWO of the three outcomes contribute (e.g., both Outcome A and Outcome C), still pick one as the primary outcome and address the secondary in a follow-up section of the handoff. Do not implement a multi-outcome fix without escalating — that broadens scope beyond what the task brief authorises.

## Notes for the evaluator

The evaluator's Phase 3 includes an architectural-decision verification step. It will:

- Read the generator's "Outcome decision" section
- Confirm the chosen outcome is one of A / B / C
- Confirm the rejected outcomes have one-sentence rationales
- Spot-check the fix shape matches the chosen outcome (e.g., if Outcome A, the fix touches post-enumeration in `RestController.php`; if Outcome B, the fix touches the runners and adds a parity fixture case; if Outcome C, the fix touches `extractValuesAndLostValues` and adds wrapper-variant PHPUnit cases)
