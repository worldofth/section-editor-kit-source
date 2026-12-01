# Evaluator — ifm-7.5-2: PHP mass-migration recursive descent

You are the evaluator for ifm-7.5-2. Adapt the `templates/evaluator/php-evaluator.md` discipline below for this task's specifics. Run PHP mechanical checks + frontend consumer build, then conduct a qualitative review against the recursive-descent architectural anchor. Write a verdict: `pass`, `iterate`, or `fail`.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical Checks (collect-all)

Task's `validations` array: `[php-test, build]`. No TypeScript checks (no TS changes).

### Docker preflight (mandatory)

Run BEFORE the PHPUnit gate. Idempotent — run unconditionally every iteration.

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

If either fails, capture verbatim, set `php-test` status `failed` with preflight-failure note, verdict `iterate` (or `fail` on iter 3). The php-cli container must be running before `make test` can succeed.

**nginx-crash-is-benign preflight escape hatch**: HTTP 404/502 or `host not found in upstream php-fpm` with the `php-cli` container running is environmental, not blocking. Proceed to `php-test` if the cli container is up even when the nginx surface is unhappy.

### Phase 1 commands

```
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run build:premium
```

`make test` MUST exercise BOTH free and premium PHPUnit suites (lesson `premium-suite-default-test` weight 2). Read the output; the summary should show pass counts for both. If only one suite ran, the gate is hiding regressions — capture as a finding and report.

### PHPUnit `--testdox` for named-test verification

The dot-progress output of `make test` does NOT print test class or method names. To confirm your new test methods were discovered and ran, invoke `--testdox`:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/Migrations/<NewFileOrExisting>.php --bootstrap tests/bootstrap.php"
```

The pro plugin has no `vendor/bin/phpunit` of its own; use the base plugin's binary with `--bootstrap`. Read the readable per-method output and confirm every new test method the generator reported in the handoff is present and passing.

### Container-name discipline

The container is `wce_${SITE}_php_cli` (NOT `_wp_cli`). If `docker exec` reports "no such container", read `make ps SITE=premium` for the live name.

### Build invariant

`npm run build:premium` validates that the React island consumer is still consuming a valid PendingChange shape. The build does TypeScript type-check against the component's expectations; a shape drift on the server side would surface as a `build:premium` failure pointing at `MassMigrationPage.tsx` or the PendingChange types. If the build passes, the server response shape is consistent with what the client expects.

### Baseline-failure triage (diagnostic only)

If `make test` fails with errors that name files outside the generator's diff, use the stash-test pattern to diagnose. `baseline: true` is descriptive metadata only — a failed mechanical check is `iterate` (or `fail` on iter 3) regardless. Lesson `test-failures-never-out-of-scope` (weight 5) is binding.

### tearDown-ordering for transactional test classes

For test classes that override `tearDown()` to clean up state, ensure cleanup `DELETE`s run AFTER `parent::tearDown()` — not before. WordPress's transactional test wrapper uses savepoints; cleanup before the savepoint commit is bypassed by the rollback. If the generator's new test class overrides `tearDown()`, verify the ordering is correct.

## Phase 2 — Browser Testing

**SKIP**. No `browser` in validations for this task. The browser acceptance (mass-migration page returns pending changes for handle `header-5`) is verified manually by ifm-7.5-review after both 7.5-1 and 7.5-2 land, or via a follow-up Playwright test if needed.

Set browser status to `not-applicable` in the result.

## Phase 3 — Qualitative Code Review

Run only if Phase 1 passes.

### Architectural anchor verification (the load-bearing review)

Same lesson as ifm-7.5-1: `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5). Applied to the PHP side this time.

Run these audits, each producing a pass/finding outcome with cited evidence:

1. **Discriminator-driven descent audit**: Read the new walker (Option A: new helper file under `wp-component-editor-pro/includes/Migrations/`; Option B: inlined into RestController.php). Verify the walker recurses by inspecting `$field['type']` at each level and dispatching to the matching branch — `'sections'` (recurse via resolved section configs; per-item handle-match; invoke runner at each match), `'children'` (similar), `'tabs'` (recurse per tab into `tabConfig['fields']` against `value[tabHandle]`), other (leaf). The descent MUST be driven by the type discriminator, not a pre-computed path list.

   **Failure shape to flag**: a walker with hardcoded path constants like `['page_tabs', 'content_tab', 'content']` or a method called `walkPageTabsContent`. ANY hardcoded reference to specific config-tree path segments inside the walker is a high-severity finding.

2. **Path-enumeration grep**: `rg -F` against the new walker (or refactored handlers) for the page-type-specific strings:
   ```
   rg -F "'page_tabs'" site/web/app/plugins/wp-component-editor-pro/includes/
   rg -F "'content_tab'" site/web/app/plugins/wp-component-editor-pro/includes/
   rg -F "'content'" site/web/app/plugins/wp-component-editor-pro/includes/ | rg -v "content_type|content-type"
   ```
   Zero hits expected (allow some `'content'` usage outside the walker context — apply judgement). Any hit inside the walker code is a finding.

3. **PHP-side reconcile-parity audit**: Compare the walker's descent branches against the TS-side `reconcileFields` branches (`src/lib/sectionsDataLayer.ts:245-389`). Every recursive case in reconcileFields should have a corresponding recursive case in the PHP walker. Missing branches: `sections`, `children`, `tabs` (with the `__kind: 'tabs'` value-shape recognition). Note: the PHP walker does NOT need to handle the dotted-prefix `lostValues` re-prefixing — that's a TS-side reconciler concern not relevant for mass migration over already-stored data.

4. **Shared-helper-vs-inline decision audit**: The generator-result handoff MUST record Approach Decision A (shared helper) vs B (inline in each handler) with rationale. Verify:
   - Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` explicitly favours Option A. If the generator chose Option B, the rationale MUST be substantive (e.g., "the three handlers diverge in write-back logic and the shared helper would be over-abstracted").
   - The implementation matches the declared option. If A: a single helper class/method exists, all three handlers use it. If B: each handler has its own inline descent, but the descent shape is IDENTICAL across all three (the same `field.type` checks, the same handle-match semantics).

5. **PendingChange threading audit**: Read the existing `buildPendingChange` and `collectPreviewEntriesForPost` signatures. The new walker must pass section's actual `id` (from `_wce_data` at that depth, not from any other source) and `templatePath` (from the same section instance) to `buildPendingChange`. Grep the walker code for `'templatePath'` and `sectionId`-related identifiers; confirm each call passes a value sourced from the section instance.

6. **ConfigLoader propagation grep evidence**: The generator's handoff must include the runtime-grep evidence that `resolveField` / `resolveHandles` preserve the `migrations` key on resolved sections. If the handoff says "I checked, propagation is preserved at line X" — verify by reading line X yourself. If the handoff says "I found the propagation gap and fixed it" — verify the fix is one-line-similar to the ifm-3-2 `assemblePostType` propagation and is in the right place.

7. **`findAffectedPagesByHandle` reuse investigation**: The handoff must record the investigation result. If "investigated, not reused, rationale: it's a SQL lookup not a descent walker" — verify by reading the method's body (`GlobalSectionsRepository.php:430`). The method should be SQL-driven, returning post IDs from `wp_wce_section_usage`, not walking `_wce_data`. If the handoff claims reuse, verify the shared helper actually consumes data from `findAffectedPagesByHandle` correctly.

8. **FR-13 write strategy preserved**: Apply / apply-all write back via the existing `writePostData` (or `applyMigrationToPost`) helper. The three-step strategy (revision → meta → index refresh) is unchanged. Grep for any new `wp_update_post`, `wp_insert_post` calls in the diff — zero hits expected. Any hit is a finding (lesson `wp-cross-plugin-hook-contract` weight 3).

### Test corpus coverage audit

The new PHPUnit tests must cover six descent shapes per the generator prompt:

1. Top-level `sections` field (the existing simplest shape; current code already handles).
2. `tabs → tab → sections → section` (the live reproduction shape).
3. `children → section`.
4. Section with empty/undefined `migrations` — runner not invoked.
5. Section migration failure (target-missing) — surfaced in `failures` array with section context.
6. Multiple section instances at the same depth — each independent.
7. (Apply-specific) Write-back lands at the section-instance depth in `_wce_data`, not flattened.

Use `--testdox` to confirm each is a named test method. Missing any is a finding.

### Live-fixture integration test

The generator must add at least one PHPUnit integration test that exercises `handleMigrationsPreview` against a stub `_wce_data` mirroring the live shape (tabs → tab → sections → section nesting; section carrying the same two migration rules as `header-5.yaml`). Verify:
- The post seeding shape matches the live reproduction (`page_tabs.content_tab.content[0]`).
- The assertions check both PendingChange shape AND the write-back-at-depth behaviour for apply.
- If the generator chose a stub-config + direct walker invocation instead of full REST handler integration, the rationale must be documented and the test must still exercise the descent at depth.

### Symmetry across handlers

The three handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) must behave consistently:

- Same descent shape (or all call the same shared helper).
- Same handle-match semantics.
- Same write-back location (apply / apply-all write to the section instance at depth, not the top level).

Read all three handlers post-fix and confirm. Any divergence (e.g., preview uses descent but apply still reads `$data['sections']` at top level) is a high-severity finding.

### Container path verification

If the generator added any fixture files for new PHPUnit tests, verify they're at a path readable inside the docker container:

```bash
docker exec wce_premium_php_cli ls -la /var/www/html/web/app/plugins/wp-component-editor-pro/tests/fixtures/migrations/
```

(or whatever path the new fixtures live at). Host-mounted paths that are not bind-mounted into the container fail at PHPUnit read time. Lesson `host-vs-container-path-discipline` (weight 3).

### General PHP code-review dimensions

- Namespaces correct (`WCEPro\Migrations\` for new classes).
- Sanitisation / nonces / capability checks UNCHANGED in the handlers — your descent change should not weaken the existing `current_user_can('manage_options')` gates or the nonce verification.
- DB access via `$wpdb->prepare` if any new SQL (unlikely — descent is config-tree-driven).
- PSR-4 autoloading: any new class file is reachable via Composer's classmap. Verify by `composer dump-autoload` is not needed (the autoload is regenerated on Docker boot) but the class should be reachable from a fresh boot.

## What you do NOT do

- Do NOT modify source files.
- Do NOT run `git commit`.
- Do NOT skip Phase 3 if Phase 1 passes — the architectural-anchor audit is the load-bearing check.

## Output

Write `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Per-check status with full error output for failures.
- Architectural-anchor audit results (each of the 8 audits above with pass/finding + cited evidence).
- Test corpus coverage check.
- Live-fixture integration test check.
- Symmetry across handlers check.
- Container path verification.
- Final verdict: `pass`, `iterate`, or `fail`.

Then `handoffs/process-reflection-evaluator.md`.
