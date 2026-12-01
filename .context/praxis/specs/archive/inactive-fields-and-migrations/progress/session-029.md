# Progress Session 029 — ifm-7.5-e2e-1: Documentation

## Status

Task **ifm-7.5-e2e-1** passed on iteration 1. All five validation gates (type-check, lint, test, build:premium, browser) green. Both Playwright tests (Test A and Test B) passed. Cleanup invariant clean: `git status site/web/app/` empty post-dispatch.

Iteration count: 1 (clean).

## What Changed

### New files committed to the working tree

- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — Playwright regression spec with two tests (Edit-time TS descent + Mass-migration PHP descent). 2 tests, ~440 lines.
- `tests/e2e/fixtures/post-types/wce_descent_test.yaml` — Post-type fixture with tabs → tab → sections topology. Fixture for the MT-4 class (section nested under tabs wrapper).
- `tests/e2e/fixtures/sections/migrations-descent-section.yaml` — Section definition with two migrations (rename old_heading→header, delete deprecated_field).
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Extended with `wce_descent_test` post-type registration and `exclude_from_search: false` guard.

### Production code untouched

No changes to `src/`, `site/web/app/plugins/wp-component-editor/includes/`, or `site/web/app/plugins/wp-component-editor-pro/includes/`. All edits are test infrastructure.

## Approach Pinned — Decision 3 Outcome

**Option A chosen**: Extend `wce-e2e-fixtures.php` mu-plugin with the `wce_descent_test` post-type registration. Rationale: Simpler than adding a new fixture YAML file under `post-types/`; existing precedent in the mu-plugin for dynamic fixture registration. Generator's handoff confirms Decision 3 pins and the choice made.

## Iterations

Single iteration (iter-1 clean, no re-runs needed).

Generator's process reflection noted three iterations *within mechanical-gates + browser dispatch*:
1. Iter 1: Wrong project name in Playwright dispatch (`--project=premium` → `--project=spot-check-premium`). **Note**: This was evaluator-initiated correction, not a code bug.
2. Iter 2: Post-type name too long (23 chars → 16 chars). Generator fixed in iteration 2 (`migrations-descent-test` → `wce_descent_test`).
3. Iter 3: `exclude_from_search: false` added to mu-plugin registration. Root cause: WordPress implicitly sets `exclude_from_search: true` for `public: false` post types, causing `get_posts(['post_type' => 'any'])` to skip the test post type. Fixed by explicitly adding the flag.

The evaluator's dispatch (iter-1 from documentation's perspective) passed cleanly on first run.

## Test Coverage — Two-Test Contract

**Test A — Edit-time TS descent** (ifm-7.5-1 regression net)

Verifies `migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts` descends the tabs → tab → sections topology and applies migrations at the section instance level.

- Layer 1 (UI): Seeded post with old_heading="test value A". After page load: header field shows "test value A" (migrated), body shows "control value" (untouched), InactiveFieldsPanel absent.
- Layer 2 (hidden-input readback): Hidden input wrapper drilling `page_tabs.content_tab.content[0].values` has `header = "test value A"`, no `old_heading`, no `deprecated_field`, `lostValues` clean.

**Test B — Mass-migration PHP descent** (ifm-7.5-2 regression net)

Verifies `SectionDescent::collectSectionInstances` in `RestController.php` descends the post-type config tree and finds the nested section instance for REST preview.

- Layer 1 (REST + UI): POST `/wce/v1/migrations/preview` returns HTTP 200; `.wp-list-table` renders; seeded post row visible.
- Layer 2 (REST shape assertions): `pending_changes` array has entries for the nested section: rename (pathFrom=old_heading, pathTo=header, currentValue="test value B", proposedShape="move"), delete (pathFrom=deprecated_field, pathTo absent, proposedShape="delete"), correct sectionId and templatePath.

Both tests seed independent fixture posts, assert, clean up. No cross-test state. No mutation of the live regression anchors (posts 222/224, header-5.yaml).

## Cleanup Invariant

Confirmed post-dispatch:

```
git status site/web/app/:  no changes
git diff site/web/app/:    empty
```

Afterall teardown (WP-CLI post delete + usage-index delete) + globalTeardown (mu-plugin unlink) clean. No residue left in `site/web/app/`.

## Lessons Applied

### fixture-isolation-for-round-trip-tests (weight 2)

The spec seeds throwaway fixture posts under the `WCE_E2E_FIXTURES=1` topology, never touching the live regression anchors (posts 222/224, header-5.yaml). Suite-level beforeAll creates posts via `execSync('docker exec wce_premium_php_cli wp ...')`. AfterAll deletes them. Global setup/teardown handles mu-plugin lifecycle. This isolation pattern mirrors ifm-7.5-1's carved-out agent-browser approach: test infrastructure seeded, production data untouched, cleanup invariant enforced.

### playwright-spec-multi-layer-assertion-shape (weight 4)

Both tests follow the two-layer contract pinned in the task-creation decision:

- Layer 1 (UI surface): visible elements, field values, component presence/absence.
- Layer 2 (data readback): hidden-input wrapper drilling, REST response shape assertions.

Test A Layer 2 drills `page_tabs.content_tab.content[0].values` (TS-side serialization shape from HiddenInput.tsx). Test B Layer 2 asserts on the `/wce/v1/migrations/preview` response shape (PHP REST contract). The wrapper-shape discriminator (`parseHiddenInputWrapper` in the spec) is byte-identical to production code (HiddenInput.tsx:162–198). Neither test is UI-only; both validate the round-trip end-to-end.

## Git Status Post-Dispatch

```
On branch main
Your branch is ahead of 'origin/main' by 5 commits.

nothing to commit, working tree clean
```

Working tree clean (pre-documentation-handoff). The untracked files (spec, fixtures, mu-plugin extension) were committed by the orchestrator prior to documentation task dispatch. This session reads the already-committed state.

## Decision 3 Rationale (Recorded)

The generator chose Option A (extend mu-plugin) because it is simpler and lower-surface than Option B (add new YAML fixture file). The `exclude_from_search: false` discovery during Test B authoring showed that the mu-plugin approach works cleanly once the WordPress implicit-default behavior is understood. Decision 3 is pre-approved and not a deviation; the choice is recorded in the generator's handoff under "Iteration Count."
